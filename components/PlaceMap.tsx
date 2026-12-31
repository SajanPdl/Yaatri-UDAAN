"use client";
import maplibregl from "maplibre-gl";
import { useEffect, useRef, useState } from "react";

export type Pin = { id: string; title: string; lat: number; lng: number; verified: boolean };

/** Shows pins, or lets someone tap to choose a point when onPick is given. */
export function PlaceMap({ pins, active, onSelect, onPick, className }: { pins: Pin[]; active?: string; onSelect?: (id: string) => void; onPick?: (p: { lat: number; lng: number }) => void; className?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const map = useRef<maplibregl.Map | null>(null);
  const cb = useRef({ onSelect, onPick });
  const [problem, setProblem] = useState("");
  useEffect(() => { cb.current = { onSelect, onPick }; });

  useEffect(() => {
    try {
      const m = new maplibregl.Map({ container: box.current!, style: "https://tiles.openfreemap.org/styles/positron", center: [83.96, 28.25], zoom: 10, cooperativeGestures: true });
      m.addControl(new maplibregl.NavigationControl({ showCompass: false }));
      m.on("load", () => setProblem(""));
      m.on("error", () => { if (!m.isStyleLoaded()) setProblem("The map background didn't load. Check your connection."); });
      m.on("click", (e) => cb.current.onPick?.({ lat: +e.lngLat.lat.toFixed(5), lng: +e.lngLat.lng.toFixed(5) }));
      map.current = m;
    } catch {
      setProblem("This browser can't show the map.");
    }
    return () => { map.current?.remove(); map.current = null; };
  }, []);

  useEffect(() => {
    const m = map.current;
    if (!m) return;
    const markers = pins.map((p) => {
      const el = document.createElement("button");
      el.type = "button";
      el.setAttribute("aria-label", p.title);
      el.title = p.title;
      const on = p.id === active;
      el.style.cssText = `width:${on ? 30 : 22}px;height:${on ? 30 : 22}px;border-radius:50%;border:3px solid #fcfbf5;box-shadow:0 0 0 1.5px #2a2d2a;background:${on ? "#e0a81e" : p.verified ? "#264a3c" : "#8d9083"};z-index:${on ? 2 : 1}`;
      el.onclick = (e) => { e.stopPropagation(); cb.current.onSelect?.(p.id); };
      return new maplibregl.Marker({ element: el }).setLngLat([p.lng, p.lat]).addTo(m);
    });
    return () => markers.forEach((k) => k.remove());
  }, [pins, active]);

  return (
    <div className={`relative overflow-hidden rounded bg-[#e3e4d6] ${className ?? ""}`}>
      <div ref={box} className="!absolute inset-0" />
      {problem && <p className="absolute top-3 left-3 z-10 rounded bg-paper px-3 py-1.5">{problem}</p>}
    </div>
  );
}
