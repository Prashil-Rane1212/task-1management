import "dotenv/config";
import express from "express";
import { resolve } from "node:path";
import { apiRouter } from "./routes.js";
import { pool } from "./db/client.js";
import { seedTeam } from "./db/seed.js";

const app = express();
app.use(express.json());
app.use("/api", apiRouter);
const clientBuild = resolve(process.cwd(), "dist/client");
app.use(express.static(clientBuild));
app.use((req, res, next) => {
  if (req.path.startsWith("/api/")) return next();
  return res.sendFile(resolve(clientBuild, "index.html"), (error) => {
    if (error) next(error);
  });
});
app.use((req, res) => res.status(404).json({ error: { code: "NOT_FOUND", message: `Route ${req.method} ${req.path} not found` } }));
app.use((error: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  void _next;
  console.error(error);
  res.status(500).json({ error: { code: "INTERNAL_ERROR", message: "An unexpected error occurred" } });
});

const port = Number(process.env.PORT ?? 3001);
await seedTeam();
const server = app.listen(port, () => console.log(`Task board API listening on http://localhost:${port}`));

for (const signal of ["SIGINT", "SIGTERM"] as const) {
  process.on(signal, () => server.close(async () => {
    await pool.end();
    process.exit(0);
  }));
}
