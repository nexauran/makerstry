"use client";

export const TOAST_EVENT = "makersark_toast";

export interface ToastPayload {
  id: string;
  message: string;
  tone?: "info" | "success" | "error";
}

export function notifyToast(
  message: string,
  tone: "info" | "success" | "error" = "info"
): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent<ToastPayload>(TOAST_EVENT, {
      detail: {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        message,
        tone,
      },
    })
  );
}
