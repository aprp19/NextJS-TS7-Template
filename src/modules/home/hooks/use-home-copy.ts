"use client";

import { useLocaleCopy } from "@/lib/locale";

import { homeCopy } from "@/modules/home/home.locale";

export function useHomeCopy() {
  return useLocaleCopy(homeCopy);
}
