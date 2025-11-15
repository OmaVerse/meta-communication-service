"use client";

import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "../ui/separator";
import { useReport } from "@/store";
import { formatDate } from "@/lib/helper";

export default function CallReport() {
  const { dateRange, report } = useReport();
  const calls = report?.calls;
  const totalCalls =
    (calls.pickup_scheduled ?? 0) +
    (calls.out_of_ncr ?? 0) +
    (calls.pickup_already_done ?? 0) +
    (calls.reassigned ?? 0) +
    (calls.drop ?? 0) +
    (calls.enquiry ?? 0) +
    (calls["follow up"] ?? 0) +
    (calls["DNP 1"] ?? 0) +
    (calls["DNP 2"] ?? 0) +
    (calls["DNP 3"] ?? 0) +
    (calls["DNP 4"] ?? 0) +
    (calls["DNP 5"] ?? 0) +
    (calls["DNP 6"] ?? 0) +
    (calls.completed ?? 0) +
    (calls.pending ?? 0);

  return (
    <Card className="gap-0 py-0 w-full">
      <CardHeader className="py-4">
        <CardTitle>Calls</CardTitle>
        <CardDescription>
          Showing total calls from {formatDate(dateRange?.from || new Date())}{" "}
          to {formatDate(dateRange?.to || new Date())}
        </CardDescription>
      </CardHeader>
      <CardFooter className="items-stretch border-t !p-0">
        <div className="flex flex-col w-full">
          <div className="flex flex-wrap items-center gap-4 w-full justify-evenly">
            <Slot label="Total" value={isNaN(totalCalls) ? 0 : totalCalls} />
            <Separator orientation="vertical" />
            <Slot
              label="Pickup Scheduled"
              value={calls.pickup_scheduled ?? 0}
            />
            <Separator orientation="vertical" />
            <Slot label="Completed" value={calls.completed ?? 0} />
            <Separator orientation="vertical" />
            <Slot
              label="Pickup Already Done"
              value={calls.pickup_already_done ?? 0}
            />
          </div>
          <div className="flex flex-wrap items-center gap-4 w-full justify-evenly border-t">
            <Slot label="Pending" value={calls.pending ?? 0} />
            <Separator orientation="vertical" />
            <Slot label="Reassigned" value={calls.reassigned ?? 0} />
            <Separator orientation="vertical" />
            <Slot label="Drop" value={calls.drop ?? 0} />
            <Separator orientation="vertical" />
            <Slot label="Enquiry" value={calls.enquiry ?? 0} />
            <Separator orientation="vertical" />
            <Slot label="Follow Up" value={calls["follow up"] ?? 0} />
          </div>
          <div className="flex flex-wrap items-center gap-4 w-full justify-evenly border-t">
            <Slot label="DNP 1" value={calls["DNP 1"] ?? 0} />
            <Separator orientation="vertical" />
            <Slot label="DNP 2" value={calls["DNP 2"] ?? 0} />
            <Separator orientation="vertical" />
            <Slot label="DNP 3" value={calls["DNP 3"] ?? 0} />
            <Separator orientation="vertical" />
            <Slot label="DNP 4" value={calls["DNP 4"] ?? 0} />
            <Separator orientation="vertical" />
            <Slot label="DNP 5" value={calls["DNP 5"] ?? 0} />
            <Separator orientation="vertical" />
            <Slot label="DNP 6" value={calls["DNP 6"] ?? 0} />
          </div>
        </div>
      </CardFooter>
    </Card>
  );
}

function Slot({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex flex-col gap-1 px-2 py-4 min-w-28 max-h-24">
      <label className="text-muted-foreground text-xs">{label}</label>
      <h1 className="text-lg leading-none font-bold sm:text-3xl">{value}</h1>
    </div>
  );
}
