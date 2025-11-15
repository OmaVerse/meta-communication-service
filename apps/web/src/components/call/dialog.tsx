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
} from "@/components/ui/dialog";
import { useSocketStore } from "@/store";
import { PhoneIncoming } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState, useRef } from "react";
import { useAgent } from "@/store";

export default function IncomingCallDialog() {
  const { role, agentId } = useAgent();
  const [open, setOpen] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState("");
  const { replace } = useRouter();
  const { socket } = useSocketStore();
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    audioRef.current = new Audio("./incoming-call.mp3");
    audioRef.current.loop = true;

    const playAudio = async () => {
      try {
        if (audioRef.current) {
          await audioRef.current.play();
        }
      } catch (error) {
        console.warn("Audio autoplay blocked:", error);
      }
    };

    const handleIncomingCall = (message: {
      phoneNumber: string;
      agentId: string;
      createdAt: string;
    }) => {
      if (role === "AGENT" && message.agentId === agentId) {
        setPhoneNumber(message.phoneNumber);
        playAudio();
        setOpen(true);
      }
    };

    socket?.on("new_user_assignment_exotel", handleIncomingCall);
  }, [socket, role, agentId]);

  const handleContinue = () => {
    const params = new URLSearchParams();
    params.set("phone", phoneNumber);
    params.set("open_call_history", "true");
    replace(`/chat?${params.toString()}`);

    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setOpen(false);
  };

  const handleCancel = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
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
          <DialogTitle>Incoming Call from {phoneNumber}</DialogTitle>
          <DialogDescription>
            Please check your phone to accept the call.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-4 items-center mt-8">
          <div className="flex items-center justify-center rounded-full w-32 h-32 bg-green-500/20 text-green-500 p-11 animate-bounce">
            <PhoneIncoming size={100} />
          </div>

          <p className="font-darkergrotesque text-xl text-center">
            To check the call and pickup history click on continue
          </p>
        </div>

        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline" className="w-20" onClick={handleCancel}>
              Cancel
            </Button>
          </DialogClose>
          <DialogClose asChild>
            <Button className="w-20" onClick={handleContinue}>
              Continue
            </Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
