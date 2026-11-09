"use client";
import { useEffect, useState } from "react";

/** Read a URL query parameter on the client (avoids a Suspense boundary for useSearchParams). */
export function useQueryParam(name: string): string | null {
  const [v, setV] = useState<string | null>(null);
  useEffect(() => {
    setV(new URLSearchParams(window.location.search).get(name));
  }, [name]);
  return v;
}
