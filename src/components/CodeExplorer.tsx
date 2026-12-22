import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, FileCode2, FolderOpen, Search } from 'lucide-react';
import type { ProjectFile } from '../types/notch';

interface CodeExplorerProps {
  files: ProjectFile[];
  selectedPath: string;
  onSelectPath: (path: string) => void;
  onDownloadZip: () => void;
  downloading: boolean;
}

const KOTLIN_KEYWORDS = new Set([
  'package',
  'import',
  'class',
  'object',
  'data',
  'sealed',
  'fun',
  'val',
  'var',
  'override',
  'private',
  'const',
  'return',
  'if',
  'else',
  'when',
  'for',
  'in',
  'is',
  'as',
  'try',
  'catch',
  'while',
  'break',
  'null',
  'true',
  'false',
  'this',
  'super',
  'companion',
]);

/**
 * Coloreado sintáctico ligero y seguro (sin innerHTML) para Kotlin, XML y Gradle.
 */
function renderHighlightedLine(line: string, language: ProjectFile['language']): React.ReactNode {
  const trimmed = line.trimStart();

  if (language === 'xml') {
    if (trimmed.startsWith('<!--')) {
      return <span className="text-zinc-500 italic">{line}</span>;
    }
    const parts = line.split(/(<\/?[a-zA-Z0-9:._-]+|\s[a-zA-Z0-9:._-]+=|"[^"]*"|\/>|>)/g);
    return parts.map((part, idx) => {
      if (!part) return null;
      if (part.startsWith('"') && part.endsWith('"')) {
        return <span key={idx} className="text-[#86EFAC]">{part}</span>;
      }
      if (part.startsWith('<') || part === '>' || part === '/>') {
        return <span key={idx} className="text-[#93C5FD]">{part}</span>;
      }
      if (part.endsWith('=')) {
        return <span key={idx} className="text-[#F9A8D4]">{part}</span>;
      }
      return <span key={idx}>{part}</span>;
    });
  }

  if (trimmed.startsWith('//') || trimmed.startsWith('/*') || trimmed.startsWith('*')) {
    return <span className="text-zinc-500 italic">{line}</span>;
  }

  // Divide respetando cadenas, anotaciones y palabras clave
  const tokens = line.split(/("(?:[^"\\]|\\.)*"|@[A-Za-z]+|\b[A-Za-z_][A-Za-z0-9_]*\b|\b\d+(?:\.\d+)?[fFL]?\b)/g);
  return tokens.map((token, idx) => {
    if (!token) return null;
    if (token.startsWith('"') && token.endsWith('"')) {
      return <span key={idx} className="text-[#86EFAC]">{token}</span>;
    }
    if (token.startsWith('@')) {
      return <span key={idx} className="text-[#FCD34D]">{token}</span>;
    }
    if (KOTLIN_KEYWORDS.has(token)) {
      return <span key={idx} className="text-[#C4B5FD] font-medium">{token}</span>;
    }
    if (/^\d/.test(token)) {
      return <span key={idx} className="text-[#F9A8D4]">{token}</span>;
    }
    if (/^[A-Z][A-Za-z0-9_]*$/.test(token) && token.length > 1) {
      return <span key={idx} className="text-[#93C5FD]">{token}</span>;
    }
    return <span key={idx}>{token}</span>;
  });
}

export const CodeExplorer: React.FC<CodeExplorerProps> = ({
  files,
  selectedPath,
  onSelectPath,
  onDownloadZip,
  downloading,
}) => {
  const [query, setQuery] = useState('');
  const [copied, setCopied] = useState(false);

  const filteredFiles = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return files;
    return files.filter(
      (f) =>
        f.name.toLowerCase().includes(q) ||
        f.path.toLowerCase().includes(q) ||
        f.description.toLowerCase().includes(q)
    );
  }, [files, query]);

  const grouped = useMemo(() => {
    const map = new Map<string, ProjectFile[]>();
    for (const file of filteredFiles) {
      const existing = map.get(file.folder) ?? [];
      existing.push(file);
      map.set(file.folder, existing);
    }
    return Array.from(map.entries());
  }, [filteredFiles]);

  const activeFile = files.find((f) => f.path === selectedPath) ?? files[0];
  const lines = activeFile ? activeFile.content.split('\n') : [];

  const handleCopy = async () => {
    if (!activeFile) return;
    try {
      await navigator.clipboard.writeText(activeFile.content);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback silencioso si clipboard no está disponible
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold text-white tracking-tight">
            Proyecto Android completo
          </h1>
          <p className="mt-1.5 text-sm text-zinc-400">
            {files.length} archivos listos para abrir en Android Studio · Min SDK 28 · Target SDK 34 · Kotlin + Jetpack Compose
          </p>
        </div>
        <button
          type="button"
          onClick={onDownloadZip}
          disabled={downloading}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium text-white whitespace-nowrap shrink-0 transition-opacity hover:opacity-90 disabled:opacity-60"
          style={{ background: 'linear-gradient(120deg, #7C3AED 0%, #3B82F6 55%, #EC4899 100%)' }}
        >
          <Download className="w-4 h-4" />
          <span>{downloading ? 'Empaquetando...' : 'Descargar .zip completo'}</span>
        </button>
      </div>

      {/* Contenedor IDE */}
      <div className="grid grid-cols-1 lg:grid-cols-[290px_minmax(0,1fr)] rounded-2xl overflow-hidden border border-white/[0.08] bg-[#111116]">
        {/* Árbol lateral de archivos */}
        <div className="border-b lg:border-b-0 lg:border-r border-white/[0.08] flex flex-col max-h-[420px] lg:max-h-[720px]">
          <div className="p-3 border-b border-white/[0.08]">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar archivo Kotlin o XML..."
                className="w-full pl-8 pr-3 py-2 rounded-lg bg-[#0B0B10] border border-white/[0.08] text-xs text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-white/25"
              />
            </div>
          </div>

          <div className="overflow-y-auto studio-scroll p-2 space-y-4">
            {grouped.length === 0 ? (
              <p className="px-3 py-6 text-xs text-zinc-500 text-center">
                No hay archivos que coincidan con «{query}».
              </p>
            ) : (
              grouped.map(([folder, items]) => (
                <div key={folder} className="space-y-0.5">
                  <div className="flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-medium text-zinc-500">
                    <FolderOpen className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{folder}</span>
                  </div>
                  {items.map((file) => {
                    const selected = activeFile?.path === file.path;
                    return (
                      <button
                        key={file.path}
                        type="button"
                        onClick={() => onSelectPath(file.path)}
                        className={`w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-left text-xs transition-colors ${
                          selected
                            ? 'bg-[#1F1F2A] text-white font-medium'
                            : 'text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.04]'
                        }`}
                      >
                        <FileCode2
                          className={`w-3.5 h-3.5 shrink-0 ${
                            selected ? 'text-[#93C5FD]' : 'text-zinc-500'
                          }`}
                        />
                        <span className="truncate font-mono text-[11.5px]">{file.name}</span>
                      </button>
                    );
                  })}
                </div>
              ))
            )}
          </div>
        </div>

        {/* Visor de código */}
        <div className="flex flex-col min-w-0 max-h-[720px] bg-[#0B0B10]">
          {activeFile && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-white/[0.08] bg-[#111116]">
                <div className="min-w-0">
                  <p className="font-mono text-xs text-zinc-100 truncate">{activeFile.path}</p>
                  <p className="text-[11px] text-zinc-400 mt-0.5 truncate">
                    {activeFile.description}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-[11px] text-zinc-500 font-mono tabular-nums">
                    {lines.length} líneas
                  </span>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] text-xs font-medium text-zinc-100 transition-colors"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Copiado</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copiar</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-auto studio-scroll p-4 text-[12.5px] leading-6 font-mono">
                <table className="w-full border-collapse">
                  <tbody>
                    {lines.map((line, i) => (
                      <tr key={i} className="hover:bg-white/[0.025]">
                        <td className="pr-4 text-right select-none text-zinc-600 tabular-nums align-top w-10">
                          {i + 1}
                        </td>
                        <td className="text-zinc-200 whitespace-pre">
                          {renderHighlightedLine(line, activeFile.language)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
