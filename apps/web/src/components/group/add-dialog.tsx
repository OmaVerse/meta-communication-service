"use client";

import { GroupService } from "@/service";
import { useAgent } from "@/store";
import { Plus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { mutate } from "swr";
import { Button } from "../ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { Spinner } from "../ui/spinner";

export default function AddUser({ groupId }: { groupId: string }) {
  const [open, setOpen] = useState(false);
  const { agents } = useAgent();
  const [loading, setLoading] = useState(false);
  const [agentId, setAgentId] = useState("");

  const handleAddUser = async () => {
    setLoading(true);
    try {
      const { success } = await GroupService.addUser({
        groupId,
        agentId,
      });
      if (success) {
        mutate("groups");
        setOpen(false);
        toast.success("User added successfully");
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger className="flex items-center gap-2 w-full">
        <Plus /> Add User
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add user</DialogTitle>
          <DialogDescription>Add a user to the group</DialogDescription>
        </DialogHeader>
        <Select value={agentId} onValueChange={setAgentId}>
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Select an agent" />
          </SelectTrigger>
          <SelectContent>
            {agents.map((agent) => (
              <SelectItem key={agent.id} value={agent.id}>
                {agent.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <DialogFooter>
          <DialogClose asChild>
            <Button className="w-20" variant="outline">
              Close
            </Button>
          </DialogClose>
          <Button className="w-20" disabled={loading} onClick={handleAddUser}>
            {loading ? <Spinner /> : "Save"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
