"use client";

import SelectChat from "@/assets/select-chat.png";
import MessageCard from "@/components/message/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useMessageStoreEffects } from "@/hooks";
import { useMessageStore, useSocketStore } from "@/store";
import { ArrowDown } from "lucide-react";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import type React from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import CallButton from "../call/button";
import ImageMessage from "../message/image-message";
import { Spinner } from "../ui/spinner";
import CloseChatDialog from "./close-chat-dialog";
import ReassignDialog from "./reassign-dialog";
import TemplateMessage from "../template/template-message";
import CallHistory from "../call/history";
import { useAgent } from "@/store";
import { X } from "lucide-react";
import { MessageType } from "@/schema/messges/index.type";
import DateSeparator from "../message/date-seperator";
import { groupMessagesByDate } from "@/lib/helper";

export default function ChatPanel() {
  const { agentId } = useAgent();
  const searchParams = useSearchParams();
  const phone = searchParams.get("phone");
  const { socket } = useSocketStore();

  const {
    messages,
    loadingInitial,
    loadingMore,
    sendingMessage,
    inputValue,
    hasMoreMessages,
    canSend,
    loadMoreMessages,
    sendMessage,
    setInputValue,
  } = useMessageStore();

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const scrollAreaRef = useRef<HTMLDivElement | null>(null);
  const [replyTo, setReplyTo] = useState<MessageType | null>(null);

  const groupedMessages = groupMessagesByDate(messages);

  const scrollToBottom = useCallback((behavior: ScrollBehavior = "smooth") => {
    if (scrollAreaRef.current) {
      const scrollContainer = scrollAreaRef.current.querySelector(
        "[data-radix-scroll-area-viewport]"
      );
      if (scrollContainer) {
        scrollContainer.scrollTo({
          top: scrollContainer.scrollHeight,
          behavior,
        });
      }
    }
  }, []);

  const { hasMessages } = useMessageStoreEffects(phone);

  useEffect(() => {
    socket?.on("user_response", () =>
      setTimeout(() => scrollToBottom("smooth"), 100)
    );
    socket?.on("image_sent", () =>
      setTimeout(() => scrollToBottom("smooth"), 100)
    );
    socket?.on("template_sent", () =>
      setTimeout(() => scrollToBottom("smooth"), 100)
    );
    if (hasMessages) {
      setTimeout(() => scrollToBottom("smooth"), 100);
    }
  }, [hasMessages, scrollToBottom, socket]);

  const handleSendMessage = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (inputValue.trim() === "" || !phone) return;
    if (replyTo) {
      await sendMessage(phone, inputValue, agentId!, replyTo?.message_id);
    } else {
      await sendMessage(phone, inputValue, agentId!);
    }
    setReplyTo(null);
    scrollToBottom("smooth");
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage(e as unknown as React.FormEvent<HTMLFormElement>);
      return;
    }
    if (e.key === "Escape") {
      e.preventDefault();
      setReplyTo(null);
    }
  };

  const handleLoadMore = () => {
    loadMoreMessages();
  };

  useEffect(() => {
    if (inputValue && inputValue.trim().length === 2) {
      const lastMessage = messages[messages.length - 1];
      if (lastMessage && lastMessage.type.includes("incoming")) {
        socket?.emit("typing", {
          id: lastMessage.message_id,
        });
      }
    }
  }, [inputValue, messages, socket]);

  const getReplyLabel = (m: MessageType) => {
    const media = (m.media_type || "").toLowerCase();
    if (!media || media === "text")
      return (m.message || "").replace(/\s+/g, " ").slice(0, 120);
    if (media === "image") return "Photo";
    if (media === "video") return "Video";
    if (media === "audio") return "Audio";
    if (media === "document") return "Document";
    if (media === "template") return "Template";
    if (m.type === "incoming_call") return "Incoming Call";
    if (m.type === "outgoing_call") return "Outgoing Call";
    return (m.message || "").replace(/\s+/g, " ").slice(0, 120);
  };

  return (
    <div className="flex-1 flex flex-col h-full relative">
      {phone && (
        <div className="flex items-center justify-between border-b border-border p-4 shrink-0">
          <div>
            <h1 className="text-sm font-semibold">
              You&apos;re chatting with {phone}
            </h1>
            <p className="text-xs text-muted-foreground">
              Please don&apos;t share your personal information with the
              customer.
            </p>
          </div>
          <div className="flex gap-2 items-center">
            <ReassignDialog />
            <CallButton />
            <CloseChatDialog />
          </div>
        </div>
      )}

      <ScrollArea className="flex-1 overflow-auto" ref={scrollAreaRef}>
        {phone && !loadingInitial && <CallHistory />}
        <div className="p-4">
          <div className="w-full min-h-[400px] h-full">
            {!phone ? (
              <div className="grid place-content-center h-full min-h-[400px]">
                <div className="text-center flex flex-col gap-4 items-center justify-center h-[calc(100vh-50px)]">
                  <p className="text-2xl font-bold text-muted-foreground">
                    Please select a chat to start a conversation
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Choose a conversation from the sidebar to begin messaging
                  </p>
                  <figure>
                    <Image
                      src={SelectChat}
                      alt="A table with laptop and a vacant chair"
                      width={300}
                      height={320}
                      draggable={false}
                      priority
                    />
                  </figure>
                </div>
              </div>
            ) : loadingInitial ? (
              <div className="grid place-items-center h-full min-h-[550px]">
                <Spinner />
              </div>
            ) : (
              <div className="w-full flex relative">
                {messages.length > 0 ? (
                  <div className="w-full flex flex-col">
                    {hasMoreMessages && (
                      <div className="w-full flex items-center justify-center py-4">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={handleLoadMore}
                          disabled={loadingMore}
                        >
                          {loadingMore ? (
                            <Spinner className="mr-2" />
                          ) : (
                            "Load more"
                          )}
                        </Button>
                      </div>
                    )}
                    {groupedMessages.map((group, groupIndex) => (
                      <div key={groupIndex}>
                        <DateSeparator date={group.date} />
                        {group.messages.map((message, messageIndex) => (
                          <MessageCard
                            message={message}
                            key={`${groupIndex}-${messageIndex}`}
                            onReply={setReplyTo}
                          />
                        ))}
                      </div>
                    ))}
                    <div ref={messagesEndRef} />
                  </div>
                ) : (
                  <div className="grid place-items-center h-full w-full min-h-[400px]">
                    <p className="text-muted-foreground w-full text-center">
                      No messages to display.
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </ScrollArea>

      {phone && !loadingInitial && (
        <Button
          variant="secondary"
          size="icon"
          onClick={() => scrollToBottom("smooth")}
          className="absolute top-20 right-6 z-50 rounded-full shadow-lg"
        >
          <ArrowDown className="h-4 w-4" />
        </Button>
      )}

      {phone && !loadingInitial && (
        <div className="flex w-full items-end gap-2 p-4 border-t border-border">
          {canSend ? (
            <>
              <ImageMessage scrollTo={scrollToBottom} replyTo={replyTo} />
              <TemplateMessage />
              <form className="w-full" onSubmit={handleSendMessage}>
                {replyTo && (
                  <div
                    className="mb-2 flex items-start justify-between rounded-md border border-border bg-muted/30 px-3 py-2"
                    aria-label="Reply preview"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-muted-foreground">
                        Replying to
                      </p>
                      <p className="truncate text-sm">
                        {getReplyLabel(replyTo)}
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label="Cancel reply"
                      onClick={() => setReplyTo(null)}
                      className="ml-2 shrink-0"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                )}
                <div className="flex gap-2 items-end">
                  <Textarea
                    placeholder={
                      replyTo ? "Write a reply..." : "Type a message..."
                    }
                    autoFocus
                    value={inputValue}
                    onKeyDown={handleKeyDown}
                    onChange={(e) => setInputValue(e.target.value)}
                    disabled={sendingMessage}
                    className="flex-1 min-h-9 max-h-[100px]"
                  />
                  <Button
                    type="submit"
                    disabled={sendingMessage || !inputValue.trim()}
                    className="flex-shrink-0 w-20"
                  >
                    {sendingMessage ? <Spinner /> : "Send"}
                  </Button>
                </div>
              </form>
            </>
          ) : (
            <div className="w-full flex items-center gap-2">
              <TemplateMessage />
              <p className="text-muted-foreground text-sm text-center flex-1">
                The customer hasn&apos;t sent any message in the last 24 hours,
                only templates can be sent.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
