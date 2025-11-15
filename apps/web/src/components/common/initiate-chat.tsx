import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { PlusIcon } from "lucide-react";
import { useState } from "react";
import { Spinner } from "../ui/spinner";
import { MessageService } from "@/service";
import { toast } from "sonner";
import { Input } from "../ui/input";
import { useChatStore, useChats } from "@/store";
import { useAgent } from "@/store";
import { mutate } from "swr";

export default function InitiateChat({
  asText,
  phone,
  welcome,
}: {
  asText?: boolean;
  phone?: string;
  welcome?: boolean;
}) {
  const { agentId, agentName } = useAgent();
  const { fromPhone } = useChatStore();
  const { cacheKey } = useChats();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState(phone || "");

  const handleStartChat = async () => {
    setLoading(true);
    try {
      const { success, error } = await MessageService.sendTemplateMessage({
        template_id: welcome ? "welcome_message" : "dnp",
        phoneNumber,
        fromPhone,
        agentId: agentId || "",
        variables: welcome ? [agentName || ""] : [],
      });
      if (success) {
        mutate(cacheKey);
        toast.success("Chat started successfully");
        setOpen(false);
      } else {
        toast.error(error?.message || "Phone number is not on whatsapp");
      }
    } catch (error) {
      console.error(error);
      toast.error("Failed to start chat");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        asChild={!asText}
        className={asText ? "flex items-center gap-2 w-full" : ""}
      >
        {asText ? (
          <>
            <PlusIcon />
            Initiate chat
          </>
        ) : (
          <Button variant="outline" size="icon" title="Start new chat">
            <PlusIcon />
          </Button>
        )}
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>New Chat</DialogTitle>
          <DialogDescription>
            Enter user phone number to start a chat
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-1">
          <label htmlFor="phone-number">Phone number</label>
          <Input
            type="text"
            placeholder="Phone number"
            value={phoneNumber}
            onChange={(e) => setPhoneNumber(e.target.value)}
          />
        </div>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline" className="w-20">
              Cancel
            </Button>
          </DialogClose>
          <Button className="w-20" onClick={handleStartChat} disabled={loading}>
            {loading ? <Spinner /> : "Start"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
