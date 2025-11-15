"use client";

import { create } from "zustand";
import { DateRange } from "react-day-picker";
import useSWR from "swr";
import { ReportService } from "@/service";
import { useMemo } from "react";
import { ReportResponse } from "@/schema/report/index.type";

interface ReportStore {
  dateRange: DateRange | undefined;
  setDateRange: (dateRange: DateRange | undefined) => void;
  agent: string;
  setAgent: (agent: string) => void;
  group: string;
  setGroup: (group: string) => void;
  report: ReportResponse;
  setReport: (report: ReportResponse) => void;
}

export const useReportStore = create<ReportStore>((set) => ({
  dateRange: {
    from: new Date(new Date().setDate(new Date().getDate() - 6)),
    to: new Date(),
  },
  setDateRange: (dateRange: DateRange | undefined) => set({ dateRange }),
  agent: "",
  setAgent: (agent: string) => {
    if (agent === "all") {
      set({ agent: "" });
    } else {
      set({ agent });
    }
  },
  group: "",
  setGroup: (group: string) => {
    if (group === "all") {
      set({ group: "" });
    } else {
      set({ group });
    }
  },
  report: {
    calls: {
      pickup_scheduled: 0,
      out_of_ncr: 0,
      pickup_already_done: 0,
      reassigned: 0,
      drop: 0,
      enquiry: 0,
      "follow up": 0,
      "DNP 1": 0,
      "DNP 2": 0,
      "DNP 3": 0,
      "DNP 4": 0,
      "DNP 5": 0,
      "DNP 6": 0,
      completed: 0,
      pending: 0,
    },
    chats: [],
  },
  setReport: (report: ReportResponse) => set({ report }),
}));

export const useReport = () => {
  const {
    dateRange,
    setDateRange,
    agent,
    setAgent,
    group,
    setGroup,
    report,
    setReport,
  } = useReportStore();

  const cacheKey = useMemo(() => {
    const fromDate = dateRange?.from?.toLocaleDateString("en-CA") || "";
    const toDate = dateRange?.to?.toLocaleDateString("en-CA") || "";
    return `report-${agent}-${fromDate}-${toDate}-${group}`;
  }, [dateRange, agent, group]);

  const { isLoading } = useSWR(
    cacheKey,
    () =>
      ReportService.getReport({
        startDate: dateRange?.from?.toLocaleDateString("en-CA") || "",
        endDate: dateRange?.to?.toLocaleDateString("en-CA") || "",
        agentId: agent,
        groupId: group,
      }),
    {
      onSuccess: (data) => {
        if (data?.data) {
          setReport(data.data);
        }
      },
    }
  );

  return {
    dateRange,
    setDateRange,
    agent,
    setAgent,
    group,
    setGroup,
    isLoading,
    report,
  };
};
