import { useState } from 'react';
import { ChevronDown, Play, Square } from 'lucide-react';
import { DEMO_ITEMS } from '../../data/smartIslandData';
import type { DemoItem } from '../../types/smartIsland';
import { FeatureIcon } from './FeatureIcon';

interface DemoScreenProps {
  activeDemoId: string | null;
  onToggleDemo: (demo: DemoItem) => void;
  islandEnabled: boolean;
  accentColor: string;
}

export function DemoScreen({
  activeDemoId,
  onToggleDemo,
  islandEnabled,
  accentColor,
}: DemoScreenProps) {
  const [openGroups, setOpenGroups] = useState({
    connectivity: true,
    activities: true,
    power: false,
  });

  const connectivityDemos = DEMO_ITEMS.filter((d) => d.group === 'connectivity');
  const activityDemos = DEMO_ITEMS.filter((d) => d.group === 'activities');
  const powerDemos = DEMO_ITEMS.filter((d) => d.group === 'power');

  const showingActivitiesCount = activityDemos.some((d) => d.id === activeDemoId) ? 1 : 0;

  const renderGroup = (
    key: 'connectivity' | 'activities' | 'power',
    heading: string,
    items: DemoItem[]
  ) => {
    const isOpen = openGroups[key];
    return (
      <section className="si-card overflow-hidden">
        <button
          type="button"
          onClick={() =>
            setOpenGroups((prev) => ({ ...prev, [key]: !prev[key] }))
          }
          aria-expanded={isOpen}
          className="w-full px-4 py-3.5 flex items-center justify-between gap-3 cursor-pointer text-left hover:bg-white/[0.03] transition-colors"
        >
          <h2 className="text-[14.5px] font-bold text-white tracking-tight">
            {heading}
          </h2>
          <ChevronDown
            className={`w-[18px] h-[18px] text-[#C9C2B5] shrink-0 transition-transform duration-200 ${
              isOpen ? 'rotate-180' : 'rotate-0'
            }`}
          />
        </button>

        <div className="si-accordion-panel" data-open={isOpen ? 'true' : 'false'}>
          <div className="si-accordion-inner">
            <div className="divide-y divide-white/[0.07] border-t border-white/[0.07]">
              {items.map((item) => {
                const isShowing = activeDemoId === item.id;
                return (
                  <div
                    key={item.id}
                    className="px-4 py-3 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-8 h-8 rounded-[10px] bg-white/[0.06] text-[#9E978B] flex items-center justify-center shrink-0">
                        <FeatureIcon name={item.icon} className="w-[15px] h-[15px]" />
                      </span>
                      <div className="min-w-0">
                        <div className="text-[13.5px] font-semibold text-white truncate">
                          {item.title}
                        </div>
                        <div className="text-[11.5px] text-[#C9C2B5] truncate">
                          {item.subtitle}
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onToggleDemo(item)}
                      className="h-[30px] px-3 rounded-full inline-flex items-center gap-1.5 text-[11.5px] font-bold shrink-0 whitespace-nowrap transition-all duration-150 cursor-pointer active:scale-95"
                      style={
                        isShowing
                          ? {
                              backgroundColor: accentColor,
                              color: '#1C1812',
                            }
                          : {
                              backgroundColor: 'rgba(242, 212, 146, 0.16)',
                              color: accentColor,
                              border: `0.5px solid ${accentColor}55`,
                            }
                      }
                    >
                      {isShowing ? (
                        <>
                          <Square className="w-2.5 h-2.5 fill-current" />
                          <span>Hide</span>
                        </>
                      ) : (
                        <>
                          <Play className="w-2.5 h-2.5 fill-current" />
                          <span>Show</span>
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    );
  };

  return (
    <div className="px-4 pt-2 pb-5 space-y-3.5">
      <header className="px-0.5 py-1">
        <h1 className="text-[22px] font-bold text-white tracking-tight">Demo</h1>
        <p className="text-[12.5px] text-[#C9C2B5] mt-0.5">
          {islandEnabled
            ? 'Pulsa Show para probar Mi Isla arriba'
            : 'Activa Mi Isla en Home para previsualizar'}
        </p>
      </header>

      {renderGroup(
        'activities',
        `Activities - ${showingActivitiesCount} showing`,
        activityDemos
      )}

      {renderGroup(
        'connectivity',
        `Connectivity - ${connectivityDemos.length} samples`,
        connectivityDemos
      )}

      {renderGroup(
        'power',
        `Power - ${powerDemos.length} samples`,
        powerDemos
      )}
    </div>
  );
}
