"use client";

import { Group } from "@/schema/group/index.type";
import { GroupService } from "@/service";
import { useAgent } from "@/store";
import { Edit2, Plus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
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
import { Input } from "../ui/input";
import { Spinner } from "../ui/spinner";
import { Textarea } from "../ui/textarea";

export default function GroupDialog({ group }: { group?: Group }) {
  const { agentId } = useAgent();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [name, setName] = useState(group?.name || "");
  const [description, setDescription] = useState(group?.description || "");
  const [exotelNumber, setExotelNumber] = useState(
    group?.exotel_number || "01140846728"
  );
  const [whatsappNumber, setWhatsappNumber] = useState(
    group?.whatsapp_number || "9773598346"
  );

  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLTextAreaElement | HTMLInputElement>
  ) => {
    if (e.key === " " || e.key === "Enter") {
      e.stopPropagation();
    }
  };

  const handleCreateGroup = async () => {
    setLoading(true);
    try {
      if (group) {
        const { success } = await GroupService.updateGroup({
          id: group.id,
          name,
          description,
          exotelNumber,
          whatsappNumber,
          updatedBy: agentId!,
        });
        if (success) {
          setOpen(false);
          toast.success("Group updated successfully");
        }
      } else {
        const { success } = await GroupService.createGroup({
          name,
          description,
          exotelNumber,
          whatsappNumber,
          createdBy: agentId!,
        });
        if (success) {
          setOpen(false);
          toast.success("Group created successfully");
        }
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        asChild={!group}
        className={group ? "flex items-center gap-2 w-full" : ""}
      >
        {group ? (
          <>
            <Edit2 />
            Edit
          </>
        ) : (
          <Button variant="outline" size="icon" title="Add Group">
            <Plus />
          </Button>
        )}
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add Group</DialogTitle>
          <DialogDescription>Add a new group to your account</DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-2">
          <div className="flex flex-col gap-2">
            <div className="space-y-2">
              <label htmlFor="name">Name</label>
              <Input
                id="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                onKeyDown={handleKeyDown}
              />
            </div>
            <div className="space-y-2">
              <label htmlFor="description">Description</label>
              <Textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                onKeyDown={handleKeyDown}
              />
            </div>
          </div>
          <div className="flex gap-2">
            <div className="space-y-2 w-full">
              <label htmlFor="exotelNumber">Exotel Number</label>
              <Input
                id="exotelNumber"
                type="text"
                value={exotelNumber}
                onChange={(e) => setExotelNumber(e.target.value)}
              />
            </div>
            <div className="space-y-2 w-full">
              <label htmlFor="whatsappNumber">Whatsapp Number</label>
              <Input
                id="whatsappNumber"
                type="text"
                value={whatsappNumber}
                onChange={(e) => setWhatsappNumber(e.target.value)}
              />
            </div>
          </div>
        </div>
        <DialogFooter>
          <DialogClose asChild>
            <Button className="w-20" variant="outline">
              Close
            </Button>
          </DialogClose>
          <Button
            className="w-20"
            disabled={loading}
            onClick={handleCreateGroup}
          >
            {loading ? <Spinner /> : "Save"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
