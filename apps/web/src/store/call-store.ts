"use client";

import { CallService } from "@/service";
import { useMemo } from "react";
import { DateRange } from "react-day-picker";
import useSWR from "swr";
import { create } from "zustand";

interface CallStore {
  dateRange: DateRange | undefined;
  setDateRange: (dateRange: DateRange | undefined) => void;
  status: string;
  setStatus: (status: string) => void;
  direction: string;
  setDirection: (direction: string) => void;
  type: string;
  setType: (type: string) => void;
  searchQuery: string;
  setSearchQuery: (searchQuery: string) => void;
  skip: number;
  setSkip: (skip: number) => void;
  limit: number;
  setLimit: (limit: number) => void;
  total: number;
  setTotal: (total: number) => void;
  reset: () => void;
}

export const useCallStore = create<CallStore>((set) => ({
  dateRange: {
    from: new Date(),
    to: new Date(),
  },
  setDateRange: (dateRange: DateRange | undefined) => set({ dateRange }),
  status: "",
  setStatus: (status: string) => {
    if (status === "all") {
      set({ status: "" });
    } else {
      set({ status });
    }
  },
  direction: "",
  setDirection: (direction: string) => {
    if (direction === "all") {
      set({ direction: "" });
    } else {
      set({ direction });
    }
  },
  type: "",
  setType: (type: string) => {
    if (type === "all") {
      set({ type: "" });
    } else {
      set({ type });
    }
  },
  searchQuery: "",
  setSearchQuery: (searchQuery: string) => set({ searchQuery }),
  skip: 0,
  setSkip: (skip: number) => set({ skip }),
  limit: 50,
  setLimit: (limit: number) => set({ limit }),
  total: 0,
  setTotal: (total: number) => set({ total }),
  reset: () => {
    set({
      dateRange: {
        from: new Date(),
        to: new Date(),
      },
      status: "",
      direction: "",
      type: "",
      searchQuery: "",
      skip: 0,
      limit: 50,
      total: 0,
    });
  },
}));

export const useCall = () => {
  const {
    dateRange,
    setDateRange,
    status,
    setStatus,
    direction,
    setDirection,
    type,
    setType,
    searchQuery,
    setSearchQuery,
    skip,
    setSkip,
    limit,
    setLimit,
    total,
    setTotal,
  } = useCallStore();

  const cacheKey = useMemo(() => {
    const fromDate = dateRange?.from?.toLocaleDateString("en-CA") || "";
    const toDate = dateRange?.to?.toLocaleDateString("en-CA") || "";
    return `call-logs-${status}-${direction}-${type}-${fromDate}-${toDate}-${skip}-${limit}-${searchQuery}`;
  }, [status, direction, type, dateRange, skip, limit, searchQuery]);

  const { data, isLoading } = useSWR(
    cacheKey,
    () =>
      CallService.fetchCallLogs({
        startDate: dateRange?.from?.toLocaleDateString("en-CA") || "",
        endDate: dateRange?.to?.toLocaleDateString("en-CA") || "",
        status,
        direction,
        type,
        skip,
        limit,
        phoneNumber: searchQuery,
      }),
    {
      onSuccess: (data) => {
        if (data?.data) {
          setTotal(data.data.count);
        }
      },
    }
  );

  return {
    data: data?.data?.callLogs || [],
    isLoading,
    dateRange,
    setDateRange,
    status,
    setStatus,
    direction,
    setDirection,
    type,
    setType,
    searchQuery,
    setSearchQuery,
    skip,
    setSkip,
    limit,
    setLimit,
    total,
    setTotal,
    cacheKey,
  };
};
