"use client";

import { SessionProvider } from "next-auth/react";
import { SWRConfig } from "swr";

export default function AuthProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SessionProvider>
      <SWRConfig
        value={{
          refreshInterval: 5000,
          revalidateOnFocus: true,
          revalidateOnReconnect: false,
          revalidateOnMount: true,
          revalidateIfStale: false,
          dedupingInterval: 5000,
          errorRetryCount: 2,
        }}
      >
        {children}
      </SWRConfig>
    </SessionProvider>
  );
}
