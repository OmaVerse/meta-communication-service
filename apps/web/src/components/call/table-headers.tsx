import { TableHeader, TableHead, TableRow } from "@/components/ui/table";

export default function TableHeaders() {
  return (
    <TableHeader>
      <TableRow>
        <TableHead>Actions</TableHead>
        <TableHead>From</TableHead>
        <TableHead>To</TableHead>
        <TableHead>Status</TableHead>
        <TableHead>Direction</TableHead>
        <TableHead>Type</TableHead>
        <TableHead>Duration</TableHead>
        <TableHead>Start Time</TableHead>
        <TableHead>End Time</TableHead>
        <TableHead>Recording</TableHead>
        <TableHead>Price</TableHead>
        <TableHead>Agent</TableHead>
        <TableHead>Remarks</TableHead>
      </TableRow>
    </TableHeader>
  );
}
