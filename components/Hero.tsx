"use client";
import { useEffect, useRef } from "react";

const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const seg = (t: number, a: number, b: number) => ease(cl((t - a) / (b - a)));

/** The name opens into a window onto the mountains; scrolling opens the window to the whole screen. */
export function Hero() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const top = root.current!;
    const el = (k: string) => top.querySelector<HTMLElement>(`[data-h=${k}]`)!;
    const stage = el("stage"), scene = el("scene"), cam = el("cam"), far = el("far"), near = el("near"), wl = el("wl"), wr = el("wr"), base = el("base"), shade = el("shade"), say = el("say");
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let rv = still ? 1 : 0, mx = 0, my = 0, tx = 0, ty = 0, raf = 0, t0 = 0, gone = false;
    let W = 0, H = 0, ph = false, fs = 0, a = 0, b = 0, h = 0;

    function size() {
      W = stage.clientWidth; H = stage.clientHeight; ph = W <= 720;
      fs = ph ? Math.min(W * 0.37, H * 0.185) : Math.min(W * 0.139, H * 0.36);
      wl.style.fontSize = wr.style.fontSize = `${fs}px`;
      a = wl.offsetWidth; b = wr.offsetWidth; h = wl.offsetHeight;
    }
    function frame() {
      const s = cl((scrollY - top.offsetTop) / (H * 1.05)), e = ease(s), g = fs * mix(0.03, 0.1, seg(rv, 0.14, 1));
      let l: number, t: number, w: number, ht: number;
      if (ph) {
        w = (W - 40) * seg(rv, 0, 0.2); ht = mix(1.5, (W - 40) / 1.45, seg(rv, 0.16, 1));
        t = H * 0.42 - ht / 2; l = (W - w) / 2;
        wl.style.transform = `translate(${(W - a) / 2}px,${t - g - h * 0.8 - e * H * 0.5}px)`;
        wr.style.transform = `translate(${(W - b) / 2}px,${t + ht + g + h * 0.17 + e * H * 0.6}px)`;
      } else {
        w = rv < 0.3 ? mix(2, fs * 0.16, seg(rv, 0.14, 0.3)) : rv < 0.58 ? mix(fs * 0.16, fs * 1.5, seg(rv, 0.3, 0.58)) : mix(fs * 1.5, fs * 2.75, seg(rv, 0.58, 1));
        ht = fs * 1.5 * seg(rv, 0, 0.16);
        const x = (W - a - b - w - 2 * g) / 2, cy = H * 0.42;
        l = x + a + g + fs * 0.04; t = cy - ht / 2;
        wl.style.transform = `translate(${x - e * W * 0.55}px,${cy - h * 0.47}px)`;
        wr.style.transform = `translate(${l + w + g + e * W * 0.55}px,${cy - h * 0.47}px)`;
      }
      wl.style.opacity = wr.style.opacity = String(ph ? 1 - seg(s, 0.12, 0.4) : 1);
      const q = (v: number) => v * (1 - e), r = mix(Math.min(w, ht) / 2, 0, seg(s, 0.55, 1));
      scene.style.clipPath = `inset(${q(t)}px ${q(W - l - w)}px ${q(H - t - ht)}px ${q(l)}px round ${r}px)`;
      cam.style.transform = `translateY(${mix(-H * 0.035, H * 0.098, e)}px) scale(${mix(ph ? 0.55 : 0.53, 1, e)})`;
      far.style.transform = `translate(calc(-52% + ${mx * 7}px),calc(-62.5% + ${my * 4 + e * 10}px))`;
      near.style.transform = `translate(calc(-52% + ${mx * 18}px),calc(-50% + ${my * 9}px))`;
      const show = seg(rv, 0.55, 0.9), sy = seg(s, 0.55, 0.95);
      base.style.transform = `translateY(${(1 - show) * 160 + e * 160}%)`;
      shade.style.opacity = say.style.opacity = String(sy);
      say.style.visibility = sy > 0.02 ? "visible" : "hidden";
    }
    const kick = () => { if (!raf && !gone) raf = requestAnimationFrame(loop); };
    function loop(now: number) {
      raf = 0;
      if (rv < 1) { t0 ||= now; rv = cl((now - t0) / 2100); }
      mx += (tx - mx) * 0.07; my += (ty - my) * 0.07;
      frame();
      if (rv < 1 || Math.abs(tx - mx) + Math.abs(ty - my) > 0.004) kick();
    }
    const move = (e: PointerEvent) => { if (e.pointerType === "mouse" && !still) { tx = -(e.clientX / W - 0.5) * 2; ty = -(e.clientY / H - 0.5) * 2; kick(); } };
    const resize = () => { size(); kick(); };
    size(); frame();
    addEventListener("scroll", kick, { passive: true });
    addEventListener("resize", resize);
    stage.addEventListener("pointermove", move);
    document.fonts.load('800 100px "Anek Devanagari Variable"', "YAATRI").catch(() => {}).then(() => { if (gone) return; size(); if (scrollY > 20) rv = 1; kick(); });
    return () => { gone = true; cancelAnimationFrame(raf); removeEventListener("scroll", kick); removeEventListener("resize", resize); stage.removeEventListener("pointermove", move); };
  }, []);

  return (
    <section ref={root} className="hero">
      <div className="hero-stage" data-h="stage">
        <div className="hero-scene" data-h="scene">
          <div className="hero-cam" data-h="cam">
            {/* eslint-disable @next/next/no-img-element */}
            <img data-h="far" src="/far.webp" alt="" style={{ aspectRatio: 2 }} />
            <div className="hero-fog" />
            <img data-h="near" src="/near.webp" alt="Dawn light on snow peaks above dark hills, mirrored in a still lake" />
          </div>
          <div className="hero-shade" data-h="shade" />
        </div>
        <p className="sr-only">YAATRI</p>
        <span className="hero-word" data-h="wl" aria-hidden>YAA</span>
        <span className="hero-word" data-h="wr" aria-hidden>TRI</span>
        <div className="absolute inset-x-0 bottom-0 mx-auto flex max-w-7xl flex-wrap items-center gap-x-8 gap-y-3 px-5 pb-8" data-h="base">
          <p className="max-w-[43ch]">Beyond the Destination. Find the people, crafts and kitchens around Nepal&rsquo;s famous sights, told by those who live there.</p>
          <i className="h-px flex-1 bg-[#a9a99c]" />
          <a className="btn" href="#plan">Plan a journey</a>
        </div>
        <p className="hero-say" data-h="say">Everyone sees the peak. Few meet the valley.</p>
      </div>
    </section>
  );
}
