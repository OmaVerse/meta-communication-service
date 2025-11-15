"use client";

import { Badge } from "../ui/badge";
import Availability from "../common/avaibility";
import { useAgent } from "@/store";
import Image from "next/image";
import SINGIN from "@/assets/signin-image.png";
import CreateTemplate from "../template/button";

export default function Info() {
  const { allAgents, agentId } = useAgent();
  const agent = allAgents?.find((agent) => agent.id === agentId);

  return (
    <div className="flex gap-4 items-end px-8 -mt-20 h-full z-50">
      <figure>
        <Image
          priority
          src={agent?.image_url || SINGIN}
          alt={agent?.name + " profile image"}
          width={300}
          height={300}
          className="rounded-2xl z-50"
        />
      </figure>
      <div className="flex justify-between items-center w-full">
        <div className="p-2">
          <h1 className="text-4xl font-bold">{agent?.name}</h1>
          <div className="flex gap-2 items-center">
            <p className="text-sm text-muted-foreground">{agent?.email}</p>
            <Badge variant="secondary" className="font-caveat">
              {agent?.role}
            </Badge>
          </div>
        </div>
        <div className="flex gap-2">
          <CreateTemplate />
          <Availability className="w-9 h-9" />
        </div>
      </div>
    </div>
  );
}
