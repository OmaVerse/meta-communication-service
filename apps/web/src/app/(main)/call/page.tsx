import CallTable from "@/components/call/table";
import { Metadata } from "next";
import { ScrollArea } from "@/components/ui/scroll-area";

export const metadata: Metadata = {
  title: "Call",
  description: "Details of all incoming and outgoing calls",
};

export default function Call() {
  return (
    <div className="flex h-screen overflow-hidden">
      <ScrollArea className="flex-1">
        <CallTable />
      </ScrollArea>
    </div>
  );
}
