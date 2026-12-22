interface ToggleSwitchProps {
  checked: boolean;
  onChange: (next: boolean) => void;
  accentColor?: string;
  size?: 'md' | 'lg';
  ariaLabel: string;
}

export function ToggleSwitch({
  checked,
  onChange,
  accentColor = '#F2D492',
  size = 'md',
  ariaLabel,
}: ToggleSwitchProps) {
  const isLarge = size === 'lg';
  const trackClasses = isLarge ? 'w-[58px] h-[34px] p-[3px]' : 'w-[46px] h-[26px] p-[3px]';
  const thumbClasses = isLarge ? 'w-[28px] h-[28px]' : 'w-[20px] h-[20px]';
  const translateClass = checked
    ? isLarge
      ? 'translate-x-[24px]'
      : 'translate-x-[20px]'
    : 'translate-x-0';

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      onClick={(e) => {
        e.stopPropagation();
        onChange(!checked);
      }}
      className={`relative inline-flex items-center shrink-0 rounded-full transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 ${trackClasses}`}
      style={{
        backgroundColor: checked ? accentColor : 'rgba(255, 255, 255, 0.16)',
        border: checked ? '0.5px solid rgba(255,255,255,0.2)' : '0.5px solid rgba(255,255,255,0.22)',
      }}
    >
      <span
        className={`block rounded-full shadow-sm transition-transform duration-200 ${thumbClasses} ${translateClass}`}
        style={{
          backgroundColor: checked ? '#1B160F' : '#EAE5DC',
          transitionTimingFunction: 'cubic-bezier(0.32, 0.72, 0, 1)',
        }}
      />
    </button>
  );
}
