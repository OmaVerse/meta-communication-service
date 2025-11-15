"use client";

import {
  FileChartColumn,
  Headset,
  Instagram,
  Facebook,
  MessageCircleMore,
  PhoneCall,
  User,
} from "lucide-react";
import { useAgent } from "@/store";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Logout from "../auth/logout";
import { Button } from "../ui/button";

export default function Nav() {
  const { role, status } = useAgent();
  const path = usePathname();

  const isActive = (href: string) => {
    return path.endsWith(href);
  };

  const navItems = [
    {
      href: "/chat",
      label: "Chat",
      icon: <MessageCircleMore />,
      hide: false,
    },
    {
      href: "/instagram",
      label: "Instagram",
      icon: <Instagram />,
      hide: true,
    },
    {
      href: "/facebook",
      label: "Facebook",
      icon: <Facebook />,
      hide: true,
    },
    {
      href: "/report",
      label: "Report",
      icon: <FileChartColumn />,
      hide: role === "AGENT" || status === "loading",
    },
    {
      href: "/call",
      label: "Call",
      icon: <PhoneCall />,
      hide: false,
    },
    {
      href: "/call-requests",
      label: "Call Requests",
      icon: <Headset />,
      hide: false,
    },
  ];

  return (
    <nav className="flex flex-col items-center justify-between w-16 p-4 border-r">
      <div className="flex flex-col gap-4">
        <h1 className="text-2xl font-bold font-alumnusans text-center">SU</h1>

        {navItems.map((item) =>
          item.hide ? null : (
            <Link
              key={item.href}
              href={item.href}
              className="text-2xl font-bold"
            >
              <Button
                size="icon"
                variant="ghost"
                className={
                  isActive(item.href)
                    ? "text-blue-500 hover:text-blue-400 bg-blue-500/10 hover:bg-blue-500/10 rounded-lg"
                    : ""
                }
                title={item.label}
              >
                {item.icon}
              </Button>
            </Link>
          )
        )}
      </div>
      <div className="flex flex-col gap-4">
        <Link href="/profile">
          <Button
            size="icon"
            variant="ghost"
            className={
              isActive("/profile")
                ? "text-blue-500 hover:text-blue-400 bg-blue-500/10 hover:bg-blue-500/10 rounded-lg"
                : ""
            }
          >
            <User />
          </Button>
        </Link>
        <Logout />
      </div>
    </nav>
  );
}
