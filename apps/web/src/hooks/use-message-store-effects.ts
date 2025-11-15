"use client";

import { useEffect } from "react";
import { useMessageStore } from "@/store";

export function useMessageStoreEffects(phone: string | null) {
  const {
    messages,
    currentPhone,
    loadInitialMessages,
    setCurrentPhone,
    clearMessages,
  } = useMessageStore();

  useEffect(() => {
    if (!phone) {
      clearMessages();
      return;
    }

    if (phone !== currentPhone) {
      setCurrentPhone(phone);
      loadInitialMessages(phone);
    }
  }, [
    phone,
    currentPhone,
    setCurrentPhone,
    loadInitialMessages,
    clearMessages,
  ]);

  return {
    hasMessages: messages.length > 0,
    currentPhone,
  };
}
