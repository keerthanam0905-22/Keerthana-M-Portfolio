import { useState } from 'react';

export default function AnimatedHeading({ title, handNote }) {
  const [shift, setShift] = useState({ x: 0, y: 0 });

  const handleMove = (event) => {
    if (
      typeof window === 'undefined' ||
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ||
      !window.matchMedia?.('(hover: hover) and (pointer: fine)').matches
    ) {
      return;
    }
    const rect = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width - 0.5) * 8;
    const y = ((event.clientY - rect.top) / rect.height - 0.5) * 4;
    setShift({ x: Number(x.toFixed(2)), y: Number(y.toFixed(2)) });
  };

  const handleLeave = () => setShift({ x: 0, y: 0 });

  return (
    <div
      className="animated-heading-wrap"
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      style={{ '--hx': `${shift.x}px`, '--hy': `${shift.y}px` }}
    >
      {handNote && <span className="heading-hand-note">{handNote}</span>}
      <h2 className="animated-section-heading">
        <span className="heading-text">{title}</span>
        <span className="heading-underline" aria-hidden="true" />
      </h2>
    </div>
  );
}
