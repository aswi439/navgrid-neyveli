import express, { type Express } from "express";
import helmet from "helmet";
import cors from "cors";
import rateLimit from "express-rate-limit";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { registerOAuthRoutes } from "./oauth";
import { registerStorageProxy } from "./storageProxy";
import { appRouter } from "../routers";
import { createContext } from "./context";
import { ENV } from "./env";
import { registerVoiceRoutes } from "./voice";

/**
 * Builds the Express API application without binding a port or mounting
 * Vite dev middleware, allowing both local Node execution and Vercel
 * serverless functions (`api/index.ts`) to share the exact same backend.
 */
export function createApiApp(): Express {
  const app = express();

  // Behind a reverse proxy (Vercel / nginx / cloud load balancer) — needed so
  // req.protocol, secure cookies, and rate-limiter IP detection work correctly.
  app.set("trust proxy", 1);

  // --- Security headers ---------------------------------------------------
  app.use(
    helmet({
      crossOriginEmbedderPolicy: false,
      contentSecurityPolicy: ENV.isProduction
        ? {
            useDefaults: true,
            directives: {
              "default-src": ["'self'"],
              "script-src": ["'self'", "'wasm-unsafe-eval'"],
              // Tailwind / shadcn require inline styles at runtime.
              "style-src": ["'self'", "'unsafe-inline'", "https:"],
              "img-src": ["'self'", "data:", "blob:", "https:"],
              "font-src": ["'self'", "data:", "https:"],
              "connect-src": ["'self'", "https:", "wss:"],
              "frame-ancestors": ["'self'"],
              "object-src": ["'none'"],
              "base-uri": ["'self'"],
              "form-action": ["'self'"],
              "upgrade-insecure-requests": [],
            },
          }
        : false, // disabled in dev so Vite HMR works
      hsts: ENV.isProduction
        ? { maxAge: 63072000, includeSubDomains: true, preload: true }
        : false,
    })
  );

  // Strip the Express fingerprint header.
  app.disable("x-powered-by");

  // --- CORS ---------------------------------------------------------------
  // Allow same-origin POST/fetch requests (browsers send Origin on same-origin
  // POSTs) as well as any explicitly allowed CORS_ALLOWED_ORIGINS.
  app.use(
    cors((req, callback) => {
      const origin = req.headers.origin;
      if (!ENV.isProduction || !origin) {
        return callback(null, { origin: true, credentials: true });
      }
      if (ENV.corsAllowedOrigins.includes(origin)) {
        return callback(null, { origin: true, credentials: true });
      }
      try {
        const originHost = new URL(origin).host;
        const reqHost = req.headers["x-forwarded-host"] || req.headers.host;
        if (reqHost && originHost === reqHost) {
          return callback(null, { origin: true, credentials: true });
        }
      } catch {
        // Invalid origin URL falls through to rejection.
      }
      return callback(new Error(`CORS: origin ${origin} not allowed`));
    })
  );

  // --- Rate limiting ------------------------------------------------------
  const globalLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 1000, // 1000 requests / 15 min / IP
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: "Too many requests, please try again later." },
  });
  app.use(globalLimiter);

  const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: "Too many auth requests, please try again later." },
  });
  app.use("/api/oauth", authLimiter);
  app.use("/auth", authLimiter);

  // --- Body parsers -------------------------------------------------------
  app.use(express.json({ limit: "1mb" }));
  app.use(express.urlencoded({ limit: "1mb", extended: true }));

  registerStorageProxy(app);
  registerOAuthRoutes(app);
  registerVoiceRoutes(app);

  // tRPC API
  app.use(
    "/api/trpc",
    createExpressMiddleware({
      router: appRouter,
      createContext,
    })
  );

  // Basic health check (no sensitive data leaked).
  app.get("/healthz", (_req, res) => {
    res.json({ status: "ok" });
  });
  app.get("/api/healthz", (_req, res) => {
    res.json({ status: "ok" });
  });

  return app;
}

/**
 * Registers the terminal Express error middleware after all routes/static
 * handlers have been attached.
 */
export function attachErrorHandler(app: Express): void {
  app.use(
    (
      err: Error,
      _req: express.Request,
      res: express.Response,
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      _next: express.NextFunction
    ) => {
      // eslint-disable-next-line no-console
      console.error("[server error]", err);
      if (res.headersSent) return;
      res.status(500).json({
        error: ENV.isProduction ? "Internal Server Error" : err.message,
      });
    }
  );
}
