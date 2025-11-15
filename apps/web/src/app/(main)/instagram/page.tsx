import ChatList from "@/components/chat/chat-list";
import ChatPanel from "@/components/chat/chat-panel";
import { Suspense } from "react";
import { Metadata } from "next";
import { Spinner } from "@/components/ui/spinner";

export const metadata: Metadata = {
  title: "Instagram Chat",
  description: "Instagram chat panel for customer support",
};

export default function Chat() {
  return (
    <div className="flex h-screen overflow-hidden">
      <ChatList />
      <Suspense
        fallback={
          <div className="flex items-center justify-center h-dvh">
            <Spinner />
          </div>
        }
      >
        <ChatPanel />
      </Suspense>
    </div>
  );
}
