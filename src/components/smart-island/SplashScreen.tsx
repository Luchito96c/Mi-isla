import { SmartIslandAppIcon } from './SmartIslandAppIcon';

interface SplashScreenProps {
  onDismiss: () => void;
  accentColor: string;
}

export function SplashScreen({ onDismiss, accentColor }: SplashScreenProps) {
  return (
    <div
      onClick={onDismiss}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') onDismiss();
      }}
      aria-label="Entrar a Mi Isla"
      className="absolute inset-0 z-50 bg-[#03040A] flex flex-col items-center justify-center cursor-pointer select-none px-8"
    >
      <div className="si-splash-in flex flex-col items-center text-center">
        <div
          className="rounded-[34px] overflow-hidden"
          style={{
            boxShadow: '0 22px 58px rgba(0, 0, 0, 0.7)',
          }}
        >
          <SmartIslandAppIcon size={210} />
        </div>

        <div className="mt-10 w-24 h-1 rounded-full bg-white/15 overflow-hidden">
          <div
            className="h-full w-2/3 rounded-full"
            style={{ backgroundColor: accentColor }}
          />
        </div>
        <span className="mt-3 text-[11px] text-[#C9C2B5]/70">
          Toca para continuar
        </span>
      </div>
    </div>
  );
}
