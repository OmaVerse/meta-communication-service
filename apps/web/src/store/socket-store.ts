"use client";

import { io, type Socket } from "socket.io-client";
import { mutate } from "swr";
import { create } from "zustand";
import { useMessageStore } from "./message-store";

interface SocketStore {
  socket: Socket | null;
  isConnected: boolean;
  connect: () => void;
  disconnect: () => void;
}

const appUrl = process.env.NEXT_PUBLIC_API_URL;

export const useSocketStore = create<SocketStore>((set, get) => ({
  socket: null,
  isConnected: false,

  connect: () => {
    const { isConnected } = get();
    if (isConnected || !appUrl) return;
    const { addMessage, changeCanSend } = useMessageStore.getState();

    const newSocket = io(appUrl);

    newSocket.on("connect", () => {
      console.log("Connected to server");
      set({ isConnected: true });
    });

    newSocket.on("disconnect", () => {
      console.log("Disconnected from server");
      set({ isConnected: false });
    });

    newSocket.on("chat_closed", () => {
      mutate("chats");
    });

    newSocket.on("user_created", () => {
      mutate("users");
    });

    newSocket.on("agent_reassigned_exotel_outgoing", () => {
      mutate("call-requests");
    });

    newSocket.on(
      "text_sent",
      (message: {
        messageId: string;
        agentId: string;
        phoneNumber: string;
        lastMessage: string;
        createdAt: string;
        parentMessageId?: string;
      }) => {
        addMessage({
          message_id: message.messageId,
          agent_id: message.agentId,
          type: "outgoing_text",
          message: message.lastMessage,
          created_at: message.createdAt,
          phone_number: message.phoneNumber,
          parent_message_id: message.parentMessageId,
        });
      }
    );

    newSocket.on(
      "user_response",
      (message: {
        phoneNumber: string;
        message: string;
        mediaUrl: string;
        mediaType: "image" | "text" | "Image" | "Audio" | "Video" | "Document";
        assignedAt: string;
        messageId: string;
        fileName: string;
        parentMessageId?: string;
      }) => {
        mutate("chats");
        addMessage({
          type: "incoming_message",
          message: message.message,
          media_url: message.mediaUrl,
          created_at: message.assignedAt,
          phone_number: message.phoneNumber,
          file_name: message.fileName,
          media_type: message.mediaType,
          message_id: message.messageId,
          parent_message_id: message.parentMessageId,
        });
        changeCanSend({
          type: "incoming_message",
          message: message.message,
          media_url: message.mediaUrl,
          created_at: message.assignedAt,
          phone_number: message.phoneNumber,
          file_name: message.fileName,
          media_type: message.mediaType,
        });
      }
    );

    newSocket.on(
      "image_sent",
      (message: {
        messageId: string;
        agentId: string;
        phoneNumber: string;
        imageUrl: string;
        caption: string;
        sentAt: string;
        parentMessageId?: string;
      }) => {
        addMessage({
          message_id: message.messageId,
          agent_id: message.agentId,
          type: "outgoing_media",
          message: message.caption,
          media_url: message.imageUrl,
          created_at: message.sentAt,
          phone_number: message.phoneNumber,
          media_type: "image",
          parent_message_id: message.parentMessageId,
        });
      }
    );

    newSocket.on(
      "template_sent",
      (message: {
        messageId: string;
        agentId: string;
        phoneNumber: string;
        template_id: string;
        message: string;
        sentAt: string;
        variables: string[];
        fromPhone: string;
      }) => {
        addMessage({
          message_id: message.messageId,
          agent_id: message.agentId,
          type: "outgoing_template",
          media_type: "template",
          created_at: message.sentAt,
          phone_number: message.phoneNumber,
          message: `Template: ${message.template_id} sent`,
          template_info: message.message,
        });
      }
    );

    newSocket.on(
      "incoming_call",
      (message: {
        phoneNumber: string;
        message: string;
        createdAt: string;
      }) => {
        addMessage({
          type: "incoming_call",
          message: message.message,
          created_at: message.createdAt,
          phone_number: message.phoneNumber,
        });
      }
    );

    newSocket.on(
      "outgoing_call",
      (message: {
        phoneNumber: string;
        message: string;
        createdAt: string;
      }) => {
        addMessage({
          type: "outgoing_call",
          message: message.message,
          created_at: message.createdAt,
          phone_number: message.phoneNumber,
        });
      }
    );

    set({ socket: newSocket });
  },

  disconnect: () => {
    const { socket } = get();
    if (socket) {
      socket.disconnect();
      set({ socket: null, isConnected: false });
    }
  },
}));
