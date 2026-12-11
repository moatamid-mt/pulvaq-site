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

const DEFAULT_QUICK_ACTIONS = [
  "Ask about services",
  "Request a callback",
];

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

  const handleReset = () => {
    setMessage("");
    setMessages([]);
    setErrorText(null);
    setLeadSent(false);
    try {
      sessionStorage.removeItem(storageKey);
    } catch {
      // تجاهل
    }
  };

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
          aria-label={`${businessName} chat window`}
          className="flex min-h-[560px] max-h-[calc(100vh-5.75rem)] w-[min(360px,calc(100vw-2rem))] flex-col justify-between rounded-[24px] border border-[#F1F5F9] bg-white px-5 pt-[18px] pb-[14px] text-[#111111] shadow-[0_20px_50px_-12px_rgba(15,23,42,0.14)] sm:max-h-[720px]"
        >
          {/* الهيدر العلوي */}
          <div className="flex items-center justify-between pb-2.5">
            <span className="text-[14px] font-normal text-[#111111]">
              {businessName}
            </span>

            <div className="flex items-center gap-2">
              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={handleReset}
                  className="cursor-pointer px-1 py-0.5 text-[11px] text-[#777777] transition-colors hover:text-[#111111]"
                >
                  Reset
                </button>
              )}

              {onClose && (
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close chat window"
                  className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-[#555555] transition-colors hover:bg-[#F8FAFC] hover:text-[#111111]"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    className="h-4 w-4"
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              )}
            </div>
          </div>

          {/* منطقة الرسائل */}
          <div
            className="
              pulvaq-scroll flex flex-1 flex-col gap-3 overflow-y-auto py-3 pr-1
              [&::-webkit-scrollbar]:w-1.5
              [&::-webkit-scrollbar-track]:bg-transparent
              [&::-webkit-scrollbar-thumb]:rounded-full
              [&::-webkit-scrollbar-thumb]:bg-black/15
              hover:[&::-webkit-scrollbar-thumb]:bg-black/25
            "
          >
            {messages.length === 0 ? (
              <div className="my-auto px-3 text-center">
                <p className="text-[15px] leading-[1.6] text-[#111111]">
                  How can we help?
                  <br />
                  Share your request and we&apos;ll arrange a call back.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {messages.map((msg, idx) => (
                  <div
                    key={`${msg.role}-${idx}`}
                    className={`flex ${
                      msg.role === "user" ? "justify-end" : "justify-start"
                    }`}
                  >
                    {msg.role === "user" ? (
                      <div className="max-w-[85%] rounded-[16px] bg-[#F3F4F6] px-[14px] py-[10px] text-[14.5px] leading-[1.55] whitespace-pre-wrap break-words text-[#111111]">
                        {msg.content}
                      </div>
                    ) : (
                      <div className="max-w-[85%] rounded-[16px] py-[10px] pl-0.5 pr-2 text-[14.5px] leading-[1.55] whitespace-pre-wrap break-words text-[#111111]">
                        {msg.content}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {isSending && (
              <p className="text-[12px] text-[#777777]">Thinking...</p>
            )}

            {leadSent && (
              <p className="text-[11px] text-[#15803D]">
                Details sent to {businessName}&apos;s email.
              </p>
            )}

            {errorText && (
              <p role="alert" className="text-[12px] text-red-600">
                {errorText}
              </p>
            )}
          </div>

          {/* حقل الإدخال والفوتر */}
          <div className="pt-2 space-y-2.5">
            <form onSubmit={handleSend}>
              <div className="flex items-center rounded-full border border-[#E5E7EB] bg-white py-1.5 pl-4 pr-1.5 transition-colors focus-within:border-[#CBD5E1]">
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
                  placeholder="Ask or request a callback..."
                  className="min-w-0 flex-1 bg-transparent text-[12.5px] text-[#111111] placeholder:text-[#9CA3AF] focus:outline-none"
                />

                <button
                  type="submit"
                  disabled={isSubmitDisabled}
                  aria-label="Send message"
                  style={{ backgroundColor: buttonColor }}
                  className={`ml-2 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-white transition-opacity ${
                    isSubmitDisabled
                      ? "cursor-default opacity-45"
                      : "cursor-pointer hover:opacity-90"
                  }`}
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    className="h-3.5 w-3.5 translate-x-[0.5px]"
                    aria-hidden="true"
                  >
                    <path d="M3.4 20.4L21.85 12.48C22.25 12.31 22.25 11.74 21.85 11.57L3.4 3.65C3.07 3.51 2.71 3.75 2.71 4.11L2.7 9.5C2.7 9.75 2.89 9.97 3.14 10L15.5 11.5C15.78 11.53 15.78 11.95 15.5 11.98L3.14 13.48C2.89 13.51 2.7 13.73 2.7 13.98L2.71 19.94C2.71 20.3 3.07 20.54 3.4 20.4Z" />
                  </svg>
                </button>
              </div>
            </form>

            <p className="pt-0.5 text-center text-[11px] text-[#888888]">
              Powered by{" "}
              <span className="font-medium text-[#666666]">Pulvaq</span>
            </p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}