"use client";

import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { timeAgo } from "@/lib/helper";
import { useChatStore } from "@/store";
import Image from "next/image";

interface ChatCardProps {
  username: string;
  time: string;
  lastMessage: string;
  matchCount?: number;
}

export default function ChatCard({
  username,
  time,
  lastMessage,
  matchCount = 0,
}: ChatCardProps) {
  const { searchQuery } = useChatStore();
  const isSearchResult = searchQuery.trim().length > 0;
  const highlightText = (text: string, query: string) => {
    if (!query.trim()) return text;

    const regex = new RegExp(
      `(${query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`,
      "gi"
    );
    const parts = text.split(regex);

    return parts.map((part, index) =>
      regex.test(part) ? (
        <mark
          key={index}
          className="bg-yellow-200 dark:bg-yellow-800 px-0.5 rounded"
        >
          {part}
        </mark>
      ) : (
        part
      )
    );
  };

  return (
    <Card className="max-w-96 cursor-pointer py-3 px-0 shrink-0 rounded-lg">
      <CardHeader className="sr-only">
        <CardTitle>Chat Card</CardTitle>
        <CardDescription>User Chat overview</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex items-center gap-2">
          <figure>
            <Image
              src="https://static.vecteezy.com/system/resources/previews/009/292/244/non_2x/default-avatar-icon-of-social-media-user-vector.jpg"
              alt=""
              width={40}
              height={40}
              className="object-cover rounded-full"
            />
          </figure>
          <div className="flex flex-col w-full">
            <div className="w-full flex justify-between items-center">
              <h1>{username}</h1>
              <span className="text-xs text-zinc-400">{timeAgo(time)}</span>
            </div>
            <div className="w-full flex items-center justify-between">
              <p className="text-xs text-zinc-400 line-clamp-1 break-all">
                {isSearchResult && searchQuery
                  ? highlightText(lastMessage, searchQuery)
                  : lastMessage}
              </p>
              {isSearchResult && (
                <div className="flex gap-1">
                  {matchCount > 1 ? (
                    <Badge variant="secondary">{matchCount} matches</Badge>
                  ) : (
                    <Badge variant="secondary">1 match</Badge>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
