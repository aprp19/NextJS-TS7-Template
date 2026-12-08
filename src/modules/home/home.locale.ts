import type { LocaleCopy } from "@/lib/locale";

export const homeCopy = {
  id: {
    title: "Template Next.js + TypeScript 7",
    description: "Mulai bangun fitur Anda di src/modules.",
  },
  en: {
    title: "Next.js + TypeScript 7 Template",
    description: "Start building your features in src/modules.",
  },
} as const satisfies LocaleCopy;
