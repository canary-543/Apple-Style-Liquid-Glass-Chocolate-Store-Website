import { useRef, useState, type MouseEvent, type ReactNode } from 'react';

export type TiltedCardProps = {
  children: ReactNode;
  className?: string;
  maxTilt?: number;
  gentle?: boolean;
};

/**
 * Adapted from ReactBits TiltedCard — tactile 3D perspective tilt for hero
 * chocolate art and collector foil displays.
 */
export function TiltedCard({
  children,
  className = '',
  maxTilt = 6,
  gentle = false,
}: TiltedCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [transform, setTransform] = useState('perspective(1000px) rotateX(0deg) rotateY(0deg)');

  const handleMove = (e: MouseEvent<HTMLDivElement>) => {
    if (gentle || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5;
    const py = (e.clientY - rect.top) / Math.max(rect.height, 1) - 0.5;
    setTransform(
      `perspective(1000px) rotateX(${(-py * maxTilt).toFixed(2)}deg) rotateY(${(px * maxTilt).toFixed(2)}deg) scale3d(1.01,1.01,1.01)`
    );
  };

  const reset = () => {
    setTransform('perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1,1,1)');
  };

  return (
    <div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={reset}
      className={`transition-transform duration-200 ease-out will-change-transform ${className}`}
      style={{ transform }}
    >
      {children}
    </div>
  );
}
