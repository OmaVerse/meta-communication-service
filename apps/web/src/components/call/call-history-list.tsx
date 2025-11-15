"use client";

import { useSearchParams } from "next/navigation";
import useSWR from "swr";
import { CallService } from "@/service";
import { Spinner } from "../ui/spinner";
import CallCard from "./card";
import { cn } from "@/lib/utils";

export default function CallList({
  phoneNumber,
  className,
}: {
  phoneNumber?: string;
  className?: string;
}) {
  const searchParams = useSearchParams();
  const phone = searchParams.get("phone");
  const { data, isLoading } = useSWR(
    `call_history_${phone || phoneNumber}`,
    () => CallService.fetchCallHistory(phone || phoneNumber!)
  );

  const calls = data?.data;

  return (
    <>
      <h1 className="text-sm font-semibold sticky top-0 z-10 bg-background py-4">
        Call history for {phone || phoneNumber}
      </h1>
      <div className="p-4 pl-0 flex flex-col gap-4 h-full">
        {isLoading ? (
          <div className="flex items-center justify-center min-h-80">
            <Spinner />
          </div>
        ) : !calls || calls.length === 0 ? (
          <div
            className={cn(
              "flex items-center justify-center min-h-80",
              className
            )}
          >
            <p className="text-sm text-muted-foreground">
              No call history found
            </p>
          </div>
        ) : (
          calls?.map((call, i) => <CallCard key={i} call={call} />)
        )}
      </div>
    </>
  );
}
