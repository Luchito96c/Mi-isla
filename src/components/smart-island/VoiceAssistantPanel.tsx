import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Check,
  CloudSun,
  Mic,
  MicOff,
  Music,
  Phone,
  RotateCcw,
  Send,
  Timer,
  X,
} from 'lucide-react';

export type VoiceAction =
  | { type: 'music' }
  | { type: 'call-mama' }
  | { type: 'timer'; seconds: number; label: string }
  | { type: 'weather' };

interface VoiceAssistantPanelProps {
  islandTop: number;
  accentColor: string;
  vibrationEnabled: boolean;
  onClose: () => void;
  onExecuteAction: (action: VoiceAction) => void;
}

interface SpeechRecognitionResultLike {
  readonly isFinal: boolean;
  readonly 0: { readonly transcript: string };
}

interface SpeechRecognitionEventLike {
  readonly resultIndex: number;
  readonly results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((ev: SpeechRecognitionEventLike) => void) | null;
  onerror: ((ev: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

type AssistantPhase = 'listening' | 'understood' | 'error';

const WAVE_COLORS = [
  '#7CC4FA',
  '#96B8FF',
  '#C4B5FD',
  '#F2D492',
  '#FFFFFF',
  '#F2D492',
  '#9EE0B8',
  '#7CC4FA',
  '#A8D0F8',
];

const QUICK_PHRASES = [
  { label: 'Pon música', icon: Music },
  { label: 'Llama a mamá', icon: Phone },
  { label: 'Pon temporizador 5 min', icon: Timer },
  { label: 'Qué clima hace en Cajamarca', icon: CloudSun },
];

function normalizeSpanish(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[¿?¡!.,;:]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function formatTimerLabel(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function parseVoiceCommand(rawText: string): {
  action: VoiceAction;
  feedback: string;
} | null {
  const norm = normalizeSpanish(rawText);
  if (!norm) return null;

  // 1. Música
  if (
    norm.includes('musica') ||
    norm.includes('spotify') ||
    norm.includes('youtube music') ||
    norm.includes('cancion') ||
    norm.includes('reproduce') ||
    norm.includes('pon algo')
  ) {
    return {
      action: { type: 'music' },
      feedback: 'Abriendo música...',
    };
  }

  // 2. Llama a mamá
  if (
    norm.includes('mama') &&
    (norm.includes('llam') || norm.includes('marc') || norm.includes('habl') || norm.includes('telefon') || norm === 'mama')
  ) {
    return {
      action: { type: 'call-mama' },
      feedback: 'Llamando a Mamá...',
    };
  }

  // 3. Temporizador
  if (
    norm.includes('temporizador') ||
    norm.includes('timer') ||
    norm.includes('cronometro') ||
    /\b\d+\s*(min|minuto|minutos|seg|segundo|segundos)\b/.test(norm)
  ) {
    const numMatch = norm.match(/(\d+)\s*(min|minuto|minutos|seg|segundo|segundos)?/);
    let seconds = 300;
    if (numMatch) {
      const value = Math.max(1, Math.min(60, parseInt(numMatch[1], 10)));
      const unit = numMatch[2] ?? 'min';
      seconds = unit.startsWith('seg') ? value : value * 60;
    }
    const label = formatTimerLabel(seconds);
    return {
      action: { type: 'timer', seconds, label },
      feedback: `Temporizador ${label} iniciado`,
    };
  }

  // 4. Clima en Cajamarca
  if (
    norm.includes('clima') ||
    norm.includes('temperatura') ||
    norm.includes('cajamarca') ||
    norm.includes('calor') ||
    norm.includes('frio') ||
    norm.includes('llueve') ||
    norm.includes('tiempo hace')
  ) {
    return {
      action: { type: 'weather' },
      feedback: '24° ☀️ Cajamarca',
    };
  }

  return null;
}

export function VoiceAssistantPanel({
  islandTop,
  accentColor,
  vibrationEnabled,
  onClose,
  onExecuteAction,
}: VoiceAssistantPanelProps) {
  const [phase, setPhase] = useState<AssistantPhase>('listening');
  const [transcript, setTranscript] = useState('');
  const [feedback, setFeedback] = useState('');
  const [manualInput, setManualInput] = useState('');
  const [micAvailable, setMicAvailable] = useState(true);
  const [liveBars, setLiveBars] = useState<number[] | null>(null);
  const [errorShakeKey, setErrorShakeKey] = useState(0);

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number | null>(null);
  const actionTimerRef = useRef<number | null>(null);
  const handledRef = useRef(false);
  const latestTranscriptRef = useRef('');

  const stopAudioCapture = useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.onresult = null;
        recognitionRef.current.onerror = null;
        recognitionRef.current.onend = null;
        recognitionRef.current.abort();
      } catch {
        // Ignorar error al abortar reconocimiento
      }
      recognitionRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      mediaStreamRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    setLiveBars(null);
  }, []);

  const processPhrase = useCallback(
    (raw: string) => {
      const clean = raw.trim();
      if (!clean || handledRef.current) return;
      handledRef.current = true;
      stopAudioCapture();
      setTranscript(clean);

      const parsed = parseVoiceCommand(clean);
      if (parsed) {
        setPhase('understood');
        setFeedback(parsed.feedback);
        if (vibrationEnabled) {
          try {
            navigator.vibrate?.(20);
          } catch {
            // Sin vibración
          }
        }
        actionTimerRef.current = window.setTimeout(() => {
          onExecuteAction(parsed.action);
        }, 850);
      } else {
        setPhase('error');
        setFeedback('No te entendí, repite');
        setErrorShakeKey((k) => k + 1);
        if (vibrationEnabled) {
          try {
            navigator.vibrate?.([60, 40, 60]);
          } catch {
            // Sin vibración
          }
        }
      }
    },
    [onExecuteAction, stopAudioCapture, vibrationEnabled]
  );

  const startListening = useCallback(() => {
    if (actionTimerRef.current !== null) {
      window.clearTimeout(actionTimerRef.current);
      actionTimerRef.current = null;
    }
    stopAudioCapture();
    handledRef.current = false;
    latestTranscriptRef.current = '';
    setPhase('listening');
    setTranscript('');
    setFeedback('');

    // 1. Nivel real del micrófono para mover las ondas al hablar
    if (typeof navigator !== 'undefined' && navigator.mediaDevices?.getUserMedia) {
      navigator.mediaDevices
        .getUserMedia({ audio: true })
        .then((stream) => {
          if (handledRef.current) {
            stream.getTracks().forEach((t) => t.stop());
            return;
          }
          mediaStreamRef.current = stream;
          const AudioCtx =
            window.AudioContext ||
            (window as unknown as { webkitAudioContext?: typeof AudioContext })
              .webkitAudioContext;
          if (!AudioCtx) return;

          const ctx = new AudioCtx();
          audioCtxRef.current = ctx;
          const src = ctx.createMediaStreamSource(stream);
          const analyser = ctx.createAnalyser();
          analyser.fftSize = 64;
          analyser.smoothingTimeConstant = 0.72;
          src.connect(analyser);

          const data = new Uint8Array(analyser.frequencyBinCount);
          const sample = () => {
            if (!audioCtxRef.current || handledRef.current) return;
            analyser.getByteFrequencyData(data);
            const bars = WAVE_COLORS.map((_, idx) => {
              const bin = data[Math.min(data.length - 1, idx + 1)] ?? 0;
              return Math.max(0.2, Math.min(1, bin / 185));
            });
            setLiveBars(bars);
            rafRef.current = window.requestAnimationFrame(sample);
          };
          rafRef.current = window.requestAnimationFrame(sample);
        })
        .catch(() => {
          setMicAvailable(false);
        });
    } else {
      setMicAvailable(false);
    }

    // 2. Reconocimiento de voz real en español (Web Speech API)
    const win = window as unknown as {
      SpeechRecognition?: SpeechRecognitionCtor;
      webkitSpeechRecognition?: SpeechRecognitionCtor;
    };
    const Recognition = win.SpeechRecognition ?? win.webkitSpeechRecognition;

    if (Recognition) {
      try {
        const rec = new Recognition();
        rec.lang = 'es-PE';
        rec.continuous = false;
        rec.interimResults = true;
        recognitionRef.current = rec;

        rec.onresult = (event: SpeechRecognitionEventLike) => {
          let interim = '';
          let finalText = '';
          for (let i = event.resultIndex; i < event.results.length; i++) {
            const res = event.results[i];
            if (res.isFinal) {
              finalText += res[0].transcript;
            } else {
              interim += res[0].transcript;
            }
          }
          if (finalText.trim()) {
            latestTranscriptRef.current = finalText.trim();
            processPhrase(finalText.trim());
          } else if (interim.trim()) {
            latestTranscriptRef.current = interim.trim();
            setTranscript(interim.trim());
          }
        };

        rec.onerror = (ev) => {
          if (ev.error === 'not-allowed' || ev.error === 'service-not-allowed') {
            setMicAvailable(false);
          }
        };

        rec.onend = () => {
          if (!handledRef.current && latestTranscriptRef.current.trim()) {
            processPhrase(latestTranscriptRef.current);
          }
        };

        rec.start();
      } catch {
        setMicAvailable(false);
      }
    } else {
      setMicAvailable(false);
    }
  }, [processPhrase, stopAudioCapture]);

  useEffect(() => {
    startListening();
    return () => {
      if (actionTimerRef.current !== null) {
        window.clearTimeout(actionTimerRef.current);
      }
      stopAudioCapture();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualInput.trim()) return;
    const text = manualInput.trim();
    setManualInput('');
    processPhrase(text);
  };

  return (
    <div
      className="fixed inset-x-0 z-[9995] px-3.5 pointer-events-none"
      style={{ top: `${islandTop + 48}px` }}
    >
      <div
        key={phase === 'error' ? `err-${errorShakeKey}` : 'voice-panel'}
        onClick={(e) => e.stopPropagation()}
        onPointerDown={(e) => e.stopPropagation()}
        className={`relative w-full rounded-[26px] p-4 text-white overflow-hidden pointer-events-auto ${
          phase === 'error' ? 'si-unlock-shake' : 'si-island-enter'
        }`}
        style={{
          background:
            phase === 'error'
              ? 'linear-gradient(180deg, rgba(46, 16, 16, 0.96) 0%, rgba(16, 10, 10, 0.97) 100%)'
              : phase === 'understood'
              ? 'linear-gradient(180deg, rgba(16, 36, 26, 0.96) 0%, rgba(10, 16, 13, 0.97) 100%)'
              : 'linear-gradient(180deg, rgba(14, 18, 28, 0.96) 0%, rgba(10, 10, 14, 0.97) 100%)',
          backdropFilter: 'blur(24px)',
          WebkitBackdropFilter: 'blur(24px)',
          border:
            phase === 'error'
              ? '0.75px solid rgba(255, 107, 107, 0.45)'
              : phase === 'understood'
              ? '0.75px solid rgba(158, 224, 184, 0.48)'
              : '0.75px solid rgba(168, 208, 248, 0.34)',
          boxShadow:
            phase === 'error'
              ? '0 22px 48px rgba(0, 0, 0, 0.78), 0 0 22px rgba(239, 68, 68, 0.2)'
              : phase === 'understood'
              ? '0 22px 48px rgba(0, 0, 0, 0.78), 0 0 24px rgba(87, 223, 142, 0.2)'
              : '0 22px 48px rgba(0, 0, 0, 0.78), 0 0 28px rgba(124, 196, 250, 0.18)',
        }}
      >
        {/* Resplandor ambiental suave */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-10 left-1/2 -translate-x-1/2 w-[260px] h-[96px] rounded-full blur-2xl si-voice-glow"
          style={{
            background:
              phase === 'error'
                ? 'radial-gradient(circle, rgba(255, 82, 82, 0.28) 0%, transparent 70%)'
                : phase === 'understood'
                ? 'radial-gradient(circle, rgba(87, 223, 142, 0.32) 0%, transparent 70%)'
                : 'radial-gradient(circle, rgba(124, 196, 250, 0.32) 0%, rgba(242, 212, 146, 0.18) 50%, transparent 75%)',
          }}
        />

        {/* Cabecera */}
        <div className="relative flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2 min-w-0">
            <span
              className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${
                phase === 'listening' ? 'si-voice-orb' : ''
              }`}
              style={{
                background:
                  phase === 'error'
                    ? 'rgba(255, 107, 107, 0.22)'
                    : phase === 'understood'
                    ? 'rgba(87, 223, 142, 0.25)'
                    : 'linear-gradient(135deg, #7CC4FA 0%, #F2D492 100%)',
                color:
                  phase === 'error'
                    ? '#FF8A8A'
                    : phase === 'understood'
                    ? '#7BE0A0'
                    : '#14120E',
              }}
            >
              {phase === 'understood' ? (
                <Check className="w-4 h-4" strokeWidth={2.8} />
              ) : phase === 'error' ? (
                <MicOff className="w-3.5 h-3.5" />
              ) : (
                <Mic className="w-3.5 h-3.5" />
              )}
            </span>
            <div className="min-w-0">
              <div className="text-[13px] font-bold leading-tight text-white">
                {phase === 'listening'
                  ? 'Escuchando...'
                  : phase === 'understood'
                  ? 'Entendido'
                  : 'Voz no reconocida'}
              </div>
              <div className="text-[10.5px] text-[#C9C2B5] truncate">
                {phase === 'listening'
                  ? micAvailable
                    ? 'Habla ahora cerca del micrófono'
                    : 'Sin micrófono · elige o escribe abajo'
                  : phase === 'understood'
                  ? feedback
                  : 'Intenta decirlo de nuevo'}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar asistente de voz"
            className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white/80 cursor-pointer shrink-0 transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Ondas de voz animadas (reactivas al micrófono real cuando habla) */}
        <div className="relative h-[46px] rounded-[16px] bg-white/5 border border-white/10 flex items-center justify-center gap-[5px] px-4 mb-3">
          {WAVE_COLORS.map((color, idx) => {
            const baseHeights = [14, 22, 30, 36, 40, 34, 28, 20, 14];
            const barColor =
              phase === 'error'
                ? '#FF6B6B'
                : phase === 'understood'
                ? '#57DF8E'
                : color;
            const liveHeight =
              liveBars && phase === 'listening'
                ? Math.max(6, Math.round(liveBars[idx] * 36))
                : baseHeights[idx];

            return (
              <span
                key={idx}
                className={`w-[3.5px] rounded-full transition-all duration-100 ${
                  phase === 'listening' && !liveBars ? 'si-voice-wave' : ''
                }`}
                style={{
                  height:
                    phase === 'error'
                      ? '7px'
                      : phase === 'understood'
                      ? '10px'
                      : `${liveHeight}px`,
                  backgroundColor: barColor,
                  animationDelay: `${idx * 75}ms`,
                  boxShadow:
                    phase === 'listening' ? `0 0 8px ${barColor}55` : 'none',
                  opacity: phase === 'error' ? 0.72 : 1,
                }}
              />
            );
          })}
        </div>

        {/* Texto entendido en vivo */}
        <div className="relative min-h-[34px] flex items-center justify-center text-center px-2 mb-3">
          {phase === 'error' ? (
            <div className="space-y-1.5 w-full">
              {transcript && (
                <div className="text-[11.5px] text-white/55 truncate">
                  “{transcript}”
                </div>
              )}
              <div className="text-[14px] font-bold text-[#FF8A8A]">
                No te entendí, repite
              </div>
              <button
                type="button"
                onClick={startListening}
                className="inline-flex items-center gap-1.5 mt-1 px-3 py-1.5 rounded-full bg-white/12 hover:bg-white/20 text-[11.5px] font-semibold text-white cursor-pointer active:scale-95 transition-all"
              >
                <RotateCcw className="w-3 h-3" />
                Hablar de nuevo
              </button>
            </div>
          ) : phase === 'understood' ? (
            <div className="space-y-0.5">
              <div className="text-[14px] font-bold text-white">
                “{transcript}”
              </div>
              <div className="text-[11.5px] font-semibold text-[#7BE0A0]">
                {feedback}
              </div>
            </div>
          ) : (
            <p className="text-[13.5px] font-medium text-white/90 leading-snug">
              {transcript ? (
                <>“{transcript}”</>
              ) : (
                <span className="text-[#C9C2B5]">
                  Di: <span className="text-white">“Pon música”</span> o{' '}
                  <span className="text-white">“Llama a mamá”</span>
                </span>
              )}
            </p>
          )}
        </div>

        {/* Comandos rápidos (útiles sin micrófono o para probar en 1 toque) */}
        {phase !== 'understood' && (
          <div className="space-y-2.5 pt-2.5 border-t border-white/10">
            <div className="flex flex-wrap gap-1.5">
              {QUICK_PHRASES.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => processPhrase(item.label)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-white/8 hover:bg-white/16 border border-white/12 text-[11px] font-medium text-white/90 cursor-pointer active:scale-95 transition-all"
                  >
                    <Icon className="w-3 h-3 shrink-0" style={{ color: accentColor }} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>

            <form onSubmit={handleManualSubmit} className="flex items-center gap-2">
              <input
                type="text"
                value={manualInput}
                onChange={(e) => setManualInput(e.target.value)}
                placeholder="Probar otra frase..."
                className="flex-1 min-w-0 h-[34px] px-3 rounded-full bg-white/8 border border-white/14 text-[12px] text-white placeholder:text-white/40 outline-none focus:border-white/35"
              />
              <button
                type="submit"
                disabled={!manualInput.trim()}
                aria-label="Ejecutar frase"
                className="w-[34px] h-[34px] rounded-full flex items-center justify-center shrink-0 cursor-pointer active:scale-95 transition-all disabled:opacity-35"
                style={{ backgroundColor: accentColor, color: '#1C1812' }}
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
