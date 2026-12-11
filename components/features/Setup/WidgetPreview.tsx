"use client";

import React, { useState } from "react";
import ChatWidget from "@/components/features/Widget/ChatWidget/ChatWidget";
import type { LauncherPosition } from "@/components/features/Widget/ChatWidget/LauncherButton";
import type { ChatModalInquiry } from "@/components/features/Widget/ChatWidget/ChatModal";

export interface WidgetPreviewProps {
  widgetId?: string;
  businessName?: string;
  buttonColor?: string;
  position?: LauncherPosition;
  showPreviewHint?: boolean;
  onTestInquiry?: (payload: ChatModalInquiry) => Promise<void> | void;
}

export default function WidgetPreview({
  widgetId,
  businessName,
  buttonColor = "#3B82F6",
  position = "bottom-right",
  showPreviewHint = true,
  onTestInquiry,
}: WidgetPreviewProps) {
  const [previewOpen, setPreviewOpen] = useState(false);
  const resolvedColor = buttonColor?.trim() || "#3B82F6";

  return (
    <div className="relative w-full min-h-[520px] rounded-2xl border border-[#E5E7EB] bg-[#F8FAFC] overflow-hidden">
      {/* زر عائم على جانب حاوية المعاينة فقط */}
      <button
        type="button"
        onClick={() => setPreviewOpen((prev) => !prev)}
        style={{ backgroundColor: previewOpen ? resolvedColor : "#FFFFFF" }}
        className={`absolute top-1/2 -translate-y-1/2 right-3 z-30 flex items-center gap-2 rounded-full border px-3 py-2 text-xs font-medium shadow-[0_6px_18px_rgba(15,23,42,0.08)] transition-all cursor-pointer ${
          previewOpen
            ? "border-transparent text-white"
            : "border-[#E5E7EB] text-[#111111] hover:border-[#3B82F6]"
        }`}
      >
        <span
          className="h-2 w-2 rounded-full shrink-0"
          style={{ backgroundColor: previewOpen ? "#FFFFFF" : resolvedColor }}
          aria-hidden="true"
        />
        <span>{previewOpen ? "Hide" : "Preview"}</span>
      </button>

      <ChatWidget
        key={previewOpen ? "open" : "closed"}
        widgetId={widgetId}
        businessName={businessName?.trim() || "Pulvaq"}
        buttonColor={resolvedColor}
        position={position}
        defaultOpen={previewOpen}
        showPreviewHint={showPreviewHint}
        onSubmitInquiry={
          onTestInquiry ??
          (async (payload) => {
            console.log("Pulvaq container preview inquiry:", payload);
          })
        }
      />
    </div>
  );
}