"use client";

import { Users } from "@/schema/users/index.type";
import { create } from "zustand";
import useSWR from "swr";
import { UserService } from "@/service";
import { useSession } from "next-auth/react";

interface AgentStore {
  allAgents: Users;
  setAllAgents: (agents: Users) => void;
  agents: Users;
  setAgents: (agents: Users) => void;
}

export const useAgentStore = create<AgentStore>((set) => ({
  agents: [],
  setAgents: (agents) => set({ agents }),
  allAgents: [],
  setAllAgents: (allAgents) => set({ allAgents }),
}));

export const useAgent = () => {
  const { data: session, status } = useSession();
  const agentId = session?.id;
  const role = session?.role;
  const phoneNumber = session?.phoneNumber;
  const agentName = session?.user?.name;
  const { agents, setAgents, allAgents, setAllAgents } = useAgentStore();

  const { isLoading } = useSWR("users", () => UserService.getUsers(), {
    onSuccess: (data) => {
      if (data?.data) {
        const allAgents = data.data;
        const agents = data.data.filter((user) => user.role === "AGENT");
        setAllAgents(allAgents);
        setAgents(agents);
      }
    },
  });

  return {
    agents,
    allAgents,
    isLoading,
    agentId,
    role,
    phoneNumber,
    agentName,
    status,
  };
};
