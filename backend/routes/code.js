const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');
const { execFile } = require('child_process');
const crypto = require('crypto');
const os = require('os');
const { authenticate } = require('../middleware/authenticate');

const MAX_OUTPUT_SIZE = 64 * 1024; // 64KB

const TIMEOUTS = {
  python: 10000,
  javascript: 10000,
  typescript: 15000,
  java: 30000,
  cpp: 30000,
};

const PROCESS_LIMIT = 64;    // max processes (ulimit -u)
const VM_LIMIT_KB = 1048576; // 1GB virtual memory for ulimit -v (Python/C++ only)

const NVM_PATH = process.env.NVM_PATH || '/home/maldinii/.nvm';

const BRWRAP_FLAGS = [
  '--unshare-net',
  '--unshare-pid',
  '--unshare-ipc',
  '--unshare-uts',
  '--proc', '/proc',
  '--dev', '/dev',
  '--ro-bind', '/usr', '/usr',
  '--ro-bind', '/lib', '/lib',
  '--ro-bind', '/lib64', '/lib64',
  '--ro-bind', '/etc/alternatives', '/etc/alternatives',
  '--ro-bind-try', '/etc/ld.so.cache', '/etc/ld.so.cache',
  '--ro-bind-try', '/etc/ld.so.conf', '/etc/ld.so.conf',
  '--ro-bind-try', '/etc/ld.so.conf.d', '/etc/ld.so.conf.d',
  '--ro-bind', NVM_PATH, NVM_PATH,
  '--chdir', '/tmp',
  '--die-with-parent',
  '--setenv', 'PATH', `${NVM_PATH}/versions/node/v24.11.1/bin:/usr/local/bin:/usr/bin`,
  '--setenv', 'HOME', '/tmp',
  '--setenv', 'TERM', 'dumb',
];

const ULIMIT_PREFIX = `ulimit -u ${PROCESS_LIMIT} &&`;
const VM_PREFIX = `ulimit -v ${VM_LIMIT_KB} &&`;

router.post('/run', authenticate, async (req, res) => {
    const { language, code } = req.body;

    if (typeof code !== 'string') return res.status(400).json({ error: "Invalid code" });
    if (!code.trim()) return res.status(400).json({ error: "No code provided" });

    const id = crypto.randomUUID();
    const tempDir = path.join(os.tmpdir(), id);
    const timeout = TIMEOUTS[language] || 10000;

    try {
        fs.mkdirSync(tempDir, { recursive: true });

        let command;

        if (language === 'python') {
            fs.writeFileSync(path.join(tempDir, 'script.py'), code);
            command = `${VM_PREFIX} ${ULIMIT_PREFIX} python3 script.py`;
        } else if (language === 'javascript') {
            fs.writeFileSync(path.join(tempDir, 'script.js'), code);
            command = `${ULIMIT_PREFIX} node --max-old-space-size=256 script.js`;
        } else if (language === 'typescript') {
            fs.writeFileSync(path.join(tempDir, 'script.ts'), code);
            command = `${ULIMIT_PREFIX} tsx --max-old-space-size=256 script.ts`;
        } else if (language === 'java') {
            const classNameMatch = code.match(/public\s+class\s+(\w+)/);
            const className = classNameMatch ? classNameMatch[1] : 'Main';
            fs.writeFileSync(path.join(tempDir, `${className}.java`), code);
            command = `${ULIMIT_PREFIX} javac ${className}.java && java -Xmx256m ${className}`;
        } else if (language === 'cpp') {
            fs.writeFileSync(path.join(tempDir, 'main.cpp'), code);
            command = `${VM_PREFIX} ${ULIMIT_PREFIX} g++ main.cpp -o main && ./main`;
        } else {
            fs.rmSync(tempDir, { recursive: true, force: true });
            return res.status(400).json({ error: "Unsupported language" });
        }

        execFile('bwrap', [...BRWRAP_FLAGS, '--bind', tempDir, '/tmp', 'bash', '-c', command], {
            timeout,
            maxBuffer: MAX_OUTPUT_SIZE,
            killSignal: 'SIGKILL',
        }, (error, stdout, stderr) => {
            try {
                fs.rmSync(tempDir, { recursive: true, force: true });
            } catch (e) {}

            const output = stdout ? stdout.slice(0, MAX_OUTPUT_SIZE) : '';
            const errOutput = stderr ? stderr.slice(0, MAX_OUTPUT_SIZE) : '';

            if (error) {
                if (error.killed) {
                    return res.json({ output, error: "Execution timed out\n" + (errOutput || "") });
                }
                return res.json({ output, error: errOutput || error.message });
            }
            res.json({ output, error: errOutput || null });
        });
    } catch (err) {
        try {
            fs.rmSync(tempDir, { recursive: true, force: true });
        } catch (e) {}
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
