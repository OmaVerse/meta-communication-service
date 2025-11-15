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
import { CallService } from "@/service";
import { useAgent, useCallRequest } from "@/store";
import { Phone } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { mutate } from "swr";
import { Spinner } from "../ui/spinner";

export default function ReassignDialog() {
  const { cacheKey, selectedPhoneNumbers } = useCallRequest();
  const { agents, isLoading } = useAgent();
  const [selectedUser, setSelectedUser] = useState<string>("");
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleReassign = async () => {
    try {
      setLoading(true);
      const { success } = await CallService.reassignCall({
        phoneNumbers: selectedPhoneNumbers,
        newAgentId: selectedUser,
      });
      if (success) {
        mutate(cacheKey);
        setSelectedUser("");
        setOpen(false);
        toast.success("Call reassigned successfully");
      }
    } catch (error) {
      console.error(error);
      toast.error("Failed to reassign call");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger className="flex items-center gap-2" asChild>
        <Button className="flex items-center gap-2">
          <Phone />
          Reassign
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Are you sure?</DialogTitle>
          <DialogDescription>
            This will reassign the call request to the selected agent.
          </DialogDescription>
        </DialogHeader>
        <div>
          <Select
            value={selectedUser}
            onValueChange={setSelectedUser}
            disabled={isLoading}
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Select an agent" />
            </SelectTrigger>
            <SelectContent>
              {agents.length === 0 && (
                <SelectItem value="none" disabled>
                  No available agents
                </SelectItem>
              )}
              {agents.map((agent) => (
                <SelectItem key={agent.id} value={agent.id}>
                  {agent.name} - {agent.mobile_number}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline" className="w-20">
              Cancel
            </Button>
          </DialogClose>
          <Button
            className="w-20"
            onClick={handleReassign}
            disabled={loading || isLoading}
          >
            {loading ? <Spinner /> : "Reassign"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
