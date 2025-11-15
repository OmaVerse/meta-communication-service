"use client";

import { AuthService } from "@/service";
import { Power } from "lucide-react";
import { signOut } from "next-auth/react";
import { useEffect } from "react";
import { Button } from "../ui/button";
import { useSocketStore } from "@/store";
import { useAgent } from "@/store";
import { toast } from "sonner";

export default function Logout() {
  const { socket } = useSocketStore();
  const { agentId } = useAgent();
  const handleLogout = async () => {
    await AuthService.logout();
    await signOut({ callbackUrl: "/" });
  };

  useEffect(() => {
    socket?.on("agent_updated", ({ agent_id }: { agent_id: string }) => {
      if (agent_id === agentId) {
        toast.warning(`You'll be logged out soon!`);
        setTimeout(() => {
          handleLogout();
        }, 2000);
      }
    });

    socket?.on("agent_deleted", ({ agent_id }: { agent_id: string }) => {
      if (agent_id === agentId) {
        setTimeout(() => {
          handleLogout();
        }, 2000);
      }
    });
  }, [socket, agentId]);

  return (
    <Button
      size="icon"
      variant="ghost"
      className="text-red-500 hover:text-red-400 bg-red-500/10 hover:bg-red-500/10"
      onClick={handleLogout}
      title="Logout"
    >
      <Power />
    </Button>
  );
}
