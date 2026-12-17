import { useState } from 'react';

function canHoverFine() {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return (
    window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

export function useMagnetic(strength = 8) {
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const onPointerMove = (event) => {
    if (!canHoverFine()) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const relX = (event.clientX - rect.left) / rect.width - 0.5;
    const relY = (event.clientY - rect.top) / rect.height - 0.5;
    setOffset({
      x: Number((relX * strength * 2).toFixed(2)),
      y: Number((relY * strength * 1.4).toFixed(2)),
    });
  };

  const onPointerLeave = () => {
    setOffset({ x: 0, y: 0 });
  };

  return {
    offset,
    handlers: { onPointerMove, onPointerLeave },
  };
}
