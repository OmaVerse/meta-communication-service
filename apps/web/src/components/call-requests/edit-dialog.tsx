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
import { useCallRequest } from "@/store";
import { Input } from "../ui/input";
import { StatusOptions } from "./constants";

export default function EditDialog({
  callId,
  defaultRemark,
  defaultStatus,
  // defaultStatus2,
  // defaultStatus3,
  defaultPincode,
}: {
  callId: number;
  defaultRemark: string;
  defaultStatus: string;
  defaultStatus2: string;
  defaultStatus3: string;
  defaultPincode: string;
}) {
  const { cacheKey } = useCallRequest();
  const [open, setOpen] = useState(false);
  const [remark, setRemark] = useState(defaultRemark);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(defaultStatus);
  // const [status2, setStatus2] = useState(defaultStatus2);
  // const [status3, setStatus3] = useState(defaultStatus3);
  const [pincode, setPincode] = useState(defaultPincode);

  const handleSave = async () => {
    if (!remark) return;
    try {
      setLoading(true);
      const { success } = await CallService.updateCallRequest({
        id: callId,
        remarks: remark,
        status,
        // status2,
        // status3,
        pincode,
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
          <Select value={status} onValueChange={(value) => setStatus(value)}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Select status" />
            </SelectTrigger>
            <SelectContent>
              {StatusOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Input
            placeholder="Pincode"
            value={pincode}
            onChange={(e) => setPincode(e.target.value)}
          />
        </div>
        {/* <div className="flex items-center gap-2">
          <Select value={status2} onValueChange={(value) => setStatus2(value)}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Select status2" />
            </SelectTrigger>
            <SelectContent>
              {StatusOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={status3} onValueChange={(value) => setStatus3(value)}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Select status3" />
            </SelectTrigger>
            <SelectContent>
              {StatusOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div> */}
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
