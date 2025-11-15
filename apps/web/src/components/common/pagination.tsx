import { Button } from "../ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { ChevronLeft, ChevronRight } from "lucide-react";

export default function Pagination({
  limit,
  setLimit,
  skip,
  setSkip,
  total,
}: {
  limit: number;
  setLimit: (limit: number) => void;
  skip: number;
  setSkip: (skip: number) => void;
  total: number;
}) {
  return (
    <div className="flex justify-between w-full p-2 border-t absolute bottom-0 left-0 right-0 bg-card">
      <div className="flex items-center gap-2 text-muted-foreground">
        <label htmlFor="limit">No of items per page:</label>
        <Select
          value={limit.toString()}
          onValueChange={(value) => setLimit(Number(value))}
        >
          <SelectTrigger className="w-20" title="No of items per page">
            <SelectValue placeholder="No of items per page" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="50">50</SelectItem>
            <SelectItem value="100">100</SelectItem>
            <SelectItem value="150">150</SelectItem>
            <SelectItem value="200">200</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          onClick={() => setSkip(skip - limit)}
          disabled={skip === 0}
          title="Previous page"
        >
          <ChevronLeft />
          Prev
        </Button>
        <Button
          variant="outline"
          onClick={() => setSkip(skip + limit)}
          disabled={skip + limit >= total}
          title="Next page"
        >
          Next
          <ChevronRight />
        </Button>
      </div>
    </div>
  );
}
