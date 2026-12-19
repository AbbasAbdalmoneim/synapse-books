/**
 * Runs code from the reader's code editor.
 *
 * The site runs on Vercel, which can't start Python, Java or a C++ compiler,
 * so the code is sent to Wandbox (https://wandbox.org), a free public
 * compiler service, and the output comes back to the student.
 */
const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/authenticate');

const WANDBOX_URL = 'https://wandbox.org/api/compile.json';
const MAX_CODE_SIZE = 64 * 1024;     // 64 KB of source
const MAX_OUTPUT_SIZE = 64 * 1024;   // trim huge output
const REQUEST_TIMEOUT_MS = 30000;

// Wandbox compiler names (see https://wandbox.org/api/list.json)
const COMPILERS = {
  python: { compiler: 'cpython-3.13.18' },
  javascript: { compiler: 'nodejs-20.17.0' },
  typescript: { compiler: 'typescript-5.6.2' },
  java: { compiler: 'openjdk-jdk-22+36' },
  cpp: { compiler: 'gcc-13.2.0', 'compiler-option-raw': '-std=c++20\n-O2' },
};

// A few runs per minute per user is plenty for practice
const recentRuns = new Map(); // userId -> [timestamps]
function tooManyRuns(userId) {
  const now = Date.now();
  const runs = (recentRuns.get(userId) || []).filter((t) => now - t < 60000);
  runs.push(now);
  recentRuns.set(userId, runs);
  return runs.length > 20;
}

const trim = (s) =>
  s && s.length > MAX_OUTPUT_SIZE ? `${s.slice(0, MAX_OUTPUT_SIZE)}\n… output trimmed` : s || '';

router.post('/run', authenticate, async (req, res) => {
  const { language, code, stdin = '' } = req.body || {};

  if (typeof code !== 'string' || !code.trim()) return res.status(400).json({ error: 'No code provided' });
  if (code.length > MAX_CODE_SIZE) return res.status(400).json({ error: 'Code is too long (64 KB max)' });
  const settings = COMPILERS[language];
  if (!settings) return res.status(400).json({ error: 'Unsupported language' });
  if (tooManyRuns(req.user?.id || req.ip)) {
    return res.status(429).json({ error: 'Too many runs. Wait a minute and try again.' });
  }

  // Wandbox saves Java code as prog.java, and a public class must live in a
  // file with its own name. Top-level classes don't need to be public to run,
  // so drop the keyword (nested classes are indented and left alone).
  const source = language === 'java'
    ? code.replace(/^public\s+((?:final|abstract|sealed|non-sealed)\s+)*(class|interface|enum|record)\b/gm, '$1$2')
    : code;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const response = await fetch(WANDBOX_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...settings, code: source, stdin: String(stdin).slice(0, 16 * 1024) }),
      signal: controller.signal,
    });
    if (!response.ok) {
      return res.status(502).json({ error: `The code runner is unavailable right now (${response.status}). Try again in a moment.` });
    }
    const r = await response.json();
    // Compile errors come back in compiler_error; runtime errors in program_error
    const output = trim(r.program_output);
    const errors = [r.compiler_error, r.program_error].filter(Boolean).join('\n');
    const failed = r.status && String(r.status) !== '0';
    const signal = r.signal ? `Stopped by signal ${r.signal}` : '';
    res.json({
      output,
      error: trim(errors || (failed ? signal || `Exited with code ${r.status}` : '')) || null,
      exitCode: r.status != null ? Number(r.status) : null,
    });
  } catch (err) {
    const timedOut = err.name === 'AbortError';
    res.status(timedOut ? 504 : 500).json({
      error: timedOut ? 'Execution timed out (30 seconds)' : 'Could not reach the code runner. Try again in a moment.',
    });
  } finally {
    clearTimeout(timer);
  }
});

module.exports = router;
