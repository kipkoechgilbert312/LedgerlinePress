/**
 * QR codes for tickets. The encoder is vendored from qrcode-terminal (MIT, Kazuhiko Arase)
 * in src/lib/vendor/qrcode. Its output was checked with an independent decoder (OpenCV).
 * The QR contains only the ticket code, never a link or personal data.
 */
import QRCode from "../vendor/qrcode/index.mjs";
import ECL from "../vendor/qrcode/QRErrorCorrectLevel.mjs";

export const QUIET_ZONE = 4;

/** Dark modules of the QR code for `text` (true = dark). Error correction M, the smallest version that fits. */
export function qrMatrix(text: string): boolean[][] {
  if (!text || text.length > 120) throw new Error("QR content must be between 1 and 120 characters.");
  const q = new QRCode(-1, ECL.M);
  q.addData(text);
  q.make();
  const n = q.getModuleCount();
  const rows: boolean[][] = [];
  for (let r = 0; r < n; r++) {
    const row: boolean[] = [];
    for (let c = 0; c < n; c++) row.push(q.isDark(r, c));
    rows.push(row);
  }
  return rows;
}

/** The coordinates of dark modules, with the quiet zone included, for drawing. */
export function qrDarkCells(text: string): { size: number; cells: [number, number][] } {
  const m = qrMatrix(text);
  const size = m.length + QUIET_ZONE * 2;
  const cells: [number, number][] = [];
  m.forEach((row, r) => row.forEach((dark, c) => {
    if (dark) cells.push([c + QUIET_ZONE, r + QUIET_ZONE]);
  }));
  return { size, cells };
}
