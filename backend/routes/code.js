const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');
const crypto = require('crypto');
const os = require('os');
const { authenticate } = require('../middleware/authenticate');

const MAX_OUTPUT_SIZE = 64 * 1024; // 64KB

const TIMEOUTS = {
  python: 10000,
  javascript: 10000,
  typescript: 10000,
  java: 30000,
  cpp: 30000,
};

router.post('/run', authenticate, async (req, res) => {
    const { language, code } = req.body;

    if (typeof code !== 'string') return res.status(400).json({ error: "Invalid code" });
    if (!code.trim()) return res.status(400).json({ error: "No code provided" });

    const id = crypto.randomUUID();
    const tempDir = path.join(os.tmpdir(), id);

    let command = '';
    const timeout = TIMEOUTS[language] || 10000;

    try {
        fs.mkdirSync(tempDir, { recursive: true });

        if (language === 'python') {
            const filePath = path.join(tempDir, 'script.py');
            fs.writeFileSync(filePath, code);
            command = `python3 ${filePath}`;
        } else if (language === 'javascript' || language === 'typescript') {
            const ext = language === 'typescript' ? 'ts' : 'js';
            const filePath = path.join(tempDir, `script.${ext}`);
            fs.writeFileSync(filePath, code);
            command = `node ${filePath}`;
        } else if (language === 'java') {
            const classNameMatch = code.match(/public\s+class\s+(\w+)/);
            const className = classNameMatch ? classNameMatch[1] : 'Main';
            const filePath = path.join(tempDir, `${className}.java`);
            fs.writeFileSync(filePath, code);
            command = `cd ${tempDir} && javac ${className}.java && java ${className}`;
        } else if (language === 'cpp') {
            const filePath = path.join(tempDir, 'main.cpp');
            fs.writeFileSync(filePath, code);
            command = `cd ${tempDir} && g++ main.cpp -o main && ./main`;
        } else {
            fs.rmSync(tempDir, { recursive: true, force: true });
            return res.status(400).json({ error: "Unsupported language" });
        }

        exec(command, { timeout }, (error, stdout, stderr) => {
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
