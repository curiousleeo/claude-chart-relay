import { WebSocketServer } from "ws";

const PORT = process.env.PORT || 8765;
const wss = new WebSocketServer({ port: PORT });
const clients = new Set();

wss.on("connection", (ws) => {
  clients.add(ws);
  process.stdout.write(`[relay] client connected — total: ${clients.size}\n`);

  ws.on("message", (data) => {
    // Broadcast to all other connected clients
    for (const client of clients) {
      if (client !== ws && client.readyState === 1) {
        client.send(data.toString());
      }
    }
  });

  ws.on("close", () => {
    clients.delete(ws);
    process.stdout.write(`[relay] client disconnected — total: ${clients.size}\n`);
  });

  ws.on("error", () => clients.delete(ws));
});

process.stdout.write(`[relay] WebSocket relay running on port ${PORT}\n`);
