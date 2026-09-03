import type { LocaleCopy } from "@/lib/locale";

export const homeCopy = {
  id: {
    title: "Hub Logs",
    description: "Ringkasan log dan aktivitas akan tampil di sini.",
  },
  en: {
    title: "Hub Logs",
    description: "Log and activity overview will appear here.",
  },
} as const satisfies LocaleCopy;
