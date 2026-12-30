import { useEffect, useState } from 'react';
import { Cloud, CloudOff, LogOut, Moon, Plus, Sun, Trash2, X } from 'lucide-react';
import { CUSTOM_CATEGORY_SWATCHES, makeId } from '../constants';
import { isFirebaseConfigured } from '../lib/firebase';
import { STRINGS, type Lang } from '../lib/i18n';
import type { Theme } from '../lib/theme';
import type { Category, CategoryIconName, HouseholdSettings } from '../types';
import { CategoryIcon } from './CategoryIcon';
import { LanguageToggle } from './LanguageToggle';

interface Props {
  open: boolean;
  lang: Lang;
  onChangeLang: (lang: Lang) => void;
  theme: Theme;
  onChangeTheme: (theme: Theme) => void;
  settings: HouseholdSettings;
  userEmail: string | null;
  onClose: () => void;
  onSaveSettings: (next: HouseholdSettings) => Promise<void>;
  onSignOut: () => void;
}

const ICON_OPTIONS: CategoryIconName[] = [
  'home', 'utensils', 'heart', 'sparkles', 'paw', 'car', 'shopping-basket', 'package',
];

export function SettingsSheet({
  open,
  lang,
  onChangeLang,
  theme,
  onChangeTheme,
  settings,
  userEmail,
  onClose,
  onSaveSettings,
  onSignOut,
}: Props) {
  const t = STRINGS[lang];
  const [dName, setDName] = useState(settings.names.d);
  const [sName, setSName] = useState(settings.names.s);
  const [dDep, setDDep] = useState(String(settings.defaultDeposits.d || ''));
  const [sDep, setSDep] = useState(String(settings.defaultDeposits.s || ''));
  const [sDining, setSDining] = useState(
    String(settings.diningBudgets?.s ?? 7500),
  );
  const [dDining, setDDining] = useState(
    String(settings.diningBudgets?.d ?? 7500),
  );
  const [newCatName, setNewCatName] = useState('');
  const [newCatIcon, setNewCatIcon] = useState<CategoryIconName>('sparkles');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setDName(settings.names.d);
    setSName(settings.names.s);
    setDDep(String(settings.defaultDeposits.d || ''));
    setSDep(String(settings.defaultDeposits.s || ''));
    setSDining(String(settings.diningBudgets?.s ?? 7500));
    setDDining(String(settings.diningBudgets?.d ?? 7500));
  }, [open, settings]);

  if (!open) return null;

  const handleSaveProfile = async () => {
    setSaving(true);
    try {
      await onSaveSettings({
        ...settings,
        names: {
          d: dName.trim() || 'D',
          s: sName.trim() || 'S',
          wallet: settings.names.wallet,
        },
        defaultDeposits: {
          d: Math.max(0, parseInt(dDep, 10) || 0),
          s: Math.max(0, parseInt(sDep, 10) || 0),
        },
        diningBudgets: {
          s: Math.max(0, parseInt(sDining, 10) || 7500),
          d: Math.max(0, parseInt(dDining, 10) || 7500),
        },
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  const handleAddCategory = async () => {
    const label = newCatName.trim();
    if (!label) return;
    const swatch =
      CUSTOM_CATEGORY_SWATCHES[
        settings.customCategories.length % CUSTOM_CATEGORY_SWATCHES.length
      ];
    const cat: Category = {
      id: makeId('cat'),
      name: label,
      color: swatch.color,
      bg: swatch.bg,
      icon: newCatIcon,
      necessary: true,
      isCustom: true,
    };
    await onSaveSettings({
      ...settings,
      customCategories: [...settings.customCategories, cat],
    });
    setNewCatName('');
  };

  const handleRemoveCategory = async (id: string) => {
    await onSaveSettings({
      ...settings,
      customCategories: settings.customCategories.filter((c) => c.id !== id),
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-ink/25 backdrop-blur-sm p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-sheet-up w-full sm:max-w-md max-h-[90dvh] overflow-y-auto rounded-t-[32px] sm:rounded-[32px] bg-paper border border-line shadow-2xl"
      >
        <div className="sm:hidden flex justify-center pt-2.5">
          <div className="w-10 h-1 rounded-full bg-line-strong" />
        </div>

        <div className="sticky top-0 bg-paper/95 backdrop-blur-md px-5 pt-4 pb-3 flex items-center justify-between border-b border-line/70 z-10">
          <h2 className="text-base font-bold text-ink">{t.householdSettings}</h2>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-ink-soft hover:bg-cream-deep cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-6">
          {/* Language & Appearance Toggles */}
          <div className="space-y-2.5">
            <div className="rounded-2xl bg-cream border border-line p-3.5 flex items-center justify-between gap-3">
              <span className="text-xs font-semibold text-ink">{t.language}</span>
              <LanguageToggle lang={lang} onChange={onChangeLang} />
            </div>

            <div className="rounded-2xl bg-cream border border-line p-3.5 flex items-center justify-between gap-3">
              <span className="text-xs font-semibold text-ink">{t.appearance}</span>
              <div
                role="group"
                aria-label={t.appearance}
                className="inline-flex items-center rounded-full bg-cream-deep/90 border border-line p-0.5 text-[11px] font-semibold"
              >
                <button
                  type="button"
                  onClick={() => onChangeTheme('light')}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full transition cursor-pointer ${
                    theme === 'light'
                      ? 'bg-paper text-ink shadow-sm'
                      : 'text-ink-muted hover:text-ink-soft'
                  }`}
                >
                  <Sun className="w-3 h-3" />
                  {t.lightMode}
                </button>
                <button
                  type="button"
                  onClick={() => onChangeTheme('dark')}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full transition cursor-pointer ${
                    theme === 'dark'
                      ? 'bg-paper text-ink shadow-sm'
                      : 'text-ink-muted hover:text-ink-soft'
                  }`}
                >
                  <Moon className="w-3 h-3" />
                  {t.darkMode}
                </button>
              </div>
            </div>
          </div>

          {/* Sync Status */}
          <div className="rounded-2xl bg-cream border border-line p-3.5 flex items-center gap-3">
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                isFirebaseConfigured ? 'bg-sage-soft text-sage' : 'bg-honey-soft text-honey'
              }`}
            >
              {isFirebaseConfigured ? <Cloud className="w-4 h-4" /> : <CloudOff className="w-4 h-4" />}
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-xs font-semibold text-ink">
                {isFirebaseConfigured ? t.cloudSyncActive : t.localModePreview}
              </div>
              <div className="text-[11px] text-ink-soft truncate">
                {isFirebaseConfigured
                  ? userEmail || t.cloudSynced
                  : t.localModeSub}
              </div>
            </div>
          </div>

          {/* Names & Default Monthly Deposits */}
          <div className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
              {t.namesAndDeposits}
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <label className="space-y-1">
                <span className="text-[11px] font-medium text-ink-soft">{t.partner1}</span>
                <input
                  value={dName}
                  onChange={(e) => setDName(e.target.value)}
                  className="w-full rounded-xl border border-line bg-cream px-3 py-2 text-sm focus:outline-none focus:border-sage"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[11px] font-medium text-ink-soft">
                  {t.depositAmountLabel(dName.trim() || 'D')}
                </span>
                <input
                  type="number"
                  value={dDep}
                  onChange={(e) => setDDep(e.target.value)}
                  className="w-full rounded-xl border border-line bg-cream px-3 py-2 text-sm tabular-nums focus:outline-none focus:border-sage"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[11px] font-medium text-ink-soft">{t.partner2}</span>
                <input
                  value={sName}
                  onChange={(e) => setSName(e.target.value)}
                  className="w-full rounded-xl border border-line bg-cream px-3 py-2 text-sm focus:outline-none focus:border-sage"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[11px] font-medium text-ink-soft">
                  {t.depositAmountLabel(sName.trim() || 'S')}
                </span>
                <input
                  type="number"
                  value={sDep}
                  onChange={(e) => setSDep(e.target.value)}
                  className="w-full rounded-xl border border-line bg-cream px-3 py-2 text-sm tabular-nums focus:outline-none focus:border-sage"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[11px] font-medium text-ink-soft">
                  {t.diningBudgetForLabel(sName.trim() || 'S')}
                </span>
                <input
                  type="number"
                  min={0}
                  value={sDining}
                  onChange={(e) => setSDining(e.target.value)}
                  className="w-full rounded-xl border border-line bg-cream px-3 py-2 text-sm tabular-nums focus:outline-none focus:border-sage"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[11px] font-medium text-ink-soft">
                  {t.diningBudgetForLabel(dName.trim() || 'D')}
                </span>
                <input
                  type="number"
                  min={0}
                  value={dDining}
                  onChange={(e) => setDDining(e.target.value)}
                  className="w-full rounded-xl border border-line bg-cream px-3 py-2 text-sm tabular-nums focus:outline-none focus:border-sage"
                />
              </label>
            </div>
            <button
              type="button"
              onClick={handleSaveProfile}
              disabled={saving}
              className="w-full py-2.5 rounded-2xl bg-sage text-white text-sm font-semibold cursor-pointer hover:opacity-95 disabled:opacity-60"
            >
              {saving ? t.saving : t.saveNamesDeposits}
            </button>
          </div>

          {/* Custom Categories */}
          <div className="space-y-3 pt-2 border-t border-line">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
              {t.customCategories}
            </h3>
            {settings.customCategories.length > 0 && (
              <div className="space-y-2">
                {settings.customCategories.map((c) => (
                  <div
                    key={c.id}
                    className="flex items-center justify-between p-2.5 rounded-2xl bg-cream border border-line"
                  >
                    <div className="flex items-center gap-2.5">
                      <CategoryIcon category={c} size="sm" />
                      <div className="text-xs font-semibold text-ink">{c.name}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveCategory(c.id)}
                      className="p-1.5 text-rose hover:bg-rose-soft rounded-lg cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="space-y-2.5">
              <div className="flex gap-2">
                <input
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  placeholder={t.newCategoryPlaceholder}
                  className="flex-1 min-w-0 rounded-xl border border-line bg-cream px-3 py-2 text-sm focus:outline-none focus:border-sage"
                />
                <button
                  type="button"
                  onClick={handleAddCategory}
                  className="px-3.5 rounded-xl bg-ink text-on-ink text-xs font-semibold flex items-center gap-1 cursor-pointer hover:opacity-90"
                >
                  <Plus className="w-3.5 h-3.5" />
                  {t.addBtn}
                </button>
              </div>
              <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
                {ICON_OPTIONS.map((ic) => {
                  const selected = newCatIcon === ic;
                  return (
                    <button
                      key={ic}
                      type="button"
                      onClick={() => setNewCatIcon(ic)}
                      aria-label={ic}
                      className={`flex items-center justify-center p-1.5 rounded-xl border cursor-pointer transition ${
                        selected
                          ? 'border-sage bg-sage-soft text-sage ring-1 ring-sage/30'
                          : 'border-line bg-paper text-ink-muted hover:bg-cream'
                      }`}
                    >
                      <CategoryIcon
                        category={{
                          id: ic,
                          name: ic,
                          color: selected ? '#4F7E71' : '#9D958B',
                          bg: 'transparent',
                          icon: ic,
                          necessary: true,
                        }}
                        size="sm"
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {isFirebaseConfigured && (
            <div className="pt-2 border-t border-line pb-safe">
              <button
                type="button"
                onClick={onSignOut}
                className="w-full py-2.5 rounded-2xl border border-line text-rose text-sm font-medium flex items-center justify-center gap-2 hover:bg-rose-soft transition cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                {t.signOut}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
