import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../../hooks/useOnlineStatus';

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[9995] px-3.5 py-2 rounded-full flex items-center gap-2 text-[12px] font-semibold text-white shadow-xl"
      style={{
        backgroundColor: 'rgba(28, 24, 18, 0.94)',
        border: '0.5px solid rgba(242, 212, 146, 0.45)',
        backdropFilter: 'blur(12px)',
      }}
    >
      <WifiOff className="w-3.5 h-3.5 text-[#F2D492] shrink-0" />
      <span>Sin conexión — Modo offline activo</span>
    </div>
  );
}
