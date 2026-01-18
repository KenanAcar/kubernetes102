const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const path = require('path');
const cors = require('cors');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    }
});

const PORT = process.env.PORT || 80;

// Middleware to count requests
let requestCount = 0;
app.use((req, res, next) => {
    if (req.path === '/' || req.path === '/index.html') {
        requestCount++;
    }
    next();
});

// Metrics endpoint for HPA
app.get('/metrics', (req, res) => {
    res.set('Content-Type', 'text/plain');
    res.send(`# HELP active_users Number of estimated active users\n# TYPE active_users gauge\nactive_users ${activeUsers}\n`);
});

// Serve static files from the Angular app build
app.use(express.static(path.join(__dirname, 'dist/daily-quotes/browser')));



app.get(/.*/, (req, res) => {
    res.sendFile(path.join(__dirname, 'dist/daily-quotes/browser/index.html'));
});

// Real-time stats logic
let activeUsers = 0;
let forcedUserCount = null; // Override for manual testing

// Manual load control endpoint
app.get('/set-load/:count', (req, res) => {
    forcedUserCount = parseInt(req.params.count);
    if (isNaN(forcedUserCount) || forcedUserCount < 0) {
        forcedUserCount = null; // Reset
        res.send('Load reset to auto.');
    } else {
        res.send(`Load manually set to ${forcedUserCount} active users.`);
    }
});

setInterval(() => {
    if (forcedUserCount !== null) {
        activeUsers = forcedUserCount;
    } else {
        // Simple estimation: 1 user ~= 1 request per second (very rough)
        // Smoothing factor
        activeUsers = Math.ceil(requestCount * 0.5 + activeUsers * 0.5);
    }

    io.emit('stats', {
        activeUsers: activeUsers,
        requestsPerSecond: requestCount
    });

    requestCount = 0; // Reset for next second
}, 1000);

io.on('connection', (socket) => {
    console.log('New client connected');
    socket.on('disconnect', () => {
        console.log('Client disconnected');
    });
});

server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
