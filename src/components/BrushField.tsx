import { useEffect, useRef } from "react";
import { createStage, type Scene, type Stage } from "../lib/brush/engine";

/* A sheet and its brush. The scene says what is drawn; `measure`
   lets the page tell the scene where its own type sits, so the
   drawing can keep out from under it. */
export default function BrushField({
  scene, start, measure, className = "ph-canvas",
}: {
  scene: Scene;
  start: boolean;
  measure?: () => Record<string, number>;
  className?: string;
}) {
  const host = useRef<HTMLCanvasElement | null>(null);
  const stage = useRef<Stage | null>(null);
  const read = useRef(measure);
  const go = useRef(start);

  useEffect(() => { read.current = measure; }, [measure]);

  useEffect(() => {
    const cv = host.current;
    if (!cv) return;
    const s = createStage(cv, scene, () => read.current?.() ?? {});
    stage.current = s;
    if (go.current) s.start();
    return () => { s.destroy(); stage.current = null; };
  }, [scene]);

  useEffect(() => {
    go.current = start;
    if (start) stage.current?.start();
  }, [start]);

  return <canvas ref={host} className={className} aria-hidden="true" />;
}
