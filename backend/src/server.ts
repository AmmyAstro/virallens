import app from "./app";
import { env } from "./config/env";
import { prisma } from "./lib/prisma";

async function startServer() {
  try {
    await prisma.$connect();

    console.log("PostgreSQL connected successfully");

    const server = app.listen(env.PORT, "0.0.0.0", () => {
      console.log(
        `ViralLens backend running on port ${env.PORT}`
      );
    });

    const shutdown = async () => {
      console.log("Shutting down server...");

      server.close(async () => {
        await prisma.$disconnect();
        console.log("Database disconnected");
        process.exit(0);
      });
    };

    process.on("SIGINT", shutdown);
    process.on("SIGTERM", shutdown);
  } catch (error) {
    console.error("Failed to start backend:", error);
    await prisma.$disconnect();
    process.exit(1);
  }
}

startServer();