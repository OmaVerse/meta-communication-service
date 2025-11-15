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
import { Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { mutate } from "swr";
import { Spinner } from "../ui/spinner";

export default function DeleteConfirmation({
  onDelete,
  mutateKey,
  entityName = "item",
}: {
  onDelete: () => Promise<{ success: boolean }>;
  mutateKey?: string;
  entityName?: string;
}) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleDelete = async () => {
    setLoading(true);
    try {
      const { success } = await onDelete();
      if (success) {
        mutate(mutateKey);
        toast.success("Deleted successfully");
        setOpen(false);
      }
    } catch (error) {
      console.error(error);
      toast.error(`Failed to delete ${entityName}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger className="flex items-center gap-2 w-full">
        <Trash2 className="text-red-400" />
        Delete
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Are you sure?</DialogTitle>
          <DialogDescription>
            This action will be irreversible.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline" className="w-20">
              Cancel
            </Button>
          </DialogClose>
          <Button onClick={handleDelete} disabled={loading} className="w-20">
            {loading ? <Spinner /> : "Confirm"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
