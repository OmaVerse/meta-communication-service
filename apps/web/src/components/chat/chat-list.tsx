"use client";

import { ScrollArea } from "@/components/ui/scroll-area";
import { useChats } from "@/store/chat-store";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef } from "react";
import { Spinner } from "../ui/spinner";
import ChatCard from "./card";
import Filters from "./filters";
import Search from "@/components/common/search";
import InitiateChat from "../common/initiate-chat";

export default function ChatList() {
  const { replace } = useRouter();
  const searchParams = useSearchParams();
  const phone = searchParams.get("phone");
  const openHistory = searchParams.get("open_call_history");

  const {
    chats,
    phones,
    isLoading,
    isFetchingMore,
    isEmpty,
    searchQuery,
    isSearching,
    skip,
    hasMoreChats,
    setSearchQuery,
    fetchMoreChats,
  } = useChats();

  const handleChatSelect = (number: string) => {
    const params = new URLSearchParams();
    params.set("phone", number);
    replace(`/chat?${params.toString()}`);
  };

  useEffect(() => {
    if (
      phones &&
      phone &&
      !phones.includes(phone) &&
      !searchQuery.trim() &&
      !openHistory
    ) {
      replace(`/chat`);
    }
  }, [phones, phone, replace, searchQuery, openHistory]);

  const loadMoreRef = useRef<HTMLDivElement | null>(null);

  const handleLoadMore = useCallback(() => {
    if (!isFetchingMore && !isEmpty && hasMoreChats) {
      fetchMoreChats(skip);
    }
  }, [isFetchingMore, isEmpty, fetchMoreChats, skip, hasMoreChats]);

  useEffect(() => {
    const currentRef = loadMoreRef.current;
    if (!currentRef) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry.isIntersecting) {
          handleLoadMore();
        }
      },
      {
        root: null,
        rootMargin: "100px",
        threshold: 0.1,
      }
    );

    observer.observe(currentRef);

    return () => {
      observer.unobserve(currentRef);
    };
  }, [handleLoadMore]);

  return (
    <div className="w-96 border-r border-border flex flex-col h-full">
      <div className="p-4 pb-2 border-b border-border shrink-0 flex flex-col w-full items-center gap-2">
        <div className="flex w-full gap-2">
          <Search
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            className="w-full"
          />
          <InitiateChat welcome />
        </div>
        <Filters />
      </div>

      <div className="flex-1 overflow-hidden">
        {isLoading ? (
          <div className="p-4 flex items-center justify-center h-64">
            <Spinner />
          </div>
        ) : (
          <ScrollArea className="h-full">
            <div className="p-4 flex flex-col gap-4">
              {searchQuery.trim() && !isSearching && (
                <div className="text-xs text-muted-foreground mb-2">
                  {chats.length > 0
                    ? `Found ${chats.length} chat${chats.length === 1 ? "" : "s"} with "${searchQuery}"`
                    : `No messages found containing "${searchQuery}"`}
                </div>
              )}

              {chats.map((chat, i) => (
                <div
                  key={`${chat.phone_number}-${i}`}
                  onClick={() => handleChatSelect(chat.phone_number!)}
                  className="cursor-pointer"
                >
                  <ChatCard
                    phone={chat.name || chat.phone_number!}
                    time={chat.last_updated_at!}
                    lastMessage={chat.last_message as string}
                    matchCount={chat.match_count}
                  />
                </div>
              ))}

              {isFetchingMore && (
                <div className="p-4 flex items-center justify-center">
                  <Spinner />
                </div>
              )}

              {!isEmpty && !isSearching && (
                <div ref={loadMoreRef} className="-mt-4" />
              )}

              {isEmpty && !searchQuery.trim() && (
                <div className="text-center text-muted-foreground py-8">
                  No chats found
                </div>
              )}
            </div>
          </ScrollArea>
        )}
      </div>
    </div>
  );
}
