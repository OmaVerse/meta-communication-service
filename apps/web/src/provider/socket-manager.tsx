"use client";

import type React from "react";

import { useEffect } from "react";
import { useSocketStore } from "@/store/socket-store";

export function SocketManager({ children }: { children: React.ReactNode }) {
  const { connect, disconnect } = useSocketStore();

  useEffect(() => {
    connect();

    return () => {
      disconnect();
    };
  }, [connect, disconnect]);

  return <>{children}</>;
}
