import { useState } from 'react';
import { ChevronDown, RotateCcw, Smartphone } from 'lucide-react';
import {
  ACTIVITY_ITEMS,
  CONNECTIVITY_ITEMS,
  POWER_ITEMS,
} from '../../data/smartIslandData';
import type { HomeFeatureItem, IslandSettingsState } from '../../types/smartIsland';
import { FeatureIcon } from './FeatureIcon';
import { SmartIslandAppIcon } from './SmartIslandAppIcon';
import { ToggleSwitch } from './ToggleSwitch';

interface HomeScreenProps {
  settings: IslandSettingsState;
  onUpdate: (patch: Partial<IslandSettingsState>) => void;
  onToggleFeature: (
    group: 'powerToggles' | 'connectivityToggles' | 'activityToggles',
    id: string
  ) => void;
  onReplaySplash: () => void;
  backupSavedAt: string | null;
  backupFeedback: 'idle' | 'saved' | 'restored';
  onSaveBackup: () => void;
  onRestoreBackup: () => void;
  accentColor: string;
}

export function HomeScreen({
  settings,
  onUpdate,
  onToggleFeature,
  onReplaySplash,
  backupSavedAt,
  backupFeedback,
  onSaveBackup,
  onRestoreBackup,
  accentColor,
}: HomeScreenProps) {
  const [openPower, setOpenPower] = useState(true);
  const [openConnectivity, setOpenConnectivity] = useState(false);
  const [openActivities, setOpenActivities] = useState(false);

  const countOn = (items: HomeFeatureItem[], map: Record<string, boolean>) =>
    items.reduce((total, item) => total + (map[item.id] ? 1 : 0), 0);

  const powerOn = countOn(POWER_ITEMS, settings.powerToggles);
  const connectivityOn = countOn(CONNECTIVITY_ITEMS, settings.connectivityToggles);
  const activitiesOn = countOn(ACTIVITY_ITEMS, settings.activityToggles);

  const renderGridSection = (
    title: string,
    isOpen: boolean,
    onToggleOpen: () => void,
    items: HomeFeatureItem[],
    groupKey: 'powerToggles' | 'connectivityToggles' | 'activityToggles',
    values: Record<string, boolean>,
    gridCols = 'grid-cols-3'
  ) => (
    <section className="si-card overflow-hidden">
      <button
        type="button"
        onClick={onToggleOpen}
        aria-expanded={isOpen}
        className="w-full px-4 py-4 flex items-center justify-between gap-3 cursor-pointer text-left hover:bg-white/[0.03] transition-colors"
      >
        <div className="min-w-0">
          <h2 className="text-[14.5px] font-bold text-white tracking-tight truncate">
            {title}
          </h2>
        </div>
        <ChevronDown
          className={`w-[18px] h-[18px] text-[#C9C2B5] shrink-0 transition-transform duration-250 ${
            isOpen ? 'rotate-180' : 'rotate-0'
          }`}
        />
      </button>

      <div className="si-accordion-panel" data-open={isOpen ? 'true' : 'false'}>
        <div className="si-accordion-inner">
          <div className={`px-3.5 pb-4 pt-1 grid ${gridCols} gap-2.5`}>
            {items.map((item) => {
              const active = Boolean(values[item.id]) && settings.enabled;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onToggleFeature(groupKey, item.id)}
                  className="rounded-[18px] px-2.5 py-3 flex flex-col items-center justify-center gap-2 text-center transition-all duration-150 cursor-pointer active:scale-[0.97]"
                  style={{
                    backgroundColor: active
                      ? `${accentColor}22`
                      : 'rgba(255, 255, 255, 0.05)',
                    border: active
                      ? `0.5px solid ${accentColor}88`
                      : '0.5px solid rgba(255, 255, 255, 0.12)',
                  }}
                >
                  <span
                    className="w-8 h-8 rounded-full flex items-center justify-center transition-colors"
                    style={{
                      backgroundColor: active ? accentColor : 'rgba(255, 255, 255, 0.1)',
                      color: active ? '#1C1812' : '#C9C2B5',
                    }}
                  >
                    <FeatureIcon name={item.icon} className="w-[15px] h-[15px]" />
                  </span>
                  <span
                    className={`text-[11px] leading-tight line-clamp-1 ${
                      active ? 'font-semibold text-white' : 'font-medium text-[#C9C2B5]'
                    }`}
                  >
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );

  return (
    <div className="px-4 pt-2 pb-5 space-y-3.5">
      {/* Header con logo oficial + Mi Isla + subtítulo + badge Activo verde */}
      <header className="flex items-center justify-between gap-3 px-0.5 py-1">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onReplaySplash}
            title="Ver pantalla de inicio"
            className="shrink-0 rounded-[14px] overflow-hidden cursor-pointer active:scale-95 transition-transform"
            style={{
              boxShadow: '0 4px 14px rgba(0, 0, 0, 0.45), 0 0 0 0.5px rgba(255,255,255,0.2)',
            }}
          >
            <SmartIslandAppIcon size={52} />
          </button>
          <div className="min-w-0">
            <h1 className="text-[20px] font-bold text-white leading-tight tracking-tight truncate">
              Mi Isla
            </h1>
            <p className="text-[12px] text-[#C9C2B5] truncate mt-0.5">
              Barra flotante interactiva
            </p>
          </div>
        </div>

        <span
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold shrink-0 whitespace-nowrap"
          style={
            settings.enabled
              ? {
                  backgroundColor: 'rgba(62, 198, 122, 0.16)',
                  color: '#7CE4A6',
                  border: '0.5px solid rgba(124, 228, 166, 0.38)',
                }
              : {
                  backgroundColor: 'rgba(255, 255, 255, 0.08)',
                  color: '#C9C2B5',
                  border: '0.5px solid rgba(255, 255, 255, 0.18)',
                }
          }
        >
          <span
            className="w-1.5 h-1.5 rounded-full"
            style={{ backgroundColor: settings.enabled ? '#57DF8E' : '#8D877B' }}
          />
          {settings.enabled ? 'Activo' : 'Inactivo'}
        </span>
      </header>

      {/* Main Card: Mi Isla / Activo + Big yellow toggle ON */}
      <div className="si-card px-5 py-4 flex items-center justify-between gap-4">
        <div>
          <div className="text-[18px] font-bold text-white leading-tight">
            Mi Isla
          </div>
          <div
            className="text-[13px] font-medium mt-0.5"
            style={{ color: settings.enabled ? accentColor : '#C9C2B5' }}
          >
            {settings.enabled ? 'Activo' : 'Pausado'}
          </div>
        </div>

        <ToggleSwitch
          checked={settings.enabled}
          onChange={(next) => onUpdate({ enabled: next })}
          accentColor={accentColor}
          size="lg"
          ariaLabel="Activar Mi Isla"
        />
      </div>

      {/* Vista previa del teléfono con la Dynamic Island centrada arriba */}
      <div className="si-card p-3.5">
        <div
          className="relative w-full h-[94px] rounded-[18px] overflow-hidden"
          style={{
            background:
              'radial-gradient(ellipse 80% 70% at 50% 0%, rgba(122, 86, 48, 0.36) 0%, transparent 72%), linear-gradient(180deg, #211B14 0%, #14110D 100%)',
            border: '0.5px solid rgba(255, 255, 255, 0.16)',
          }}
        >
          {/* Barra superior de vista previa */}
          <div className="h-[46px] flex items-center justify-between px-4 text-[11px] font-semibold text-white/90 tabular-nums select-none">
            <span>7:08</span>
            <span className="flex items-center gap-1">
              <span>4G</span>
              <span>71%</span>
            </span>
          </div>

          {/* Cápsula centrada exacta dentro de la vista previa */}
          <div
            style={{
              position: 'absolute',
              top: `${Math.min(settings.islandOffsetY * 0.7 + 2, 36)}px`,
              left: '50%',
              transform: `translateX(calc(-50% + ${settings.islandOffsetX * 0.6}px))`,
              width: `${Math.round(settings.islandWidthPx * 0.74)}px`,
              height: `${Math.round(37 * 0.74)}px`,
              borderRadius: '999px',
              backgroundColor: '#000000',
              zIndex: 10,
              boxShadow: '0 4px 12px rgba(0,0,0,0.55)',
            }}
            className="flex items-center justify-center relative"
          >
            <span className="w-2.5 h-2.5 rounded-full bg-[#151517] border border-white/15 flex items-center justify-center">
              <span className="w-1 h-1 rounded-full bg-[#2B3B5E]" />
            </span>
          </div>

          <div className="absolute bottom-2.5 inset-x-0 text-center text-[10.5px] text-[#C9C2B5] tabular-nums">
            Vista previa · Centro ({settings.islandOffsetX >= 0 ? `+${settings.islandOffsetX}` : settings.islandOffsetX}px, Y {settings.islandOffsetY}px, {settings.islandWidthPx}px)
          </div>
        </div>
      </div>

      {/* Copia de Seguridad en el teléfono */}
      <section className="si-card p-3.5 space-y-2.5">
        <div className="flex items-center justify-between gap-2 px-0.5">
          <h2 className="text-[13.5px] font-bold text-white tracking-tight">
            Copia de seguridad
          </h2>
          <span className="text-[10.5px] font-medium text-[#C9C2B5]">
            {backupSavedAt ? 'Guardada en el teléfono' : 'Sin copia aún'}
          </span>
        </div>

        <button
          type="button"
          onClick={onSaveBackup}
          className="w-full h-[46px] rounded-[16px] flex items-center justify-center gap-2 text-[14px] font-bold text-[#1C1812] cursor-pointer active:scale-[0.98] transition-transform shadow-md"
          style={{
            backgroundColor: accentColor,
            boxShadow: `0 6px 18px ${accentColor}33`,
          }}
        >
          <span aria-hidden="true" className="text-[15px] leading-none">
            💾
          </span>
          <span>Guardar mi isla</span>
        </button>

        {backupSavedAt && (
          <div
            key={`${backupFeedback}-${backupSavedAt}`}
            className={`rounded-[12px] px-3 py-2 text-center text-[11.5px] font-semibold leading-snug ${
              backupFeedback === 'saved' || backupFeedback === 'restored'
                ? 'si-check-pop'
                : ''
            }`}
            style={{
              backgroundColor: 'rgba(62, 198, 122, 0.14)',
              border: '0.5px solid rgba(124, 228, 166, 0.36)',
              color: '#7CE4A6',
            }}
          >
            {backupFeedback === 'restored'
              ? `Isla restaurada ✅ - ${backupSavedAt}`
              : `Copia guardada ✅ - ${backupSavedAt}`}
          </div>
        )}

        <button
          type="button"
          onClick={onRestoreBackup}
          disabled={!backupSavedAt}
          className={`w-full h-[40px] rounded-[14px] flex items-center justify-center gap-2 text-[12.5px] font-semibold border transition-all ${
            backupSavedAt
              ? 'bg-white/8 hover:bg-white/14 border-white/20 text-white cursor-pointer active:scale-[0.98]'
              : 'bg-white/[0.03] border-white/10 text-white/35 cursor-not-allowed'
          }`}
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Restaurar mi isla</span>
        </button>
      </section>

      {/* Tabs: Portrait (selected) / Landscape */}
      <div
        className="p-1 rounded-[18px] grid grid-cols-2 gap-1"
        style={{
          backgroundColor: 'rgba(46, 42, 34, 0.72)',
          border: '0.5px solid rgba(255, 255, 255, 0.18)',
        }}
      >
        {(['portrait', 'landscape'] as const).map((mode) => {
          const selected = settings.orientation === mode;
          return (
            <button
              key={mode}
              type="button"
              onClick={() => onUpdate({ orientation: mode })}
              className="h-[38px] rounded-[14px] flex items-center justify-center gap-2 text-[13px] font-semibold transition-all duration-200 cursor-pointer"
              style={
                selected
                  ? {
                      backgroundColor: accentColor,
                      color: '#1C1812',
                    }
                  : {
                      backgroundColor: 'transparent',
                      color: '#C9C2B5',
                    }
              }
            >
              <Smartphone
                className={`w-3.5 h-3.5 transition-transform duration-200 ${
                  mode === 'landscape' ? 'rotate-90' : ''
                }`}
              />
              <span>{mode === 'portrait' ? 'Portrait' : 'Landscape'}</span>
            </button>
          );
        })}
      </div>

      {/* Power - 5 of 5 on (expanded by default) */}
      {renderGridSection(
        `Power - ${powerOn} of ${POWER_ITEMS.length} on`,
        openPower,
        () => setOpenPower((p) => !p),
        POWER_ITEMS,
        'powerToggles',
        settings.powerToggles,
        'grid-cols-3'
      )}

      {/* Connectivity - 10 of 10 on (collapsed by default) */}
      {renderGridSection(
        `Connectivity - ${connectivityOn} of ${CONNECTIVITY_ITEMS.length} on`,
        openConnectivity,
        () => setOpenConnectivity((p) => !p),
        CONNECTIVITY_ITEMS,
        'connectivityToggles',
        settings.connectivityToggles,
        'grid-cols-2'
      )}

      {/* Activities - 17 of 17 on (collapsed by default) */}
      {renderGridSection(
        `Activities - ${activitiesOn} of ${ACTIVITY_ITEMS.length} on`,
        openActivities,
        () => setOpenActivities((p) => !p),
        ACTIVITY_ITEMS,
        'activityToggles',
        settings.activityToggles,
        'grid-cols-2'
      )}
    </div>
  );
}
