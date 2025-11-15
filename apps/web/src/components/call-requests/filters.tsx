import { useAgent, useCallRequestStore } from "@/store";
import { RotateCcw } from "lucide-react";
import { useEffect } from "react";
import { Button } from "../ui/button";
import DateRangePicker from "../ui/date-range";
import { MultiSelect } from "../ui/multi-select";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { StatusOptions } from "./constants";

export default function Filters() {
  const { agentId, role, agents, isLoading } = useAgent();
  const isAgent = role === "AGENT";
  const {
    dateRange,
    setDateRange,
    status,
    setStatus,
    // status2,
    // setStatus2,
    // status3,
    // setStatus3,
    type,
    setType,
    agent,
    setAgent,
    area,
    setArea,
    limit,
    searchQuery,
    setSkip,
    reset,
  } = useCallRequestStore();

  useEffect(() => {
    if (isAgent && agentId) {
      setAgent(agentId);
    }
  }, [isAgent, agentId, setAgent]);

  useEffect(() => {
    setSkip(0);
  }, [
    dateRange,
    status,
    // status2,
    // status3,
    type,
    agent,
    area,
    limit,
    searchQuery,
    setSkip,
  ]);

  return (
    <div className="flex flex-wrap w-full gap-2 items-start">
      <DateRangePicker date={dateRange} setDate={setDateRange} />
      <Select value={status} onValueChange={(value) => setStatus(value)}>
        <SelectTrigger className="w-40" title="Select status">
          <SelectValue placeholder="Select status" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">None</SelectItem>
          {StatusOptions.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {/* <Select value={status2} onValueChange={(value) => setStatus2(value)}>
        <SelectTrigger className="w-40" title="Select status2">
          <SelectValue placeholder="Select status2" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">None</SelectItem>
          {StatusOptions.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Select value={status3} onValueChange={(value) => setStatus3(value)}>
        <SelectTrigger className="w-40" title="Select status3">
          <SelectValue placeholder="Select status3" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">None</SelectItem>
          {StatusOptions.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select> */}
      <Select value={type} onValueChange={(value) => setType(value)}>
        <SelectTrigger className="w-40" title="Select type">
          <SelectValue placeholder="Select type" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">None</SelectItem>
          <SelectItem value="follow up">Follow up</SelectItem>
          <SelectItem value="Signup">Signup</SelectItem>
          <SelectItem value="pickup_call">Pickup Call</SelectItem>
          <SelectItem value="callback">Callback</SelectItem>
          <SelectItem value="inactive_180">Inactive 180</SelectItem>
          <SelectItem value="inactive_360">Inactive 360</SelectItem>
        </SelectContent>
      </Select>
      <MultiSelect
        value={area}
        onChange={setArea}
        options={[
          { label: "No Pincode", value: "no_pincode" },
          { label: "Delhi", value: "delhi" },
          { label: "Haryana", value: "haryana" },
          { label: "UP", value: "up" },
          { label: "NO", value: "NO" },
        ]}
        placeholder="Select area"
        className="w-40"
        title="Select area"
      />
      {isAgent ? null : (
        <Select
          value={agent}
          onValueChange={(value) => setAgent(value)}
          disabled={isLoading}
        >
          <SelectTrigger className="w-40" title="Select agent">
            <SelectValue placeholder="Select agent" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">None</SelectItem>
            {agents.map((agent) => (
              <SelectItem key={agent.id} value={agent.id}>
                {agent.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}
      <Button
        size="icon"
        variant="outline"
        onClick={() => reset(isAgent)}
        title="Reset filters"
        className="text-muted-foreground"
      >
        <RotateCcw />
      </Button>
    </div>
  );
}
