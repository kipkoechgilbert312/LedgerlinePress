// Prints the QR matrix for a ticket code as JSON, for scripts/verify-ticket-qr.py.
import { qrMatrix } from "../src/lib/news/ticket-qr.ts";

const text = process.argv[2] || "";
const rows = qrMatrix(text).map((r) => r.map((x) => (x ? 1 : 0)));
process.stdout.write(JSON.stringify({ text, rows }));
