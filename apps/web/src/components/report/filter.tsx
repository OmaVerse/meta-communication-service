"use client";

import { useAgent, useReport } from "@/store";
import DateRangePicker from "../ui/date-range";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { useGroup } from "@/store";

export default function Filter() {
  const { groups } = useGroup();
  const { dateRange, setDateRange, agent, setAgent, group, setGroup } =
    useReport();
  const { agents, isLoading } = useAgent();

  return (
    <div className="flex gap-2">
      <Select
        value={agent}
        onValueChange={(value) => setAgent(value)}
        disabled={isLoading}
      >
        <SelectTrigger className="w-40" title="Select agent">
          <SelectValue placeholder="Select agent" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All</SelectItem>
          {agents?.map((agent) => (
            <SelectItem key={agent.id} value={agent.id}>
              {agent.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Select
        value={group}
        onValueChange={(value) => setGroup(value)}
        disabled={isLoading}
      >
        <SelectTrigger className="w-40" title="Select group">
          <SelectValue placeholder="Select group" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All</SelectItem>
          {groups?.map((group) => (
            <SelectItem key={group.id} value={group.id}>
              {group.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <DateRangePicker date={dateRange} setDate={setDateRange} />
    </div>
  );
}
