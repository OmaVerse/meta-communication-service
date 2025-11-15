import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useSearchParams } from "next/navigation";
import { useRouter } from "next/navigation";
import { ChatService } from "@/service";
import { useState } from "react";
import { Spinner } from "../ui/spinner";
import { useAgent, useChats } from "@/store";
import { toast } from "sonner";
import { mutate } from "swr";

export default function CloseChatDialog() {
  const { replace } = useRouter();
  const { agentId } = useAgent();
  const { cacheKey } = useChats();
  const searchParams = useSearchParams();
  const phone = searchParams.get("phone");
  const [loading, setLoading] = useState(false);

  const handleEndChat = async () => {
    if (!agentId || !phone) return;
    setLoading(true);
    try {
      const response = await ChatService.closeChat({
        phoneNumber: phone,
        agentId,
      });
      if (response.success) {
        toast.success("Chat marked as closed successfully");
        mutate(cacheKey);
        replace(`/chat`);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          className="bg-red-500/10 text-red-500 hover:text-red-600 w-20"
        >
          End
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>End Chat</DialogTitle>
          <DialogDescription>
            Are you sure you want to end this chat?
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="ghost" className="w-20">
              Cancel
            </Button>
          </DialogClose>
          <Button
            variant="destructive"
            onClick={handleEndChat}
            disabled={loading}
            className="w-20"
          >
            {loading ? <Spinner /> : "Confirm"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
