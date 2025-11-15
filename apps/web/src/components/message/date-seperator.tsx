import { format, isToday, isYesterday, isThisYear } from "date-fns";

interface DateSeparatorProps {
  date: Date;
}

export default function DateSeparator({ date }: DateSeparatorProps) {
  const formatDate = (date: Date) => {
    if (isToday(date)) {
      return "Today";
    }
    if (isYesterday(date)) {
      return "Yesterday";
    }
    if (isThisYear(date)) {
      return format(date, "MMMM d"); // e.g., "August 20"
    }
    return format(date, "MMMM d, yyyy"); // e.g., "August 20, 2024"
  };

  return (
    <div className="flex items-center justify-center my-4">
      <div className="bg-muted/50 text-muted-foreground text-xs px-3 py-1 rounded-full">
        {formatDate(date)}
      </div>
    </div>
  );
}
