import React, { useEffect, useState } from 'react';
import { CheckSquare, Download, Square } from 'lucide-react';

interface HyperOsGuideViewProps {
  onDownloadZip: () => void;
  onOpenFile: (path: string) => void;
}

const CHECKLIST_KEY = 'dynamicnotch_hyperos_checklist_v1';

const STEPS = [
  {
    id: 'studio',
    title: '01. Descargar y abrir en Android Studio',
    detail:
      'Descarga el proyecto .zip, descomprímelo y elige File → Open en Android Studio Ladybug o superior con JDK 17.',
    fileRef: 'app/build.gradle.kts',
  },
  {
    id: 'sync',
    title: '02. Sincronizar Gradle y compilar',
    detail:
      'Espera a que Gradle descargue Compose BOM, DataStore y Coil. Conecta tu Xiaomi o emulador Android 13/14 (API 33–34) y pulsa Run.',
    fileRef: 'build.gradle.kts',
  },
  {
    id: 'overlay',
    title: '03. Conceder superposición en pantalla',
    detail:
      'Permite «Mostrar sobre otras apps» (SYSTEM_ALERT_WINDOW) para que MainService pueda dibujar la cápsula y la ventana flotante.',
    fileRef: 'app/src/main/AndroidManifest.xml',
  },
  {
    id: 'listener',
    title: '04. Activar acceso a notificaciones',
    detail:
      'Habilita «DynamicNotch · Acceso a notificaciones». En Android 13+ / HyperOS, si aparece restringido, entra a Info de la app → Permitir ajustes restringidos.',
    fileRef: 'app/src/main/java/com/dynamicnotch/app/service/NotchNotificationListener.kt',
  },
  {
    id: 'post',
    title: '05. Permitir notificaciones del servicio',
    detail:
      'Acepta POST_NOTIFICATIONS para que el ForegroundService mantenga la cápsula activa sin ser terminada por el sistema.',
    fileRef: 'app/src/main/java/com/dynamicnotch/app/service/MainService.kt',
  },
  {
    id: 'hyperos',
    title: '06. Ajustes específicos de HyperOS / Xiaomi',
    detail:
      'En Ajustes → Apps → DynamicNotch activa «Inicio automático», «Mostrar ventanas emergentes en segundo plano» y cambia Ahorro de batería a «Sin restricciones».',
    fileRef: 'app/src/main/java/com/dynamicnotch/app/util/HyperOsHelper.kt',
  },
];

const PERMISSIONS_TABLE = [
  {
    permission: 'SYSTEM_ALERT_WINDOW',
    api: 'API 23+',
    purpose: 'Dibuja la cápsula flotante sobre otras aplicaciones y en modo pantalla completa.',
  },
  {
    permission: 'BIND_NOTIFICATION_LISTENER_SERVICE',
    api: 'API 18+',
    purpose: 'Lee notificaciones, controles de MediaSession (música/carátula) y llamadas.',
  },
  {
    permission: 'FOREGROUND_SERVICE_SPECIAL_USE',
    api: 'API 34+',
    purpose: 'Mantiene vivo el servicio overlay cumpliendo las nuevas reglas de Android 14.',
  },
  {
    permission: 'POST_NOTIFICATIONS',
    api: 'API 33+',
    purpose: 'Requerido en Android 13+ para publicar la notificación persistente del servicio.',
  },
  {
    permission: 'REQUEST_IGNORE_BATTERY_OPTIMIZATIONS',
    api: 'API 23+',
    purpose: 'Evita que MIUI y HyperOS suspendan el proceso tras unos minutos con pantalla apagada.',
  },
];

export const HyperOsGuideView: React.FC<HyperOsGuideViewProps> = ({
  onDownloadZip,
  onOpenFile,
}) => {
  const [checked, setChecked] = useState<Record<string, boolean>>(() => {
    try {
      const saved = window.localStorage.getItem(CHECKLIST_KEY);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(CHECKLIST_KEY, JSON.stringify(checked));
    } catch {
      // Sin almacenamiento disponible
    }
  }, [checked]);

  const completedCount = STEPS.filter((s) => checked[s.id]).length;

  const toggleStep = (id: string) => {
    setChecked((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="space-y-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold text-white tracking-tight">
            Guía de compilación y HyperOS
          </h1>
          <p className="mt-1.5 text-sm text-zinc-400">
            Pasos pensados para principiantes · Progreso guardado: {completedCount} de {STEPS.length} completados.
          </p>
        </div>
        <button
          type="button"
          onClick={onDownloadZip}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/[0.07] hover:bg-white/[0.12] border border-white/[0.1] text-sm font-medium text-white whitespace-nowrap shrink-0 transition-colors"
        >
          <Download className="w-4 h-4" />
          <span>Descargar proyecto</span>
        </button>
      </div>

      {/* Checklist interactivo */}
      <div className="rounded-2xl bg-[#111116] border border-white/[0.08] divide-y divide-white/[0.07]">
        {STEPS.map((step) => {
          const isDone = Boolean(checked[step.id]);
          return (
            <div
              key={step.id}
              className="p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4 hover:bg-white/[0.02] transition-colors"
            >
              <button
                type="button"
                onClick={() => toggleStep(step.id)}
                className="flex items-start gap-3.5 text-left flex-1 min-w-0"
              >
                <span className="mt-0.5 shrink-0 text-zinc-400">
                  {isDone ? (
                    <CheckSquare className="w-5 h-5 text-emerald-400" />
                  ) : (
                    <Square className="w-5 h-5" />
                  )}
                </span>
                <span className="min-w-0">
                  <span
                    className={`block text-sm font-semibold ${
                      isDone ? 'text-zinc-400 line-through' : 'text-white'
                    }`}
                  >
                    {step.title}
                  </span>
                  <span className="block text-xs text-zinc-400 mt-1 leading-relaxed">
                    {step.detail}
                  </span>
                </span>
              </button>

              <button
                type="button"
                onClick={() => onOpenFile(step.fileRef)}
                className="text-xs font-mono text-[#93C5FD] hover:text-white transition-colors whitespace-nowrap shrink-0 sm:mt-0.5 pl-8 sm:pl-0"
              >
                {step.fileRef.split('/').pop()}
              </button>
            </div>
          );
        })}
      </div>

      {/* Tabla técnica de permisos */}
      <div className="space-y-4">
        <h2 className="text-lg font-semibold text-white">Permisos declarados en el Manifest</h2>
        <div className="rounded-2xl border border-white/[0.08] overflow-x-auto bg-[#111116]">
          <table className="w-full text-left border-collapse min-w-[600px]">
            <thead>
              <tr className="border-b border-white/[0.08] text-xs font-medium text-zinc-400">
                <th className="px-5 py-3.5">Permiso Android</th>
                <th className="px-5 py-3.5">Requerido desde</th>
                <th className="px-5 py-3.5">Función dentro de DynamicNotch</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06] text-xs">
              {PERMISSIONS_TABLE.map((row) => (
                <tr key={row.permission} className="hover:bg-white/[0.02]">
                  <td className="px-5 py-3.5 font-mono text-zinc-100 whitespace-nowrap">
                    {row.permission}
                  </td>
                  <td className="px-5 py-3.5 font-mono tabular-nums text-zinc-400 whitespace-nowrap">
                    {row.api}
                  </td>
                  <td className="px-5 py-3.5 text-zinc-300">{row.purpose}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
