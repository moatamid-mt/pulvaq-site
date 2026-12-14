"use client";

import React, { useEffect, useState } from "react";
import Script from "next/script";

const DEFAULT_WIDGET_ID = "b3a40634-0e8b-4baf-8aa3-92a50866dd89";

export default function DentalDemoPage() {
  const [widgetId, setWidgetId] = useState(DEFAULT_WIDGET_ID);
  const [activeWidgetId, setActiveWidgetId] = useState(DEFAULT_WIDGET_ID);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const idFromUrl = params.get("widgetId")?.trim();
    if (idFromUrl) {
      setWidgetId(idFromUrl);
      setActiveWidgetId(idFromUrl);
    }
  }, []);

  const handleApplyWidget = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = widgetId.trim();
    if (!trimmed) return;
    setActiveWidgetId(trimmed);
    window.location.href = `/demo?widgetId=${encodeURIComponent(trimmed)}`;
  };

  return (
    <main className="min-h-screen bg-[#F8FAFC] text-[#111111]">
      {/* شريط علوي للتحكم السريع في معرف الودجت */}
      <div className="border-b border-[#E5E7EB] bg-white px-4 py-3">
        <form
          onSubmit={handleApplyWidget}
          className="mx-auto flex max-w-5xl flex-col gap-2 sm:flex-row sm:items-center sm:justify-between"
        >
          <span className="text-xs font-medium text-[#555555]">
            Pulvaq Mobile Test Page • NZ Dental Clinic Demo
          </span>

          <div className="flex items-center gap-2">
            <input
              type="text"
              value={widgetId}
              onChange={(e) => setWidgetId(e.target.value)}
              placeholder="Paste widgetId here..."
              className="w-full rounded-lg border border-[#E5E7EB] bg-[#F8FAFC] px-3 py-1.5 text-xs text-[#111111] focus:border-[#5B6CFF] focus:outline-none sm:w-72"
            />
            <button
              type="submit"
              className="shrink-0 rounded-lg bg-[#111111] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#333333] cursor-pointer"
            >
              Load
            </button>
          </div>
        </form>
      </div>

      {/* محاكاة موقع عيادة أسنان في نيوزيلندا */}
      <div className="mx-auto max-w-5xl px-6 py-16">
        <div className="max-w-2xl">
          <span className="inline-block rounded-full border border-[#E2E8F0] bg-white px-3 py-1 text-xs font-medium text-[#5B6CFF]">
            Auckland CBD • New Zealand
          </span>

          <h1 className="mt-4 text-3xl font-semibold tracking-tight sm:text-5xl">
            Harbourview Dental Studio
          </h1>

          <p className="mt-4 text-base leading-relaxed text-[#555555]">
            Gentle, modern dental care in the heart of Auckland. Same-day
            emergency appointments, ACC dental claims, hygiene cleans, and
            cosmetic dentistry.
          </p>

          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-[#E5E7EB] bg-white px-4 py-3.5 text-sm">
              <p className="font-medium">Emergency Appointments</p>
              <p className="mt-1 text-xs text-[#555555]">
                Same-day relief for toothaches &amp; broken teeth
              </p>
            </div>

            <div className="rounded-xl border border-[#E5E7EB] bg-white px-4 py-3.5 text-sm">
              <p className="font-medium">ACC &amp; WINZ Quotes</p>
              <p className="mt-1 text-xs text-[#555555]">
                Registered provider • Fast approval support
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* تحميل سكربت الودجت الفعلي */}
      {activeWidgetId && (
        <Script
          src="/widget.js"
          data-widget-id={activeWidgetId}
          data-site="Harbor Dental Studio"
          data-color="#5B6CFF"
          data-position="bottom-right"
          strategy="afterInteractive"
        />
      )}
    </main>
  );
}