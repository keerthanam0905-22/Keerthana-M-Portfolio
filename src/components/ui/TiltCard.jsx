import { useTilt3D } from '../../hooks/useTilt3D';

export default function TiltCard({
  as: Component = 'article',
  className = '',
  maxDeg = 5,
  style,
  children,
  ...props
}) {
  const { tilt, handlers } = useTilt3D(maxDeg);

  return (
    <Component
      {...props}
      {...handlers}
      className={[
        'tilt-card',
        tilt.active ? 'tilt-card-active' : '',
        tilt.pressed ? 'tilt-card-pressed' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      style={{
        ...style,
        '--rx': `${tilt.rx}deg`,
        '--ry': `${tilt.ry}deg`,
        '--gx': `${tilt.gx}%`,
        '--gy': `${tilt.gy}%`,
      }}
    >
      {children}
    </Component>
  );
}
