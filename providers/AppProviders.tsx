"use client";

import type { ReactNode } from "react";

import { LenisProvider } from "@/providers/LenisProvider";

export function AppProviders({ children }: { children: ReactNode }) {
  return <LenisProvider>{children}</LenisProvider>;
}
