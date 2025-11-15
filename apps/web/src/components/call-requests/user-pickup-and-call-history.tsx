import { Button } from "../ui/button";
import PickupList from "../pickup/pickup-history-list";
import { PackageSearch } from "lucide-react";
import CallList from "../call/call-history-list";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetDescription,
  SheetFooter,
  SheetClose,
} from "../ui/sheet";
import { ScrollArea } from "../ui/scroll-area";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";

export default function PickupHistoryList({
  phone,
  className,
}: {
  phone: string;
  className?: string;
}) {
  const searchParams = useSearchParams();
  const callInitiated = searchParams.get("calling");
  const [open, setOpen] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState(phone);
  const { replace } = useRouter();

  useEffect(() => {
    if (callInitiated) {
      setPhoneNumber(callInitiated);
      setOpen(true);
      replace("/call-requests");
    }
  }, [callInitiated, replace]);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger className={cn("flex items-center gap-2 w-full", className)}>
        <PackageSearch size={14} />
        History
      </SheetTrigger>
      <SheetContent className="sm:max-w-[425px] px-4">
        <SheetHeader className="sr-only">
          <SheetTitle>Pickup and Call History</SheetTitle>
          <SheetDescription>
            Pickup and Call history list for number {phoneNumber}
          </SheetDescription>
        </SheetHeader>
        <ScrollArea className="h-full">
          <CallList phoneNumber={phoneNumber} />
          <PickupList phoneNumber={phoneNumber} />
        </ScrollArea>
        <SheetFooter>
          <SheetClose asChild>
            <Button variant="outline">Close</Button>
          </SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
