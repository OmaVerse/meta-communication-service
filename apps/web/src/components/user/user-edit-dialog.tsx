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
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatTimestamp } from "@/lib/helper";
import type { User } from "@/schema/users/index.type";
import UserServices from "@/service/user.service";
import { Pen } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { mutate } from "swr";
import Availability from "../common/avaibility";
import { Spinner } from "../ui/spinner";

const ROLES = ["SUPER_ADMIN", "ADMIN", "AGENT", "USER"];

const UserEditDialog = ({ user }: { user: User }) => {
  const [open, setOpen] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);

  const [userData, setUserData] = useState({
    name: user.name,
    role: user.role,
    phone_number: user.mobile_number,
    incoming_available: user.incoming_available === "on",
    outgoing_available: user.outgoing_available === "on",
    gone: user.gone === "on",
  });

  const updateUserData = (field: string, value: string | boolean) => {
    setUserData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSave = async () => {
    setLoading(true);
    const { error, data } = await UserServices.updateUser({
      id: user.id,
      name: userData.name,
      role: userData.role,
      phone_number: userData.phone_number,
    });

    if (data) {
      toast.success(data.message);
      setOpen(false);
      setLoading(false);
      mutate("users");
    } else if (error) {
      toast.error(error.message);
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger className="flex items-center gap-2 w-full">
        <Pen />
        Edit
      </DialogTrigger>
      <DialogContent>
        <DialogHeader className="sr-only">
          <DialogTitle>Edit User</DialogTitle>
          <DialogDescription>Edit user details</DialogDescription>
        </DialogHeader>
        <div className="flex gap-2">
          <div className="flex flex-col gap-1 w-1/2">
            <label htmlFor="Name">User Name</label>
            <Input
              type="text"
              name="name"
              id="name"
              value={userData.name}
              onChange={(e) => updateUserData("name", e.target.value)}
              className="border-emerald-200"
            />
          </div>
          <div className="flex flex-col gap-1 w-1/2">
            <label htmlFor="Phone">Phone</label>
            <Input
              type="text"
              name="phone"
              id="phone"
              className="border-emerald-200"
              placeholder="Phone number not yet added!"
              value={userData.phone_number}
              onChange={(e) => updateUserData("phone_number", e.target.value)}
            />
          </div>
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="Email">User Email</label>
          <Input
            type="text"
            name="email"
            id="email"
            defaultValue={user.email}
            readOnly
          />
        </div>
        <div className="flex gap-2">
          <div className="flex flex-col gap-1 w-1/2">
            <label>User Since</label>
            <Input
              type="text"
              defaultValue={formatTimestamp(user.created_at)}
              id="userSince"
              readOnly
            />
          </div>
          <div className="flex flex-col gap-1 w-1/2">
            <label htmlFor="role">User Role</label>
            <Select
              value={userData.role}
              onValueChange={(value) => updateUserData("role", value)}
            >
              <SelectTrigger autoFocus className="w-full border-emerald-200">
                <SelectValue placeholder="Select a role" />
              </SelectTrigger>
              <SelectContent>
                {ROLES.map((role) => (
                  <SelectItem key={role} value={role}>
                    {role}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <Availability orientation="horizontal" agentId={user.id} />
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline" className="w-20 bg-transparent">
              Cancel
            </Button>
          </DialogClose>
          <Button type="submit" className="w-20" onClick={handleSave}>
            {loading ? <Spinner /> : "Save"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
export default UserEditDialog;
