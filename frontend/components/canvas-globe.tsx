"use client";

import { useEffect, useRef, useState } from "react";

type CanvasGlobeProps = {
  destination: string | null;
};

export function CanvasGlobe({ destination }: CanvasGlobeProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);

  // Approximate coordinates for popular destinations to plot flight paths
  useEffect(() => {
    if (!destination) {
      setCoords(null);
      return;
    }
    const dest = destination.lowerCase?.() || destination.toLowerCase();
    if (dest.includes("goa")) {
      setCoords({ lat: 15.2993, lng: 74.124 });
    } else if (dest.includes("tokyo")) {
      setCoords({ lat: 35.6762, lng: 139.6503 });
    } else if (dest.includes("paris")) {
      setCoords({ lat: 48.8566, lng: 2.3522 });
    } else if (dest.includes("london")) {
      setCoords({ lat: 51.5074, lng: -0.1278 });
    } else if (dest.includes("new york")) {
      setCoords({ lat: 40.7128, lng: -74.006 });
    } else if (dest.includes("bali")) {
      setCoords({ lat: -8.4095, lng: 115.1889 });
    } else {
      // Random coordinates for custom destinations
      setCoords({ lat: 25.0 + Math.random() * 20, lng: 45.0 + Math.random() * 50 });
    }
  }, [destination]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationId: number;
    let rotation = 0;
    let width = canvas.width;
    let height = canvas.height;

    // Handles resizing
    const resize = () => {
      const parent = canvas.parentElement;
      if (parent) {
        canvas.width = parent.clientWidth * 2;
        canvas.height = parent.clientWidth * 2; // Keep square
        canvas.style.width = `${parent.clientWidth}px`;
        canvas.style.height = `${parent.clientWidth}px`;
        width = canvas.width;
        height = canvas.height;
      }
    };
    resize();
    window.addEventListener("resize", resize);

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      const radius = width * 0.35;
      const cx = width / 2;
      const cy = height / 2;

      // Draw background glow
      const glowGrad = ctx.createRadialGradient(cx, cy, radius * 0.8, cx, cy, radius * 1.5);
      glowGrad.addColorStop(0, "rgba(24, 151, 255, 0.05)");
      glowGrad.addColorStop(1, "rgba(6, 11, 22, 0)");
      ctx.fillStyle = glowGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 1.5, 0, Math.PI * 2);
      ctx.fill();

      // Outer atmosphere circle
      ctx.strokeStyle = "rgba(56, 189, 248, 0.15)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.stroke();

      // Draw rotating longitude lines
      ctx.lineWidth = 1;
      for (let i = 0; i < 6; i++) {
        const offsetRotation = rotation + (i * Math.PI) / 6;
        const currentRadiusX = radius * Math.sin(offsetRotation);

        ctx.strokeStyle = "rgba(56, 189, 248, 0.08)";
        ctx.beginPath();
        ctx.ellipse(cx, cy, Math.abs(currentRadiusX), radius, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Draw latitude lines
      for (let i = -4; i <= 4; i++) {
        const h = radius * Math.sin((i * Math.PI) / 10);
        const w = radius * Math.cos((i * Math.PI) / 10);

        ctx.strokeStyle = "rgba(56, 189, 248, 0.05)";
        ctx.beginPath();
        ctx.ellipse(cx, cy + h, w, Math.abs(w * 0.1), 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      // If active destination coordinate exists, draw starting home point (Delhi/NY) and landing site
      if (coords) {
        // Home point: let's pick New York/Delhi as central points
        const homeLat = 28.6139; // Delhi
        const homeLng = 77.209;

        // Calculate home 3D position
        const time = Date.now() * 0.001;
        const angleHome = ((homeLng + rotation * 57.29) * Math.PI) / 180;
        const hx = cx + radius * Math.cos((homeLat * Math.PI) / 180) * Math.sin(angleHome);
        const hy = cy - radius * Math.sin((homeLat * Math.PI) / 180);

        // Calculate destination position
        const angleDest = ((coords.lng + rotation * 57.29) * Math.PI) / 180;
        const dx = cx + radius * Math.cos((coords.lat * Math.PI) / 180) * Math.sin(angleDest);
        const dy = cy - radius * Math.sin((coords.lat * Math.PI) / 180);

        // Verify points are on the front hemisphere (facing viewer)
        const cosHome = Math.cos((homeLat * Math.PI) / 180) * Math.cos(angleHome);
        const cosDest = Math.cos((coords.lat * Math.PI) / 180) * Math.cos(angleDest);

        // Draw home marker
        if (cosHome > 0) {
          ctx.fillStyle = "#a5b4fc";
          ctx.beginPath();
          ctx.arc(hx, hy, 4, 0, Math.PI * 2);
          ctx.fill();
          
          ctx.fillStyle = "rgba(165, 180, 252, 0.3)";
          ctx.beginPath();
          ctx.arc(hx, hy, 8 + Math.sin(time * 5) * 4, 0, Math.PI * 2);
          ctx.fill();
        }

        // Draw destination marker
        if (cosDest > 0) {
          ctx.fillStyle = "#38bdf8";
          ctx.beginPath();
          ctx.arc(dx, dy, 5, 0, Math.PI * 2);
          ctx.fill();

          // Pulsing circle
          ctx.strokeStyle = "rgba(56, 189, 248, 0.8)";
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(dx, dy, 6 + (Date.now() % 1000) * 0.012, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Draw flight path arc between home and destination
        if (cosHome > 0 && cosDest > 0) {
          ctx.strokeStyle = "rgba(56, 189, 248, 0.4)";
          ctx.setLineDash([4, 4]);
          ctx.lineWidth = 1.5;
          
          // Draw quadratic curve for height/arc
          const mx = (hx + dx) / 2;
          const my = (hy + dy) / 2 - radius * 0.35; // Bulge arc upwards
          
          ctx.beginPath();
          ctx.moveTo(hx, hy);
          ctx.quadraticCurveTo(mx, my, dx, dy);
          ctx.stroke();
          ctx.setLineDash([]); // Reset dash

          // Draw an animated flight node travelling along path
          const progress = (Date.now() % 3000) / 3000;
          // Bezier interpolation
          const ax = (1 - progress) * (1 - progress) * hx + 2 * (1 - progress) * progress * mx + progress * progress * dx;
          const ay = (1 - progress) * (1 - progress) * hy + 2 * (1 - progress) * progress * my + progress * progress * dy;
          
          ctx.fillStyle = "#6366f1";
          ctx.beginPath();
          ctx.arc(ax, ay, 4, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      rotation += 0.0012; // Speed of spin
      animationId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener("resize", resize);
    };
  }, [coords]);

  return (
    <div className="relative flex items-center justify-center overflow-hidden p-4">
      <div className="absolute inset-0 z-0 bg-[radial-gradient(circle_at_center,rgba(56,189,248,0.03)_0%,transparent_70%)] pointer-events-none" />
      <canvas
        ref={canvasRef}
        className="relative z-10 block mix-blend-screen opacity-90 max-w-[280px] xs:max-w-[320px] md:max-w-[400px]"
      />
    </div>
  );
}
