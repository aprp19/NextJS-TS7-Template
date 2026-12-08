"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

import type { Locale } from "@/lib/locale/types";

type LocaleState = {
  locale: Locale;
  setLocale: (locale: Locale) => void;
};

export const useLocaleStore = create<LocaleState>()(
  persist(
    (set) => ({
      locale: "id",
      setLocale: (locale) => set({ locale }),
    }),
    { name: "nextjs-ts7-template-locale" },
  ),
);
