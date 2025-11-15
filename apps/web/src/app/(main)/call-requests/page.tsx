import { Metadata } from "next";
import { ScrollArea } from "@/components/ui/scroll-area";
import CallRequestsTable from "@/components/call-requests/table";

export const metadata: Metadata = {
  title: "Call Requests",
  description: "Details of all call requests from customers",
};

export default function CallRequests() {
  return (
    <div className="flex h-screen overflow-hidden">
      <ScrollArea className="flex-1">
        <CallRequestsTable />
      </ScrollArea>
    </div>
  );
}
