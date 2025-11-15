"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import PickupList from "../pickup/pickup-history-list";
import { ScrollArea } from "../ui/scroll-area";
import CallList from "./call-history-list";

export default function CallHistory() {
  const [open, setOpen] = useState(false);
  const searchParams = useSearchParams();
  const phone = searchParams.get("phone");
  const openCallHistory = searchParams.get("open_call_history");
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };
    if (open) {
      window.addEventListener("mousedown", handleClickOutside);
    }
  }, [open]);

  useEffect(() => {
    if (phone && openCallHistory) {
      setOpen(true);
    }
  }, [phone, openCallHistory]);

  return (
    <div
      ref={wrapperRef}
      className={`absolute right-0 top-0 bottom-0 z-[999] bg-background h-full flex overflow-hidden transition-all duration-300 ease-in-out  ${open ? "w-96 border-l" : "w-4"}`}
    >
      <div className="h-full w-4 flex items-center justify-center">
        {open ? (
          <ChevronRight
            role="button"
            onClick={() => setOpen(!open)}
            className="cursor-pointer"
            size={16}
          />
        ) : (
          <ChevronLeft
            role="button"
            onClick={() => setOpen(!open)}
            className="cursor-pointer"
            size={16}
          />
        )}
      </div>
      <ScrollArea className="h-full w-full">
        <PickupList />
        <CallList />
      </ScrollArea>
    </div>
  );
}
