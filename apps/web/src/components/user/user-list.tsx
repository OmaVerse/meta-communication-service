"use client";

import { ScrollArea } from "@/components/ui/scroll-area";
import type { Users } from "@/schema/users/index.type";
import { useAgent } from "@/store";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Spinner } from "../ui/spinner";
import UserCard from "./card";
import Search from "./search";

export default function UserList() {
  const searchParams = useSearchParams();
  const query = searchParams.get("q");
  const { allAgents, isLoading } = useAgent();
  const [users, setUsers] = useState<Users>([]);

  useEffect(() => {
    if (!allAgents) {
      setUsers([]);
      return;
    }

    if (!query) {
      setUsers(allAgents);
      return;
    }

    const filteredUsers = allAgents.filter((user) => {
      return (
        user.name.toLowerCase().includes(query.toLowerCase()) ||
        user.email.toLowerCase().includes(query.toLowerCase())
      );
    });

    setUsers(filteredUsers);
  }, [allAgents, query]);

  return (
    <div className="w-96 border-r border-border flex flex-col h-full">
      <div className="p-4 border-b border-border shrink-0">
        <Search />
      </div>
      <div className="flex-1 overflow-hidden">
        {isLoading ? (
          <div className="p-4 flex items-center justify-center h-full">
            <Spinner />
          </div>
        ) : users.length === 0 ? (
          <div className="p-4 flex items-center justify-center h-full">
            <p className="text-neutral-500">No users found</p>
          </div>
        ) : (
          <ScrollArea className="h-full">
            <div className="p-4 flex flex-col gap-4">
              {users.map((user) => (
                <div key={user.id}>
                  <UserCard user={user} />
                </div>
              ))}
            </div>
          </ScrollArea>
        )}
      </div>
    </div>
  );
}
