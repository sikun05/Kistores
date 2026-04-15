// src/hooks/useT.ts — translation hook
import { useUIStore } from '@/store/uiStore';
import { translations, type TranslationKey } from '@/i18n/translations';

export function useT() {
  const language = useUIStore((s) => s.language);
  return (key: TranslationKey): string => translations[language][key];
}
