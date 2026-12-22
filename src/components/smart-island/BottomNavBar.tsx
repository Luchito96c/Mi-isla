import { FlaskConical, Settings, SlidersHorizontal, Zap } from 'lucide-react';
import type { NavTab } from '../../types/smartIsland';

interface BottomNavBarProps {
  activeTab: NavTab;
  onSelect: (tab: NavTab) => void;
  accentColor: string;
}

const NAV_TABS: Array<{ id: NavTab; label: string }> = [
  { id: 'home', label: 'Home' },
  { id: 'ati', label: 'A ti' },
  { id: 'demo', label: 'Demo' },
  { id: 'ajustes', label: 'Ajustes' },
];

export function BottomNavBar({ activeTab, onSelect, accentColor }: BottomNavBarProps) {
  const renderIcon = (id: NavTab, active: boolean) => {
    const cls = `w-[17px] h-[17px] shrink-0 ${active ? 'stroke-[2.4]' : 'stroke-[1.9]'}`;
    switch (id) {
      case 'home':
        return <Zap className={cls} fill={active ? '#1C1812' : 'none'} />;
      case 'ati':
        return <SlidersHorizontal className={cls} />;
      case 'demo':
        return <FlaskConical className={cls} />;
      case 'ajustes':
        return <Settings className={cls} />;
    }
  };

  return (
    <div className="shrink-0 px-3 pb-3 pt-2 bg-gradient-to-t from-[#12100C] via-[#12100C]/95 to-transparent">
      <nav
        aria-label="Navegación principal"
        className="h-[64px] rounded-[28px] px-1.5 flex items-center justify-between gap-1"
        style={{
          background: 'rgba(38, 34, 28, 0.92)',
          border: '0.5px solid rgba(255, 255, 255, 0.2)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          boxShadow: '0 10px 30px rgba(0, 0, 0, 0.45)',
        }}
      >
        {NAV_TABS.map((item) => {
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelect(item.id)}
              aria-current={active ? 'page' : undefined}
              className="flex-1 h-[48px] rounded-full flex items-center justify-center gap-1.5 px-2 transition-all duration-200 cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
              style={
                active
                  ? {
                      backgroundColor: accentColor,
                      color: '#1C1812',
                      boxShadow: '0 4px 14px rgba(242, 212, 146, 0.24)',
                    }
                  : {
                      backgroundColor: 'transparent',
                      color: '#C9C2B5',
                    }
              }
            >
              {renderIcon(item.id, active)}
              <span className={`text-[12px] tracking-tight ${active ? 'font-bold' : 'font-medium'}`}>
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>
      {/* Indicador de gesto inferior estilo Android/iOS */}
      <div className="mt-2.5 flex justify-center">
        <span className="w-[116px] h-[4px] rounded-full bg-white/30" />
      </div>
    </div>
  );
}
