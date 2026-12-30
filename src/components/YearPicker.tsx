import { useEffect, useRef, useState } from 'react';
import { Calendar, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { STRINGS, type Lang } from '../lib/i18n';

interface Props {
  year: number;
  lang: Lang;
  onChange: (year: number) => void;
}

export function YearPicker({ year, lang, onChange }: Props) {
  const t = STRINGS[lang];
  const [open, setOpen] = useState(false);
  const [custom, setCustom] = useState('');
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    if (open) document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [open]);

  const quickYears: number[] = [];
  for (let y = year - 2; y <= year + 3; y++) quickYears.push(y);

  const handleJump = () => {
    const parsed = parseInt(custom, 10);
    if (parsed >= 2000 && parsed <= 2100) {
      onChange(parsed);
      setCustom('');
      setOpen(false);
    }
  };

  return (
    <div ref={ref} className="relative">
      <div className="inline-flex items-center gap-0.5 rounded-full bg-cream-deep/90 border border-line p-1">
        <button
          type="button"
          onClick={() => onChange(year - 1)}
          aria-label={t.prevYear}
          className="w-7 h-7 rounded-full flex items-center justify-center text-ink-soft hover:bg-paper hover:text-ink transition cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="inline-flex items-center gap-1 px-2.5 h-7 rounded-full text-sm font-semibold tabular-nums text-ink hover:bg-paper transition cursor-pointer"
        >
          {year}
          <ChevronDown className={`w-3.5 h-3.5 text-ink-muted transition-transform ${open ? 'rotate-180' : ''}`} />
        </button>

        <button
          type="button"
          onClick={() => onChange(year + 1)}
          aria-label={t.nextYear}
          className="w-7 h-7 rounded-full flex items-center justify-center text-ink-soft hover:bg-paper hover:text-ink transition cursor-pointer"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {open && (
        <div className="animate-fade-up absolute right-0 top-11 z-40 w-56 rounded-2xl kakeibo-card p-3 space-y-3">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-ink-muted px-1">
            <Calendar className="w-3.5 h-3.5" />
            {t.chooseYear}
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {quickYears.map((y) => {
              const active = y === year;
              return (
                <button
                  key={y}
                  type="button"
                  onClick={() => {
                    onChange(y);
                    setOpen(false);
                  }}
                  className={`py-1.5 rounded-xl text-xs font-semibold tabular-nums transition cursor-pointer ${
                    active
                      ? 'bg-sage text-white shadow-sm'
                      : 'bg-cream-deep/70 text-ink-soft hover:bg-cream-deep hover:text-ink'
                  }`}
                >
                  {y}
                </button>
              );
            })}
          </div>
          <div className="flex gap-1.5 pt-2 border-t border-line">
            <input
              type="number"
              min={2000}
              max={2100}
              placeholder={t.yearPlaceholder}
              value={custom}
              onChange={(e) => setCustom(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleJump()}
              className="w-full min-w-0 rounded-xl border border-line bg-cream px-2.5 py-1.5 text-xs tabular-nums focus:outline-none focus:border-sage"
            />
            <button
              type="button"
              onClick={handleJump}
              className="shrink-0 px-3 rounded-xl bg-ink text-on-ink text-xs font-semibold cursor-pointer hover:opacity-90"
            >
              {t.go}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
