"use client";

import React from "react";
import { motion, useReducedMotion } from "motion/react";

export type LauncherPosition = "bottom-right" | "bottom-left";

export interface LauncherButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  isOpen: boolean;
  buttonColor?: string;
  position?: LauncherPosition;
  showPreviewHint?: boolean;
  onPreviewHintClick?: () => void;
}

const LauncherButton = React.forwardRef<HTMLButtonElement, LauncherButtonProps>(
  function LauncherButton(
    {
      isOpen,
      onClick,
      buttonColor = "#000000",
      position = "bottom-right",
      showPreviewHint = false,
      onPreviewHintClick,
      className = "",
      ...props
    },
    ref
  ) {
    const shouldReduceMotion = useReducedMotion();

    const handleHintClick = (e: React.MouseEvent<HTMLButtonElement>) => {
      if (onPreviewHintClick) {
        onPreviewHintClick();
      } else if (!isOpen) {
        onClick?.(e);
      }
    };

    return (
      <div
        className={`flex items-center gap-3 ${
          position === "bottom-left" ? "flex-row-reverse" : "flex-row"
        } select-none`}
      >
        {showPreviewHint && !isOpen && (
          <button
            type="button"
            onClick={handleHintClick}
            className="cursor-pointer rounded-full border border-[#E6E6E6] bg-white px-5 py-2.5 text-sm text-[#111111] shadow-[0_6px_20px_rgba(0,0,0,0.06)] transition-colors hover:border-[#CCCCCC]"
          >
            Live preview — click to test
          </button>
        )}

        <motion.button
          ref={ref}
          type="button"
          onClick={onClick}
          whileTap={shouldReduceMotion ? undefined : { scale: 0.95 }}
          aria-label={isOpen ? "Close chat widget" : "Open chat widget"}
          style={{
            backgroundColor: buttonColor,
            width: "56px",
            height: "56px",
            boxShadow: "0 12px 30px rgba(0, 0, 0, 0.16)",
          }}
          className={`flex shrink-0 cursor-pointer items-center justify-center rounded-full border-0 text-white transition-transform duration-150 ease-out hover:scale-105 ${className}`}
          {...(props as React.ComponentProps<typeof motion.button>)}
        >
          {isOpen ? (
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M6 6L18 18M18 6L6 18"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          ) : (
            <svg
              width="29"
              height="29"
              viewBox="0 0 29 29"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <path
                d="M10.5729 17.522H18.4271M10.5729 11.4803H14.8021M26.535 15.6986C26.2039 20.8244 22.1777 24.9073 17.1221 25.2445C16.2605 25.3012 15.3809 25.3762 14.5 25.3762C12.5727 25.3762 10.8158 25.2106 8.99604 24.5182C8.99604 24.5182 6.71954 26.2921 4.47083 25.9296C3.99958 25.8535 3.76396 25.8148 3.625 25.5369C3.48604 25.259 3.63467 24.9835 3.92708 24.43C4.4225 23.4996 4.73908 22.5644 4.59167 21.5457C4.51554 21.0117 4.234 20.538 3.9585 20.0752L3.94642 20.051C3.17308 18.7521 2.56771 17.2755 2.465 15.6986C2.40099 14.6846 2.40099 13.6676 2.465 12.6536C2.79608 7.52666 6.82225 3.44371 11.8779 3.10779C13.6241 2.99272 15.3759 2.99272 17.1221 3.10779C22.1777 3.44371 26.2039 7.52666 26.535 12.6536C26.599 13.6565 26.599 14.6957 26.535 15.6986Z"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                stroke="white"
              />
            </svg>
          )}
        </motion.button>
      </div>
    );
  }
);

export default LauncherButton;