"use client";

import { OracleIcon } from "./oracle-icon";

export function Header() {
  return (
    <div className="flex items-center justify-center gap-4 py-4">
      <OracleIcon className="w-10 h-10" />
      <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-widest uppercase neon-text-primary font-headline">
        Oracle AI
      </h1>
    </div>
  );
}
