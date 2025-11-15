"use client";

import { PickupService } from "@/service";
import { useSearchParams } from "next/navigation";
import useSWR from "swr";
import { Spinner } from "../ui/spinner";
import PickupCard from "./card";
import { cn } from "@/lib/utils";

export default function PickupList({
  phoneNumber,
  className,
}: {
  phoneNumber?: string;
  className?: string;
}) {
  const searchParams = useSearchParams();
  const phone = searchParams.get("phone");
  const { data, isLoading } = useSWR(`pickups_${phone || phoneNumber}`, () =>
    PickupService.fetchPickupsByMobile(phone || phoneNumber!)
  );
  const pickups = data?.data;

  return (
    <>
      <h1 className="text-sm font-semibold sticky top-0 z-10 bg-background py-4">
        Pickup history for {phone || phoneNumber}
      </h1>
      <div className="p-4 pl-0 flex flex-col gap-4">
        {isLoading ? (
          <div className="flex items-center justify-center min-h-80">
            <Spinner />
          </div>
        ) : !pickups || pickups.length === 0 ? (
          <div
            className={cn(
              "flex items-center justify-center min-h-80",
              className
            )}
          >
            <p className="text-sm text-muted-foreground">No pickup found</p>
          </div>
        ) : (
          pickups?.map((pickup, i) => <PickupCard key={i} pickup={pickup} />)
        )}
      </div>
    </>
  );
}
