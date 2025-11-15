"use client";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { useAgent, useChatStore } from "@/store";
import { Badge } from "../ui/badge";
import { DateRangePickerV2 } from "../ui/date-range";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import Availability from "../common/avaibility";

export default function Filters() {
  const { agentId, role } = useAgent();
  const {
    status,
    fromPhone,
    dateRange,
    agent,
    setAgent,
    setStatus,
    setDateRange,
    setFromPhone,
  } = useChatStore();
  const isSelected = (s: string) => status === s;
  const { agents, isLoading } = useAgent();

  const isSelectedWa = (wap: string) => fromPhone === wap;

  return (
    <Accordion
      type="single"
      collapsible
      className="w-full"
      defaultValue="filter"
    >
      <AccordionItem value="filter">
        <AccordionTrigger
          className="p-0 [&[data-state=open]]:pb-2"
          chevronClassName="mx-auto"
        >
          <h1 className="sr-only">Filters</h1>
        </AccordionTrigger>
        <AccordionContent className="pb-2">
          <div className="flex flex-col gap-2 items-start">
            <div className="flex flex-wrap gap-2 items-start w-full">
              <Badge
                className="cursor-pointer"
                variant={isSelectedWa("9773598346") ? "secondary" : "outline"}
                onClick={() => setFromPhone("9773598346")}
              >
                9773598346
              </Badge>
              {/* <Badge
                  className="cursor-pointer"
                  variant={isSelectedWa("8368777144") ? "secondary" : "outline"}
                  onClick={() => setFromPhone("8368777144")}
                >
                  8368777144
                </Badge>
                <Badge
                  className="cursor-pointer"
                  variant={isSelectedWa("wa3") ? "secondary" : "outline"}
                  onClick={() => setWa("wa3")}
                >
                  WA3
                </Badge>
                <Badge
                  className="cursor-pointer"
                  variant={isSelectedWa("wa4") ? "secondary" : "outline"}
                  onClick={() => setWa("wa4")}
                >
                  WA4
                </Badge> */}
            </div>
            <div className="flex justify-between items-center w-full">
              <div className="flex flex-wrap gap-2 items-start w-full ">
                <Badge
                  className="cursor-pointer"
                  variant={isSelected("all") ? "secondary" : "outline"}
                  onClick={() => setStatus("all")}
                >
                  All
                </Badge>
                <Badge
                  className="cursor-pointer"
                  variant={isSelected("OPEN") ? "secondary" : "outline"}
                  onClick={() => setStatus("OPEN")}
                >
                  Open
                </Badge>
                <Badge
                  className="cursor-pointer"
                  variant={isSelected("ASSIGNED") ? "secondary" : "outline"}
                  onClick={() => setStatus("ASSIGNED")}
                >
                  Assigned
                </Badge>
                <Badge
                  className="cursor-pointer"
                  variant={isSelected("CLOSED") ? "secondary" : "outline"}
                  onClick={() => setStatus("CLOSED")}
                >
                  Closed
                </Badge>
              </div>
              <div className="flex items-center gap-2">
                <Availability />
                <DateRangePickerV2 date={dateRange} setDate={setDateRange} />
              </div>
            </div>
            <p className="text-xs text-muted-foreground">
              Showing results between{" "}
              {dateRange?.from?.toLocaleDateString("en-CA")} and{" "}
              {dateRange?.to?.toLocaleDateString("en-CA")}
            </p>

            {role !== "AGENT" && (
              <Select
                value={agent}
                onValueChange={setAgent}
                disabled={isLoading}
              >
                <SelectTrigger
                  size="sm"
                  className="w-full"
                  title="Select an agent"
                >
                  <SelectValue placeholder="Select an agent" />
                </SelectTrigger>
                <SelectContent>
                  {agentId && (
                    <SelectItem key={agentId} value={agentId}>
                      You - Super Admin
                    </SelectItem>
                  )}
                  {agents?.map((agent) => (
                    <SelectItem key={agent.id} value={agent.id}>
                      {agent.name} - {agent.mobile_number}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
