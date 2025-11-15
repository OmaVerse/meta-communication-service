import ReassignCard from "@/components/report/reassign-card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Spinner } from "@/components/ui/spinner";
import UserList from "@/components/user/user-list";
import { Metadata } from "next";
import { Suspense } from "react";
import CallReport from "@/components/report/calls";
import Filter from "@/components/report/filter";
import ChatReport from "@/components/report/chats";
import Group from "@/components/group";
import CreateGroup from "@/components/group/dialog";

export const metadata: Metadata = {
  title: "Report",
  description: "Report of all calls and chats",
};

export default function Report() {
  return (
    <div className="flex h-screen overflow-hidden">
      <UserList />
      <Suspense
        fallback={
          <div className="flex items-center justify-center h-dvh">
            <Spinner />
          </div>
        }
      >
        <ScrollArea className="flex-1 h-dvh">
          <div className="p-4 flex flex-col gap-4">
            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <h1 className="text-xl font-bold">Report</h1>
                <Filter />
              </div>
              <div className="flex flex-col gap-4">
                <CallReport />
                <ChatReport />
              </div>
            </div>
            <div className="flex items-center justify-between">
              <h1 className="text-xl font-bold">Groups</h1>
              <CreateGroup />
            </div>
            <Group />
            <div className="flex flex-col gap-4">
              <h1 className="text-xl text-red-600 font-bold">Danger Zone</h1>
              <ReassignCard />
            </div>
          </div>
        </ScrollArea>
      </Suspense>
    </div>
  );
}
