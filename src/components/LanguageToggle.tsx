import type { Lang } from '../lib/i18n';

interface Props {
  lang: Lang;
  onChange: (lang: Lang) => void;
  compact?: boolean;
}

export function LanguageToggle({ lang, onChange, compact = false }: Props) {
  if (compact) {
    const next: Lang = lang === 'en' ? 'ja' : 'en';
    return (
      <button
        type="button"
        onClick={() => onChange(next)}
        aria-label="Toggle language"
        title={lang === 'en' ? '日本語に切り替え' : 'Switch to English'}
        className="h-8 px-2.5 rounded-full bg-cream-deep/90 border border-line text-[11px] font-bold text-ink-soft hover:text-ink hover:bg-paper transition cursor-pointer shrink-0"
      >
        {lang === 'en' ? 'JP' : 'EN'}
      </button>
    );
  }

  return (
    <div
      role="group"
      aria-label="Language"
      className="inline-flex items-center rounded-full bg-cream-deep/90 border border-line p-0.5 text-[11px] font-semibold"
    >
      <button
        type="button"
        onClick={() => onChange('en')}
        className={`px-2.5 py-1 rounded-full transition cursor-pointer ${
          lang === 'en'
            ? 'bg-paper text-ink shadow-sm'
            : 'text-ink-muted hover:text-ink-soft'
        }`}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => onChange('ja')}
        className={`px-2.5 py-1 rounded-full transition cursor-pointer ${
          lang === 'ja'
            ? 'bg-paper text-ink shadow-sm'
            : 'text-ink-muted hover:text-ink-soft'
        }`}
      >
        日本語
      </button>
    </div>
  );
}
