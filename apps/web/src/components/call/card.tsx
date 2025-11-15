import { Call } from "@/schema/call/index.type";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { PhoneOutgoing, PhoneIncoming } from "lucide-react";

export default function CallCard({ call }: { call: Call }) {
  const isOutgoing = call.direction.includes("outbound");

  return (
    <Card className="max-w-96 cursor-pointer py-3 px-0 shrink-0 rounded-lg">
      <CardHeader className="sr-only">
        <CardTitle>Call Card</CardTitle>
        <CardDescription>Call Card</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex items-center gap-2">
          <div
            className={`flex items-center justify-center p-3 rounded-full ${
              isOutgoing ? "bg-blue-500/20" : "bg-green-500/20"
            }`}
          >
            {isOutgoing ? (
              <PhoneOutgoing className="text-blue-500" size={18} />
            ) : (
              <PhoneIncoming className="text-green-500" size={18} />
            )}
          </div>
          <div className="flex flex-col items-start shrink-0">
            <p className="text-sm font-semibold text-muted-foreground">
              {isOutgoing ? "Outgoing call" : "Incoming call"}
            </p>
            <p className="font-darkergrotesque font-semibold -mt-0.5 text-muted-foreground">
              Agent Phone: {isOutgoing ? call.from_number : call.to_number}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
