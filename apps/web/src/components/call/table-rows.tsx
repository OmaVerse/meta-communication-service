import { TableBody, TableCell, TableRow } from "@/components/ui/table";
import { Calls } from "@/schema/call/index.type";
import { Badge } from "@/components/ui/badge";
import { timestamp } from "@/lib/helper";
import { Spinner } from "../ui/spinner";
import AudioPlayer from "./audio-player";
import TableActions from "./table-actions";
import { useAgent } from "@/store";

export default function TableRows({
  calls,
  loading,
}: {
  calls: Calls;
  loading: boolean;
}) {
  const { agents } = useAgent();

  return (
    <TableBody>
      {loading ? (
        <TableRow>
          <TableCell
            colSpan={13}
            className="h-[calc(100vh-10.2rem)] text-muted-foreground text-center"
          >
            <Spinner />
          </TableCell>
        </TableRow>
      ) : calls.length > 0 ? (
        calls.map((call, i) => (
          <TableRow key={i}>
            <TableCell>
              <TableActions call={call} />
            </TableCell>
            <TableCell>{call.from_number || "-"}</TableCell>
            <TableCell>{call.to_number || "-"}</TableCell>
            <TableCell>
              <Badge variant="outline">{call.status || "-"}</Badge>
            </TableCell>
            <TableCell>
              <Badge variant="secondary">{call.direction || "-"}</Badge>
            </TableCell>
            <TableCell>{call.type || "-"}</TableCell>
            <TableCell>{call.duration || "-"}</TableCell>
            <TableCell>{timestamp(call.start_time) || "-"}</TableCell>
            <TableCell>{timestamp(call.end_time) || "-"}</TableCell>
            <TableCell>
              <AudioPlayer src={call.recording_url!} id={call.id!} />
            </TableCell>
            <TableCell>{call.price || "-"}</TableCell>
            <TableCell>
              {agents.find((agent) => agent.id === call.agent_id)?.name ||
                call.agent_id}
            </TableCell>
            <TableCell>{call.remarks || "-"}</TableCell>
          </TableRow>
        ))
      ) : (
        <TableRow>
          <TableCell
            colSpan={13}
            className="h-[calc(100vh-10.2rem)] text-muted-foreground text-center"
          >
            No calls found
          </TableCell>
        </TableRow>
      )}
    </TableBody>
  );
}
