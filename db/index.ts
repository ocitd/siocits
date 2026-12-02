import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error("DATABASE_URL belum diatur. Tambahkan di .env.local sebelum memakai database.");
}

export const db = drizzle({ client: neon(databaseUrl), schema });
