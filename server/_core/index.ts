import "dotenv/config";
process.env.NODE_ENV = process.env.NODE_ENV || "development";

process.on("unhandledRejection", (reason, promise) => {
  console.warn("[server warning] Unhandled Rejection at:", promise, "reason:", reason);
});
process.on("uncaughtException", (err) => {
  console.error("[server error] Uncaught Exception:", err);
});

import { createServer } from "http";
import { attachErrorHandler, createApiApp } from "./app";
import { serveStatic, setupVite } from "./vite";

function listenWithFallback(
  httpServer: ReturnType<typeof createServer>,
  startPort: number,
  maxTries: number = 20
): Promise<number> {
  return new Promise((resolve, reject) => {
    let currentPort = startPort;
    const onError = (err: NodeJS.ErrnoException) => {
      if (err.code === "EADDRINUSE" && currentPort < startPort + maxTries) {
        currentPort++;
        httpServer.listen(currentPort);
      } else {
        httpServer.removeListener("error", onError);
        reject(err);
      }
    };
    httpServer.on("error", onError);
    httpServer.listen(currentPort, () => {
      httpServer.removeListener("error", onError);
      resolve(currentPort);
    });
  });
}

async function startServer() {
  const app = createApiApp();
  const server = createServer(app);

  // development mode uses Vite, production mode uses static files
  if (process.env.NODE_ENV === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  attachErrorHandler(app);

  const preferredPort = parseInt(process.env.PORT || "3000");
  const port = await listenWithFallback(server, preferredPort);

  if (port !== preferredPort) {
    // eslint-disable-next-line no-console
    console.log(`Port ${preferredPort} is busy, using port ${port} instead`);
  }

  // eslint-disable-next-line no-console
  console.log(`Server running on http://localhost:${port}/`);
}

startServer().catch(err => {
  // eslint-disable-next-line no-console
  console.error("Fatal: failed to start server", err);
  process.exit(1);
});
