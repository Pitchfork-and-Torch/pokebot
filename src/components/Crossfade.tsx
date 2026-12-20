import { useEffect, useRef, useState, type ReactNode } from "react";

interface Layer {
  uid: number;
  k: string;
  node: ReactNode;
  on: boolean;
}

export function Crossfade({
  k,
  children,
  slim,
}: {
  k: string;
  children: ReactNode;
  slim?: boolean;
}) {
  const uid = useRef(0);
  const lastK = useRef(k);
  const [layers, setLayers] = useState<Layer[]>([{ uid: 0, k, node: children, on: true }]);

  useEffect(() => {
    if (k !== lastK.current) return;
    setLayers((prev) => {
      const top = prev[prev.length - 1];
      if (!top) return prev;
      return [...prev.slice(0, -1), { ...top, node: children }];
    });
  }, [k, children]);

  // The incoming layer fades in with a CSS animation, so a swap never depends on a second render landing in time.
  useEffect(() => {
    if (k === lastK.current) return;
    lastK.current = k;
    uid.current += 1;
    const id = uid.current;
    setLayers((prev) => [...prev.map((l) => ({ ...l, on: false })), { uid: id, k, node: children, on: true }].slice(-2));
    const prune = window.setTimeout(() => {
      setLayers((prev) => prev.filter((l) => l.on));
    }, 420);
    return () => window.clearTimeout(prune);
    // Keyed on k alone: a new child under the same key updates in place above.
  }, [k]);

  return (
    <div className={`crossfade ${slim ? "slim" : ""}`}>
      {layers.map((l) => (
        <div key={l.uid} className={l.on ? "crossfade-in" : "crossfade-out"} aria-hidden={!l.on}>
          {l.node}
        </div>
      ))}
    </div>
  );
}
