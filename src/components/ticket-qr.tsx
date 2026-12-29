/** A ticket's QR code, drawn as SVG (no image file, no external service). Encodes only the ticket code. */
import { useMemo } from "react";
import { qrDarkCells } from "@/lib/news/ticket-qr";

export function TicketQr({ code, size = 160 }: { code: string; size?: number }) {
  const { dim, cells } = useMemo(() => {
    const q = qrDarkCells(code);
    return { dim: q.size, cells: q.cells };
  }, [code]);
  return (
    <svg role="img" aria-label={`QR code for ticket ${code}`} width={size} height={size} viewBox={`0 0 ${dim} ${dim}`} shapeRendering="crispEdges" className="rounded-lg bg-white">
      <rect width={dim} height={dim} fill="#fff" />
      {cells.map(([x, y]) => (
        <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill="#0f172a" />
      ))}
    </svg>
  );
}
