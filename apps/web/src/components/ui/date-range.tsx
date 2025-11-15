"use client";

import * as React from "react";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import type { DateRange } from "react-day-picker";
import { CalendarIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "./button";
import { format } from "date-fns";

export function DateRangePickerV2({
  date,
  setDate,
  className,
}: React.HTMLAttributes<HTMLDivElement> & {
  date: DateRange | undefined;
  setDate: (date: DateRange | undefined) => void;
  className?: string;
}) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          className={cn(
            "flex items-center justify-center gap-2 w-5 h-5 rounded-sm border bg-input/30 hover:bg-input/50",
            className
          )}
          title="Select date range"
        >
          <CalendarIcon size={12} />
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <Calendar
          mode="range"
          defaultMonth={date?.from}
          selected={date}
          onSelect={setDate}
          showOutsideDays={false}
          numberOfMonths={2}
          disabled={(date) => date > new Date()}
        />
      </PopoverContent>
    </Popover>
  );
}

export default function DateRangePicker({
  date,
  setDate,
  className,
}: React.HTMLAttributes<HTMLDivElement> & {
  date: DateRange | undefined;
  setDate: (date: DateRange | undefined) => void;
  className?: string;
}) {
  const [fromOpen, setFromOpen] = React.useState(false);
  const [toOpen, setToOpen] = React.useState(false);

  const handleFromSelect = (selectedDate: Date | undefined) => {
    if (selectedDate) {
      setDate({
        from: selectedDate,
        to: date?.to,
      });
    }
    setFromOpen(false);
  };

  const handleToSelect = (selectedDate: Date | undefined) => {
    if (selectedDate) {
      setDate({
        from: date?.from,
        to: selectedDate,
      });
    }
    setToOpen(false);
  };

  return (
    <div className={cn("flex gap-2", className)}>
      <Popover open={fromOpen} onOpenChange={setFromOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            className="w-40 justify-start text-left font-normal"
          >
            <CalendarIcon className="mr-2 h-4 w-4" />
            {date?.from ? (
              format(date.from, "MMM dd, yyyy")
            ) : (
              <span>Pick start date</span>
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <Calendar
            mode="single"
            selected={date?.from}
            onSelect={handleFromSelect}
            showOutsideDays={false}
            disabled={(date) => date > new Date()}
          />
        </PopoverContent>
      </Popover>

      <Popover open={toOpen} onOpenChange={setToOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            className="w-40 justify-start text-left font-normal"
          >
            <CalendarIcon className="mr-2 h-4 w-4" />
            {date?.to ? (
              format(date.to, "MMM dd, yyyy")
            ) : (
              <span>Pick end date</span>
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <Calendar
            mode="single"
            selected={date?.to}
            onSelect={handleToSelect}
            showOutsideDays={false}
            // disabled={(selectedDate) =>
            //   selectedDate > new Date() ||
            //   (date?.from && selectedDate < date.from)
            // }
          />
        </PopoverContent>
      </Popover>
    </div>
  );
}
