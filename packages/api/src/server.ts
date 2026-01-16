import express from "express";
import http from "http";
import { Server } from "socket.io";
import cors from "cors";
import dotenv from "dotenv";
import { prisma } from "@bank/db";
import logger from "./logger";

dotenv.config();

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: process.env.FRONTEND_URL || "*",
    methods: ["GET", "POST"],
    credentials: true,
  },
  path: "/socket",
});

app.use(cors({
  origin: process.env.FRONTEND_URL || "*",
  credentials: true,
}));
app.use(express.json());

app.get("/health", (req, res) => {
  res.json({ status: "ok", bank: "Space X. KB Private Bank" });
});

import authRoutes from "./routes/auth";
import bankingRoutes from "./routes/banking";
import adminRoutes from "./routes/admin";

app.use("/api/auth", authRoutes);
app.use("/api", bankingRoutes);
app.use("/api/admin", adminRoutes);

// Socket.io logic
io.on("connection", (socket) => {
  logger.info("New secure connection established");

  socket.on("join", (userId) => {
    socket.join(userId);
  });
});

const PORT = process.env.PORT || 8080;
server.listen(PORT, () => {
  logger.info(`Institutional API listening on port ${PORT}`);
});

export { io };
