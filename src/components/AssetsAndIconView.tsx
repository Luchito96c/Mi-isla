import React, { useState } from 'react';
import { Check, Copy, Download } from 'lucide-react';
import { GENERATED_ASSETS, type ProjectFile } from '../types/notch';

interface AssetsAndIconViewProps {
  iconXmlFile?: ProjectFile;
  onInspectXml: () => void;
}

export const AssetsAndIconView: React.FC<AssetsAndIconViewProps> = ({
  iconXmlFile,
  onInspectXml,
}) => {
  const [copiedXml, setCopiedXml] = useState(false);

  const handleCopyXml = async () => {
    if (!iconXmlFile) return;
    try {
      await navigator.clipboard.writeText(iconXmlFile.content);
      setCopiedXml(true);
      window.setTimeout(() => setCopiedXml(false), 1800);
    } catch {
      // Silencio si el navegador bloquea clipboard
    }
  };

  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-2xl sm:text-3xl font-semibold text-white tracking-tight">
          Ícono de la app y recursos visuales
        </h1>
        <p className="mt-1.5 text-sm text-zinc-400 max-w-2xl">
          Cápsula negra obsidiana con halo degradado morado, azul y rosa adaptada para launchers modernos en HyperOS, One UI y Pixel.
        </p>
      </div>

      {/* Bloque principal del ícono */}
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] gap-8 items-stretch">
        <div className="rounded-2xl bg-[#111116] border border-white/[0.08] p-8 flex flex-col items-center justify-center gap-6">
          <div className="w-52 h-52 rounded-[44px] overflow-hidden border border-white/[0.1] shadow-[0_24px_60px_-15px_rgba(124,58,237,0.4)] bg-[#09090C]">
            <img
              src={GENERATED_ASSETS.appIcon}
              alt="Ícono oficial de DynamicNotch: cápsula negra con degradado morado, azul y rosa"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <a
              href={GENERATED_ASSETS.appIcon}
              download="dynamicnotch_icon_1024.jpg"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-medium text-white transition-opacity hover:opacity-90"
              style={{ background: 'linear-gradient(120deg, #7C3AED 0%, #3B82F6 55%, #EC4899 100%)' }}
            >
              <Download className="w-3.5 h-3.5" />
              <span>Descargar ícono</span>
            </a>
            <button
              type="button"
              onClick={handleCopyXml}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/[0.07] hover:bg-white/[0.12] border border-white/[0.1] text-xs font-medium text-zinc-100 transition-colors"
            >
              {copiedXml ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedXml ? 'XML copiado' : 'Copiar vector XML'}</span>
            </button>
          </div>
        </div>

        {/* Vista previa en distintas máscaras de Android */}
        <div className="rounded-2xl bg-[#111116] border border-white/[0.08] p-8 flex flex-col justify-between gap-6">
          <div>
            <h2 className="text-lg font-semibold text-white">Adaptación por fabricante</h2>
            <p className="mt-1 text-xs text-zinc-400">
              El archivo <span className="font-mono text-zinc-300">ic_launcher_foreground.xml</span> mantiene la cápsula centrada dentro del área segura de 66 dp.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-5 py-2">
            {[
              { label: 'HyperOS', sub: 'Squircle', radius: '26%' },
              { label: 'Pixel UI', sub: 'Círculo', radius: '9999px' },
              { label: 'One UI', sub: 'Suave', radius: '34%' },
            ].map((shape) => (
              <div key={shape.label} className="flex flex-col items-center gap-2.5">
                <div
                  className="w-20 h-20 sm:w-24 sm:h-24 overflow-hidden border border-white/[0.12] bg-[#09090C]"
                  style={{ borderRadius: shape.radius }}
                >
                  <img
                    src={GENERATED_ASSETS.appIcon}
                    alt={`Vista previa ${shape.label}`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover scale-110"
                  />
                </div>
                <div className="text-center">
                  <p className="text-xs font-medium text-white">{shape.label}</p>
                  <p className="text-[11px] text-zinc-500">{shape.sub}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between border-t border-white/[0.08] pt-4 text-xs text-zinc-400">
            <span>Ruta Android: <span className="font-mono text-zinc-300">res/drawable/ic_launcher_foreground.xml</span></span>
            <button
              type="button"
              onClick={onInspectXml}
              className="text-[#93C5FD] hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Abrir código
            </button>
          </div>
        </div>
      </div>

      {/* Paleta y recursos multimedia del simulador */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-2xl bg-[#111116] border border-white/[0.08] overflow-hidden flex flex-col">
          <div className="aspect-[16/9] bg-[#09090C] overflow-hidden">
            <img
              src={GENERATED_ASSETS.albumCover}
              alt="Carátula de demostración para el reproductor de música"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="p-5 flex items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-semibold text-white">Carátula de prueba</h3>
              <p className="text-xs text-zinc-400 mt-0.5">Usada en el estado de reproductor multimedia.</p>
            </div>
            <a
              href={GENERATED_ASSETS.albumCover}
              download="dynamicnotch_album_cover.jpg"
              className="px-3 py-1.5 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] text-xs text-zinc-200 whitespace-nowrap shrink-0 transition-colors"
            >
              Guardar
            </a>
          </div>
        </div>

        <div className="rounded-2xl bg-[#111116] border border-white/[0.08] overflow-hidden flex flex-col">
          <div className="aspect-[16/9] bg-[#09090C] overflow-hidden">
            <img
              src={GENERATED_ASSETS.wallpaper}
              alt="Fondo de pantalla OLED oscuro estilo HyperOS"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="p-5 flex items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-semibold text-white">Fondo OLED HyperOS</h3>
              <p className="text-xs text-zinc-400 mt-0.5">Tercio superior negro puro para integrar el notch.</p>
            </div>
            <a
              href={GENERATED_ASSETS.wallpaper}
              download="dynamicnotch_wallpaper_hyperos.jpg"
              className="px-3 py-1.5 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] text-xs text-zinc-200 whitespace-nowrap shrink-0 transition-colors"
            >
              Guardar
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
