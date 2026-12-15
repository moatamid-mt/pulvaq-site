"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";

export interface ChatModalInquiry {
  businessName?: string;
  reason: string;
  name?: string;
  contact?: string;
  message?: string;
}

interface ChatTurn {
  role: "user" | "assistant";
  content: string;
}

export interface ChatModalProps {
  isOpen: boolean;
  onClose?: () => void;
  widgetId?: string;
  businessName?: string;
  buttonColor?: string;
  quickActions?: string[];
  onSubmitInquiry?: (payload: ChatModalInquiry) => Promise<void> | void;
}

export default function ChatModal({
  isOpen,
  onClose,
  widgetId,
  businessName = "Pulvaq",
  buttonColor = "#3B82F6",
  onSubmitInquiry,
}: ChatModalProps) {
  const [message, setMessage] = useState<string>("");
  const [messages, setMessages] = useState<ChatTurn[]>([]);
  const [isSending, setIsSending] = useState<boolean>(false);
  const [errorText, setErrorText] = useState<string | null>(null);
  const [leadSent, setLeadSent] = useState<boolean>(false);
  const [hasHydrated, setHasHydrated] = useState<boolean>(false);

  const shouldReduceMotion = useReducedMotion();
  const storageKey = `pulvaq_chat_messages_${widgetId || businessName || "default"}`;
  const isEmptyMessage = message.trim().length === 0;
  const isSubmitDisabled = isSending || isEmptyMessage;
  const isEmptyWelcomeState = messages.length === 0;

  useEffect(() => {
    setHasHydrated(false);
    try {
      const saved = sessionStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed?.messages) && parsed.messages.length > 0) {
          setMessages(parsed.messages);
          setLeadSent(Boolean(parsed.leadSent));
        } else if (Array.isArray(parsed) && parsed.length > 0) {
          setMessages(parsed);
        } else {
          setMessages([]);
          setLeadSent(false);
        }
      } else {
        setMessages([]);
        setLeadSent(false);
      }
    } catch {
      // تجاهل أخطاء التخزين لتفادي تعطيل الإطلاق
    } finally {
      setHasHydrated(true);
    }
  }, [storageKey]);

  useEffect(() => {
    if (!hasHydrated) return;
    try {
      if (messages.length > 0) {
        sessionStorage.setItem(
          storageKey,
          JSON.stringify({ messages, leadSent })
        );
      }
    } catch {
      // تجاهل أخطاء التخزين لتفادي تعطيل الإطلاق
    }
  }, [messages, leadSent, hasHydrated, storageKey]);

  const handleSend = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const textToSend = message.trim();

    if (!textToSend || isSending) return;

    setErrorText(null);
    setIsSending(true);
    setMessage("");

    const nextMessages: ChatTurn[] = [
      ...messages,
      { role: "user", content: textToSend },
    ];
    setMessages(nextMessages);

    try {
      await onSubmitInquiry?.({
        businessName,
        reason: textToSend,
        message: textToSend,
      });

      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          widgetId,
          messages: nextMessages,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data?.ok) {
        setErrorText(data?.error || "Could not get a reply. Please try again.");
        return;
      }

      if (typeof data.reply === "string" && data.reply.trim()) {
        setMessages((prev) => [
          ...prev,
          { role: "assistant", content: data.reply.trim() },
        ]);
      }

      if (data.leadSent) {
        setLeadSent(true);
      }
    } catch {
      setErrorText("Network error while sending message.");
    } finally {
      setIsSending(false);
    }
  };

  const composerForm = (
    <form onSubmit={handleSend} className="w-full">
      <div className="flex w-full items-center rounded-full border border-[#EEF0F4] bg-white py-[6px] pl-4 pr-[6px] shadow-[0_8px_22px_-6px_rgba(15,23,42,0.08)] transition-[border-color,box-shadow] duration-150 focus-within:border-[#CBD5E1] focus-within:shadow-[0_10px_24px_-6px_rgba(15,23,42,0.11)]">
        <input
          type="text"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              handleSend();
            }
          }}
          placeholder="Type your message..."
          className="min-w-0 flex-1 border-none bg-transparent text-[15px] sm:text-[12px] text-[#111111] placeholder:text-[#9CA3AF] focus:outline-none"
        />

        <button
          type="submit"
          disabled={isSubmitDisabled}
          aria-label="Send message"
          style={{ backgroundColor: buttonColor }}
          className={`ml-2 flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-full border-none text-white transition-opacity duration-150 ${
            isSubmitDisabled
              ? "pointer-events-none cursor-default opacity-45"
              : "cursor-pointer opacity-100 hover:opacity-[0.92]"
          }`}
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M12 19V5" />
            <path d="M5 12l7-7 7 7" />
          </svg>
        </button>
      </div>
    </form>
  );

  const poweredByBrand = (
    <p className="mt-1 text-center text-[11px] text-[#8B9098]">
      Powered by <strong className="font-medium text-[#6B7280]">Pulvaq</strong>
    </p>
  );

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="pulvaq-chat-modal"
          initial={
            shouldReduceMotion
              ? { opacity: 0 }
              : { opacity: 0, y: 14, scale: 0.97 }
          }
          animate={
            shouldReduceMotion
              ? { opacity: 1 }
              : {
                  opacity: 1,
                  y: 0,
                  scale: 1,
                  transition: {
                    duration: 0.22,
                    ease: [0.16, 1, 0.3, 1],
                  },
                }
          }
          exit={
            shouldReduceMotion
              ? { opacity: 0, transition: { duration: 0.14 } }
              : {
                  opacity: 0,
                  y: 14,
                  scale: 0.97,
                  transition: {
                    duration: 0.22,
                    ease: [0.16, 1, 0.3, 1],
                  },
                }
          }
          role="dialog"
          aria-label="Patient chat window"
          className="fixed inset-0 z-50 flex h-[100dvh] w-[100vw] max-w-none flex-col justify-between rounded-none border-0 bg-white px-4 pt-[max(16px,env(safe-area-inset-top))] pb-[max(14px,env(safe-area-inset-bottom))] text-[#111111] shadow-none sm:static sm:inset-auto sm:z-auto sm:h-auto sm:min-h-[560px] sm:max-h-[min(720px,calc(100vh-92px))] sm:w-[360px] sm:rounded-[24px] sm:border sm:border-[#F1F5F9] sm:px-5 sm:pt-[18px] sm:pb-[14px] sm:shadow-[0_20px_50px_-12px_rgba(15,23,42,0.14)]"
        >
          {/* الهيدر العلوي */}
          <div className="flex shrink-0 items-center justify-between pb-[10px]">
            <p className="m-0 text-[14px] font-medium tracking-[-0.01em] text-[#374151]">
              {businessName}
            </p>

            <div className="flex items-center gap-2">
              {onClose && (
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Minimize chat window"
                  className="flex h-[34px] w-[34px] cursor-pointer items-center justify-center rounded-full border-none bg-transparent text-[#555555] transition-colors hover:bg-[#F8FAFC] hover:text-[#111111]"
                >
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M6 9l6 6 6-6" />
                  </svg>
                </button>
              )}
            </div>
          </div>

          {/* منطقة المحتوى والرسائل */}
          <div
            className={`pulvaq-scroll flex min-h-0 flex-1 flex-col ${
              isEmptyWelcomeState
                ? "justify-center overflow-y-visible py-3 gap-0"
                : "overflow-y-auto py-3 pr-1 gap-3"
            } [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-black/15 hover:[&::-webkit-scrollbar-thumb]:bg-black/25`}
          >
            {isEmptyWelcomeState ? (
              <div className="flex w-full flex-col items-center gap-5 py-2">
                <p className="m-0 text-center text-[22px] sm:text-[21px] font-medium leading-[1.35] tracking-[-0.015em] text-[#111111]">
                  How can we help?
                </p>
                <div className="w-full">{composerForm}</div>
                {poweredByBrand}
              </div>
            ) : (
              <>
                {messages.map((msg, idx) => (
                  <div
                    key={`${msg.role}-${idx}`}
                    className={`flex w-full ${
                      msg.role === "user" ? "justify-end" : "justify-start"
                    }`}
                  >
                    {msg.role === "user" ? (
                      <div className="max-w-[85%] rounded-[16px] bg-[#F3F4F6] px-4 py-[11px] text-[15.5px] leading-[1.55] whitespace-pre-wrap break-words text-[#111111]">
                        {msg.content}
                      </div>
                    ) : (
                      <div className="w-[97%] max-w-[97%] rounded-[16px] bg-transparent py-[10px] pl-[2px] pr-1 text-[15px] leading-[1.6] whitespace-pre-wrap break-words text-[#111111]">
                        {msg.content}
                      </div>
                    )}
                  </div>
                ))}

                {isSending && (
                  <p className="m-0 text-[12px] text-[#777777]">Thinking...</p>
                )}

                {leadSent && (
                  <p className="m-0 text-[11px] text-[#15803D]">
                    Callback request sent to {businessName}.
                  </p>
                )}

                {errorText && (
                  <p role="alert" className="m-0 text-[12px] text-[#DC2626]">
                    {errorText}
                  </p>
                )}
              </>
            )}
          </div>

          {/* الفوتر السفلي */}
          <div
            className={`flex shrink-0 flex-col ${
              isEmptyWelcomeState ? "pt-0 gap-[6px]" : "pt-2 gap-2"
            }`}
          >
            {isEmptyWelcomeState ? (
              <p className="mt-[2px] text-center text-[10px] leading-[1.4] text-[#B0B5BD]">
                By chatting, you agree to our{" "}
                <a
                  href="/Privacy"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#9CA3AF] underline underline-offset-2 hover:text-[#6B7280]"
                >
                  Privacy
                </a>{" "}
                &amp;{" "}
                <a
                  href="/Terms"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#9CA3AF] underline underline-offset-2 hover:text-[#6B7280]"
                >
                  Terms
                </a>
                .
              </p>
            ) : (
              <>
                {composerForm}
                {poweredByBrand}
              </>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}