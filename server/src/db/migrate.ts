import "dotenv/config";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { db, pool } from "./client.js";

try {
  await migrate(db, { migrationsFolder: "server/src/db/migrations" });
  console.log("Database migrations applied");
} finally {
  await pool.end();
}
