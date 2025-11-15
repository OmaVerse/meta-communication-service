import { TableHeader, TableHead, TableRow } from "@/components/ui/table";

export default function TableHeaders() {
  return (
    <TableHeader>
      <TableRow>
        <TableHead>Actions</TableHead>
        <TableHead>Phone Number</TableHead>
        <TableHead>Reason</TableHead>
        <TableHead>Type</TableHead>
        <TableHead>Name</TableHead>
        <TableHead>City</TableHead>
        <TableHead>Pincode</TableHead>
        <TableHead>Status</TableHead>
        <TableHead>Status2</TableHead>
        <TableHead>Status3</TableHead>
        <TableHead>Date</TableHead>
        <TableHead>Time</TableHead>
        <TableHead>Remarks</TableHead>
        <TableHead>Agent</TableHead>
      </TableRow>
    </TableHeader>
  );
}
