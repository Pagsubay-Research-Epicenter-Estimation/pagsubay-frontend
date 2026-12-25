"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { estimateEpicenter } from "@/lib/services/earthquake-report-service";
import type { EpicenterCalculation } from "@/lib/types/earthquake-report";

export type EpicenterEstimateResult = {
  calculation: EpicenterCalculation;
  pdf: { url: string; filename: string } | null;
};

export function useEpicenterEstimate() {
  const [result, setResult] = useState<EpicenterEstimateResult | null>(null);
  const [isCalculating, setIsCalculating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const requestRef = useRef<AbortController | null>(null);
  const pdfUrlRef = useRef<string | null>(null);

  const release = useCallback(() => {
    requestRef.current?.abort();
    requestRef.current = null;
    if (pdfUrlRef.current) URL.revokeObjectURL(pdfUrlRef.current);
    pdfUrlRef.current = null;
  }, []);

  const close = useCallback(() => {
    release();
    setResult(null);
    setError(null);
    setIsCalculating(false);
  }, [release]);

  useEffect(() => release, [release]);

  const calculate = async (id: string, intensity: number) => {
    if (requestRef.current) return;
    close();
    const controller = new AbortController();
    requestRef.current = controller;
    setIsCalculating(true);
    try {
      const data = await estimateEpicenter(id, intensity, controller.signal);
      if (controller.signal.aborted) return;
      if (data.earthquakeEntryId !== id || data.intensity !== intensity) {
        throw new Error("The returned estimate does not match the selected earthquake and intensity.");
      }
      if (!data.calculation?.initial_epicenter || data.calculation.status !== "completed") {
        throw new Error("The backend could not complete the epicenter estimate. Please try again.");
      }
      let pdf: EpicenterEstimateResult["pdf"] = null;
      try {
        const bytes = Uint8Array.from(atob(data.pdf.base64), (char) => char.charCodeAt(0));
        if (bytes.length === 0) throw new Error("Empty PDF");
        const blob = new Blob([bytes], { type: data.pdf.mimeType || "application/pdf" });
        const url = URL.createObjectURL(blob);
        pdfUrlRef.current = url;
        pdf = { url, filename: data.pdf.filename };
      } catch {
        // The calculated coordinates and statistics are still available.
      }
      setResult({ calculation: data.calculation, pdf });
    } catch (cause) {
      if (!controller.signal.aborted) {
        setError(cause instanceof Error ? cause.message : "Unable to estimate the epicenter.");
      }
    } finally {
      if (requestRef.current === controller) {
        requestRef.current = null;
        setIsCalculating(false);
      }
    }
  };

  return { result, isCalculating, error, calculate, close };
}
