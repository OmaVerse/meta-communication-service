"use client";

import { create } from "zustand";
import { subscribeWithSelector } from "zustand/middleware";
import MessageService from "@/service/whatsapp/message.service";
import type { MessageType } from "@/schema/messges/index.type";
import { toast } from "sonner";
import { is24HourOld } from "@/lib/helper";
import { useChatStore } from ".";

interface MessageState {
  messages: MessageType[];
  lastVisible: number | null;
  loadingInitial: boolean;
  loadingMore: boolean;
  hasMoreMessages: boolean;
  loadMoreMessages: () => Promise<void>;
  sendingMessage: boolean;
  inputValue: string;
  currentPhone: string | null;
  canSend: boolean;
}

interface MessageActions {
  loadInitialMessages: (phone: string) => Promise<void>;
  loadMoreMessages: () => Promise<void>;
  sendMessage: (
    phone: string,
    text: string,
    agentId: string,
    replyTo?: string
  ) => Promise<void>;
  setInputValue: (value: string) => void;
  setCurrentPhone: (phone: string | null) => void;
  clearMessages: () => void;
  setMessages: (messages: MessageType[]) => void;
  addMessage: (message: MessageType) => void;
  changeCanSend: (message: MessageType) => void;
  setLoadingInitial: (loading: boolean) => void;
  setLoadingMore: (loading: boolean) => void;
  setSendingMessage: (sending: boolean) => void;
}

type MessageStore = MessageState & MessageActions;

export const useMessageStore = create<MessageStore>()(
  subscribeWithSelector((set, get) => ({
    messages: [],
    lastVisible: null,
    hasMoreMessages: true,
    loadingInitial: false,
    loadingMore: false,
    sendingMessage: false,
    inputValue: "",
    currentPhone: null,
    canSend: false,
    changeCanSend: (message: MessageType) => {
      if (message.phone_number === get().currentPhone)
        set({ canSend: !is24HourOld(message.created_at || null) });
    },
    loadInitialMessages: async (phone: string, skip = 0, limit = 50) => {
      set({
        loadingInitial: true,
        messages: [],
        lastVisible: null,
        hasMoreMessages: true,
      });
      const { fromPhone } = useChatStore.getState();
      try {
        const { success, data } = await MessageService.fetchMessages(
          fromPhone,
          phone,
          skip,
          limit
        );

        if (success && data && data.messages.length > 0) {
          set({
            messages: data.messages,
            hasMoreMessages: data.hasMore,
            lastVisible: limit,
          });
          const lastMessage = [...data.messages]
            .reverse()
            .find((message) => message.type.includes("incoming"));
          set({ canSend: !is24HourOld(lastMessage?.created_at || null) });
        } else {
          set({ hasMoreMessages: false });
        }
      } catch (error) {
        console.error("Error loading initial messages:", error);
      } finally {
        set({ loadingInitial: false });
      }
    },

    loadMoreMessages: async () => {
      const { currentPhone, loadingMore, lastVisible, hasMoreMessages } = get();

      if (!currentPhone || loadingMore || !lastVisible || !hasMoreMessages)
        return;

      set({ loadingMore: true });
      const { fromPhone } = useChatStore.getState();
      try {
        const { success, data } = await MessageService.fetchMessages(
          fromPhone,
          currentPhone,
          lastVisible,
          50
        );

        if (success && data && data.messages.length > 0) {
          set((state) => ({
            messages: [...data.messages, ...state.messages],
            lastVisible: lastVisible + 50,
            hasMoreMessages: data.hasMore,
          }));
        } else {
          set({ hasMoreMessages: false });
        }
      } catch (error) {
        console.error("Error fetching more messages:", error);
        set({ hasMoreMessages: false });
      } finally {
        set({ loadingMore: false });
      }
    },

    sendMessage: async (
      phone: string,
      text: string,
      agentId: string,
      replyTo?: string
    ) => {
      set({ sendingMessage: true });
      const { fromPhone } = useChatStore.getState();
      try {
        const { success } = await MessageService.sendMessage(
          fromPhone,
          phone,
          text,
          agentId,
          replyTo
        );

        if (success) {
          set({ inputValue: "" });
        } else {
          toast.error("Failed to send message");
        }
      } catch (error) {
        console.error("Error sending message:", error);
        toast.error("Failed to send message:");
      } finally {
        set({ sendingMessage: false });
      }
    },

    setInputValue: (value: string) => set({ inputValue: value }),

    setCurrentPhone: (phone: string | null) => {
      if (phone !== get().currentPhone) {
        set({
          currentPhone: phone,
          messages: [],
          lastVisible: null,
          hasMoreMessages: true,
        });
      }
    },

    clearMessages: () => {
      set({
        messages: [],
        lastVisible: null,
        hasMoreMessages: true,
        currentPhone: null,
      });
    },

    setMessages: (messages: MessageType[]) => set({ messages }),
    addMessage: (message: MessageType) => {
      if (message.phone_number === get().currentPhone)
        set((state) => ({ messages: [...state.messages, message] }));
    },
    setLoadingInitial: (loading: boolean) => set({ loadingInitial: loading }),
    setLoadingMore: (loading: boolean) => set({ loadingMore: loading }),
    setSendingMessage: (sending: boolean) => set({ sendingMessage: sending }),
  }))
);
