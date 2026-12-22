interface SmartIslandAppIconProps {
  size?: number;
  className?: string;
}

export const MI_ISLA_LOGO_SRC = '/assets/aistudio/IMG-20261221-WA6246_dee56ea5.jpg';

/**
 * Logo oficial de Mi Isla: usa exactamente la imagen original sin redibujarla ni alterarla.
 */
export function SmartIslandAppIcon({ size = 44, className = '' }: SmartIslandAppIconProps) {
  return (
    <img
      src={MI_ISLA_LOGO_SRC}
      alt="Mi Isla"
      width={size}
      height={size}
      draggable={false}
      style={{ width: size, height: size }}
      className={`block shrink-0 object-cover select-none ${className}`}
    />
  );
}
