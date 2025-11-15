import { isSameDay, parseISO } from "date-fns";

export function timeAgo(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffSeconds = Math.floor(diffMs / 1000);
  const diffMinutes = Math.floor(diffSeconds / 60);
  const diffHours = Math.floor(diffMinutes / 60);

  if (diffMinutes < 1) {
    return "Now";
  } else if (diffMinutes < 60 || diffHours < 24) {
    return (
      date.getHours() + ":" + date.getMinutes().toString().padStart(2, "0")
    );
  } else {
    return date.toLocaleDateString("en-US", {
      day: "numeric",
      month: "short",
    });
  }
}

export const getTime = (timestamp: string) => {
  const date = new Date(timestamp);
  const hours = date.getHours();
  const minutes = date.getMinutes().toString().padStart(2, "0");
  return `${hours}:${minutes}`;
};

export const formatTimestamp = (timestamp: string) => {
  if (!timestamp) return "-";
  const ts = timestamp.replace(/Z$/, "");
  const date = new Date(ts);

  return date.toLocaleString("en-US", {
    timeZone: "Asia/Kolkata",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

export const is24HourOld = (timestamp: string | null) => {
  if (!timestamp) return true;
  const date = new Date(timestamp);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  return diffHours >= 24;
};

export const formatDate = (date: Date) => {
  return date.toLocaleDateString("en-CA", {
    day: "numeric",
    month: "numeric",
    year: "numeric",
  });
};

export const getRowColor = (status: string) => {
  switch (status) {
    case "pending":
      return "bg-yellow-500/10";
    case "completed":
      return "bg-green-500/10";
    case "DNP 1":
    case "DNP 2":
    case "drop":
      return "bg-red-500/10";
    default:
      return "";
  }
};

export const timestamp = (timestamp: string | null | undefined) => {
  if (!timestamp) return "-";
  const date = new Date(timestamp);
  return date.toLocaleString("en-US", {
    timeZone: "UTC",
    hour: "numeric",
    minute: "numeric",
    hour12: false,
  });
};

export function groupMessagesByDate<T extends { created_at: string }>(
  messages: T[]
) {
  const grouped: Array<{ date: Date; messages: T[] }> = [];

  messages.forEach((message) => {
    const messageDate = parseISO(message.created_at);
    const existingGroup = grouped.find((group) =>
      isSameDay(group.date, messageDate)
    );

    if (existingGroup) {
      existingGroup.messages.push(message);
    } else {
      grouped.push({
        date: messageDate,
        messages: [message],
      });
    }
  });

  return grouped;
}
