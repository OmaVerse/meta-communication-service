"use client";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { useAgent } from "@/store";
import { useState } from "react";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "sonner";
import { CallService } from "@/service";
import { Input } from "../ui/input";
import { MultiSelect } from "../ui/multi-select";

export default function ReassignCard() {
  const { role, allAgents } = useAgent();
  const isSuperAdmin = role === "SUPER_ADMIN";
  const [absentAgent, setAbsentAgent] = useState<string>("");
  const [count, setCount] = useState<string>("");
  const [selectedAgents, setSelectedAgents] = useState<string[]>([]);
  const [loading, setLoading] = useState<boolean>(false);

  const handleReassign = async () => {
    setLoading(true);
    if (!count || !selectedAgents.length) return;
    try {
      const { success } = await CallService.reassignAgentCalls(
        absentAgent,
        Number(count),
        selectedAgents
      );
      if (success) {
        toast.success("All call requests reassign successfully");
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="max-w-sm bg-red-500/10">
      <CardHeader>
        <CardTitle>Reassign</CardTitle>
        <CardDescription>
          The action will reassign all call requests of the selected agent to
          all other available agents.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col gap-2">
          <div className="flex gap-2">
            <Select value={absentAgent} onValueChange={setAbsentAgent}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select absent agent" />
              </SelectTrigger>
              <SelectContent>
                {allAgents.map((agent) => (
                  <SelectItem key={agent.id} value={agent.id}>
                    {agent.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Input
              value={count}
              onChange={(e) => setCount(e.target.value)}
              placeholder="No. of calls to be reassign"
            />
          </div>
          <MultiSelect
            value={selectedAgents}
            onChange={setSelectedAgents}
            options={allAgents.map((agent) => ({
              value: agent.id,
              label: agent.name,
            }))}
            placeholder="Select agents"
            className="w-full"
            position="top"
          />
        </div>
      </CardContent>
      <CardFooter className="flex justify-end">
        <Button
          size="icon"
          variant="destructive"
          className="dark:bg-red-600 w-20"
          disabled={!absentAgent || !isSuperAdmin}
          onClick={handleReassign}
          title="Reassign"
        >
          {loading ? <Spinner /> : "Reassign"}
        </Button>
      </CardFooter>
    </Card>
  );
}
