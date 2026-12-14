"use client";

import { useEffect, useRef, useState } from "react";

/** Shows a stand-alone HTML page (from /public) unchanged, in a frame that grows to the page's own height. */
export function EmbeddedPage({ src, title }: { src: string; title: string }) {
  const ref = useRef<HTMLIFrameElement>(null);
  const [height, setHeight] = useState(1200);

  useEffect(() => {
    const frame = ref.current;
    if (!frame) return;
    let observer: ResizeObserver | null = null;
    const fit = () => {
      const doc = frame.contentDocument;
      if (doc?.documentElement) setHeight(Math.max(doc.documentElement.scrollHeight, doc.body?.scrollHeight ?? 0));
    };
    const attach = () => {
      const doc = frame.contentDocument;
      if (!doc?.documentElement) return;
      fit();
      observer?.disconnect();
      observer = new ResizeObserver(fit);
      observer.observe(doc.documentElement);
    };
    frame.addEventListener("load", attach);
    attach();
    return () => { frame.removeEventListener("load", attach); observer?.disconnect(); };
  }, [src]);

  return (
    <div className="space-y-2">
      <iframe ref={ref} src={src} title={title} className="w-full rounded-lg border border-line bg-white" style={{ height }} />
      <a href={src} target="_blank" rel="noreferrer" className="text-sm underline text-muted">Open full page ↗</a>
    </div>
  );
}
