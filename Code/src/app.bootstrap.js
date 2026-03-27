import express from "express";
import { PORT } from "../config/config.service.js";
import { authRouter, messageRouter, userRouter } from "./module/index.js";
import { globalErrorHandling } from "./common/index.js";
import { checkConnection, connectDB } from "./DB/index.js";
import cors from "cors";
import { resolve } from "node:path";
import helmet from "helmet";

async function bootstrap() {
  const app = express();

  const whiteList = {
    origin: "http://localhost:5173", // اللينك بتاع الـ React بتاعك
    credentials: true,
    methods: ["GET", "POST", "PATCH", "DELETE", "PUT"],
    allowedHeaders: ["Content-Type", "Authorization"],
  };

  app.use(cors(whiteList), helmet(), express.json());
  app.use("/uploads", express.static(resolve("../uploads/")));

  app.set("trust proxy", true);

  //DB
  await connectDB();
  await checkConnection();

  // Application Routing
  app.use("/auth", authRouter);
  app.use("/user", userRouter);
  app.use("/message", messageRouter);

  app.use(globalErrorHandling);

  app.get("/", async (req, res) => {
    
    res.send("Hello World");
  });
  app.listen(PORT, () => console.log(`Example app listening on PORT ${PORT}!`));
}

export default bootstrap;
