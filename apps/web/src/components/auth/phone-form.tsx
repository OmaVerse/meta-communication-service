"use client";

import { Input } from "../ui/input";
import { Button } from "../ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../ui/card";
import { useState } from "react";
import { UserService, AuthService } from "@/service";
import { signOut } from "next-auth/react";
import { toast } from "sonner";
import { Spinner } from "../ui/spinner";
import { useAgent } from "@/store";

export default function PhoneForm() {
  const { agentId } = useAgent();
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    if (!agentId) return;
    try {
      setLoading(true);
      e.preventDefault();
      const { success, data } = await UserService.addPhone({
        id: agentId,
        phone: phone.trim(),
      });
      if (success && data) {
        await AuthService.logout();
        toast.success("Phone number added, please login again!");
        await signOut({ callbackUrl: "/" });
      }
    } catch (error) {
      console.error(error);
      toast.error("Failed to add phone number");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Please add your phone number</CardTitle>
        <CardDescription>
          This help us to connect you to our customers
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="w-full flex flex-col gap-4">
          <Input
            type="text"
            placeholder="Enter your phone number"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
          <Button type="submit" className="w-full" title="Submit">
            {loading ? <Spinner /> : "Submit"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
