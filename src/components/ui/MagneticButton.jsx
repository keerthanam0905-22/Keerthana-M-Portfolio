import { useMagnetic } from '../../hooks/useMagnetic';

export default function MagneticButton({
  children,
  className = '',
  strength = 6,
  style,
  ...props
}) {
  const { offset, handlers } = useMagnetic(strength);

  return (
    <button
      {...props}
      {...handlers}
      className={`magnetic-btn ${className}`.trim()}
      style={{
        ...style,
        '--mx': `${offset.x}px`,
        '--my': `${offset.y}px`,
      }}
    >
      {children}
    </button>
  );
}
