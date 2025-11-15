"use client";

import { Spinner } from "../ui/spinner";
import GroupCard from "./card";
import { useGroup } from "@/store";

export default function GroupList() {
  const { groups, isLoading } = useGroup();

  return (
    <div>
      {isLoading ? (
        <div className="flex items-center justify-center min-h-80">
          <Spinner />
        </div>
      ) : !groups || groups.length === 0 ? (
        <div className="flex items-center justify-center min-h-80">
          <p className="text-sm text-muted-foreground">No groups found</p>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {groups?.map((group, i) => (
            <GroupCard key={i} group={group} />
          ))}
        </div>
      )}
    </div>
  );
}
