import { useEffect } from "react";
import { useVisibleMotion } from "@/hooks/useVisibleMotion";

// Draw the twist as separate strands. The back and front halves have different
// light levels so the crossing reads even in the still, reduced-motion version.
function drawLoop(ctx: CanvasRenderingContext2D, angle: number, tilt: number) {
  const { sin, cos, PI } = Math;
  const scale = ctx.canvas.width / 480;
  ctx.setTransform(scale, 0, 0, scale, ctx.canvas.width / 2, ctx.canvas.height / 2);
  ctx.clearRect(-241, -131, 482, 262);
  ctx.scale(0.95, 0.85);
  ctx.rotate(-0.12 + tilt * 0.1);
  ctx.lineWidth = 0.95;
  for (const side of [-1, 1]) {
    const stroke = ctx.createLinearGradient(-214, 30, 214, -30);
    stroke.addColorStop(0, "#9581ff");
    stroke.addColorStop(0.28, "#f0eaff");
    stroke.addColorStop(0.55, side > 0 ? "#a5beff" : "#695ce3");
    stroke.addColorStop(0.77, "#8770f5");
    stroke.addColorStop(1, "#f4dcff");
    ctx.strokeStyle = stroke;
    for (let strand = -16; strand <= 16; strand++) {
      const offset = strand / 16;
      ctx.globalAlpha = (side === 1 ? 0.68 : 0.42) + 0.23 * offset ** 2;
      ctx.beginPath();
      for (let step = 0; step <= 120; step++) {
        const t = PI * step / 120 * side;
        const twist = 2 * t + angle;
        const x = (182 + 34 * offset * cos(twist)) * cos(t);
        const y = 75 * sin(t * 2) + 35 * offset * sin(twist);
        const depth = 48 * sin(t);
        ctx.lineTo(x + depth * sin(angle) * 0.7, y + depth * tilt * 0.36);
      }
      ctx.stroke();
    }
  }
}

export default function LoopArtwork() {
  const { ref, visible, reduced } = useVisibleMotion<HTMLCanvasElement>();
  useEffect(() => {
    if (!visible) return;
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    if (reduced) {
      drawLoop(ctx, 0.8, 0);
      return;
    }

    let angle = 0;
    let tilt = 0;
    let target = 0;
    let pointerX = 0;
    let pointerY = 0;
    let frame = 0;

    const paint = () => {
      const delta = target + pointerX - angle;
      angle += delta * 0.115;
      tilt += (pointerY - tilt) * 0.115;
      drawLoop(ctx, angle, tilt);
      frame = Math.abs(delta) + Math.abs(pointerY - tilt) > 0.002 ? requestAnimationFrame(paint) : 0;
    };
    const update = () => {
      const { top, height } = canvas.getBoundingClientRect();
      target = (window.innerHeight - top) / (window.innerHeight + height) * Math.PI * 1.5 - 1.4;
      if (!frame) frame = requestAnimationFrame(paint);
    };
    const move = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const rect = canvas.getBoundingClientRect();
      pointerX = (event.clientX - rect.left) / rect.width * 2 - 1;
      pointerY = (event.clientY - rect.top) / rect.height * 2 - 1;
      if (!frame) frame = requestAnimationFrame(paint);
    };
    const reset = () => {
      pointerX = pointerY = 0;
      update();
    };
    update();
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerleave", reset);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      cancelAnimationFrame(frame);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerleave", reset);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [ref, reduced, visible]);

  return <canvas ref={ref} className="mt-5 w-full max-w-[490px]" width={960} height={520} aria-hidden="true" />;
}
