"use client";

import { Button } from "@/components/ui/button";
import { Phone } from "lucide-react";
import { MyOperatorService, CallService } from "@/service";
import { useAgent } from "@/store";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

interface MyOperatorCallButtonProps {
  phoneNumber: string;
  callId: number;
}

export default function MyOperatorCallButton({
  phoneNumber,
  callId,
}: MyOperatorCallButtonProps) {
  const { phoneNumber: agentPhoneNumber, agentId } = useAgent();
  const { replace } = useRouter();

  const handleMyOperatorCall = async () => {
    if (!agentPhoneNumber || !phoneNumber) return;

    try {
      const response = await Promise.all([
        MyOperatorService.connectCall({
          agent_id: agentId!,
          from: agentPhoneNumber,
          to: phoneNumber,
        }),
        CallService.updateCallRequest({
          id: callId,
          agent_id: agentId,
        }),
      ]);

      if (response[0].success) {
        const params = new URLSearchParams();
        params.set("calling", phoneNumber);
        replace(`/call-requests?${params.toString()}`);
        toast.info("MyOperator call will be connected soon!");
      }
    } catch (error) {
      console.error(error);
      toast.error("Failed to connect MyOperator call");
    }
  };

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={handleMyOperatorCall}
      title="Call customer via MyOperator"
      className="hover:bg-orange-50 hover:text-orange-600 text-orange-500"
    >
      <Phone size={14} />
    </Button>
  );
}
