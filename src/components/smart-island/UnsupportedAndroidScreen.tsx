import { AlertTriangle, RotateCcw } from 'lucide-react';
import { ANDROID_SDK_CONFIG } from '../../utils/androidCompat';
import { SmartIslandAppIcon } from './SmartIslandAppIcon';

interface UnsupportedAndroidScreenProps {
  detectedVersion: string;
  onExitTest?: () => void;
}

export function UnsupportedAndroidScreen({
  detectedVersion,
  onExitTest,
}: UnsupportedAndroidScreenProps) {
  return (
    <div
      className="fixed inset-0 z-[9999] bg-[#0A0A0A] flex items-center justify-center p-6 select-none"
      role="alert"
    >
      <div
        className="w-full max-w-[330px] rounded-[28px] p-6 text-center space-y-5"
        style={{
          backgroundColor: '#161411',
          border: '0.5px solid rgba(255, 255, 255, 0.16)',
          boxShadow: '0 24px 60px rgba(0, 0, 0, 0.72)',
        }}
      >
        <div className="flex justify-center">
          <div className="rounded-[22px] overflow-hidden shadow-lg">
            <SmartIslandAppIcon size={80} />
          </div>
        </div>

        <div className="space-y-2.5">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EF4444]/18 border border-[#EF4444]/40 text-[11px] font-semibold text-[#FFB4B4]">
            <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
            <span>{detectedVersion} no compatible</span>
          </div>

          <h1 className="text-[18px] font-bold text-white leading-snug">
            {ANDROID_SDK_CONFIG.unsupportedMessage}
          </h1>

          <p className="text-[12.5px] text-[#C9C2B5] leading-relaxed">
            Mi Isla requiere <strong className="text-white">minSdk {ANDROID_SDK_CONFIG.minSdkVersion}</strong> ({ANDROID_SDK_CONFIG.minAndroidLabel}) y funciona hasta Android 16.
          </p>
        </div>

        {onExitTest && (
          <button
            type="button"
            onClick={onExitTest}
            className="w-full h-[42px] rounded-[14px] bg-white/10 hover:bg-white/16 border border-white/18 text-[13px] font-semibold text-white inline-flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] transition-all"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Volver a la vista normal</span>
          </button>
        )}
      </div>
    </div>
  );
}
