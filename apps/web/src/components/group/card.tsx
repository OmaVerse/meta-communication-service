import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Group, GroupAgent } from "@/schema/group/index.type";
import { GroupService } from "@/service";
import {
  CalendarClock,
  Info,
  Mail,
  MessageSquareText,
  Phone,
  Users,
  X,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { mutate } from "swr";
import GroupActions from "./group-actions";

export default function GroupCard({ group }: { group: Group }) {
  const [expanded, setExpanded] = useState(false);
  const agents = group.agents ?? [];

  function toggleExpanded() {
    setExpanded((e) => !e);
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      toggleExpanded();
    }
  }

  const createdLabel = group.created_at
    ? new Date(group.created_at).toLocaleString()
    : undefined;

  return (
    <div
      className="p-0 overflow-hidden cursor-pointer rounded-lg"
      role="button"
      tabIndex={0}
      aria-expanded={expanded}
      onClick={toggleExpanded}
      onKeyDown={onKeyDown}
    >
      <div className="flex items-center justify-between px-4 py-3">
        <h3
          className={cn(
            "text-pretty text-base md:text-lg font-medium",
            expanded ? "text-blue-600" : ""
          )}
        >
          {group.name}
        </h3>

        <GroupActions group={group} />
      </div>

      {expanded ? (
        <div className="p-4 border-t" onClick={(e) => e.stopPropagation()}>
          <div className="grid gap-3 md:grid-cols-2">
            {group.description ? (
              <div className="flex items-start gap-2">
                <Info
                  className="h-4 w-4 mt-1 text-muted-foreground"
                  aria-hidden="true"
                />
                <p className="text-sm text-muted-foreground">
                  {group.description}
                </p>
              </div>
            ) : null}

            {createdLabel ? (
              <div className="flex items-center gap-2 text-sm">
                <CalendarClock
                  className="h-4 w-4 text-muted-foreground"
                  aria-hidden="true"
                />
                <p className="text-muted-foreground">Created: {createdLabel}</p>
              </div>
            ) : null}

            {group.exotel_number ? (
              <div className="flex items-center gap-2 text-sm">
                <Phone
                  className="h-4 w-4 text-muted-foreground"
                  aria-hidden="true"
                />
                Exotel: {group.exotel_number}
              </div>
            ) : null}

            {group.whatsapp_number ? (
              <div className="flex items-center gap-2 text-sm">
                <MessageSquareText
                  className="h-4 w-4 text-muted-foreground"
                  aria-hidden="true"
                />
                WhatsApp: {group.whatsapp_number}
              </div>
            ) : null}
          </div>

          <div className="mt-4">
            <div className="flex items-center gap-2">
              <Users
                className="h-4 w-4 text-muted-foreground"
                aria-hidden="true"
              />
              <h4 className="text-sm font-medium">Agents</h4>
              <Badge variant="secondary" className="rounded">
                {agents.length}
              </Badge>
            </div>

            <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {agents.map((agent) => (
                <AgentCard key={agent.id} agent={agent} groupId={group.id} />
              ))}
              {agents.length === 0 ? (
                <p className="text-sm text-muted-foreground">No agents.</p>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export function AgentCard({
  agent,
  groupId,
}: {
  agent: GroupAgent;
  groupId: string;
}) {
  const handleRemove = async (id: string) => {
    try {
      const { success } = await GroupService.removeUser({
        groupId,
        agentId: id,
      });
      if (success) {
        mutate("groups");
        toast.success("User removed successfully");
      }
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="relative p-4 flex flex-col gap-2 border rounded-xl">
      <Button
        variant="ghost"
        size="icon"
        className="absolute right-1 top-1 h-7 w-7"
        onClick={() => handleRemove(agent.id)}
        aria-label={`Remove ${agent.name}`}
      >
        <X className="h-4 w-4" />
      </Button>

      <div>
        <h4 className="font-medium text-foreground">{agent.name}</h4>
        {agent.role ? (
          <p className="text-xs text-muted-foreground">{agent.role}</p>
        ) : null}
      </div>

      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Mail className="h-4 w-4" aria-hidden="true" />
        <a
          className="hover:underline focus:underline outline-none"
          href={`mailto:${agent.email}`}
        >
          {agent.email}
        </a>
      </div>

      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Phone className="h-4 w-4" aria-hidden="true" />
        <a
          className="hover:underline focus:underline outline-none"
          href={`tel:${agent.mobile_number.replaceAll(" ", "")}`}
        >
          {agent.mobile_number}
        </a>
      </div>
    </div>
  );
}
