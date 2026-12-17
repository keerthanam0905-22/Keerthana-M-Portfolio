import { useState } from 'react';

function isReducedMotion() {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function canHoverFine() {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(hover: hover) and (pointer: fine)').matches;
}

function computeTiltFromEvent(event, maxDeg) {
  const rect = event.currentTarget.getBoundingClientRect();
  if (!rect.width || !rect.height) {
    return { rx: 0, ry: 0, gx: 50, gy: 50 };
  }
  const x = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
  const y = Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height));
  return {
    rx: Number(((0.5 - y) * maxDeg * 2).toFixed(2)),
    ry: Number(((x - 0.5) * maxDeg * 2).toFixed(2)),
    gx: Number((x * 100).toFixed(1)),
    gy: Number((y * 100).toFixed(1)),
  };
}

export function useTilt3D(maxDeg = 5) {
  const [tilt, setTilt] = useState({
    rx: 0,
    ry: 0,
    gx: 50,
    gy: 50,
    active: false,
    pressed: false,
  });

  const onPointerMove = (event) => {
    if (isReducedMotion() || !canHoverFine() || event.pointerType === 'touch') {
      return;
    }
    const next = computeTiltFromEvent(event, maxDeg);
    setTilt((prev) => ({ ...prev, ...next, active: true }));
  };

  const onPointerDown = (event) => {
    if (isReducedMotion()) return;
    const next = computeTiltFromEvent(event, maxDeg * 0.75);
    setTilt({ ...next, active: true, pressed: true });
  };

  const resetTilt = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, active: false, pressed: false });
  };

  return {
    tilt,
    handlers: {
      onPointerMove,
      onPointerDown,
      onPointerUp: resetTilt,
      onPointerCancel: resetTilt,
      onPointerLeave: resetTilt,
    },
  };
}
