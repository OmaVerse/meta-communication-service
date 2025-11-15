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
import { Spinner } from "@/components/ui/spinner";
import { CallService } from "@/service";
import { Edit2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { mutate } from "swr";
import { Textarea } from "../ui/textarea";
import { useCall } from "@/store";
import { TypeOptions } from "./constants";

export default function EditDialog({
  callId,
  defaultRemark,
  defaultType,
}: {
  callId: number;
  defaultRemark: string;
  defaultType: string;
}) {
  const { cacheKey } = useCall();
  const [open, setOpen] = useState(false);
  const [remark, setRemark] = useState(defaultRemark);
  const [type, setType] = useState(defaultType);
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    if (!remark) return;
    try {
      setLoading(true);
      const { success } = await CallService.updateCallLogs({
        id: callId,
        remarks: remark,
        type,
      });
      if (success) {
        mutate(cacheKey);
        toast.success("Remarks added successfully");
        setOpen(false);
      }
    } catch (error) {
      console.error(error);
      toast.error("Failed to add remarks");
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === " " || e.key === "Enter") {
      e.stopPropagation();
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger className="flex items-center gap-2 w-full">
        <Edit2 />
        Edit
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit</DialogTitle>
          <DialogDescription>
            Make changes and hit the save button
          </DialogDescription>
        </DialogHeader>
        <Textarea
          placeholder="Remarks"
          value={remark}
          className="max-h-[120px]"
          onKeyDown={handleKeyDown}
          onChange={(e) => setRemark(e.target.value)}
        />
        <div className="flex items-center gap-2">
          <Select value={type} onValueChange={(value) => setType(value)}>
            <SelectTrigger className="w-full" title="Select type">
              <SelectValue placeholder="Select type" />
            </SelectTrigger>
            <SelectContent>
              {TypeOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="ghost" className="w-20">
              Cancel
            </Button>
          </DialogClose>
          <Button onClick={handleSave} disabled={loading} className="w-20">
            {loading ? <Spinner /> : "Save"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
