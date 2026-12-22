import { useState } from 'react';
import {
  Camera,
  ChevronRight,
  Eye,
  Gamepad2,
  Globe,
  Lock,
  Maximize,
  Moon,
  Palette,
  RotateCcw,
  Smartphone,
  Vibrate,
  Volume2,
  X,
} from 'lucide-react';
import { ACCENT_THEMES } from '../../data/smartIslandData';
import type { AppLanguage, IslandSettingsState } from '../../types/smartIsland';
import { ANDROID_SDK_CONFIG } from '../../utils/androidCompat';
import { PWAInstallButton } from './PWAInstallButton';
import { ToggleSwitch } from './ToggleSwitch';

interface AjustesScreenProps {
  settings: IslandSettingsState;
  onUpdate: (patch: Partial<IslandSettingsState>) => void;
  onToggleGeneral: (key: keyof IslandSettingsState['generalSettings']) => void;
  onReplaySplash: () => void;
  onLockPhone: () => void;
  onTestOldAndroid: () => void;
  accentColor: string;
}

export function AjustesScreen({
  settings,
  onUpdate,
  onToggleGeneral,
  onReplaySplash,
  onLockPhone,
  onTestOldAndroid,
  accentColor,
}: AjustesScreenProps) {
  const [modal, setModal] = useState<'colores' | 'idioma' | 'corte' | null>(null);
  const [permissionFeedback, setPermissionFeedback] = useState<string | null>(null);

  const activeTheme =
    ACCENT_THEMES.find((t) => t.id === settings.accentTheme) ?? ACCENT_THEMES[0];

  const toggleRows: Array<{
    key: keyof IslandSettingsState['generalSettings'];
    title: string;
    subtitle: string;
    icon: typeof Eye;
  }> = [
    {
      key: 'alwaysVisible',
      title: 'Isla siempre visible',
      subtitle: 'Mantener la pill visible sobre otras apps',
      icon: Eye,
    },
    {
      key: 'lockScreen',
      title: 'Mostrar en pantalla de bloqueo',
      subtitle: 'Permitir alertas compactas con bloqueo activo',
      icon: Lock,
    },
    {
      key: 'hideFullscreen',
      title: 'Ocultar en pantalla completa',
      subtitle: 'Se retira en videos y juegos horizontales',
      icon: Maximize,
    },
    {
      key: 'vibration',
      title: 'Vibración',
      subtitle: 'Respuesta háptica suave al expandir',
      icon: Vibrate,
    },
    {
      key: 'sounds',
      title: 'Sonidos',
      subtitle: 'Tonos discretos al recibir alertas',
      icon: Volume2,
    },
  ];

  return (
    <div className="px-4 pt-2 pb-5 space-y-3.5">
      <header className="px-0.5 py-1">
        <h1 className="text-[22px] font-bold text-white tracking-tight">Ajustes</h1>
        <p className="text-[12.5px] text-[#C9C2B5] mt-0.5">
          Comportamiento general y preferencias
        </p>
      </header>

      {/* Notificaciones */}
      <div className="si-card overflow-hidden">
        <div className="px-4 pt-3.5 pb-1 flex items-center justify-between">
          <h2 className="text-[13px] font-bold text-[#C9C2B5]">Notificaciones</h2>
          <span className="text-[11px] font-semibold tabular-nums" style={{ color: accentColor }}>
            {settings.generalSettings.expandOnlyOnTap ? 'Solo al tocar' : 'Auto-expandir'}
          </span>
        </div>
        <div className="px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span
              className="w-9 h-9 rounded-[12px] flex items-center justify-center shrink-0"
              style={{ backgroundColor: `${accentColor}22`, color: accentColor }}
            >
              <Maximize className="w-[17px] h-[17px]" />
            </span>
            <div className="min-w-0">
              <div className="text-[13.5px] font-bold text-white leading-snug">
                Expandir solo al tocar
              </div>
              <div className="text-[11.5px] text-[#C9C2B5] truncate mt-0.5">
                Llegan en cápsula pequeña sin abrirse solas
              </div>
            </div>
          </div>
          <ToggleSwitch
            checked={settings.generalSettings.expandOnlyOnTap}
            accentColor={accentColor}
            ariaLabel="Expandir solo al tocar"
            onChange={() => onToggleGeneral('expandOnlyOnTap')}
          />
        </div>
      </div>

      {/* Modos: Modo Juego y No Molestar */}
      <div className="si-card divide-y divide-white/[0.08] overflow-hidden">
        <div className="px-4 pt-3.5 pb-1.5 flex items-center justify-between">
          <h2 className="text-[13px] font-bold text-[#C9C2B5]">Modos</h2>
          {(settings.generalSettings.gameMode || settings.generalSettings.doNotDisturb) && (
            <span className="text-[11px] font-semibold" style={{ color: accentColor }}>
              {settings.generalSettings.gameMode && settings.generalSettings.doNotDisturb
                ? 'Ambos activos'
                : settings.generalSettings.gameMode
                ? 'Modo Juego activo'
                : 'No Molestar activo'}
            </span>
          )}
        </div>

        <div className="px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span
              className="w-9 h-9 rounded-[12px] flex items-center justify-center shrink-0"
              style={{
                backgroundColor: settings.generalSettings.gameMode
                  ? `${accentColor}28`
                  : 'rgba(255, 255, 255, 0.07)',
                color: settings.generalSettings.gameMode ? accentColor : '#C9C2B5',
              }}
            >
              <Gamepad2 className="w-[17px] h-[17px]" />
            </span>
            <div className="min-w-0">
              <div className="text-[13.5px] font-bold text-white leading-snug">
                Modo Juego
              </div>
              <div className="text-[11.5px] text-[#C9C2B5] truncate mt-0.5">
                Esconde la isla y deja solo un puntito con el logo
              </div>
            </div>
          </div>
          <ToggleSwitch
            checked={settings.generalSettings.gameMode}
            accentColor={accentColor}
            ariaLabel="Modo Juego"
            onChange={() => onToggleGeneral('gameMode')}
          />
        </div>

        <div className="px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span
              className="w-9 h-9 rounded-[12px] flex items-center justify-center shrink-0"
              style={{
                backgroundColor: settings.generalSettings.doNotDisturb
                  ? `${accentColor}28`
                  : 'rgba(255, 255, 255, 0.07)',
                color: settings.generalSettings.doNotDisturb ? accentColor : '#C9C2B5',
              }}
            >
              <Moon className="w-[17px] h-[17px]" />
            </span>
            <div className="min-w-0">
              <div className="text-[13.5px] font-bold text-white leading-snug">
                No Molestar
              </div>
              <div className="text-[11.5px] text-[#C9C2B5] truncate mt-0.5">
                No abre ventanas; guarda los logos en el círculo
              </div>
            </div>
          </div>
          <ToggleSwitch
            checked={settings.generalSettings.doNotDisturb}
            accentColor={accentColor}
            ariaLabel="No Molestar"
            onChange={() => onToggleGeneral('doNotDisturb')}
          />
        </div>
      </div>

      {/* Corte de cámara (controles en vivo X, Y y Ancho) */}
      <div className="si-card overflow-hidden">
        <button
          type="button"
          onClick={() => setModal('corte')}
          className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-white/[0.04] transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-3 min-w-0">
            <span
              className="w-9 h-9 rounded-[12px] flex items-center justify-center shrink-0"
              style={{ backgroundColor: `${accentColor}22`, color: accentColor }}
            >
              <Camera className="w-[17px] h-[17px]" />
            </span>
            <div className="min-w-0">
              <div className="text-[14px] font-bold text-white">Corte de cámara</div>
              <div className="text-[11.5px] text-[#C9C2B5] truncate mt-0.5 tabular-nums">
                X: {settings.islandOffsetX} · Y: {settings.islandOffsetY} · Ancho: {settings.islandWidthPx}px
              </div>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-[#C9C2B5] shrink-0" />
        </button>
      </div>

      {/* Toggles principales */}
      <div className="si-card divide-y divide-white/[0.08] overflow-hidden">
        {toggleRows.map((row) => {
          const Icon = row.icon;
          const checked = settings.generalSettings[row.key];
          return (
            <div
              key={row.key}
              className="px-4 py-3.5 flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-9 h-9 rounded-[12px] bg-white/[0.07] text-[#C9C2B5] flex items-center justify-center shrink-0">
                  <Icon className="w-[17px] h-[17px]" />
                </span>
                <div className="min-w-0">
                  <div className="text-[13.5px] font-bold text-white leading-snug">
                    {row.title}
                  </div>
                  <div className="text-[11.5px] text-[#C9C2B5] truncate mt-0.5">
                    {row.subtitle}
                  </div>
                </div>
              </div>
              <ToggleSwitch
                checked={checked}
                accentColor={accentColor}
                ariaLabel={row.title}
                onChange={() => onToggleGeneral(row.key)}
              />
            </div>
          );
        })}
      </div>

      {/* Colores e Idioma */}
      <div className="si-card divide-y divide-white/[0.08] overflow-hidden">
        <button
          type="button"
          onClick={() => setModal('colores')}
          className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-white/[0.04] transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-9 h-9 rounded-[12px] bg-white/[0.07] text-[#C9C2B5] flex items-center justify-center shrink-0">
              <Palette className="w-[17px] h-[17px]" />
            </span>
            <div className="min-w-0">
              <div className="text-[14px] font-bold text-white">Colores</div>
              <div className="text-[11.5px] text-[#C9C2B5] truncate mt-0.5">
                {activeTheme.name}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span
              className="w-4 h-4 rounded-full border border-white/30"
              style={{ backgroundColor: activeTheme.hex }}
            />
            <ChevronRight className="w-4 h-4 text-[#C9C2B5]" />
          </div>
        </button>

        <button
          type="button"
          onClick={() => setModal('idioma')}
          className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-white/[0.04] transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-9 h-9 rounded-[12px] bg-white/[0.07] text-[#C9C2B5] flex items-center justify-center shrink-0">
              <Globe className="w-[17px] h-[17px]" />
            </span>
            <div className="min-w-0">
              <div className="text-[14px] font-bold text-white">Idioma</div>
              <div className="text-[11.5px] text-[#C9C2B5] truncate mt-0.5">
                {settings.language === 'es' ? 'Español' : 'English'}
              </div>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-[#C9C2B5] shrink-0" />
        </button>
      </div>

      {/* Probar bloqueo y splash */}
      <div className="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={onLockPhone}
          className="si-card px-3 py-3.5 flex items-center justify-center gap-1.5 text-[12.5px] font-semibold text-white hover:bg-white/[0.08] transition-colors cursor-pointer"
        >
          <Lock className="w-4 h-4 shrink-0" style={{ color: accentColor }} />
          <span className="truncate">Probar bloqueo</span>
        </button>

        <button
          type="button"
          onClick={onReplaySplash}
          className="si-card px-3 py-3.5 flex items-center justify-center gap-1.5 text-[12.5px] font-semibold text-[#C9C2B5] hover:text-white transition-colors cursor-pointer"
        >
          <RotateCcw className="w-4 h-4 shrink-0" />
          <span className="truncate">Pantalla inicio</span>
        </button>
      </div>

      <section className="si-card p-3.5 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <span
              className="w-9 h-9 rounded-[12px] flex items-center justify-center shrink-0"
              style={{ backgroundColor: `${accentColor}20`, color: accentColor }}
            >
              <Smartphone className="w-[17px] h-[17px]" />
            </span>
            <div className="min-w-0">
              <div className="text-[13.5px] font-bold text-white leading-snug">
                Compatibilidad Android
              </div>
              <div className="text-[11px] text-[#C9C2B5] tabular-nums">
                {ANDROID_SDK_CONFIG.supportedRangeLabel}
              </div>
            </div>
          </div>
          <span
            className="px-2 py-0.5 rounded-full text-[10.5px] font-semibold tabular-nums shrink-0"
            style={{
              backgroundColor: 'rgba(62, 198, 122, 0.16)',
              color: '#7CE4A6',
              border: '0.5px solid rgba(124, 228, 166, 0.36)',
            }}
          >
            SDK {ANDROID_SDK_CONFIG.minSdkVersion}–{ANDROID_SDK_CONFIG.targetSdkVersion}
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2 pt-0.5 text-center tabular-nums">
          <div className="rounded-[12px] bg-white/[0.05] border border-white/10 py-2 px-1">
            <div className="text-[10px] text-[#C9C2B5]">minSdk</div>
            <div className="text-[13px] font-bold text-white">
              {ANDROID_SDK_CONFIG.minSdkVersion}
            </div>
            <div className="text-[9.5px] text-[#C9C2B5]/80">Android 8.0</div>
          </div>
          <div className="rounded-[12px] bg-white/[0.05] border border-white/10 py-2 px-1">
            <div className="text-[10px] text-[#C9C2B5]">targetSdk</div>
            <div className="text-[13px] font-bold text-white">
              {ANDROID_SDK_CONFIG.targetSdkVersion}
            </div>
            <div className="text-[9.5px] text-[#C9C2B5]/80">Android 14</div>
          </div>
          <div className="rounded-[12px] bg-white/[0.05] border border-white/10 py-2 px-1">
            <div className="text-[10px] text-[#C9C2B5]">compileSdk</div>
            <div className="text-[13px] font-bold text-white">
              {ANDROID_SDK_CONFIG.compileSdkVersion}
            </div>
            <div className="text-[9.5px] text-[#C9C2B5]/80">Hasta 16</div>
          </div>
        </div>

        <button
          type="button"
          onClick={onTestOldAndroid}
          className="w-full h-[36px] rounded-[12px] bg-white/[0.06] hover:bg-white/[0.11] border border-white/14 text-[12px] font-semibold text-[#C9C2B5] hover:text-white transition-colors cursor-pointer"
        >
          Probar mensaje en Android &lt; 8.0
        </button>
      </section>

      <PWAInstallButton accentColor={accentColor} />

      {/* PERMISOS XIAOMI / REDMI */}
      <section
        className="si-card p-4 space-y-3"
        style={{
          border: '1px solid rgba(239, 68, 68, 0.5)',
          backgroundColor: 'rgba(28, 16, 16, 0.92)',
        }}
      >
        <div className="space-y-1">
          <h2 className="text-[20px] font-extrabold tracking-tight text-[#EF4444] leading-tight">
            PERMISOS XIAOMI / REDMI
          </h2>
          <p className="text-[11px] font-medium text-[#C9C2B5]">
            Mi Isla - Android 8.0 hasta Android 17
          </p>
        </div>

        <div className="space-y-2.5">
          {[
            {
              id: 'overlay',
              label: 'Mostrar sobre otras apps',
              hint: 'Ve a Ajustes → Apps → Mi Isla → Mostrar sobre otras apps → Activar.',
            },
            {
              id: 'autostart',
              label: 'Inicio automático',
              hint: 'Ve a Ajustes → Apps → Permisos → Inicio automático → Activar Mi Isla.',
            },
            {
              id: 'battery',
              label: 'Sin restricciones de batería',
              hint: 'Ve a Ajustes → Apps → Mi Isla → Ahorro de batería → Sin restricciones.',
            },
          ].map((perm) => (
            <div key={perm.id} className="space-y-1.5">
              <div className="text-[13.5px] font-bold text-white px-0.5">
                {perm.label}
              </div>
              <button
                type="button"
                onClick={() =>
                  setPermissionFeedback((prev) =>
                    prev === perm.hint ? null : perm.hint
                  )
                }
                className="w-full h-[48px] rounded-[14px] bg-[#FACC15] hover:bg-[#FDE047] text-[#141210] text-[15px] font-extrabold tracking-tight flex items-center justify-center shadow-md cursor-pointer active:scale-[0.98] transition-all"
              >
                Dar permiso
              </button>
            </div>
          ))}
        </div>

        {permissionFeedback && (
          <div className="rounded-[12px] bg-white/[0.07] border border-[#FACC15]/40 px-3 py-2.5 text-[11.5px] text-[#FDE68A] leading-snug">
            {permissionFeedback}
          </div>
        )}
      </section>

      <p className="text-center text-[11px] text-[#C9C2B5]/65 pt-1">
        Mi Isla - Android 8.0 hasta Android 17
      </p>

      {/* Panel inferior contextual dentro del teléfono */}
      {modal && (
        <div
          className={`fixed inset-0 z-50 flex items-end justify-center p-3 ${
            modal === 'corte' ? 'bg-black/20' : 'bg-black/55 backdrop-blur-[2px]'
          }`}
          onClick={() => setModal(null)}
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
            <div className="flex items-center justify-between">
              <h3 className="text-[16px] font-bold text-white">
                {modal === 'corte' && 'Corte de cámara'}
                {modal === 'colores' && 'Colores'}
                {modal === 'idioma' && 'Idioma'}
              </h3>
              <button
                type="button"
                onClick={() => setModal(null)}
                aria-label="Cerrar"
                className="w-8 h-8 rounded-full bg-white/10 text-[#C9C2B5] hover:text-white flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {modal === 'corte' && (
              <div className="space-y-4">
                <p className="text-[11.5px] text-[#C9C2B5]">
                  Mueve los controles para ajustar la cápsula negra en vivo arriba.
                </p>

                <label className="block space-y-2">
                  <div className="flex justify-between text-[13px]">
                    <span className="text-white font-medium">Desplazamiento X</span>
                    <span className="font-bold tabular-nums" style={{ color: accentColor }}>
                      {settings.islandOffsetX > 0 ? `+${settings.islandOffsetX}` : settings.islandOffsetX} px
                    </span>
                  </div>
                  <input
                    type="range"
                    min={-100}
                    max={100}
                    step={1}
                    value={settings.islandOffsetX}
                    onChange={(e) => onUpdate({ islandOffsetX: Number(e.target.value) })}
                    className="si-slider"
                  />
                  <div className="flex justify-between text-[10.5px] text-[#C9C2B5]/70 tabular-nums">
                    <span>-100</span>
                    <span>0</span>
                    <span>+100</span>
                  </div>
                </label>

                <label className="block space-y-2">
                  <div className="flex justify-between text-[13px]">
                    <span className="text-white font-medium">Desplazamiento Y</span>
                    <span className="font-bold tabular-nums" style={{ color: accentColor }}>
                      {settings.islandOffsetY} px
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={50}
                    step={1}
                    value={settings.islandOffsetY}
                    onChange={(e) =>
                      onUpdate({
                        islandOffsetY: Number(e.target.value),
                        topOffsetPx: Number(e.target.value),
                      })
                    }
                    className="si-slider"
                  />
                  <div className="flex justify-between text-[10.5px] text-[#C9C2B5]/70 tabular-nums">
                    <span>0</span>
                    <span>8</span>
                    <span>50</span>
                  </div>
                </label>

                <label className="block space-y-2">
                  <div className="flex justify-between text-[13px]">
                    <span className="text-white font-medium">Ancho</span>
                    <span className="font-bold tabular-nums" style={{ color: accentColor }}>
                      {settings.islandWidthPx} px
                    </span>
                  </div>
                  <input
                    type="range"
                    min={80}
                    max={200}
                    step={1}
                    value={settings.islandWidthPx}
                    onChange={(e) => onUpdate({ islandWidthPx: Number(e.target.value) })}
                    className="si-slider"
                  />
                  <div className="flex justify-between text-[10.5px] text-[#C9C2B5]/70 tabular-nums">
                    <span>80 px</span>
                    <span>126 px</span>
                    <span>200 px</span>
                  </div>
                </label>

                <button
                  type="button"
                  onClick={() =>
                    onUpdate({
                      islandOffsetX: 0,
                      islandOffsetY: 8,
                      islandWidthPx: 126,
                      topOffsetPx: 8,
                      heightPx: 37,
                    })
                  }
                  className="w-full h-[38px] rounded-[14px] text-[12.5px] font-semibold text-white bg-white/10 hover:bg-white/15 transition-colors cursor-pointer"
                >
                  Restablecer al centro (X: 0, Y: 8, 126px)
                </button>
              </div>
            )}

            {modal === 'colores' && (
              <div className="grid grid-cols-2 gap-2.5">
                {ACCENT_THEMES.map((theme) => {
                  const selected = settings.accentTheme === theme.id;
                  return (
                    <button
                      key={theme.id}
                      type="button"
                      onClick={() => {
                        onUpdate({ accentTheme: theme.id });
                        setModal(null);
                      }}
                      className="p-3 rounded-[16px] flex items-center gap-2.5 text-left transition-colors cursor-pointer"
                      style={{
                        backgroundColor: selected ? theme.darkBg : 'rgba(255,255,255,0.05)',
                        border: selected
                          ? `0.5px solid ${theme.hex}`
                          : '0.5px solid rgba(255,255,255,0.14)',
                      }}
                    >
                      <span
                        className="w-5 h-5 rounded-full shrink-0 border border-white/25"
                        style={{ backgroundColor: theme.hex }}
                      />
                      <span className="text-[12.5px] font-semibold text-white truncate">
                        {theme.name}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            {modal === 'idioma' && (
              <div className="space-y-2">
                {(
                  [
                    { id: 'es', label: 'Español', desc: 'Idioma predeterminado' },
                    { id: 'en', label: 'English', desc: 'Etiquetas del sistema en inglés' },
                  ] as Array<{ id: AppLanguage; label: string; desc: string }>
                ).map((lang) => {
                  const selected = settings.language === lang.id;
                  return (
                    <button
                      key={lang.id}
                      type="button"
                      onClick={() => {
                        onUpdate({ language: lang.id });
                        setModal(null);
                      }}
                      className="w-full p-3 rounded-[16px] text-left cursor-pointer transition-colors"
                      style={{
                        backgroundColor: selected ? `${accentColor}22` : 'rgba(255,255,255,0.05)',
                        border: selected
                          ? `0.5px solid ${accentColor}`
                          : '0.5px solid rgba(255,255,255,0.14)',
                      }}
                    >
                      <div className="text-[13.5px] font-bold text-white">{lang.label}</div>
                      <div className="text-[11.5px] text-[#C9C2B5]">{lang.desc}</div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
