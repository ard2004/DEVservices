const express = require('express');
const { exec } = require('child_process');

const PORT = process.env.PORT || 3000;
// const TOKEN = process.env.SHUTDOWN_TOKEN;   // required
const TOKEN = "code so ja";   // required
const SHUT_CMD = 'shutdown /s /t 60 /c "remote shutdown execute..."'; // optional

const app = express();

app.get('/shut-down', (req, res) => {
    const authHeader = req.get('authorization');
    const provided = authHeader ? authHeader.replace(/^Bearer\s+/i, '') : (req.query.token || '');
    console.log("auth header",provided)
    if (!TOKEN || provided !== TOKEN) {
        res.status(403).type('text/plain').send('Forbidden');
        return;
    }

    res.status(200).type('text/plain').send('Shutting down...');

    if (SHUT_CMD) {
        exec(SHUT_CMD, (err, stdout, stderr) => {
            if (err) console.error('Shutdown command error:', err);
            if (stdout) console.log(stdout);
            if (stderr) console.error(stderr);
            setTimeout(() => process.exit(0), 1000);
        });
    } else {
        // graceful shutdown of the HTTP server, then exit
        server.close(() => process.exit(0));
        // fallback force-exit if close hangs
        setTimeout(() => process.exit(0), 5000);
    }
});

const server = app.listen(PORT, () => {
    console.log(`Server listening on http://localhost:${PORT}`);
    if (!TOKEN) console.warn('SHUTDOWN_TOKEN not set — shutdown endpoint is disabled until a token is configured.');
});
