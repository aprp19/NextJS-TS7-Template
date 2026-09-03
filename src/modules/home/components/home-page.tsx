"use client";

import { useHomeCopy } from "@/modules/home/hooks/use-home-copy";

export function HomePage() {
  const copy = useHomeCopy();

  return (
    <div className="flex flex-col gap-2 p-4 sm:gap-4 sm:p-6 md:h-full md:min-h-0 md:overflow-hidden">
      <h1 className="text-2xl font-semibold tracking-tight">{copy.title}</h1>
      <p className="text-muted-foreground">{copy.description}</p>
    </div>
  );
}
