"use client";

import { useState, useEffect } from "react";
import {
  MessageCircle,
  PhoneOutgoing,
  PhoneIncoming,
  CircleUserRound,
} from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import { UserService } from "@/service";
import useSWR from "swr";
import { useAgent } from "@/store";
import { cn } from "@/lib/utils";

export default function Availability({
  orientation = "vertical",
  agentId,
  className,
}: {
  orientation?: "vertical" | "horizontal";
  agentId?: string;
  className?: string;
}) {
  const { agentId: currentUserId } = useAgent();
  const id = agentId || currentUserId;
  const [chatAvailable, setChatAvailable] = useState(false);
  const [outgoingCallsAvailable, setOutgoingCallsAvailable] = useState(false);
  const [incomingCallsAvailable, setIncomingCallsAvailable] = useState(false);
  const { data: user, isLoading } = useSWR(
    `user-${id}`,
    async () => await UserService.getUser(id!)
  );

  useEffect(() => {
    if (user) {
      setChatAvailable(user.data?.gone === "off");
      setOutgoingCallsAvailable(user.data?.outgoing_available === "on");
      setIncomingCallsAvailable(user.data?.incoming_available === "on");
    }
  }, [user]);

  const handleChatToggle = async () => {
    if (!id) return;
    const newAvailableState = !chatAvailable;
    setChatAvailable(newAvailableState);

    try {
      const gone = newAvailableState ? "off" : "on";
      const { success } = await UserService.updateChatAvailable(id, gone);
      if (success) {
        const status = newAvailableState ? "available" : "unavailable";
        toast.info(`Marked as ${status}`);
      } else {
        setChatAvailable(false);
        toast.error("Failed to mark as available");
      }
    } catch (error) {
      console.error(error);
      setChatAvailable(chatAvailable);
      toast.error("An error occurred while updating availability");
    }
  };

  const handleOutgoingCallsToggle = async () => {
    if (!id) return;
    const newAvailableState = !outgoingCallsAvailable;
    setOutgoingCallsAvailable(newAvailableState);

    try {
      const outgoing_available = newAvailableState ? "on" : "off";
      const incoming_available = incomingCallsAvailable ? "on" : "off";
      const { success } = await UserService.updateCallsAvailable(
        id,
        incoming_available,
        outgoing_available
      );
      if (success) {
        const status = newAvailableState ? "available" : "unavailable";
        toast.info(`Marked as ${status}`);
      } else {
        setOutgoingCallsAvailable(false);
        toast.error("Failed to mark as available");
      }
    } catch (error) {
      console.error(error);
      setOutgoingCallsAvailable(outgoingCallsAvailable);
      toast.error("An error occurred while updating availability");
    }
  };

  const handleIncomingCallsToggle = async () => {
    if (!id) return;
    const newAvailableState = !incomingCallsAvailable;
    setIncomingCallsAvailable(newAvailableState);

    try {
      const outgoing_available = outgoingCallsAvailable ? "on" : "off";
      const incoming_available = newAvailableState ? "on" : "off";
      const { success } = await UserService.updateCallsAvailable(
        id,
        incoming_available,
        outgoing_available
      );
      if (success) {
        const status = newAvailableState ? "available" : "unavailable";
        toast.info(`Marked as ${status}`);
      } else {
        setIncomingCallsAvailable(false);
        toast.error("Failed to mark as available");
      }
    } catch (error) {
      console.error(error);
      setOutgoingCallsAvailable(outgoingCallsAvailable);
      toast.error("An error occurred while updating availability");
    }
  };

  return orientation === "vertical" ? (
    <Popover>
      <PopoverTrigger asChild>
        <button
          className={cn(
            "flex items-center justify-center gap-2 w-5 h-5 rounded-sm border bg-input/30 hover:bg-input/50 disabled:opacity-50",
            className
          )}
          title="Availability"
          disabled={isLoading}
        >
          <CircleUserRound size={14} />
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-60 p-3" align="end">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <MessageCircle className="size-3 text-muted-foreground" />
              <span className="text-xs font-medium">Chat Messages</span>
            </div>
            <Switch
              checked={chatAvailable}
              onCheckedChange={handleChatToggle}
              className="dark:data-[state=checked]:bg-blue-500"
            />
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <PhoneOutgoing className="size-3 text-muted-foreground" />
              <span className="text-xs font-medium">Outgoing Calls</span>
            </div>
            <Switch
              checked={outgoingCallsAvailable}
              onCheckedChange={handleOutgoingCallsToggle}
              className="dark:data-[state=checked]:bg-blue-500"
            />
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <PhoneIncoming className="size-3 text-muted-foreground" />
              <span className="text-xs font-medium">Incoming Calls</span>
            </div>
            <Switch
              checked={incomingCallsAvailable}
              onCheckedChange={handleIncomingCallsToggle}
              className="dark:data-[state=checked]:bg-blue-500"
            />
          </div>
        </div>
      </PopoverContent>
    </Popover>
  ) : (
    <div className="flex gap-2 justify-between">
      <div className="flex items-center gap-2">
        <label htmlFor="incoming">Incoming Calls</label>
        <Switch
          className="dark:data-[state=checked]:bg-emerald-600"
          checked={incomingCallsAvailable}
          onCheckedChange={handleIncomingCallsToggle}
          disabled={isLoading}
        />
      </div>
      <div className="flex items-center gap-2">
        <label htmlFor="outgoing">Outgoing Calls</label>
        <Switch
          className="dark:data-[state=checked]:bg-emerald-600"
          checked={outgoingCallsAvailable}
          onCheckedChange={handleOutgoingCallsToggle}
          disabled={isLoading}
        />
      </div>
      <div className="flex items-center gap-2">
        <label htmlFor="chat">Chats</label>
        <Switch
          className="dark:data-[state=checked]:bg-emerald-600"
          checked={chatAvailable}
          onCheckedChange={handleChatToggle}
          disabled={isLoading}
        />
      </div>
    </div>
  );
}
