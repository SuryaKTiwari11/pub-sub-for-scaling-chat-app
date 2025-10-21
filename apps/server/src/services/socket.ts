import { Server, Socket } from "socket.io";
import { Redis } from "ioredis";

class SocketService {
  private _io: Server;
  private _pub: Redis;
  private _sub: Redis;

  constructor() {
    console.log("SocketService initialized");
    this._io = new Server({
      cors: {
        allowedHeaders: ["*"],
        origin: "*",
      },
    });

    // Initialize Redis clients
    this._pub = new Redis({
      host: "localhost",
      port: 6379,
    });
    this._sub = new Redis({
      host: "localhost",
      port: 6379,
    });

    // Subscribe to messages channel
    this._sub.subscribe("MESSAGES");
    console.log("Redis clients connected and subscribed");
  }

  get io() {
    return this._io;
  }
  public initListeners() {
    const io = this._io;
    console.log("Socket.IO listeners initialized");

    // Listen to Redis messages and broadcast to ALL clients on THIS server
    // This allows multiple server instances to share messages
    this._sub.on("message", (channel: string, message: string) => {
      if (channel === "MESSAGES") {
        console.log(`Broadcasting from Redis: ${message}`);
        // Broadcast to ALL clients connected to this server instance
        io.emit("event:message", { message });
      }
    });

    io.on("connection", (socket: Socket) => {
      console.log(`Client connected: ${socket.id}`);

      socket.on("event:message", async ({ message }: { message: string }) => {
        console.log(`Message from ${socket.id}: ${message}`);

        // Publish to Redis - this will be received by ALL server instances
        await this._pub.publish("MESSAGES", message);
      });

      socket.on("disconnect", () => {
        console.log(`Client disconnected: ${socket.id}`);
      });
    });
  }
}
export default SocketService;
