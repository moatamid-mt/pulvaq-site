"use client";

import React, { useState, useEffect, useMemo, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import * as Tabs from "@radix-ui/react-tabs";
import { motion, useReducedMotion } from "motion/react";
import { UserButton } from "@clerk/nextjs";
import StepInfo from "./StepInfo/StepInfo";
import { type StepInfoData } from "./StepInfo/stepInfoSchema";
import { saveStepInfo } from "./StepInfo/actions";
import StepStyle, { type StepStyleData } from "./StepStyle/StepStyle";
import { saveWidgetStyle } from "./StepStyle/actions";
import StepCode from "./StepCode/StepCode";

export interface SetupData {
  stepInfo: StepInfoData;
  stepStyle: StepStyleData;
  widgetId?: string;
}

type StepKey = "setup" | "style" | "code";

const STEPS: StepKey[] = ["setup", "style", "code"];

const DEFAULT_SETUP_DATA: SetupData = {
  stepInfo: {
    businessName: "",
    websiteDomain: "",
    notificationEmail: "",
    offerSummary: "",
  },
  stepStyle: {
    buttonColor: "#3B82F6",
    position: "bottom-right",
  },
};

interface SetupProps {
  isPro?: boolean;
  initialData?: SetupData;
  onFinish?: (data: SetupData) => void;
}

function SetupContent({ isPro = false, initialData, onFinish }: SetupProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [isSavingStepInfo, setIsSavingStepInfo] = useState(false);
  const [isSavingStepStyle, setIsSavingStepStyle] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [widgetId, setWidgetId] = useState<string | undefined>(
    initialData?.widgetId
  );
  const [data, setData] = useState<SetupData>(initialData ?? DEFAULT_SETUP_DATA);

  useEffect(() => {
    if (initialData) {
      setData(initialData);
      setWidgetId(initialData.widgetId);
    }
  }, [initialData]);

  const hasCompletedSetup = Boolean(
    widgetId &&
      data.stepInfo.businessName.trim() &&
      data.stepInfo.notificationEmail.trim()
  );

  const canAccessStep = (targetStep: StepKey) => {
    if (targetStep === "setup") return true;
    return hasCompletedSetup;
  };

  const stepParam = searchParams.get("step") as StepKey | null;

  const currentStep: StepKey = useMemo(() => {
    if (stepParam && STEPS.includes(stepParam)) {
      return canAccessStep(stepParam) ? stepParam : "setup";
    }
    return hasCompletedSetup ? "code" : "setup";
  }, [stepParam, hasCompletedSetup]);

  useEffect(() => {
    if (stepParam && STEPS.includes(stepParam) && !canAccessStep(stepParam)) {
      const params = new URLSearchParams(searchParams.toString());
      params.set("step", "setup");
      router.replace(`${pathname}?${params.toString()}`, { scroll: false });
      setSaveError("Please complete Step 1 before moving to the next step.");
    }
  }, [stepParam, hasCompletedSetup, pathname, router, searchParams]);

  const shouldReduceMotion = useReducedMotion();
  const currentIndex = STEPS.indexOf(currentStep);

  const updateStepInUrl = (nextStep: StepKey, replace = false) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("step", nextStep);
    const targetUrl = `${pathname}?${params.toString()}`;
    if (replace) {
      router.replace(targetUrl, { scroll: false });
    } else {
      router.push(targetUrl, { scroll: false });
    }
  };

  const goToStep = (nextStep: StepKey) => {
    if (!canAccessStep(nextStep)) {
      setSaveError("Please complete Step 1 before moving to the next step.");
      return;
    }
    setSaveError(null);
    updateStepInUrl(nextStep);
  };

  const handleStepInfoContinue = async (stepInfo: StepInfoData) => {
    setIsSavingStepInfo(true);
    setSaveError(null);

    const result = await saveStepInfo(stepInfo);

    setIsSavingStepInfo(false);

    if (!result.ok) {
      setSaveError(result.error ?? "Failed to save your information.");
      return;
    }

    const savedId =
      (result as { data?: { id?: string } }).data?.id ?? widgetId;
    if (savedId) {
      setWidgetId(savedId);
    }

    setData((prev) => ({
      ...prev,
      stepInfo,
      ...(savedId ? { widgetId: savedId } : {}),
    }));

    updateStepInUrl("style");
  };

  const handleStepStyleChange = (nextStyle: StepStyleData) => {
    setData((prev) => ({
      ...prev,
      stepStyle: nextStyle,
    }));
  };

  const handleStepStyleSave = async (stepStyle: StepStyleData) => {
    if (!canAccessStep("style")) {
      setSaveError("Please complete Step 1 before moving to the next step.");
      return;
    }

    setIsSavingStepStyle(true);
    setSaveError(null);

    const result = await saveWidgetStyle(stepStyle);

    setIsSavingStepStyle(false);

    if (!result.ok) {
      setSaveError(result.error ?? "Failed to save widget style.");
      return;
    }

    const updatedStyle: StepStyleData = {
      buttonColor: result.data?.brand_color ?? stepStyle.buttonColor,
      position: result.data?.position ?? stepStyle.position,
    };

    const savedId =
      (result.data as { id?: string } | undefined)?.id ?? widgetId;
    if (savedId) {
      setWidgetId(savedId);
    }

    setData((prev) => ({
      ...prev,
      stepStyle: updatedStyle,
      ...(savedId ? { widgetId: savedId } : {}),
    }));

    updateStepInUrl("code");
  };

  const transitionProps = shouldReduceMotion
    ? { duration: 0 }
    : { duration: 0.18, ease: [0.22, 1, 0.36, 1] as const };

  return (
    <Tabs.Root
      value={currentStep}
      onValueChange={(val) => goToStep(val as StepKey)}
      className="min-h-screen w-full bg-[#FFFFFF] text-[#111111] flex flex-col px-4 sm:px-14 py-5 sm:py-8"
    >
      {/* الهيدر: Pulvaq يساراً و UserButton يميناً */}
      <header className="w-full flex items-center justify-between min-h-8">
        <Link
          href="/"
          className="text-lg font-semibold tracking-tight text-[#111111]"
        >
          Pulvaq
        </Link>

        <UserButton />
      </header>

      {/* منطقة ما تحت الهيدر: تبدأ من الأعلى على الهاتف ومتوسطة عمودياً على التابلت والديسكتوب */}
      <div className="relative flex-1 w-full flex flex-col justify-start sm:justify-center pt-5 pb-6 sm:py-8">
        <div className="relative z-10 w-full max-w-lg mx-auto">
          <p className="text-xs text-[#666666] mb-3">
            Step {currentIndex + 1} of {STEPS.length}
          </p>

          {saveError && (
            <p role="alert" className="mb-3 text-xs text-red-600">
              {saveError}
            </p>
          )}

          <Tabs.Content value="setup" className="outline-none">
            <motion.div
              key="setup"
              initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={transitionProps}
            >
              <StepInfo
                initialData={data.stepInfo}
                onContinue={handleStepInfoContinue}
                isSubmitting={isSavingStepInfo}
              />
            </motion.div>
          </Tabs.Content>

          <Tabs.Content value="style" className="outline-none">
            <motion.div
              key="style"
              initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={transitionProps}
            >
              <StepStyle
                initialData={data.stepStyle}
                widgetId={widgetId}
                businessName={data.stepInfo.businessName}
                onChange={handleStepStyleChange}
                onBack={() => goToStep("setup")}
                onSave={handleStepStyleSave}
                isSaving={isSavingStepStyle}
              />
            </motion.div>
          </Tabs.Content>

          <Tabs.Content value="code" className="outline-none">
            <motion.div
              key="code"
              initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={transitionProps}
            >
              <StepCode
                config={{
                  widgetId,
                  businessName: data.stepInfo.businessName,
                  notificationEmail: data.stepInfo.notificationEmail,
                  buttonColor: data.stepStyle.buttonColor,
                  position: data.stepStyle.position,
                }}
                isPro={isPro}
                onBack={() => goToStep("style")}
                onFinish={() => onFinish?.({ ...data, widgetId })}
              />
            </motion.div>
          </Tabs.Content>
        </div>
      </div>
    </Tabs.Root>
  );
}

export default function Setup(props: SetupProps) {
  return (
    <Suspense fallback={<div className="min-h-screen w-full bg-[#FFFFFF]" />}>
      <SetupContent {...props} />
    </Suspense>
  );
}