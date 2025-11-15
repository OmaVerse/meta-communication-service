const { Server: SocketIOServer } = require("socket.io");
const { sendTypingEvent } = require("./controllers/whatsappMeta/typing");

let io;

const setupWebSocket = (server) => {
  io = new SocketIOServer(server, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"],
    },
  });

  io.on("connection", (socket) => {
    console.log(`Socket connected: ${socket.id}`);

    socket.on("typing", async (data) => {
      try {
        console.log(`Typing event received from ${socket.id}:`, data);

        if (data?.id) {
          await sendTypingEvent(data.id);
        } else {
          console.warn("Typing event received without message ID");
        }
      } catch (err) {
        console.error("Error handling typing event:", err.message);
      }
    });

    // Example listener for broadcasting
    socket.on("broadcast-event", (data) => {
      console.log(`Broadcasting from ${socket.id}:`, data);
      socket.broadcast.emit("broadcast-event", data);
    });

    socket.on("disconnect", () => {
      console.log(`Socket disconnected: ${socket.id}`);
    });
  });
};

const emitEvent = (event, data) => {
  console.log(`Emitting event: ${event}`, data);
  if (io) {
    io.emit(event, data);
    console.log("Socket event emitted");
  }
};

const broadcastEvent = (socketId, event, data) => {
  console.log(`Broadcasting event: ${event} from socket: ${socketId}`);
  const socket = io.sockets.sockets.get(socketId);
  if (socket) {
    socket.broadcast.emit(event, data);
    console.log("Socket event broadcasted");
  } else {
    console.warn(`Socket not found: ${socketId}`);
  }
};

module.exports = {
  setupWebSocket,
  emitEvent,
  broadcastEvent,
};
