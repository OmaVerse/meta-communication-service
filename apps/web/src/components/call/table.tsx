"use client";

import { Table } from "@/components/ui/table";
import { formatDate } from "@/lib/helper";
import { useCall } from "@/store";
import { ScrollArea, ScrollBar } from "../ui/scroll-area";
import Filters from "./filters";
import Search from "../common/search";
import TableHeaders from "./table-headers";
import TableRows from "./table-rows";
import Pagination from "../common/pagination";

export default function CallTable() {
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
  } = useCall();

  return (
    <div className="p-4 flex flex-col gap-4">
      <div className="flex justify-between items-center">
        <Filters />
        <div className="flex gap-2">
          <Search
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            placeholder="Search call logs..."
          />
        </div>
      </div>
      <div className="flex justify-between items-center">
        <p className="text-sm text-muted-foreground">
          Showing call logs from {formatDate(dateRange?.from || new Date())} to{" "}
          {formatDate(dateRange?.to || new Date())}
        </p>
        <p className="text-sm text-muted-foreground">Total rows: {total}</p>
      </div>
      <ScrollArea className="h-[calc(100vh-7.5rem)] w-[calc(100vw-6rem)] overflow-x-auto border rounded-lg bg-card">
        <Table>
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
