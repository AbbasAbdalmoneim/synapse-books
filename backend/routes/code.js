const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');
const crypto = require('crypto');
const os = require('os');

router.post('/run', async (req, res) => {
    const { language, code } = req.body;
    
    if (!code) return res.status(400).json({ error: "No code provided" });
    
    const id = crypto.randomUUID();
    const tempDir = path.join(os.tmpdir(), id);
    fs.mkdirSync(tempDir);
    
    let command = '';
    
    try {
        if (language === 'python') {
            const filePath = path.join(tempDir, 'script.py');
            fs.writeFileSync(filePath, code);
            command = `python3 ${filePath}`;
        } else if (language === 'java') {
            const filePath = path.join(tempDir, 'Main.java');
            fs.writeFileSync(filePath, code);
            command = `cd ${tempDir} && javac Main.java && java Main`;
        } else if (language === 'cpp') {
            const filePath = path.join(tempDir, 'main.cpp');
            fs.writeFileSync(filePath, code);
            command = `cd ${tempDir} && g++ main.cpp -o main && ./main`;
        } else {
            fs.rmSync(tempDir, { recursive: true, force: true });
            return res.status(400).json({ error: "Unsupported language" });
        }
        
        exec(command, { timeout: 5000 }, (error, stdout, stderr) => {
            // cleanup
            try {
                fs.rmSync(tempDir, { recursive: true, force: true });
            } catch (e) {}
            
            if (error) {
                if (error.killed) {
                    return res.json({ output: stdout, error: "Execution timed out\n" + (stderr || "") });
                }
                return res.json({ output: stdout, error: stderr || error.message });
            }
            res.json({ output: stdout, error: stderr });
        });
    } catch (err) {
        try {
            fs.rmSync(tempDir, { recursive: true, force: true });
        } catch (e) {}
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
