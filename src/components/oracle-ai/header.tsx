"use client";

import { OracleIcon } from "./oracle-icon";

export function Header() {
  return (
    <div className="flex flex-col items-center justify-center gap-2 py-4">
      <div className="flex items-center gap-4">
        <OracleIcon className="w-10 h-10" />
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-widest uppercase neon-text-primary font-headline">
          NIVA
        </h1>
      </div>
      <span className="text-xs text-primary/70 tracking-[0.2em]">v10.8.007</span>
    </div>
  );
}
