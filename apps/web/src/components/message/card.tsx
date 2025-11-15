"use client";

import type { MessageType } from "@/schema/messges/index.type";
import { clsx } from "clsx";
import { Card, CardContent } from "@/components/ui/card";
import {
  Play,
  Download,
  FileText,
  PhoneIncoming,
  PhoneOutgoing,
  CircleCheck,
  CircleAlert,
} from "lucide-react";
import { getTime } from "@/lib/helper";
import ImageView from "../common/photo-view";
import Link from "next/link";
import TemplateCard from "../template/template-card";
import type { Template } from "@/schema/template/index.type";
import { useAgent, useMessageStore, useSocketStore } from "@/store";
import { useEffect, useState } from "react";
import ReactionMessage from "./reaction-message";

export default function MessageCard({
  message,
  onReply,
}: {
  message: MessageType;
  onReply: (message: MessageType) => void;
}) {
  const { messages } = useMessageStore();
  const { allAgents } = useAgent();
  const { socket } = useSocketStore();
  const [isRead, setIsRead] = useState(message.read_status === "read");
  const [failed, setFailed] = useState(message.read_status === "failed");
  const [reaction, setReaction] = useState(message.reaction_emoji);
  const isOutgoing = message.type.includes("outgoing");
  const messageReply = messages.find(
    (m) => m.message_id === message.parent_message_id
  );

  useEffect(() => {
    socket?.on(
      "message_status_update",
      (messageData: { id: string; status: string }) => {
        if (messageData.id === message.message_id) {
          setIsRead(messageData.status === "read");
          setFailed(messageData.status === "failed");
        }
      }
    );

    socket?.on(
      "reaction_sent",
      (messageData: { messageId: string; emoji: string }) => {
        console.log(messageData);
        if (messageData.messageId === message.message_id) {
          setReaction(messageData.emoji);
        }
      }
    );

    return () => {
      socket?.off("message_status_update");
      socket?.off("reaction_sent");
    };
  }, [socket, message.message_id]);

  return (
    <div
      className={clsx("flex w-full mb-4", {
        "justify-end": isOutgoing,
        "justify-start": !isOutgoing,
      })}
      onDoubleClick={() => onReply?.(message)}
      role="button"
    >
      <Card
        className={clsx(
          "max-w-[70%] sm:max-w-[60%] md:max-w-[50%] w-fit shadow-lg py-0 rounded-lg relative group",
          {
            "rounded-tr-none": isOutgoing,
            "rounded-tl-none": !isOutgoing,
          }
        )}
      >
        <CardContent className="py-2 px-4 bg-transparent font-darkergrotesque">
          {isOutgoing && message.agent_id && (
            <p className="text-xs text-zinc-500">
              Sent by{" "}
              {allAgents.find((agent) => agent.id === message.agent_id)?.name}
            </p>
          )}

          {messageReply && (
            <div className="mt-2 p-2 rounded bg-gray-100/10 border-opacity-50">
              <p className="text-xs text-zinc-400">
                {messageReply.type.includes("outgoing")
                  ? "You"
                  : messageReply.phone_number}
              </p>
              <div className="text-sm text-zinc-300 line-clamp-2">
                {messageReply.media_type === "Image" ||
                messageReply.media_type === "image" ? (
                  <div className="flex items-center gap-2">
                    <span>📷 Photo</span>
                    {messageReply.message && (
                      <span>{messageReply.message}</span>
                    )}
                  </div>
                ) : messageReply.media_type === "Video" ? (
                  <div className="flex items-center gap-2">
                    <span>🎥 Video</span>
                    {messageReply.message && (
                      <span>{messageReply.message}</span>
                    )}
                  </div>
                ) : messageReply.media_type === "Audio" ? (
                  <div className="flex items-center gap-2">
                    <span>🎵 Audio</span>
                    {messageReply.message && (
                      <span>{messageReply.message}</span>
                    )}
                  </div>
                ) : messageReply.media_type === "Document" ? (
                  <div className="flex items-center gap-2">
                    <span>📄 Document</span>
                    {messageReply.message && (
                      <span>{messageReply.message}</span>
                    )}
                  </div>
                ) : messageReply.type === "incoming_call" ? (
                  <span>📞 Incoming Call</span>
                ) : messageReply.type === "outgoing_call" ? (
                  <span>📞 Outgoing Call</span>
                ) : (
                  <span
                    dangerouslySetInnerHTML={{
                      __html: messageReply.message.replace(/\n/g, "<br>"),
                    }}
                  />
                )}
              </div>
            </div>
          )}

          {(!message.media_type ||
            message.type === "call_digit_response" ||
            message.media_type === "text" ||
            message.media_type === "Text") &&
            !message.type.includes("_call") && (
              <p
                className="text-sm sm:text-xl leading-6 break-all"
                dangerouslySetInnerHTML={{
                  __html: message.message.replace(/\n/g, "<br>"),
                }}
              />
            )}

          {(message.media_type === "Image" || message.media_type === "image") &&
            message.media_url && (
              <div className="space-y-2">
                {message.message && (
                  <p className="text-sm sm:text-xl leading-6 break-all">
                    {message.message}
                  </p>
                )}
                <div className="relative rounded-lg overflow-hidden bg-black">
                  <ImageView images={[message.media_url]} />
                </div>
              </div>
            )}

          {message.media_type === "Video" && message.media_url && (
            <div className="space-y-2">
              {message.message && (
                <p className="text-sm sm:text-xl leading-6 break-all">
                  {message.message}
                </p>
              )}
              <div className="relative rounded-lg overflow-hidden bg-black">
                <video
                  src={message.media_url}
                  controls
                  controlsList="nodownload"
                  className="w-full max-w-full aspect-video"
                  preload="metadata"
                >
                  <div className="flex items-center justify-center h-32">
                    <Play className="w-8 h-8" />
                    <span className="ml-2">Video not supported</span>
                  </div>
                </video>
              </div>
            </div>
          )}

          {message.media_type === "template" && message.template_info && (
            <div className="space-y-2">
              {message.template_info && (
                <TemplateCard
                  selectedTemplate={
                    message.template_info as unknown as Template
                  }
                  variableInputs={{}}
                  setVariableInputs={() => {}}
                />
              )}
            </div>
          )}

          {message.media_type === "Audio" && message.media_url && (
            <div className="space-y-2">
              {message.message && (
                <p className="text-sm sm:text-xl leading-6 break-all">
                  {message.message}
                </p>
              )}
              <audio
                src={message.media_url}
                controls
                controlsList="nodownload"
                className="w-full min-w-96"
                preload="metadata"
              >
                <div className="flex items-center justify-center">
                  <Download className="w-4 h-4 mr-2" />
                  <span className="text-sm">Audio not supported</span>
                </div>
              </audio>
            </div>
          )}

          {message.media_type === "Document" && message.media_url && (
            <div className="space-y-2">
              {message.message && (
                <p className="text-sm sm:text-xl leading-6 break-all">
                  {message.message}
                </p>
              )}
              <div className="flex items-center gap-3 p-3 bg-gray-800 rounded-lg border">
                <div className="flex-shrink-0">
                  <FileText className="w-6 h-6" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="truncate">Document</p>
                </div>
                <Link
                  target="_blank"
                  href={message.media_url}
                  download="Document"
                  className="flex-shrink-0 p-2 text-gray-400 hover:text-gray-200 transition-colors"
                  title="Download document"
                >
                  <Download className="w-4 h-4" />
                </Link>
              </div>
            </div>
          )}

          {message.type === "incoming_call" && (
            <div className="flex items-center gap-2">
              <div className="flex items-center justify-center p-2 rounded-full bg-green-500/20">
                <PhoneIncoming className="text-green-500" size={14} />
              </div>
              <p className="text-zinc-500">Incoming Call</p>
            </div>
          )}

          {message.type === "outgoing_call" && (
            <div className="flex items-center gap-2">
              <div className="flex items-center justify-center p-2 rounded-full bg-green-500/20">
                <PhoneOutgoing className="text-green-500" size={14} />
              </div>
              <p className="text-zinc-500">Outgoing Call</p>
            </div>
          )}

          <div className="flex items-center justify-end gap-1 mt-2 text-xs text-zinc-500">
            <span>{getTime(message.created_at)}</span>
            {isOutgoing &&
              (failed ? (
                <CircleAlert
                  className={clsx("w-3 h-3 mt-0.5", {
                    "text-red-500": failed,
                  })}
                />
              ) : (
                <CircleCheck
                  className={clsx("w-3 h-3 mt-0.5", {
                    "text-blue-500": isRead,
                  })}
                />
              ))}
          </div>
          {reaction && (
            <div className="absolute -bottom-3 right-1 bg-card rounded-full border p-0.5">
              <p className="text-[10px] text-zinc-500">{reaction}</p>
            </div>
          )}
          {message.message_id && !isOutgoing && (
            <ReactionMessage messageId={message.message_id} />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
