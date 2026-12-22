import { useState } from 'react';
import {
  Camera,
  ChevronRight,
  Layers,
  Maximize2,
  ShieldBan,
  Sparkles,
  X,
} from 'lucide-react';
import { EXEMPT_APP_LIST, QUICK_PRESETS } from '../../data/smartIslandData';
import type { AnimationSpeed, IslandSettingsState } from '../../types/smartIsland';
import { ToggleSwitch } from './ToggleSwitch';

interface ATiScreenProps {
  settings: IslandSettingsState;
  onUpdate: (patch: Partial<IslandSettingsState>) => void;
  accentColor: string;
}

type SheetKey = 'presets' | 'exempt' | 'size' | 'cutout' | 'shadow' | null;

export function ATiScreen({ settings, onUpdate, accentColor }: ATiScreenProps) {
  const [activeSheet, setActiveSheet] = useState<SheetKey>(null);

  const exemptCount = Object.values(settings.exemptApps).filter(Boolean).length;

  const listItems: Array<{
    key: Exclude<SheetKey, null>;
    title: string;
    subtitle: string;
    icon: typeof Sparkles;
  }> = [
    {
      key: 'presets',
      title: 'Quick presets',
      subtitle: 'Estándar, Discreto, Amplio, Notch',
      icon: Sparkles,
    },
    {
      key: 'exempt',
      title: 'Exempt apps',
      subtitle: `${exemptCount} apps omitidas`,
      icon: ShieldBan,
    },
    {
      key: 'size',
      title: 'Size and position',
      subtitle: `${settings.islandWidthPx}px ancho · Y ${settings.islandOffsetY}px · X ${settings.islandOffsetX}`,
      icon: Maximize2,
    },
    {
      key: 'cutout',
      title: 'Corte de cámara',
      subtitle: `X: ${settings.islandOffsetX} · Y: ${settings.islandOffsetY} · ${settings.islandWidthPx}px`,
      icon: Camera,
    },
    {
      key: 'shadow',
      title: 'Shadow',
      subtitle: settings.shadowEnabled
        ? `Activa · ${settings.shadowStrength}%`
        : 'Desactivada',
      icon: Layers,
    },
  ];

  const speeds: Array<{ id: AnimationSpeed; label: string }> = [
    { id: 'relajado', label: 'Relajado' },
    { id: 'normal', label: 'Normal' },
    { id: 'snappy', label: 'Snappy' },
  ];

  return (
    <div className="px-4 pt-2 pb-5 space-y-3.5 relative">
      <header className="px-0.5 py-1">
        <h1 className="text-[22px] font-bold text-white tracking-tight">A ti</h1>
        <p className="text-[12.5px] text-[#C9C2B5] mt-0.5">
          Ajusta el estilo y la respuesta de la isla
        </p>
      </header>

      {/* Selector: Pill compacta vs Estilo muesca superior */}
      <div className="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={() => onUpdate({ styleMode: 'compact-pill', topOffsetPx: 8, islandOffsetY: 8 })}
          className="si-card p-3.5 flex flex-col items-center gap-3 text-center transition-all duration-200 cursor-pointer"
          style={
            settings.styleMode === 'compact-pill'
              ? {
                  borderColor: accentColor,
                  backgroundColor: `${accentColor}1C`,
                }
              : undefined
          }
        >
          <div className="w-full h-11 rounded-[14px] bg-black/40 flex items-center justify-center">
            <span className="w-16 h-4 rounded-full bg-[#050505] border border-white/20 flex items-center justify-end pr-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#2B3752]" />
            </span>
          </div>
          <div>
            <div className="text-[13px] font-bold text-white leading-snug">
              Pill compacta
            </div>
            <div
              className="text-[11px] font-medium mt-0.5"
              style={{
                color: settings.styleMode === 'compact-pill' ? accentColor : '#C9C2B5',
              }}
            >
              {settings.styleMode === 'compact-pill' ? 'Seleccionado' : 'Flotante'}
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onUpdate({ styleMode: 'iphone-notch', topOffsetPx: 0, islandOffsetY: 0 })}
          className="si-card p-3.5 flex flex-col items-center gap-3 text-center transition-all duration-200 cursor-pointer"
          style={
            settings.styleMode === 'iphone-notch'
              ? {
                  borderColor: accentColor,
                  backgroundColor: `${accentColor}1C`,
                }
              : undefined
          }
        >
          <div className="w-full h-11 rounded-[14px] bg-black/40 flex items-start justify-center overflow-hidden">
            <span className="w-20 h-4 rounded-b-[10px] bg-[#050505] border-x border-b border-white/20 flex items-center justify-center">
              <span className="w-6 h-1 rounded-full bg-white/15" />
            </span>
          </div>
          <div>
            <div className="text-[12.5px] font-bold text-white leading-snug">
              Estilo muesca superior
            </div>
            <div
              className="text-[11px] font-medium mt-0.5"
              style={{
                color: settings.styleMode === 'iphone-notch' ? accentColor : '#C9C2B5',
              }}
            >
              {settings.styleMode === 'iphone-notch' ? 'Seleccionado' : 'Integrado'}
            </div>
          </div>
        </button>
      </div>

      {/* Lista de opciones de personalización */}
      <div className="si-card divide-y divide-white/[0.08] overflow-hidden">
        {listItems.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => setActiveSheet(item.key)}
              className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-white/[0.04] transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-9 h-9 rounded-[12px] bg-white/[0.07] text-[#C9C2B5] flex items-center justify-center shrink-0">
                  <Icon className="w-[17px] h-[17px]" />
                </span>
                <div className="min-w-0">
                  <div className="text-[14px] font-bold text-white truncate">
                    {item.title}
                  </div>
                  <div className="text-[12px] text-[#C9C2B5] truncate mt-0.5">
                    {item.subtitle}
                  </div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[#C9C2B5] shrink-0" />
            </button>
          );
        })}
      </div>

      {/* Card: Velocidad de animación */}
      <section className="si-card p-4 space-y-3">
        <div>
          <h2 className="text-[15px] font-bold text-white">Velocidad de animación</h2>
          <p className="text-[12px] text-[#C9C2B5] mt-0.5">
            Define la suavidad al expandir Mi Isla
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {speeds.map((s) => {
            const active = settings.animationSpeed === s.id;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => onUpdate({ animationSpeed: s.id })}
                className="h-[40px] rounded-[14px] text-[12.5px] font-semibold transition-all duration-150 cursor-pointer"
                style={
                  active
                    ? {
                        backgroundColor: accentColor,
                        color: '#1C1812',
                      }
                    : {
                        backgroundColor: 'rgba(255, 255, 255, 0.06)',
                        color: '#C9C2B5',
                        border: '0.5px solid rgba(255, 255, 255, 0.14)',
                      }
                }
              >
                {s.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* Panel inferior contextual dentro del teléfono */}
      {activeSheet && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 backdrop-blur-[2px] p-3"
          onClick={() => setActiveSheet(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="si-sheet-in w-full max-w-[366px] rounded-[26px] p-5 space-y-4 mb-2"
            style={{
              backgroundColor: '#26221B',
              border: '0.5px solid rgba(255, 255, 255, 0.24)',
              boxShadow: '0 -10px 40px rgba(0, 0, 0, 0.65)',
            }}
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-[16px] font-bold text-white">
                {activeSheet === 'presets' && 'Quick presets'}
                {activeSheet === 'exempt' && 'Exempt apps'}
                {activeSheet === 'size' && 'Size and position'}
                {activeSheet === 'cutout' && 'Corte de cámara'}
                {activeSheet === 'shadow' && 'Shadow'}
              </h3>
              <button
                type="button"
                onClick={() => setActiveSheet(null)}
                aria-label="Cerrar panel"
                className="w-8 h-8 rounded-full bg-white/10 text-[#C9C2B5] hover:text-white flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {activeSheet === 'presets' && (
              <div className="space-y-2">
                {QUICK_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => {
                      const presetWidth =
                        preset.id === 'compacto'
                          ? 104
                          : preset.id === 'amplio'
                          ? 158
                          : preset.id === 'notch'
                          ? 144
                          : 126;
                      const presetY = preset.id === 'notch' ? 0 : 8;
                      onUpdate({
                        widthScale: preset.widthScale,
                        heightPx: preset.heightPx,
                        topOffsetPx: presetY,
                        islandWidthPx: presetWidth,
                        islandOffsetX: 0,
                        islandOffsetY: presetY,
                        styleMode: preset.styleMode,
                      });
                      setActiveSheet(null);
                    }}
                    className="w-full p-3 rounded-[16px] text-left hover:bg-white/[0.06] transition-colors cursor-pointer"
                    style={{
                      backgroundColor: 'rgba(255, 255, 255, 0.04)',
                      border: '0.5px solid rgba(255, 255, 255, 0.14)',
                    }}
                  >
                    <div className="text-[13.5px] font-bold text-white">{preset.name}</div>
                    <div className="text-[11.5px] text-[#C9C2B5] mt-0.5">{preset.desc}</div>
                  </button>
                ))}
              </div>
            )}

            {activeSheet === 'exempt' && (
              <div className="space-y-1 divide-y divide-white/[0.08] max-h-[260px] overflow-y-auto si-scroll pr-1">
                {EXEMPT_APP_LIST.map((app) => (
                  <div
                    key={app.id}
                    className="py-2.5 flex items-center justify-between gap-3"
                  >
                    <div>
                      <div className="text-[13.5px] font-semibold text-white">{app.name}</div>
                      <div className="text-[11.5px] text-[#C9C2B5]">{app.category}</div>
                    </div>
                    <ToggleSwitch
                      checked={Boolean(settings.exemptApps[app.id])}
                      accentColor={accentColor}
                      ariaLabel={`Omitir ${app.name}`}
                      onChange={(checked) =>
                        onUpdate({
                          exemptApps: { ...settings.exemptApps, [app.id]: checked },
                        })
                      }
                    />
                  </div>
                ))}
              </div>
            )}

            {activeSheet === 'size' && (
              <div className="space-y-4">
                <label className="block space-y-2">
                  <div className="flex justify-between text-[12.5px]">
                    <span className="text-[#C9C2B5]">Ancho</span>
                    <span className="font-semibold text-white tabular-nums">{settings.islandWidthPx} px</span>
                  </div>
                  <input
                    type="range"
                    min={80}
                    max={200}
                    value={settings.islandWidthPx}
                    onChange={(e) => onUpdate({ islandWidthPx: Number(e.target.value) })}
                    className="si-slider"
                  />
                </label>

                <label className="block space-y-2">
                  <div className="flex justify-between text-[12.5px]">
                    <span className="text-[#C9C2B5]">Desplazamiento Y</span>
                    <span className="font-semibold text-white tabular-nums">{settings.islandOffsetY} px</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={50}
                    value={settings.islandOffsetY}
                    onChange={(e) =>
                      onUpdate({
                        islandOffsetY: Number(e.target.value),
                        topOffsetPx: Number(e.target.value),
                      })
                    }
                    className="si-slider"
                  />
                </label>

                <label className="block space-y-2">
                  <div className="flex justify-between text-[12.5px]">
                    <span className="text-[#C9C2B5]">Desplazamiento X</span>
                    <span className="font-semibold text-white tabular-nums">{settings.islandOffsetX} px</span>
                  </div>
                  <input
                    type="range"
                    min={-100}
                    max={100}
                    value={settings.islandOffsetX}
                    onChange={(e) => onUpdate({ islandOffsetX: Number(e.target.value) })}
                    className="si-slider"
                  />
                </label>
              </div>
            )}

            {activeSheet === 'cutout' && (
              <div className="space-y-4">
                <label className="block space-y-1.5">
                  <div className="flex justify-between text-[12.5px]">
                    <span className="text-white font-medium">Desplazamiento X</span>
                    <span className="font-bold tabular-nums" style={{ color: accentColor }}>
                      {settings.islandOffsetX > 0 ? `+${settings.islandOffsetX}` : settings.islandOffsetX} px
                    </span>
                  </div>
                  <input
                    type="range"
                    min={-100}
                    max={100}
                    value={settings.islandOffsetX}
                    onChange={(e) => onUpdate({ islandOffsetX: Number(e.target.value) })}
                    className="si-slider"
                  />
                </label>

                <label className="block space-y-1.5">
                  <div className="flex justify-between text-[12.5px]">
                    <span className="text-white font-medium">Desplazamiento Y</span>
                    <span className="font-bold tabular-nums" style={{ color: accentColor }}>
                      {settings.islandOffsetY} px
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={50}
                    value={settings.islandOffsetY}
                    onChange={(e) =>
                      onUpdate({
                        islandOffsetY: Number(e.target.value),
                        topOffsetPx: Number(e.target.value),
                      })
                    }
                    className="si-slider"
                  />
                </label>

                <label className="block space-y-1.5">
                  <div className="flex justify-between text-[12.5px]">
                    <span className="text-white font-medium">Ancho</span>
                    <span className="font-bold tabular-nums" style={{ color: accentColor }}>
                      {settings.islandWidthPx} px
                    </span>
                  </div>
                  <input
                    type="range"
                    min={80}
                    max={200}
                    value={settings.islandWidthPx}
                    onChange={(e) => onUpdate({ islandWidthPx: Number(e.target.value) })}
                    className="si-slider"
                  />
                </label>

                <div className="grid grid-cols-2 gap-2 pt-1">
                  {(
                    [
                      { id: 'centro', label: 'Mostrar lente' },
                      { id: 'sin-corte', label: 'Sin corte' },
                    ] as const
                  ).map((opt) => {
                    const selected = settings.cameraCutout === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => onUpdate({ cameraCutout: opt.id })}
                        className="py-2 px-3 rounded-[12px] text-[12px] font-semibold cursor-pointer"
                        style={{
                          backgroundColor: selected ? `${accentColor}22` : 'rgba(255,255,255,0.05)',
                          border: selected
                            ? `0.5px solid ${accentColor}`
                            : '0.5px solid rgba(255,255,255,0.14)',
                          color: selected ? accentColor : '#C9C2B5',
                        }}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {activeSheet === 'shadow' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-[14px] font-semibold text-white">Sombra flotante</div>
                    <div className="text-[11.5px] text-[#C9C2B5]">Profundidad bajo la pill negra</div>
                  </div>
                  <ToggleSwitch
                    checked={settings.shadowEnabled}
                    accentColor={accentColor}
                    ariaLabel="Activar sombra"
                    onChange={(next) => onUpdate({ shadowEnabled: next })}
                  />
                </div>
                <label className="block space-y-2">
                  <div className="flex justify-between text-[12.5px]">
                    <span className="text-[#C9C2B5]">Intensidad</span>
                    <span className="font-semibold text-white tabular-nums">{settings.shadowStrength}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    disabled={!settings.shadowEnabled}
                    value={settings.shadowStrength}
                    onChange={(e) => onUpdate({ shadowStrength: Number(e.target.value) })}
                    className="si-slider disabled:opacity-40"
                  />
                </label>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
