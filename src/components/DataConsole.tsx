import { useState, useMemo, type ReactNode } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Search,
  Download,
  Copy,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  FileSpreadsheet,
  Braces,
  Terminal,
  RotateCcw,
  WrapText,
} from 'lucide-react';
import { toast } from 'sonner';
import type { Lang } from '../types';
import { CONTENT } from '../data/content';
import { LEAD_SCRAPER_PYTHON_SNIPPET, SAMPLE_LEADS } from '../data/leads';
import { N8N_WORKFLOW_JSON, N8N_WORKFLOW_JSON_STRING } from '../data/workflow';
import { cn, copyText, downloadFile, exportLeadsCsv } from '../lib/utils';

interface DataConsoleProps {
  lang: Lang;
}

type ConsoleTab = 'csv' | 'json' | 'python';
type EmailFilter = 'all' | 'valid' | 'missing';
type SortKey = 'company' | 'category' | 'city' | 'email_status';
type SortDir = 'asc' | 'desc';

const PILL_SPRING = { type: 'spring' as const, stiffness: 420, damping: 34, mass: 0.8 };
const EASE_OUT = [0.23, 1, 0.32, 1] as const;

function highlightJsonLine(line: string): ReactNode {
  const keyMatch = /^(\s*)("(?:[^"\\]|\\.)*")(\s*:\s*)(.*)$/.exec(line);
  if (!keyMatch) {
    const trimmed = line.trim();
    if (/^"(?:[^"\\]|\\.)*",?$/.test(trimmed)) {
      return <span className="text-[#34d399]">{line}</span>;
    }
    if (/^-?\d+(\.\d+)?,?$/.test(trimmed)) {
      return <span className="text-[#fbbf24]">{line}</span>;
    }
    return <span className="text-[#8494a2]">{line}</span>;
  }

  const [, indent, key, sep, rest] = keyMatch;
  let valueNode: ReactNode = <span className="text-[#8494a2]">{rest}</span>;

  if (/^"(?:[^"\\]|\\.)*",?$/.test(rest)) {
    valueNode = <span className="text-[#34d399]">{rest}</span>;
  } else if (/^-?\d+(\.\d+)?,?$/.test(rest)) {
    valueNode = <span className="text-[#fbbf24]">{rest}</span>;
  } else if (/^(true|false|null),?$/.test(rest)) {
    valueNode = <span className="text-[#38bdf8]">{rest}</span>;
  }

  return (
    <>
      {indent}
      <span className="text-[#5eead4]">{key}</span>
      <span className="text-[#8494a2]">{sep}</span>
      {valueNode}
    </>
  );
}

/**
 * Full lightweight Python tokenizer (comments, strings, keywords, type hints,
 * numbers/booleans) rendered cleanly as React nodes without innerHTML.
 */
function highlightPythonLine(line: string): ReactNode {
  const trimmed = line.trim();
  if (trimmed.startsWith('#')) {
    return <span className="text-[#8494a2] italic">{line}</span>;
  }

  const tokenRegex =
    /(r?"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|\b(?:def|return|if|else|elif|for|in|not|or|and|continue|True|False|None)\b|\b(?:str|int|bool|Iterable|dict|list|tuple|set)\b|\b\d+\b)/g;

  const parts: ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = tokenRegex.exec(line)) !== null) {
    if (match.index > lastIndex) {
      parts.push(
        <span key={`t-${lastIndex}`} className="text-[#d8e4ed]">
          {line.slice(lastIndex, match.index)}
        </span>,
      );
    }

    const tok = match[0];
    let cls = 'text-[#d8e4ed]';

    if (tok.startsWith('"') || tok.startsWith("'") || tok.startsWith('r"')) {
      cls = 'text-[#34d399]';
    } else if (/^(def|return|if|else|elif|for|in|not|or|and|continue)$/.test(tok)) {
      cls = 'text-[#5eead4] font-semibold';
    } else if (/^(True|False|None)$/.test(tok) || /^\d+$/.test(tok)) {
      cls = 'text-[#fbbf24]';
    } else if (/^(str|int|bool|Iterable|dict|list|tuple|set)$/.test(tok)) {
      cls = 'text-[#38bdf8]';
    }

    parts.push(
      <span key={`m-${match.index}`} className={cls}>
        {tok}
      </span>,
    );
    lastIndex = match.index + tok.length;
  }

  if (lastIndex < line.length) {
    parts.push(
      <span key={`e-${lastIndex}`} className="text-[#d8e4ed]">
        {line.slice(lastIndex)}
      </span>,
    );
  }

  return parts.length > 0 ? parts : line;
}

/**
 * Formats embedded `jsCode` strings into readable multi-line JS blocks
 * purely for display without modifying the importable JSON file.
 */
function buildFormattedJsonPreviewLines(): { text: string; isJs: boolean }[] {
  const output: { text: string; isJs: boolean }[] = [];
  const rawLines = N8N_WORKFLOW_JSON_STRING.split('\n');

  for (const line of rawLines) {
    const match = /^(\s*)"jsCode":\s*"((?:[^"\\]|\\.)*)"(,?)$/.exec(line);
    if (!match) {
      output.push({ text: line, isJs: false });
      continue;
    }

    const [, indent, escapedCode, comma] = match;
    let decoded = escapedCode;
    try {
      decoded = JSON.parse(`"${escapedCode}"`);
    } catch {
      decoded = escapedCode.replace(/\\n/g, '\n');
    }

    output.push({ text: `${indent}"jsCode": /* formatted preview */ \`\``, isJs: false });
    for (const jsLine of decoded.split('\n')) {
      output.push({ text: `${indent}  ${jsLine}`, isJs: true });
    }
    output.push({ text: `${indent}\`\`${comma}`, isJs: false });
  }

  return output;
}

export function DataConsole({ lang }: DataConsoleProps) {
  const t = CONTENT[lang];
  const reducedMotion = useReducedMotion();

  const [tab, setTab] = useState<ConsoleTab>('csv');
  const [query, setQuery] = useState('');
  const [emailFilter, setEmailFilter] = useState<EmailFilter>('all');
  const [sortKey, setSortKey] = useState<SortKey>('company');
  const [sortDir, setSortDir] = useState<SortDir>('asc');
  const [formatJs, setFormatJs] = useState(false);

  const validCount = useMemo(
    () => SAMPLE_LEADS.filter((r) => r.email_status === 'valid_format').length,
    [],
  );
  const missingCount = SAMPLE_LEADS.length - validCount;

  const filteredLeads = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = SAMPLE_LEADS.filter((row) => {
      if (emailFilter === 'valid' && row.email_status !== 'valid_format') return false;
      if (emailFilter === 'missing' && row.email_status !== 'missing_or_invalid') return false;
      if (!q) return true;
      return (
        row.company.toLowerCase().includes(q) ||
        row.category[lang].toLowerCase().includes(q) ||
        row.city.toLowerCase().includes(q) ||
        row.email.toLowerCase().includes(q) ||
        row.domain.toLowerCase().includes(q)
      );
    });

    list.sort((a, b) => {
      const valA =
        sortKey === 'category'
          ? a.category[lang].toLowerCase()
          : a[sortKey].toLowerCase();
      const valB =
        sortKey === 'category'
          ? b.category[lang].toLowerCase()
          : b[sortKey].toLowerCase();
      const cmp = valA.localeCompare(valB, lang);
      return sortDir === 'asc' ? cmp : -cmp;
    });

    return list;
  }, [query, emailFilter, sortKey, sortDir, lang]);

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
  };

  const renderSortIcon = (key: SortKey) => {
    if (sortKey !== key) {
      return <ArrowUpDown className="h-3.5 w-3.5 text-[#8494a2]/60" aria-hidden="true" />;
    }
    return sortDir === 'asc' ? (
      <ArrowUp className="h-3.5 w-3.5 text-[#5eead4]" aria-hidden="true" />
    ) : (
      <ArrowDown className="h-3.5 w-3.5 text-[#5eead4]" aria-hidden="true" />
    );
  };

  const handleDownloadCsv = () => {
    exportLeadsCsv(filteredLeads, lang);
    toast.success(t.toasts.csvDownloaded(filteredLeads.length));
  };

  const handleCopyJson = async () => {
    const ok = await copyText(JSON.stringify(N8N_WORKFLOW_JSON, null, 2));
    if (ok) toast.success(t.toasts.jsonCopied);
  };

  const handleDownloadJson = () => {
    downloadFile(
      N8N_WORKFLOW_JSON_STRING,
      'lead-qualification-workflow.json',
      'application/json;charset=utf-8',
    );
    toast.success(t.toasts.jsonDownloaded);
  };

  const handleCopyPython = async () => {
    const ok = await copyText(LEAD_SCRAPER_PYTHON_SNIPPET);
    if (ok) toast.success(t.toasts.pythonCopied);
  };

  const jsonLines = useMemo(() => N8N_WORKFLOW_JSON_STRING.split('\n'), []);
  const formattedJsonLines = useMemo(() => buildFormattedJsonPreviewLines(), []);
  const pyLines = useMemo(() => LEAD_SCRAPER_PYTHON_SNIPPET.split('\n'), []);

  return (
    <section
      id="archivos"
      className="section-divider relative bg-[#0c1116] py-16 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.42, ease: EASE_OUT }}
          className="max-w-3xl"
        >
          <p className="font-mono-num text-xs font-semibold uppercase tracking-[0.14em] text-[#5eead4]">
            {t.console.eyebrow}
          </p>
          <h2 className="font-display mt-3 text-[clamp(1.75rem,3vw,2.65rem)] font-bold leading-[1.1]">
            <span className="text-[#eef3f7]">{t.console.titleLead}</span>{' '}
            <span className="text-[#8e9fad]">{t.console.titleMuted}</span>
          </h2>
          <p className="mt-4 max-w-[58ch] text-base text-[#9aa8b4]">
            {t.console.subtitle}
          </p>
        </motion.div>

        {/* Sunken dark console */}
        <div className="specular-top mt-10 overflow-hidden rounded-2xl border border-[#e2eef6]/[0.1] bg-[#090d11] shadow-[0_28px_70px_-24px_rgba(0,0,0,0.8)]">
          {/* Top console tab bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e2eef6]/[0.08] bg-[#10171e] px-4 py-3">
            <div
              role="tablist"
              aria-label={t.console.eyebrow}
              className="flex flex-wrap items-center gap-1"
            >
              {(
                [
                  { id: 'csv', label: t.console.tabCsv, Icon: FileSpreadsheet },
                  { id: 'json', label: t.console.tabJson, Icon: Braces },
                  { id: 'python', label: t.console.tabPython, Icon: Terminal },
                ] as const
              ).map(({ id, label, Icon }) => {
                const active = tab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setTab(id)}
                    className={cn(
                      'font-mono-num relative z-10 inline-flex min-h-[36px] cursor-pointer items-center gap-2 rounded-lg px-3 text-xs font-medium whitespace-nowrap transition-colors',
                      active ? 'text-[#eef3f7]' : 'text-[#8494a2] hover:text-[#eef3f7]',
                    )}
                  >
                    {active && (
                      <motion.span
                        layoutId="console-tab"
                        transition={PILL_SPRING}
                        className="absolute inset-0 -z-10 rounded-lg border border-[#e2eef6]/14 bg-[#151f28] shadow-[inset_0_1px_0_rgba(226,238,246,0.08)]"
                      />
                    )}
                    <Icon className="h-3.5 w-3.5 text-[#5eead4]" aria-hidden="true" />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>

            {/* Right contextual actions */}
            <div className="flex flex-wrap items-center gap-2">
              {tab === 'csv' && (
                <button
                  type="button"
                  onClick={handleDownloadCsv}
                  disabled={filteredLeads.length === 0}
                  className="btn-secondary h-9 rounded-lg px-3 text-xs"
                >
                  <Download className="h-3.5 w-3.5 text-[#5eead4]" aria-hidden="true" />
                  <span>{t.console.downloadCsv}</span>
                </button>
              )}
              {tab === 'json' && (
                <>
                  <button
                    type="button"
                    onClick={() => setFormatJs((prev) => !prev)}
                    aria-pressed={formatJs}
                    className={cn(
                      'inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors',
                      formatJs
                        ? 'border-[#38bdf8]/45 bg-[#38bdf8]/12 text-[#38bdf8]'
                        : 'border-[#e2eef6]/12 bg-[#090d11] text-[#9aa8b4] hover:text-[#eef3f7]',
                    )}
                  >
                    <WrapText className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{formatJs ? t.console.rawJsCode : t.console.formatJsCode}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleCopyJson}
                    className="btn-secondary h-9 rounded-lg px-3 text-xs"
                  >
                    <Copy className="h-3.5 w-3.5 text-[#5eead4]" aria-hidden="true" />
                    <span>{t.console.copyJson}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadJson}
                    className="inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-[#2dd4bf] px-3 text-xs font-semibold text-[#041413] transition-colors hover:bg-[#5eead4]"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t.console.downloadJson}</span>
                  </button>
                </>
              )}
              {tab === 'python' && (
                <>
                  <span className="font-mono-num hidden rounded-full border border-[#e2eef6]/12 bg-[#e2eef6]/[0.04] px-2.5 py-1 text-xs text-[#9aa8b4] sm:inline-flex">
                    {t.console.pythonBadge}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyPython}
                    className="btn-secondary h-9 rounded-lg px-3 text-xs"
                  >
                    <Copy className="h-3.5 w-3.5 text-[#5eead4]" aria-hidden="true" />
                    <span>{t.console.copyPython}</span>
                  </button>
                </>
              )}
            </div>
          </div>

          {/* CSV Tab Body */}
          {tab === 'csv' && (
            <div>
              <div className="flex flex-col justify-between gap-3 border-b border-[#e2eef6]/[0.06] bg-[#090d11] px-4 py-3.5 sm:flex-row sm:items-center">
                <div className="relative w-full sm:max-w-xs">
                  <Search
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8494a2]"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={t.console.searchPlaceholder}
                    className="h-9 w-full rounded-lg border border-[#e2eef6]/12 bg-[#10171e] pl-9 pr-3 text-xs text-[#eef3f7] placeholder:text-[#8494a2] focus:border-[#2dd4bf]/60"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <div className="inline-flex rounded-lg border border-[#e2eef6]/10 bg-[#10171e] p-0.5">
                    {(
                      [
                        { key: 'all', label: `${t.console.filterAll} (${SAMPLE_LEADS.length})` },
                        { key: 'valid', label: `${t.console.filterValid} (${validCount})` },
                        { key: 'missing', label: `${t.console.filterMissing} (${missingCount})` },
                      ] as const
                    ).map((opt) => {
                      const active = emailFilter === opt.key;
                      return (
                        <button
                          key={opt.key}
                          type="button"
                          onClick={() => setEmailFilter(opt.key)}
                          className={cn(
                            'font-mono-num relative z-10 min-h-[30px] cursor-pointer rounded-md px-2.5 text-xs font-medium whitespace-nowrap transition-colors',
                            active ? 'text-[#eef3f7]' : 'text-[#8494a2] hover:text-[#eef3f7]',
                          )}
                        >
                          {active && (
                            <motion.span
                              layoutId="csv-filter"
                              transition={PILL_SPRING}
                              className="absolute inset-0 -z-10 rounded-md border border-[#e2eef6]/12 bg-[#151f28]"
                            />
                          )}
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {filteredLeads.length > 0 ? (
                <div className="dark-scroll overflow-x-auto">
                  <table className="w-full min-w-[760px] border-collapse text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#e2eef6]/[0.08] bg-[#0c1116] text-[#8494a2]">
                        {(
                          [
                            { key: 'company', label: t.console.columns.company },
                            { key: 'category', label: t.console.columns.category },
                            { key: 'city', label: t.console.columns.city },
                          ] as const
                        ).map((col) => (
                          <th
                            key={col.key}
                            scope="col"
                            aria-sort={
                              sortKey === col.key
                                ? sortDir === 'asc'
                                  ? 'ascending'
                                  : 'descending'
                                : 'none'
                            }
                            className="px-4 py-3 font-medium"
                          >
                            <button
                              type="button"
                              onClick={() => toggleSort(col.key)}
                              className="inline-flex cursor-pointer items-center gap-1.5 hover:text-[#eef3f7]"
                            >
                              <span>{col.label}</span>
                              {renderSortIcon(col.key)}
                            </button>
                          </th>
                        ))}
                        <th scope="col" className="px-4 py-3 font-medium">
                          {t.console.columns.email}
                        </th>
                        <th
                          scope="col"
                          aria-sort={
                            sortKey === 'email_status'
                              ? sortDir === 'asc'
                                ? 'ascending'
                                : 'descending'
                              : 'none'
                          }
                          className="px-4 py-3 font-medium"
                        >
                          <button
                            type="button"
                            onClick={() => toggleSort('email_status')}
                            className="inline-flex cursor-pointer items-center gap-1.5 hover:text-[#eef3f7]"
                          >
                            <span>{t.console.columns.status}</span>
                            {renderSortIcon('email_status')}
                          </button>
                        </th>
                        <th scope="col" className="px-4 py-3 font-medium">
                          {t.console.columns.notes}
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#e2eef6]/[0.06]">
                      {filteredLeads.map((row) => (
                        <tr
                          key={row.id}
                          className="transition-colors hover:bg-[#e2eef6]/[0.025]"
                        >
                          <td className="px-4 py-3 font-semibold text-[#eef3f7]">
                            {row.company}
                            <div className="font-mono-num text-xs font-normal text-[#8494a2]">
                              {row.domain}
                            </div>
                          </td>
                          <td className="px-4 py-3 text-[#9aa8b4]">{row.category[lang]}</td>
                          <td className="px-4 py-3 text-[#9aa8b4]">{row.city}</td>
                          <td className="font-mono-num px-4 py-3 text-[#9aa8b4]">
                            {row.email || <span className="text-[#8494a2]">-</span>}
                          </td>
                          <td className="px-4 py-3">
                            <span
                              className={cn(
                                'font-mono-num inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold',
                                row.email_status === 'valid_format'
                                  ? 'bg-[#34d399]/15 text-[#34d399]'
                                  : 'bg-[#fca5a5]/15 text-[#fca5a5]',
                              )}
                            >
                              {row.email_status === 'valid_format'
                                ? t.console.statusValid
                                : t.console.statusMissing}
                            </span>
                          </td>
                          <td className="max-w-[260px] px-4 py-3 text-[#9aa8b4]">
                            {row.notes[lang]}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center gap-3 px-4 py-14 text-center">
                  <p className="text-sm text-[#9aa8b4]">{t.console.emptySearch}</p>
                  <button
                    type="button"
                    onClick={() => {
                      setQuery('');
                      setEmailFilter('all');
                    }}
                    className="btn-secondary min-h-[36px] rounded-lg px-3.5 text-xs"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t.console.resetFilters}</span>
                  </button>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#e2eef6]/[0.06] bg-[#0c1116] px-4 py-2.5 text-xs text-[#8494a2]">
                <span className="font-mono-num">
                  {t.console.rowsShown}: {filteredLeads.length} / {SAMPLE_LEADS.length}
                </span>
                <span>{t.console.duplicatesRemoved}</span>
              </div>
            </div>
          )}

          {/* JSON Tab Body (raw or formatted jsCode preview; copy/download always raw importable JSON) */}
          {tab === 'json' && (
            <div className="dark-scroll max-h-[460px] overflow-auto bg-[#070a0d] p-4 font-mono text-xs leading-[1.65]">
              {formatJs
                ? formattedJsonLines.map((entry, idx) => (
                    <div key={idx} className="grid grid-cols-[36px_1fr] gap-3">
                      <span className="font-mono-num select-none text-right text-[#8494a2]/70">
                        {idx + 1}
                      </span>
                      <span
                        className={cn(
                          'whitespace-pre-wrap break-words',
                          entry.isJs && 'border-l border-[#38bdf8]/35 bg-[#38bdf8]/[0.04] pl-2.5 text-[#d8e4ed]',
                        )}
                      >
                        {entry.isJs ? entry.text : highlightJsonLine(entry.text)}
                      </span>
                    </div>
                  ))
                : jsonLines.map((line, idx) => (
                    <div key={idx} className="grid grid-cols-[36px_1fr] gap-3">
                      <span className="font-mono-num select-none text-right text-[#8494a2]/70">
                        {idx + 1}
                      </span>
                      <span className="whitespace-pre-wrap break-words">
                        {highlightJsonLine(line)}
                      </span>
                    </div>
                  ))}
            </div>
          )}

          {/* Python Tab Body with full tokenizer */}
          {tab === 'python' && (
            <div className="dark-scroll max-h-[460px] overflow-auto bg-[#070a0d] p-4 font-mono text-xs leading-[1.65]">
              {pyLines.map((line, idx) => (
                <div key={idx} className="grid grid-cols-[36px_1fr] gap-3">
                  <span className="font-mono-num select-none text-right text-[#8494a2]/70">
                    {idx + 1}
                  </span>
                  <span className="whitespace-pre-wrap break-words">
                    {highlightPythonLine(line)}
                  </span>
                </div>
              ))}
            </div>
          )}

          {/* Permanent honest footer note */}
          <div className="border-t border-[#e2eef6]/[0.06] bg-[#10171e] px-4 py-2.5 text-xs text-[#8494a2]">
            {t.console.honestNote}
          </div>
        </div>
      </div>
    </section>
  );
}

export default DataConsole;
