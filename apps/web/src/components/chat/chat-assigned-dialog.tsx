"use client";

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useState, useEffect, useRef } from "react";
import { MessageCircleMore } from "lucide-react";
import { useChats, useSocketStore } from "@/store";
import { useRouter } from "next/navigation";
import { useAgent } from "@/store";
import { mutate } from "swr";

export default function ChatAssignedDialog() {
  const [open, setOpen] = useState<boolean>(false);
  const { cacheKey } = useChats();
  const { socket } = useSocketStore();
  const { replace } = useRouter();
  const { role, agentId } = useAgent();
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    audioRef.current = new Audio("./chat-assignement.wav");
    audioRef.current.loop = false;

    const playAudio = async () => {
      try {
        if (audioRef.current) {
          await audioRef.current.play();
        }
      } catch (error) {
        console.warn("Audio autoplay blocked:", error);
      }
    };

    const handleAgentReassigned = (chat: {
      phoneNumber: string;
      newAgentId: string;
    }) => {
      if (role === "AGENT" && chat.newAgentId === agentId) {
        setOpen(true);
        playAudio();
      }
    };

    const handleNewAssignment = (chat: {
      phoneNumber: string;
      agentId: string;
    }) => {
      if (role === "AGENT" && chat.agentId === agentId) {
        setOpen(true);
        playAudio();
      }
    };
    socket?.on("new_user_assignment", handleNewAssignment);
    socket?.on("agent_reassigned", handleAgentReassigned);
  }, [socket, role, agentId]);

  const handleContinue = () => {
    replace("/chat");
    mutate(cacheKey);
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent
        showCloseButton={false}
        onInteractOutside={(e) => e.preventDefault()}
        onPointerDownOutside={(e) => e.preventDefault()}
        onEscapeKeyDown={(e) => e.preventDefault()}
      >
        <DialogHeader>
          <DialogTitle>Chat Assigned</DialogTitle>
          <DialogDescription>
            A new chat has been assigned to you
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-4 items-center mt-8">
          <div className="flex items-center justify-center rounded-full w-32 h-32 bg-blue-500/20 text-blue-500 p-11 animate-bounce">
            <MessageCircleMore size={100} />
          </div>

          <p className="font-darkergrotesque text-xl text-center">
            Click continue to handle the chat with the customer
          </p>
        </div>

        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline" className="w-20">
              Cancel
            </Button>
          </DialogClose>
          <Button className="w-20" onClick={handleContinue}>
            Continue
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
