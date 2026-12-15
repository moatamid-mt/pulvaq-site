"use client";

import React, { useEffect, useState } from "react";
import * as Popover from "@radix-ui/react-popover";
import LauncherButton, { type LauncherPosition } from "./LauncherButton";
import ChatModal, { type ChatModalInquiry } from "./ChatModal";

export interface ChatWidgetProps {
  widgetId?: string;
  businessName?: string;
  buttonColor?: string;
  position?: LauncherPosition;
  defaultOpen?: boolean;
  showPreviewHint?: boolean;
  quickActions?: string[];
  className?: string;
  onSubmitInquiry?: (payload: ChatModalInquiry) => Promise<void> | void;
}

export default function ChatWidget({
  widgetId,
  businessName = "Pulvaq",
  buttonColor = "#3B82F6",
  position = "bottom-right",
  defaultOpen = false,
  showPreviewHint = false,
  quickActions,
  className = "",
  onSubmitInquiry,
}: ChatWidgetProps) {
  const [open, setOpen] = useState<boolean>(defaultOpen);
  const [containerEl, setContainerEl] = useState<HTMLDivElement | null>(null);
  const [isMobileViewport, setIsMobileViewport] = useState<boolean>(false);

  useEffect(() => {
    const checkViewport = () => {
      setIsMobileViewport(window.innerWidth < 640);
    };
    checkViewport();
    window.addEventListener("resize", checkViewport);
    return () => window.removeEventListener("resize", checkViewport);
  }, []);

  const defaultPlacementClasses =
    position === "bottom-left"
      ? "fixed bottom-4 left-4 sm:absolute sm:bottom-6 sm:left-6 z-30"
      : "fixed bottom-4 right-4 sm:absolute sm:bottom-6 sm:right-6 z-30";

  return (
    <div
      ref={setContainerEl}
      className={`pulvaq-scroll ${className || defaultPlacementClasses}`}
    >
      <Popover.Root open={open} onOpenChange={setOpen}>
        <div className={open && isMobileViewport ? "hidden" : "block"}>
          <Popover.Trigger asChild>
            <LauncherButton
              isOpen={open}
              buttonColor={buttonColor}
              position={position}
              showPreviewHint={showPreviewHint}
            />
          </Popover.Trigger>
        </div>

        <Popover.Portal
          container={isMobileViewport ? undefined : containerEl ?? undefined}
        >
          <Popover.Content
            side="top"
            align={position === "bottom-left" ? "start" : "end"}
            sideOffset={isMobileViewport ? 0 : 12}
            collisionPadding={isMobileViewport ? 0 : 12}
            onInteractOutside={(e) => e.preventDefault()}
            onEscapeKeyDown={(e) => e.preventDefault()}
            className={`pulvaq-scroll focus:outline-none ${
              isMobileViewport
                ? "fixed inset-0 z-50 h-[100dvh] w-[100vw] max-w-none translate-none p-0"
                : "z-40"
            }`}
          >
            <ChatModal
              isOpen={open}
              onClose={() => setOpen(false)}
              widgetId={widgetId}
              businessName={businessName}
              buttonColor={buttonColor}
              quickActions={quickActions}
              onSubmitInquiry={onSubmitInquiry}
            />
          </Popover.Content>
        </Popover.Portal>
      </Popover.Root>
    </div>
  );
}