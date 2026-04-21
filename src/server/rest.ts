import { httpLogger } from "$middlewares/httpMiddleware";
import { PrismaInstance } from "$pkg/prisma";
import routes from "$routes/index";
import cors from "cors";
import express from "express";

export default function createRestServer() {
  let corsOptions: cors.CorsOptions = {}

  if (process.env.ALLOWED_ORIGINS && process.env.ALLOWED_ORIGINS !== "*") {
    const allowedOrigins = process.env.ALLOWED_ORIGINS.split(",")
    corsOptions.origin = allowedOrigins
  }

  const app = express();
  app.use(cors(corsOptions));
  app.use(express.json());
  app.use(httpLogger);
  app.use("/", routes);

  PrismaInstance.getInstance()

  return app;
}
