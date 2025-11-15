"use client";

import { Table } from "@/components/ui/table";
import TableHeaders from "./table-headers";
import TableRows from "./table-rows";
import { ScrollArea, ScrollBar } from "../ui/scroll-area";
import Search from "../common/search";
import Filters from "./filters";
import { useCallRequest } from "@/store";
import { formatDate } from "@/lib/helper";
import Pagination from "../common/pagination";
import InitiateCall from "./initiate-call";
import { useScrollPosition } from "@/hooks";
import { useEffect } from "react";
import PickupHistoryList from "./user-pickup-and-call-history";
import ReassignDialog from "./reassign-dialog";

export default function CallRequestsTable() {
  const {
    data,
    isLoading,
    dateRange,
    total,
    limit,
    skip,
    setLimit,
    setSkip,
    searchQuery,
    setSearchQuery,
    selectedPhoneNumbers,
  } = useCallRequest();

  const { saveScrollPosition, restoreScrollPosition } = useScrollPosition(
    "call-requests-table-scroll-position"
  );

  useEffect(() => {
    const element = document.querySelector<HTMLDivElement>(
      "#call-requests-table [data-radix-scroll-area-viewport]"
    );
    if (!element) return;

    const handleScroll = () => {
      saveScrollPosition(element);
    };

    element.addEventListener("scroll", handleScroll);

    return () => {
      element.removeEventListener("scroll", handleScroll);
    };
  }, [data, saveScrollPosition]);

  useEffect(() => {
    const element = document.querySelector<HTMLDivElement>(
      "#call-requests-table [data-radix-scroll-area-viewport]"
    );
    if (!element) return;

    requestAnimationFrame(() => {
      restoreScrollPosition(element);
    });
  }, [restoreScrollPosition]);

  return (
    <div className="p-4 flex flex-col gap-4">
      <div className="flex justify-between items-start">
        <Filters />
        <PickupHistoryList phone={""} className="hidden" />
        <div className="flex gap-2">
          <Search
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            placeholder="Search call requests..."
          />
          <InitiateCall />
          {selectedPhoneNumbers.length > 0 && <ReassignDialog />}
        </div>
      </div>
      <div className="flex justify-between items-center">
        <p className="text-sm text-muted-foreground">
          Showing call requests from {formatDate(dateRange?.from || new Date())}{" "}
          to {formatDate(dateRange?.to || new Date())}
        </p>
        <p className="text-sm text-muted-foreground">Total rows: {total}</p>
      </div>
      <ScrollArea
        id="call-requests-table"
        className="h-[calc(100vh-7.5rem)] w-[calc(100vw-6rem)] overflow-x-auto border rounded-lg bg-card"
      >
        <Table className="mb-12">
          <TableHeaders />
          <TableRows calls={data || []} loading={isLoading} />
        </Table>
        <Pagination
          limit={limit}
          setLimit={setLimit}
          skip={skip}
          setSkip={setSkip}
          total={total}
        />
        <ScrollBar orientation="horizontal" />
      </ScrollArea>
    </div>
  );
}
