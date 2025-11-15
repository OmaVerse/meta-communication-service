"use client";

import { Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { useEffect, useRef, useState } from "react";
import { ScrollArea } from "./scroll-area";

export interface MultiSelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

interface MultiSelectProps {
  value: string[];
  onChange: (value: string[]) => void;
  options: MultiSelectOption[];
  placeholder?: string;
  title?: string;
  className?: string;
  position?: "bottom" | "top";
}

export const MultiSelect = ({
  value,
  onChange,
  options,
  placeholder = "Select…",
  title,
  className,
  position = "bottom",
}: MultiSelectProps) => {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [typeahead, setTypeahead] = useState("");
  const positionClass = position === "top" ? "bottom-full mb-1" : "mt-1";

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        open &&
        buttonRef.current &&
        dropdownRef.current &&
        !buttonRef.current.contains(event.target as Node) &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [open]);

  useEffect(() => {
    if (!open || !typeahead) return;
    const id = setTimeout(() => setTypeahead(""), 700);
    const idx = options.findIndex((o) =>
      o.label.toLowerCase().startsWith(typeahead.toLowerCase())
    );
    if (idx !== -1) {
      document
        .querySelectorAll<HTMLButtonElement>("[data-ms-item]")
        [idx]?.scrollIntoView({ block: "nearest" });
    }
    return () => clearTimeout(id);
  }, [typeahead, open, options]);

  const toggle = (val: string) => {
    onChange(
      value.includes(val) ? value.filter((v) => v !== val) : [...value, val]
    );
  };

  return (
    <div className={cn("relative", className)}>
      <button
        ref={buttonRef}
        onClick={() => setOpen((p) => !p)}
        onKeyDown={(e) => {
          if (e.key.length === 1 && !e.ctrlKey && !e.metaKey) {
            setTypeahead((p) => p + e.key);
          }
          if (e.key === "Escape") setOpen(false);
        }}
        title={title}
        className={cn(
          "flex h-9 w-full items-center justify-between rounded-md border border-input bg-input/30 px-3 text-sm ring-offset-background",
          "focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
        )}
      >
        <span
          className={cn(value.length ? "truncate" : "text-muted-foreground")}
        >
          {value.length
            ? options
                .filter((o) => value.includes(o.value))
                .map((o) => o.label)
                .join(", ")
            : placeholder}
        </span>
        <ChevronDown className="ml-2 size-4 shrink-0 opacity-50 text-muted-foreground" />
      </button>
      {open && (
        <div
          ref={dropdownRef}
          className={cn(
            "absolute z-50 w-full overflow-auto rounded-md border bg-popover text-popover-foreground shadow-md transition-all duration-300",
            positionClass
          )}
        >
          <ScrollArea>
            <div className="p-1 max-h-60">
              {options.map((opt) => {
                const selected = value.includes(opt.value);
                return (
                  <button
                    key={opt.value}
                    data-ms-item
                    disabled={opt.disabled}
                    onClick={() => toggle(opt.value)}
                    className={cn(
                      "flex w-full cursor-default rounded-md select-none justify-between items-center gap-2 px-2 py-1.5 text-sm",
                      opt.disabled && "opacity-50",
                      !opt.disabled &&
                        "hover:bg-accent hover:cursor-pointer hover:text-accent-foreground",
                      selected && "bg-accent/50"
                    )}
                  >
                    {opt.label}
                    {selected ? (
                      <Check className="h-4 w-4 flex-none" />
                    ) : (
                      <span className="h-4 w-4 flex-none" />
                    )}
                  </button>
                );
              })}
              {!options.length && (
                <div className="px-3 py-2 text-sm text-muted-foreground">
                  No options
                </div>
              )}
            </div>
          </ScrollArea>
        </div>
      )}
    </div>
  );
};
