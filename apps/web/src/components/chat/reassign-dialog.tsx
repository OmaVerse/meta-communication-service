"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ChatService } from "@/service";
import { useAgent } from "@/store";
import { useState } from "react";
import { toast } from "sonner";
import { Spinner } from "../ui/spinner";
import { useChats } from "@/store";
import { mutate } from "swr";
import { useSearchParams } from "next/navigation";

export default function ReassignDialog() {
  const searchParams = useSearchParams();
  const phoneNumber = searchParams.get("phone");
  const { agents, isLoading } = useAgent();
  const { cacheKey } = useChats();
  const [selectedUser, setSelectedUser] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [open, setOpen] = useState<boolean>(false);

  const handleReassign = async () => {
    setLoading(true);
    try {
      const { success } = await ChatService.reassignChat({
        phoneNumber: phoneNumber!,
        newAgentId: selectedUser,
      });
      if (success) {
        setSelectedUser("");
        setLoading(false);
        mutate(cacheKey);
        toast.success("Chat reassigned successfully");
        setOpen(false);
      }
    } catch (error) {
      console.error(error);
      toast.error("Failed to reassign chat");
    }
    setLoading(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          className="bg-yellow-500/10 hover:bg-yellow-500/20 text-yellow-500"
          title="Reassign chat"
        >
          Reassign
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Are you sure?</DialogTitle>
          <DialogDescription>
            This action cannot be undone. This will reassign the chat to the
            selected agent.
          </DialogDescription>
        </DialogHeader>
        {agents.length > 0 ? (
          <div className="flex flex-col gap-1">
            <label htmlFor="user-select">Select a agent</label>
            <Select
              value={selectedUser}
              onValueChange={setSelectedUser}
              disabled={isLoading}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select an agent" />
              </SelectTrigger>
              <SelectContent>
                {agents
                  // ?.filter((agent) => agent.mobile_number !== phoneNumber)
                  ?.map((agent) => (
                    <SelectItem key={agent.id} value={agent.id}>
                      {agent.name} - {agent.mobile_number}
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
          </div>
        ) : (
          <p>No agents found</p>
        )}
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline" title="Cancel reassign" className="w-20">
              Cancel
            </Button>
          </DialogClose>
          <Button
            onClick={handleReassign}
            disabled={!selectedUser || loading}
            title="Reassign chat"
            className="w-20"
          >
            {loading ? <Spinner /> : "Reassign"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
