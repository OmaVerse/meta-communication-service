"use client";

import { AllChatsResponseType } from "@/schema/chats/index.type";
import { ChatService } from "@/service";
import { useSession } from "next-auth/react";
import { useEffect, useMemo } from "react";
import type { DateRange } from "react-day-picker";
import useSWR from "swr";
import { create } from "zustand";

interface ChatState {
  searchQuery: string;
  isSearching: boolean;
  fromPhone: string;
  status: string;
  dateRange: DateRange | undefined;
  agent: string | undefined;
  skip: number;
  allChats: AllChatsResponseType;
  hasMoreChats: boolean;
}

interface ChatActions {
  setFromPhone: (fromPhone: string) => void;
  setSearchQuery: (query: string) => void;
  setIsSearching: (searching: boolean) => void;
  clearSearch: () => void;
  setStatus: (status: string) => void;
  setDateRange: (dateRange: DateRange | undefined) => void;
  setAgent: (agent: string | undefined) => void;
  fetchMoreChats: (skip: number) => void;
  setAllChats: (chats: AllChatsResponseType) => void;
  appendChats: (newChats: AllChatsResponseType) => void;
  setHasMoreChats: (hasMoreChats: boolean) => void;
  resetPagination: () => void;
}

type ChatStore = ChatState & ChatActions;

export const useChatStore = create<ChatStore>()((set, get) => ({
  searchQuery: "",
  isSearching: false,
  fromPhone: "9773598346",
  status: "all",
  dateRange: {
    from: new Date(),
    to: new Date(),
  },
  agent: undefined,
  skip: 0,
  allChats: [],
  hasMoreChats: false,
  setFromPhone: (fromPhone: string) => set({ fromPhone }),
  setHasMoreChats: (hasMoreChats: boolean) => set({ hasMoreChats }),
  setSearchQuery: (query: string) => set({ searchQuery: query }),
  setIsSearching: (searching: boolean) => set({ isSearching: searching }),
  clearSearch: () => set({ searchQuery: "", isSearching: false }),
  setStatus: (status: string) => set({ status, skip: 0, allChats: [] }),
  setDateRange: (dateRange: DateRange | undefined) =>
    set({ dateRange, skip: 0, allChats: [] }),
  setAgent: (agent: string | undefined) =>
    set({ agent, skip: 0, allChats: [] }),
  fetchMoreChats: (skip: number) => set({ skip: skip + 50 }),
  resetPagination: () => set({ skip: 0, allChats: [], hasMoreChats: false }),

  setAllChats: (chats: AllChatsResponseType) => set({ allChats: chats }),
  appendChats: (newChats: AllChatsResponseType) => {
    const existing = get().allChats || [];
    const combined = [...existing, ...newChats];
    set({ allChats: combined });
  },
}));

export const useChats = () => {
  const {
    searchQuery,
    status,
    dateRange,
    agent,
    skip,
    fromPhone,
    allChats,
    hasMoreChats,
    setIsSearching,
    setSearchQuery,
    fetchMoreChats,
    setAllChats,
    appendChats,
    setHasMoreChats,
  } = useChatStore();

  const { data: session } = useSession();

  const cacheKey = useMemo(() => {
    if (!session?.id) return null;
    const fromDate = dateRange?.from?.toLocaleDateString("en-CA") || "";
    const toDate = dateRange?.to?.toLocaleDateString("en-CA") || "";
    return `chats-${agent ?? session.id}-${fromPhone}-${status}-${fromDate}-${toDate}-${skip}`;
  }, [session?.id, status, dateRange, agent, skip, fromPhone]);

  const {
    error: allChatsError,
    isLoading: isLoadingAllChats,
    isValidating: isValidatingAllChats,
  } = useSWR(
    cacheKey,
    () =>
      ChatService.fetchAllChats({
        agentId: agent || session?.id || "",
        status,
        from: dateRange?.from?.toLocaleDateString("en-CA"),
        to: dateRange?.to?.toLocaleDateString("en-CA"),
        skip,
        limit: 50,
      }),
    {
      revalidateOnFocus: false,
      onSuccess: (data) => {
        if (data?.data) {
          if (skip === 0) {
            setAllChats(data.data);
            if (data.data.length < 50) {
              setHasMoreChats(false);
            } else {
              setHasMoreChats(true);
            }
          } else {
            appendChats(data.data);
            if (data.data.length < 50) {
              setHasMoreChats(false);
            } else {
              setHasMoreChats(true);
            }
          }
        }
      },
    }
  );

  const shouldSearch = searchQuery.trim().length > 0;

  const searchCacheKey = useMemo(() => {
    if (!shouldSearch || !session?.id) return null;
    return `search-${searchQuery.trim()}-${session.id}`;
  }, [shouldSearch, searchQuery, session?.id]);

  const {
    data: searchResponse,
    error: searchError,
    isLoading: isLoadingSearch,
  } = useSWR(
    searchCacheKey,
    () => ChatService.searchChats(searchQuery.trim()),
    {
      revalidateOnFocus: false,
    }
  );

  useEffect(() => {
    setIsSearching(shouldSearch);
  }, [shouldSearch, setIsSearching]);

  const isInitialLoading = !shouldSearch && skip === 0 && isLoadingAllChats;
  const isFetchingMore = !shouldSearch && skip > 0 && isValidatingAllChats;

  const computedData = useMemo(() => {
    const searchChats = searchResponse?.data?.results || [];

    const chats = shouldSearch ? searchChats : allChats;
    const phones = allChats.map((chat) => chat.phone_number).filter(Boolean);
    const isLoading = shouldSearch ? isLoadingSearch : isInitialLoading;

    const error = shouldSearch ? searchError : allChatsError;

    return {
      chats,
      phones,
      isLoading,
      isFetchingMore,
      error,
      isEmpty: chats.length === 0,
    };
  }, [
    allChats,
    searchResponse,
    shouldSearch,
    isLoadingSearch,
    isInitialLoading,
    isFetchingMore,
    allChatsError,
    searchError,
  ]);

  return {
    ...computedData,
    searchQuery,
    isSearching: shouldSearch,
    skip,
    hasMoreChats,
    fetchMoreChats,
    setSearchQuery,
    cacheKey,
  };
};
