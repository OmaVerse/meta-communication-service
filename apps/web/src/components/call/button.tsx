"use client";

import { Button } from "@/components/ui/button";
import { CallService } from "@/service";
import { Headphones } from "lucide-react";
import { useAgent } from "@/store";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Spinner } from "../ui/spinner";

export default function CallButton() {
  const searchParams = useSearchParams();
  const phone = searchParams.get("phone");
  const { phoneNumber, agentId } = useAgent();
  const [loading, setLoading] = useState(false);

  const handleCall = async () => {
    if (!phoneNumber || !phone || !agentId) return;
    try {
      setLoading(true);
      const { success } = await CallService.startCall({
        agent_id: agentId,
        from: phoneNumber,
        to: phone,
      });
      if (success) {
        toast.info("Call will be connected soon!");
      }
    } catch (error) {
      console.error(error);
      toast.error("Couldn't connect to the call");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button
      size="icon"
      onClick={handleCall}
      disabled={loading}
      className="text-blue-500 hover:text-blue-400 bg-blue-500/10 hover:bg-blue-500/10"
    >
      {loading ? <Spinner /> : <Headphones />}
    </Button>
  );
}
