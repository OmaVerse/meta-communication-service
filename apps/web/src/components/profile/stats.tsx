"use client";

import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useAgent, useReport } from "@/store";
import { Separator } from "../ui/separator";
import { useEffect } from "react";
import { DateRangePickerV2 } from "../ui/date-range";
import { Spinner } from "../ui/spinner";

export default function Stats() {
  const { agentId, role } = useAgent();
  const isAgent = role === "AGENT";
  const { isLoading, dateRange, setDateRange, report, setAgent } = useReport();
  const calls = report?.calls;
  const assignedChat = report?.chats?.reduce((acc, chat) => {
    acc += chat.assigned;
    return acc;
  }, 0);
  const closedChat = report?.chats?.reduce((acc, chat) => {
    acc += chat.closed;
    return acc;
  }, 0);

  useEffect(() => {
    if (isAgent && agentId) {
      setAgent(agentId);
    }
  }, [isAgent, agentId, setAgent]);

  return (
    <Card className="gap-0 py-0 w-full bg-blue-500/10">
      <CardHeader className="py-4 flex justify-between">
        <div className="flex flex-col">
          <CardTitle>Stats</CardTitle>
          <CardDescription>Overview of your performance</CardDescription>
        </div>
        <DateRangePickerV2
          date={dateRange}
          setDate={setDateRange}
          className="size-9"
        />
      </CardHeader>
      <CardFooter className="items-stretch border-t !p-0">
        {isLoading ? (
          <div className="flex items-center justify-center min-h-44 w-full">
            <Spinner />
          </div>
        ) : (
          <div className="flex flex-col w-full">
            <div className="flex flex-wrap items-center gap-4 w-full justify-evenly">
              <Slot
                label="Pickup Scheduled"
                value={calls.pickup_scheduled ?? 0}
              />
              <Separator orientation="vertical" />
              <Slot label="Completed" value={calls.completed ?? 0} />
              <Separator orientation="vertical" />
              <Slot label="Out of NCR" value={calls.out_of_ncr ?? 0} />
              <Separator orientation="vertical" />
              <Slot label="Assigned Chat" value={assignedChat} />
            </div>
            <div className="flex flex-wrap items-center gap-4 w-full justify-evenly border-t">
              <Slot label="Drop" value={calls.drop ?? 0} />
              <Separator orientation="vertical" />
              <Slot label="DNP 1" value={calls["DNP 1"] ?? 0} />
              <Separator orientation="vertical" />
              <Slot label="DNP 2" value={calls["DNP 2"] ?? 0} />
              <Separator orientation="vertical" />
              <Slot label="Closed Chat" value={closedChat} />
            </div>
          </div>
        )}
      </CardFooter>
    </Card>
  );
}

function Slot({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex flex-col gap-1 px-2 py-5 min-w-28 max-h-28">
      <label className="text-muted-foreground text-xs">{label}</label>
      <h1 className="text-lg leading-none font-bold sm:text-3xl">{value}</h1>
    </div>
  );
}
