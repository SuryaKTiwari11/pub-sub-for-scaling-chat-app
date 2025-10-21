import http from "http";
import dotenv from "dotenv";
import SocketService from "./services/socket.js";
dotenv.config();
const PORT = process.env.PORT || 8000;
async function init() {
  const socketService = new SocketService();
  const httpServer = http.createServer();
  socketService.io.attach(httpServer);
  httpServer.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });
  socketService.initListeners();
}
init();
