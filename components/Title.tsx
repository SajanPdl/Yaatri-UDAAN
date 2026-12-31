import type { CSSProperties } from "react";

/** The mountain scene from the opening, still. `y` is how far down the scene to look, `zoom` how close. */
export function Scene({ x = 50, y = 33, zoom = 1.15 }: { x?: number; y?: number; zoom?: number }) {
  return <span aria-hidden className="scene" style={{ width: `${zoom * 100}%`, left: `${-(zoom - 1) * x}%`, transform: `translateY(-${y}%)` }} />;
}

/** A page title that opens around a window onto the mountains, like the name on the first screen. */
export function Title({ a, b, x, y, zoom, window: open = true }: { a: string; b?: string; x?: number; y?: number; zoom?: number; window?: boolean }) {
  const longest = Math.max(...`${a} ${b ?? ""}`.split(/\s+/).map((w) => w.length));
  return (
    <h1 className="title" style={{ "--longest": longest } as CSSProperties}>
      <span>{a}{b && " "}</span>
      {open && <span aria-hidden className="window"><Scene x={x} y={y} zoom={zoom} /></span>}
      {b && <span>{b}</span>}
    </h1>
  );
}
