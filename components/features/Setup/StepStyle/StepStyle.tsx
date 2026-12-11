"use client";

import React, { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import ChatWidget from "@/components/features/Widget/ChatWidget/ChatWidget";

export type WidgetPosition = "bottom-right" | "bottom-left";

export interface StepStyleData {
  buttonColor: string;
  position: WidgetPosition;
}

interface StepStyleProps {
  initialData?: Partial<StepStyleData>;
  widgetId?: string;
  businessName?: string;
  onChange?: (data: StepStyleData) => void;
  onBack?: () => void;
  onSave?: (data: StepStyleData) => void | Promise<void>;
  isSaving?: boolean;
  errorMessage?: string | null;
}

const BUTTON_COLORS = [
  { name: "Black", value: "#000000" },
  { name: "Indigo", value: "#5B6CFF" },
  { name: "Emerald", value: "#10B981" },
  { name: "Blue", value: "#0284C7" },
  { name: "Red", value: "#FF0000" },
] as const;

const POSITION_OPTIONS: { label: string; value: WidgetPosition }[] = [
  { label: "Bottom Right", value: "bottom-right" },
  { label: "Bottom Left", value: "bottom-left" },
];

function normalizeHex(value: string): string | null {
  const trimmed = value.trim();
  const withHash = trimmed.startsWith("#") ? trimmed : `#${trimmed}`;
  if (/^#[0-9A-Fa-f]{6}$/.test(withHash)) {
    return withHash.toUpperCase();
  }
  return null;
}

export default function StepStyle({
  initialData,
  widgetId,
  businessName = "Pulvaq",
  onChange,
  onBack,
  onSave,
  isSaving = false,
  errorMessage = null,
}: StepStyleProps) {
  const defaultColor = initialData?.buttonColor ?? BUTTON_COLORS[0].value;
  const isPresetInitially = BUTTON_COLORS.some(
    (c) => c.value.toLowerCase() === defaultColor.toLowerCase()
  );

  const [buttonColor, setButtonColor] = useState<string>(defaultColor);
  const [customHexInput, setCustomHexInput] = useState<string>(
    isPresetInitially ? "#5B6CFF" : defaultColor
  );
  const [isCustomMode, setIsCustomMode] = useState<boolean>(!isPresetInitially);
  const [position, setPosition] = useState<WidgetPosition>(
    initialData?.position ?? "bottom-right"
  );

  useEffect(() => {
    if (initialData?.buttonColor) {
      setButtonColor(initialData.buttonColor);
      const presetMatch = BUTTON_COLORS.some(
        (c) => c.value.toLowerCase() === initialData.buttonColor!.toLowerCase()
      );
      setIsCustomMode(!presetMatch);
      if (!presetMatch) {
        setCustomHexInput(initialData.buttonColor);
      }
    }
    if (initialData?.position) {
      setPosition(initialData.position);
    }
  }, [initialData?.buttonColor, initialData?.position]);

  const shouldReduceMotion = useReducedMotion();

  const activeColor = isCustomMode
    ? normalizeHex(customHexInput) ?? buttonColor
    : buttonColor;

  const notifyChange = (nextColor: string, nextPosition: WidgetPosition) => {
    onChange?.({
      buttonColor: nextColor,
      position: nextPosition,
    });
  };

  const handlePresetSelect = (value: string) => {
    setIsCustomMode(false);
    setButtonColor(value);
    notifyChange(value, position);
  };

  const handleCustomPickerChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const nextHex = e.target.value.toUpperCase();
    setIsCustomMode(true);
    setCustomHexInput(nextHex);
    setButtonColor(nextHex);
    notifyChange(nextHex, position);
  };

  const handleCustomTextChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    setCustomHexInput(raw);
    setIsCustomMode(true);

    const validHex = normalizeHex(raw);
    if (validHex) {
      setButtonColor(validHex);
      notifyChange(validHex, position);
    }
  };

  const handleCustomTextBlur = () => {
    const validHex = normalizeHex(customHexInput);
    if (validHex) {
      setCustomHexInput(validHex);
      setButtonColor(validHex);
      notifyChange(validHex, position);
    } else {
      setCustomHexInput(buttonColor);
    }
  };

  const handlePositionSelect = (nextPosition: WidgetPosition) => {
    setPosition(nextPosition);
    notifyChange(activeColor, nextPosition);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSaving) return;

    await onSave?.({
      buttonColor: activeColor,
      position,
    });
  };

  return (
    <>
      <motion.section
        initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={
          shouldReduceMotion
            ? { duration: 0 }
            : { duration: 0.18, ease: [0.22, 1, 0.36, 1] as const }
        }
        className="w-full space-y-6"
      >
        <div>
          <h1 className="text-[28px] sm:text-[32px] font-semibold tracking-[-0.02em] text-[#111111]">
            Customize your clinic widget
          </h1>

          <p className="mt-1.5 text-sm text-[#555555]">
            Match the floating patient chat button with your dental clinic
            website.
          </p>

          <form onSubmit={handleSubmit} className="mt-7 space-y-5">
            {/* اختيار لون الزر */}
            <div>
              <span className="block text-xs font-medium text-[#111111]">
                Button Color
              </span>

              <div
                role="radiogroup"
                aria-label="Button Color"
                className="mt-2.5 flex flex-wrap items-center gap-3"
              >
                {BUTTON_COLORS.map((color) => {
                  const isSelected =
                    !isCustomMode &&
                    buttonColor.toLowerCase() === color.value.toLowerCase();

                  return (
                    <motion.button
                      key={color.value}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      aria-label={color.name}
                      onClick={() => handlePresetSelect(color.value)}
                      whileTap={shouldReduceMotion ? undefined : { scale: 0.94 }}
                      style={{ backgroundColor: color.value }}
                      className={`w-8 h-8 rounded-full transition-all cursor-pointer outline-none ${
                        isSelected
                          ? "ring-2 ring-offset-2 ring-[#3B82F6]"
                          : "opacity-85 hover:opacity-100"
                      }`}
                    />
                  );
                })}

                {/* خيار لون مخصص */}
                <label
                  className={`h-8 px-3 rounded-lg text-xs font-medium border inline-flex items-center gap-2 transition-colors cursor-pointer ${
                    isCustomMode
                      ? "border-[#3B82F6] bg-[#EFF6FF] text-[#111111]"
                      : "border-[#E5E7EB] bg-transparent text-[#555555] hover:border-[#3B82F6] hover:text-[#111111]"
                  }`}
                >
                  <input
                    type="color"
                    aria-label="Pick custom color"
                    value={normalizeHex(customHexInput) ?? "#5B6CFF"}
                    onChange={handleCustomPickerChange}
                    className="w-4 h-4 rounded cursor-pointer border-0 bg-transparent p-0"
                  />
                  <span>Custom</span>
                </label>

                {isCustomMode ? (
                  <input
                    type="text"
                    aria-label="Custom HEX color code"
                    value={customHexInput}
                    onChange={handleCustomTextChange}
                    onBlur={handleCustomTextBlur}
                    placeholder="#5B6CFF"
                    maxLength={7}
                    className="w-24 rounded-lg border border-[#E5E7EB] bg-transparent px-3 py-1.5 text-xs font-mono text-[#111111] placeholder:text-[#A3A3A3] focus:border-[#3B82F6] focus:outline-none transition-colors"
                  />
                ) : null}
              </div>
            </div>

            {/* اختيار موضع الويدجت */}
            <div>
              <span className="block text-xs font-medium text-[#111111]">
                Position
              </span>

              <div
                role="radiogroup"
                aria-label="Position"
                className="mt-2.5 grid grid-cols-2 gap-3"
              >
                {POSITION_OPTIONS.map((option) => {
                  const isSelected = position === option.value;

                  return (
                    <button
                      key={option.value}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      onClick={() => handlePositionSelect(option.value)}
                      className={`rounded-lg border px-3.5 py-2.5 text-sm font-medium transition-colors cursor-pointer outline-none ${
                        isSelected
                          ? "border-[#3B82F6] bg-[#EFF6FF] text-[#111111]"
                          : "border-[#E5E7EB] bg-transparent text-[#555555] hover:border-[#3B82F6] hover:text-[#111111]"
                      }`}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {errorMessage ? (
              <p role="alert" className="text-xs text-red-600">
                {errorMessage}
              </p>
            ) : null}

            {/* أزرار الرجوع والحفظ */}
            <div className="pt-2 flex items-center gap-3">
              <button
                type="button"
                onClick={onBack}
                disabled={isSaving}
                className="rounded-lg border border-[#E5E7EB] bg-transparent text-[#111111] px-4 py-3 text-sm font-medium hover:bg-[#F1F5F9] transition-colors cursor-pointer disabled:opacity-50"
              >
                Back
              </button>

              <motion.button
                type="submit"
                disabled={isSaving}
                whileTap={shouldReduceMotion ? undefined : { scale: 0.99 }}
                className="flex-1 rounded-lg bg-[#3B82F6] text-white py-3 text-sm font-medium shadow-[0_10px_25px_-5px_rgba(59,130,246,0.45)] hover:bg-[#2563EB] hover:shadow-[0_12px_28px_-5px_rgba(37,99,235,0.55)] disabled:opacity-60 transition-all cursor-pointer"
              >
                {isSaving ? "Saving..." : "Save & Get Code"}
              </motion.button>
            </div>
          </form>
        </div>
      </motion.section>

      {/* معاينة زر الودجت على حافة الشاشة بنفس سلوك المنتج النهائي */}
      <div
        className={`fixed bottom-6 z-40 w-max ${
          position === "bottom-left"
            ? "left-6 sm:left-10"
            : "right-6 sm:right-10"
        }`}
      >
        <ChatWidget
          widgetId={widgetId}
          businessName={businessName?.trim() || "Pulvaq"}
          buttonColor={activeColor}
          position={position}
          showPreviewHint
          className={`fixed bottom-6 z-40 ${
            position === "bottom-left"
              ? "left-6 sm:left-10"
              : "right-6 sm:right-10"
          }`}
        />
      </div>
    </>
  );
}