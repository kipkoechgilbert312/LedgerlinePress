/**
 * Request-safe Postgres access for Cloudflare Workers (server-only).
 *
 * WHY THIS EXISTS
 * A module-level `new Pool()` from @neondatabase/serverless keeps WebSocket
 * connections open between requests. Cloudflare Workers forbid reusing an I/O
 * object created in one request from another request ("Cannot perform I/O on
 * behalf of a different request"), so after the first request the shared pool
 * HANGS. Every session lookup (`/api/auth/get-session`) then never answers and
 * the browser sits forever on "Opening your dashboard…", and refreshing throws
 * random errors across the site.
 *
 * HOW IT WORKS
 * - Plain statements go over Neon's stateless HTTP (fetch) driver: no sockets,
 *   nothing to leak between requests.
 * - Transactions (BEGIN … COMMIT) open one short-lived WebSocket client that is
 *   closed when released.
 * On Node (pm2/VPS) a normal long-lived Pool is still used.
 */
import { Client, Pool, neon } from "@neondatabase/serverless";

export function isCloudflareWorker(): boolean {
  return (
    typeof navigator !== "undefined" &&
    (navigator as { userAgent?: string }).userAgent === "Cloudflare-Workers"
  );
}

type QueryResult = { rows: any[]; rowCount: number; [k: string]: unknown };

/** Minimal pg-Pool-compatible surface (what db.ts and Kysely/Better Auth call). */
export interface RequestSafePool {
  query(text: string, params?: unknown[]): Promise<QueryResult>;
  connect(): Promise<RequestSafeClient>;
  end(): Promise<void>;
  on(): RequestSafePool;
}

export interface RequestSafeClient {
  query(text: any, params?: unknown[]): Promise<QueryResult>;
  release(): void;
}

function textOf(q: any): { text: string; values?: unknown[] } {
  if (typeof q === "string") return { text: q };
  return { text: String(q?.text ?? ""), values: q?.values };
}

export function createRequestSafePool(connectionString: string): RequestSafePool {
  const http = neon(connectionString, { fullResults: true }) as any;

  const runHttp = async (text: string, params?: unknown[]): Promise<QueryResult> => {
    const res = await http.query(text, params ?? []);
    return { ...res, rows: res.rows ?? [], rowCount: res.rowCount ?? (res.rows?.length ?? 0) };
  };

  const pool: RequestSafePool = {
    query: (text, params) => runHttp(text, params),
    async connect() {
      let ws: Client | null = null;
      let inTx = false;
      return {
        async query(q: any, params?: unknown[]) {
          const { text, values } = textOf(q);
          const p = params ?? values;
          const head = text.trim().toUpperCase();
          if (!inTx && (head === "BEGIN" || head.startsWith("BEGIN ") || head.startsWith("START TRANSACTION"))) {
            ws = new Client(connectionString);
            await ws.connect();
            inTx = true;
          }
          if (inTx && ws) {
            const res: any = await ws.query(text, p as any[]);
            if (head === "COMMIT" || head === "ROLLBACK" || head === "END") {
              inTx = false;
              const c = ws;
              ws = null;
              void c.end().catch(() => {});
            }
            return res;
          }
          return runHttp(text, p);
        },
        release() {
          if (ws) {
            const c = ws;
            ws = null;
            inTx = false;
            void c.end().catch(() => {});
          }
        },
      };
    },
    async end() {},
    on() {
      return pool;
    },
  };
  return pool;
}

/** Pool for this runtime: request-safe on Workers, normal pooled sockets on Node. */
export function createNeonPool(connectionString: string): RequestSafePool | Pool {
  return isCloudflareWorker()
    ? createRequestSafePool(connectionString)
    : new Pool({ connectionString });
}
