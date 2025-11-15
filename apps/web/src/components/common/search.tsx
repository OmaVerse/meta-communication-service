import { Input } from "@/components/ui/input";
import { SearchIcon, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useState, useEffect } from "react";
import { useDebounce } from "@/hooks";

export default function Search({
  searchQuery,
  setSearchQuery,
  placeholder = "Search...",
  className,
}: {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  placeholder?: string;
  className?: string;
}) {
  const [localValue, setLocalValue] = useState<string>(searchQuery);

  const handleSearch = useDebounce(
    (val: string) => {
      setSearchQuery(val);
    },
    500,
    [setSearchQuery]
  );

  useEffect(() => {
    handleSearch(localValue);
  }, [localValue, handleSearch]);

  return (
    <div className="relative w-full">
      <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
      <Input
        type="text"
        placeholder={placeholder}
        value={localValue}
        onChange={(e) => setLocalValue(e.target.value)}
        className={cn("px-10 w-72", className)}
      />
      {localValue && (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setLocalValue("")}
          className="absolute right-1 top-1/2 transform -translate-y-1/2 h-6 w-6 p-0"
          title="Clear search"
        >
          <X className="h-3 w-3" />
        </Button>
      )}
    </div>
  );
}
