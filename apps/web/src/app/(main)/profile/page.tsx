import { Metadata } from "next";
import { Suspense } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Spinner } from "@/components/ui/spinner";
import Profile from "@/components/profile";

export const metadata: Metadata = {
  title: "Profile",
  description: "Profile page for customer support",
};

export default function ProfilePage() {
  return (
    <div className="flex h-screen overflow-hidden">
      <Suspense
        fallback={
          <div className="w-full flex items-center justify-center h-dvh">
            <Spinner />
          </div>
        }
      >
        <ScrollArea className="flex-1 h-dvh">
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-10">
              <Profile />
            </div>
          </div>
        </ScrollArea>
      </Suspense>
    </div>
  );
}
