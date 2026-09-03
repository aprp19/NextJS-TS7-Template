import type { Locale, LocaleCopy, LocaleDictionary } from "@/lib/locale/types";

export function getCopy<T extends LocaleDictionary>(
  copy: LocaleCopy<T>,
  locale: Locale,
): T {
  return copy[locale] as T;
}
