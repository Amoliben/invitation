/** PostgreSQL connection pool + small query helpers. */
import pg from "pg";
import { config } from "../config.ts";

// Return BIGINT (e.g. file sizes, SUM results) as JS numbers instead of strings.
pg.types.setTypeParser(pg.types.builtins.INT8, (v) => Number(v));

export const pool = new pg.Pool({
  connectionString: config.databaseUrl,
  max: 10,
  idleTimeoutMillis: 30_000,
});

pool.on("error", (err) => console.error("[db] idle client error", err));

export type Row = Record<string, unknown>;

/** Run a query, return all rows. Use $1, $2… placeholders. */
export async function many<T = Row>(sql: string, params: unknown[] = []): Promise<T[]> {
  return (await pool.query(sql, params)).rows as T[];
}

/** Run a query, return the first row (or undefined). */
export async function one<T = Row>(sql: string, params: unknown[] = []): Promise<T | undefined> {
  return (await pool.query(sql, params)).rows[0] as T | undefined;
}

/** Run a statement, return the number of affected rows. */
export async function exec(sql: string, params: unknown[] = []): Promise<number> {
  return (await pool.query(sql, params)).rowCount ?? 0;
}

/** Run `fn` inside a transaction; rolls back on error. */
export async function transaction<T>(fn: (client: pg.PoolClient) => Promise<T>): Promise<T> {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const result = await fn(client);
    await client.query("COMMIT");
    return result;
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}
