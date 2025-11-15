"use client";

import { Input } from "../ui/input";
import { Button } from "../ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../ui/card";
import { useState } from "react";
import { Spinner } from "../ui/spinner";
import UserService from "@/service/user.service";
import { useAgent } from "@/store";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import { Calendar } from "../ui/calendar";
import { CalendarIcon } from "lucide-react";
import { formatDate } from "@/lib/helper";
import { toast } from "sonner";

export default function LeaveForm() {
  const [loading, setLoading] = useState(false);
  const [reason, setReason] = useState("");
  const { agentId } = useAgent();
  const [from, setFrom] = useState<Date | undefined>(undefined);
  const [to, setTo] = useState<Date | undefined>(undefined);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (!agentId || !reason || !from || !to) return;
      const { success } = await UserService.applyLeave({
        agent_id: agentId,
        reason,
        from: from.toISOString(),
        to: to.toISOString(),
      });
      if (success) {
        toast.success("Leave has been marked!");
        setReason("");
        setFrom(undefined);
        setTo(undefined);
      }
    } catch (error) {
      console.error(error);
      toast.error("Failed to mark leave");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-sm bg-amber-300/10">
      <CardHeader>
        <CardTitle>Fill your leave details</CardTitle>
        <CardDescription>This help us to distribute your work</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="w-full flex flex-col gap-4">
          <Input
            type="text"
            placeholder="Enter reason for leave"
            value={reason}
            required
            onChange={(e) => setReason(e.target.value)}
          />
          <div className="flex gap-4 w-full">
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  id="date"
                  className="w-40 justify-between font-normal"
                >
                  {from ? formatDate(from) : "Select date"}
                  <CalendarIcon />
                </Button>
              </PopoverTrigger>
              <PopoverContent
                className="w-auto overflow-hidden p-0"
                align="start"
              >
                <Calendar
                  mode="single"
                  selected={from}
                  captionLayout="dropdown"
                  disabled={(date) => new Date() > date}
                  onSelect={(date) => {
                    setFrom(date);
                  }}
                  required
                />
              </PopoverContent>
            </Popover>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  id="date"
                  className="w-40 justify-between font-normal"
                >
                  {to ? formatDate(to) : "Select date"}
                  <CalendarIcon />
                </Button>
              </PopoverTrigger>
              <PopoverContent
                className="w-auto overflow-hidden p-0"
                align="start"
              >
                <Calendar
                  mode="single"
                  selected={to}
                  captionLayout="dropdown"
                  disabled={(date) => new Date() > date}
                  onSelect={(date) => {
                    setTo(date);
                  }}
                  required
                />
              </PopoverContent>
            </Popover>
          </div>
          <Button type="submit" className="w-full" title="Submit">
            {loading ? <Spinner /> : "Submit"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
