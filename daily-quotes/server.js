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

// Serve static files from the Angular app build
app.use(express.static(path.join(__dirname, 'dist/daily-quotes/browser')));

// Handle SPA routing
app.get(/.*/, (req, res) => {
    res.sendFile(path.join(__dirname, 'dist/daily-quotes/browser/index.html'));
});

// Real-time stats logic
let activeUsers = 0;
// We estimate active users based on requests in the last few seconds
// Since our simulation sends repeated requests, we can treat RPS as a proxy for load
// For a real user, they might make 1 request every few seconds. 
// For the simulation, it's tight loops. 
// Let's just broadcast the raw RPS (Requests Per Second) as "Traffic Intensity"
// and a smoothed "Estimated Users"

setInterval(() => {
    // Simple estimation: 1 user ~= 1 request per second (very rough)
    // Smoothing factor
    activeUsers = Math.ceil(requestCount * 0.5 + activeUsers * 0.5);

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
