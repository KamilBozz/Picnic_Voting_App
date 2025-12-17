require('dotenv').config();
const express = require("express");
const cookieSession = require("cookie-session");
const WebSocket = require('ws');

const db = require('./pass_db.js');
db.users_init_fixed()
db.vote_init_random(5);     // you COULD change this, but you could also leave it alone?

const app = express();

const PORT = 8000;
app.use(express.static("static"))
app.set('view engine', 'ejs')
app.use(cookieSession({ name: 'session', keys: [process.env.SESSION_KEY] }))

const apiRouter = require("./routers/api")
app.use('/api/v1', apiRouter);

// app.listen(PORT, () => console.log(`server should be running at http://localhost:${PORT}/`))

const server = app.listen(PORT, () => console.log(`server should be running at http://localhost:${PORT}/`))
const wss = new WebSocket.Server({ server });
const clients = new Set();

wss.on('connection', (ws) => {
  clients.add(ws);
  
  ws.on('close', () => {
    clients.delete(ws);
  });

  ws.on('error', (error) => {
    console.error('WebSocket error:', error);
  });
});

function broadcastVoteUpdate() {
  const message = JSON.stringify({ type: 'voteUpdate' });
  clients.forEach((client, index) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(message);
    } else {
      console.log(`Client ${index} is not in OPEN state`);
    }
  });
}

global.broadcastVoteUpdate = broadcastVoteUpdate;