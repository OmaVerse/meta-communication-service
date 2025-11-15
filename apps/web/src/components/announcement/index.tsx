"use client";

import { useLocalStorage } from "@/hooks";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export default function Announcement() {
  const [open, setOpen] = useLocalStorage("announcement", true);

  const handleClose = () => {
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="text-center text-2xl">
            New Feature Alert!
          </DialogTitle>
        </DialogHeader>
        <div className="flex flex-col items-center gap-4 py-4">
          <div className="text-6xl">🥳</div>
          <div className="text-center space-y-2">
            <h3 className="font-semibold text-lg">
              Reactions & Replies Are Here!
            </h3>
            <p className="text-muted-foreground text-sm">
              You can now react to messages and reply directly in chat. Express
              yourself with emojis and keep conversations organized!
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
