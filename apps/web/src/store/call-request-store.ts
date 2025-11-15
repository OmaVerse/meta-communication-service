"use client";

import { DateRange } from "react-day-picker";
import { create } from "zustand";
import useSWR from "swr";
import { CallService } from "@/service";
import { useMemo } from "react";

interface CallRequestState {
  dateRange: DateRange | undefined;
  setDateRange: (dateRange: DateRange | undefined) => void;
  status: string;
  setStatus: (status: string) => void;
  status2: string;
  setStatus2: (status2: string) => void;
  status3: string;
  setStatus3: (status3: string) => void;
  type: string;
  setType: (type: string) => void;
  agent: string;
  setAgent: (agent: string) => void;
  area: string[];
  setArea: (area: string[]) => void;
  searchQuery: string;
  setSearchQuery: (searchQuery: string) => void;
  skip: number;
  setSkip: (skip: number) => void;
  limit: number;
  setLimit: (limit: number) => void;
  total: number;
  setTotal: (total: number) => void;
  reset: (flag: boolean) => void;
  selectedPhoneNumbers: string[];
  setSelectedPhoneNumbers: (selectedPhoneNumbers: string[]) => void;
}

export const useCallRequestStore = create<CallRequestState>()((set) => ({
  dateRange: {
    from: new Date(new Date().setDate(new Date().getDate() - 1)),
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
  status2: "",
  setStatus2: (status2: string) => {
    if (status2 === "all") {
      set({ status2: "" });
    } else {
      set({ status2 });
    }
  },
  status3: "",
  setStatus3: (status3: string) => {
    if (status3 === "all") {
      set({ status3: "" });
    } else {
      set({ status3 });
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
  agent: "",
  setAgent: (agent: string) => {
    if (agent === "all") {
      set({ agent: "" });
    } else {
      set({ agent });
    }
  },
  area: [],
  setArea: (area: string[]) => {
    if (area.length === 0) {
      set({ area: [] });
    } else {
      set({ area });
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
  reset: (flag: boolean) => {
    set({
      dateRange: {
        from: new Date(new Date().setDate(new Date().getDate() - 1)),
        to: new Date(),
      },
      status: "",
      status2: "",
      status3: "",
      type: "",
      agent: flag ? useCallRequestStore.getState().agent : "",
      area: [],
      searchQuery: "",
      skip: 0,
      limit: 50,
      total: 0,
    });
  },
  selectedPhoneNumbers: [],
  setSelectedPhoneNumbers: (selectedPhoneNumbers: string[]) =>
    set({ selectedPhoneNumbers }),
}));

export const useCallRequest = () => {
  const {
    dateRange,
    setDateRange,
    status,
    setStatus,
    status2,
    setStatus2,
    status3,
    setStatus3,
    type,
    setType,
    agent,
    setAgent,
    area,
    setArea,
    searchQuery,
    setSearchQuery,
    skip,
    setSkip,
    limit,
    setLimit,
    total,
    setTotal,
    selectedPhoneNumbers,
    setSelectedPhoneNumbers,
  } = useCallRequestStore();

  const cacheKey = useMemo(() => {
    const fromDate = dateRange?.from?.toLocaleDateString("en-CA") || "";
    const toDate = dateRange?.to?.toLocaleDateString("en-CA") || "";
    return `call-requests-${status}-${status2}-${status3}-${type}-${agent}-${area}-${fromDate}-${toDate}-${skip}-${limit}-${searchQuery}`;
  }, [
    status,
    status2,
    status3,
    type,
    agent,
    area,
    dateRange,
    skip,
    limit,
    searchQuery,
  ]);

  const { data, isLoading } = useSWR(
    cacheKey,
    () =>
      CallService.fetchCallRequest({
        startDate: dateRange?.from?.toLocaleDateString("en-CA") || "",
        endDate: dateRange?.to?.toLocaleDateString("en-CA") || "",
        type,
        status,
        status2,
        status3,
        agentId: agent,
        area,
        skip,
        limit,
        phoneNumber: searchQuery,
      }),
    {
      onSuccess: (data) => {
        if (data?.data) {
          setTotal(data.data.total);
        }
      },
    }
  );

  return {
    data: data?.data?.data || [],
    isLoading,
    dateRange,
    setDateRange,
    status,
    setStatus,
    status2,
    setStatus2,
    status3,
    setStatus3,
    type,
    setType,
    agent,
    setAgent,
    area,
    setArea,
    searchQuery,
    setSearchQuery,
    skip,
    setSkip,
    limit,
    setLimit,
    total,
    cacheKey,
    selectedPhoneNumbers,
    setSelectedPhoneNumbers,
  };
};
