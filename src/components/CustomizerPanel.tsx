import React from 'react';
import { RotateCcw } from 'lucide-react';
import {
  ACCENT_THEMES,
  DEFAULT_CONFIG,
  DEVICE_PRESETS,
  type NotchConfig,
} from '../types/notch';

interface CustomizerPanelProps {
  config: NotchConfig;
  onChange: (next: NotchConfig) => void;
  onOpenCode: () => void;
}

export const CustomizerPanel: React.FC<CustomizerPanelProps> = ({
  config,
  onChange,
  onOpenCode,
}) => {
  const update = <K extends keyof NotchConfig>(key: K, value: NotchConfig[K]) => {
    onChange({ ...config, [key]: value });
  };

  return (
    <aside className="rounded-2xl bg-[#111116] border border-white/[0.08] p-6 flex flex-col gap-6">
      <div className="flex items-start justify-between gap-4 border-b border-white/[0.08] pb-4">
        <div>
          <h2 className="text-lg font-semibold text-white">Personalización</h2>
          <p className="mt-1 text-xs text-zinc-400">
            Ajusta la geometría, el degradado y la física spring. Los valores se guardan en{' '}
            <span className="font-mono text-zinc-300">NotchState.kt</span>.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onChange(DEFAULT_CONFIG)}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs text-zinc-400 hover:text-white hover:bg-white/[0.06] transition-colors shrink-0"
          title="Restablecer valores"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset</span>
        </button>
      </div>

      {/* Perfil de cámara / dispositivo */}
      <div className="space-y-2.5">
        <label className="text-xs font-medium text-zinc-200 block">
          Detección de notch por equipo
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
          {DEVICE_PRESETS.map((preset) => {
            const active = config.deviceId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => update('deviceId', preset.id)}
                className={`text-left px-3 py-2.5 rounded-xl border transition-colors ${
                  active
                    ? 'bg-[#1B1B24] border-white/25 text-white'
                    : 'bg-white/[0.02] border-white/[0.06] text-zinc-400 hover:text-zinc-200 hover:border-white/[0.12]'
                }`}
              >
                <div className="text-xs font-medium truncate">{preset.name}</div>
                <div className="text-[11px] text-zinc-500 mt-0.5 truncate">
                  {preset.brand} · {preset.osLabel}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Tema de color / borde degradado */}
      <div className="space-y-2.5">
        <label className="text-xs font-medium text-zinc-200 block">
          Borde y acento de la cápsula
        </label>
        <div className="grid grid-cols-2 gap-1.5">
          {ACCENT_THEMES.map((theme) => {
            const active = config.themeId === theme.id;
            return (
              <button
                key={theme.id}
                type="button"
                onClick={() => update('themeId', theme.id)}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-xl border text-left transition-colors ${
                  active
                    ? 'bg-[#1B1B24] border-white/25 text-white'
                    : 'bg-white/[0.02] border-white/[0.06] text-zinc-400 hover:text-zinc-200 hover:border-white/[0.12]'
                }`}
              >
                <span
                  aria-hidden="true"
                  className="w-4 h-4 rounded-full shrink-0 ring-1 ring-white/20"
                  style={{ background: theme.cssGradient }}
                />
                <span className="text-xs truncate">{theme.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Sliders de tamaño y posición */}
      <div className="space-y-4 border-t border-white/[0.08] pt-5">
        <SliderField
          label="Ancho de cápsula"
          value={config.capsuleWidthPercent ?? 55}
          min={35}
          max={75}
          step={1}
          unit="%"
          onChange={(v) => update('capsuleWidthPercent', v)}
        />
        <SliderField
          label="Alto en reposo"
          value={config.baseHeight}
          min={24}
          max={44}
          step={1}
          unit="dp"
          onChange={(v) => update('baseHeight', v)}
        />
        <SliderField
          label="Desplazamiento vertical (Y)"
          value={config.offsetY}
          min={0}
          max={36}
          step={1}
          unit="dp"
          onChange={(v) => update('offsetY', v)}
        />
        <SliderField
          label="Desplazamiento horizontal (X)"
          value={config.offsetX}
          min={-40}
          max={40}
          step={1}
          unit="dp"
          onChange={(v) => update('offsetX', v)}
        />
        <SliderField
          label="Opacidad de fondo"
          value={config.capsuleOpacity}
          min={70}
          max={100}
          step={1}
          unit="%"
          onChange={(v) => update('capsuleOpacity', v)}
        />
      </div>

      {/* Física de animación Spring */}
      <div className="space-y-4 border-t border-white/[0.08] pt-5">
        <SliderField
          label="Rigidez del spring (Stiffness)"
          value={config.springStiffness}
          min={200}
          max={700}
          step={10}
          unit=""
          onChange={(v) => update('springStiffness', v)}
        />
        <SliderField
          label="Amortiguación (DampingRatio)"
          value={config.springDamping}
          min={0.5}
          max={0.98}
          step={0.02}
          unit=""
          decimals={2}
          onChange={(v) => update('springDamping', v)}
        />

        <label className="flex items-center justify-between gap-3 pt-1 cursor-pointer">
          <span className="text-xs text-zinc-300">Resplandor degradado al expandir</span>
          <input
            type="checkbox"
            checked={config.showBorderGlow}
            onChange={(e) => update('showBorderGlow', e.target.checked)}
            className="w-4 h-4 accent-[#7C3AED] rounded cursor-pointer"
          />
        </label>
      </div>

      <button
        type="button"
        onClick={onOpenCode}
        className="w-full py-2.5 px-4 rounded-xl bg-white/[0.07] hover:bg-white/[0.12] border border-white/[0.1] text-xs font-medium text-white transition-colors"
      >
        Ver estos valores en NotchState.kt
      </button>
    </aside>
  );
};

interface SliderFieldProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit: string;
  decimals?: number;
  onChange: (value: number) => void;
}

function SliderField({
  label,
  value,
  min,
  max,
  step,
  unit,
  decimals = 0,
  onChange,
}: SliderFieldProps) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="text-zinc-300">{label}</span>
        <span className="font-mono tabular-nums text-zinc-100">
          {decimals > 0 ? value.toFixed(decimals) : Math.round(value)}
          {unit ? ` ${unit}` : ''}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="studio-slider"
      />
    </div>
  );
}
