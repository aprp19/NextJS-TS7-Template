"use client";

import { getCopy } from "@/lib/locale/get-copy";
import { useLocaleStore } from "@/lib/locale/locale.store";
import type { LocaleCopy, LocaleDictionary } from "@/lib/locale/types";

export function useLocaleCopy<T extends LocaleDictionary>(
  copy: LocaleCopy<T>,
): T {
  const locale = useLocaleStore((s) => s.locale);
  return getCopy(copy, locale);
}
