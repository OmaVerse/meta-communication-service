import { useCallStore } from "@/store";
import DateRangePicker from "../ui/date-range";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { Button } from "../ui/button";
import { RotateCcw } from "lucide-react";
import { TypeOptions } from "./constants";
import { useEffect } from "react";

export default function Filters() {
  const {
    dateRange,
    setDateRange,
    status,
    setStatus,
    direction,
    setDirection,
    type,
    setType,
    reset,
    setSkip,
    limit,
    searchQuery,
  } = useCallStore();

  useEffect(() => {
    setSkip(0);
  }, [dateRange, status, type, direction, limit, searchQuery, setSkip]);

  return (
    <div className="flex flex-wrap w-full gap-2 items-start">
      <DateRangePicker date={dateRange} setDate={setDateRange} />
      <Select value={status} onValueChange={(value) => setStatus(value)}>
        <SelectTrigger className="w-40" title="Select status">
          <SelectValue placeholder="Select status" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All</SelectItem>
          <SelectItem value="completed">Completed</SelectItem>
          <SelectItem value="in-progress">In Progress</SelectItem>
          <SelectItem value="hangup">Hangup</SelectItem>
          <SelectItem value="missed">Missed</SelectItem>
          <SelectItem value="no-answer">No Answer</SelectItem>
          <SelectItem value="canceled">Canceled</SelectItem>
          <SelectItem value="busy">Busy</SelectItem>
        </SelectContent>
      </Select>
      <Select value={direction} onValueChange={(value) => setDirection(value)}>
        <SelectTrigger className="w-40" title="Select direction">
          <SelectValue placeholder="Select direction" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All</SelectItem>
          <SelectItem value="inbound">Incoming</SelectItem>
          <SelectItem value="outbound-api">Outgoing</SelectItem>
        </SelectContent>
      </Select>
      <Select value={type} onValueChange={(value) => setType(value)}>
        <SelectTrigger className="w-40" title="Select type">
          <SelectValue placeholder="Select type" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All</SelectItem>
          {TypeOptions.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Button
        size="icon"
        variant="outline"
        onClick={reset}
        title="Reset filters"
        className="text-muted-foreground"
      >
        <RotateCcw />
      </Button>
    </div>
  );
}
