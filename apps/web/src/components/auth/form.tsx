"use client";

import SINGIN from "@/assets/signin-image.png";
import { signIn } from "next-auth/react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Button } from "../ui/button";
import { GoogleIcon } from "../ui/icon";
import { Input } from "../ui/input";
import { toast } from "sonner";
import { useAgent } from "@/store";

export default function LoginForm() {
  const router = useRouter();
  const { role, phoneNumber } = useAgent();

  const handleGoogleLogin = () => {
    signIn("google");
  };

  useEffect(() => {
    if (role) {
      if (role === "USER") {
        router.replace("/home");
      } else if (role === "AGENT") {
        if (phoneNumber) {
          router.replace("/chat");
        } else {
          router.replace("/phone");
        }
      } else {
        router.replace("/chat");
      }
    }
  }, [role, router, phoneNumber]);

  return (
    <div className="rounded-lg bg-zinc-900 border p-8 shadow-lg md:h-[80vh] md:w-[60vw] flex gap-8 justify-around items-center">
      <div className="flex flex-col text-center gap-8">
        <div className="flex flex-col gap-2">
          <h1 className="font-alumnusans font-bold text-6xl">Welcome back</h1>
          <p className="font-darkergrotesque text-neutral-50 text-xl">
            Enter your details to continue
          </p>
        </div>

        <div className="flex flex-col gap-4 sm:w-xs">
          <form action="" className="flex flex-col gap-4">
            <Input type="email" placeholder="Enter your email" />
            <Input type="password" placeholder="Enter your ********" />
            <Button
              className="mt-2"
              onClick={(e) => {
                e.preventDefault();
                toast.info("Not everything works buddy!");
              }}
              title="Continue"
            >
              Continue
            </Button>
          </form>

          <div className="before:content-[''] before:block before:w-[50%] before:h-[0.5px] before:bg-zinc-700 after:content-[''] after:block after:w-[50%] after:h-[0.5px] after:bg-zinc-700 flex items-center gap-2 font-darkergrotesque text-xl">
            or
          </div>
          <Button
            className="flex items-center gap-2"
            onClick={handleGoogleLogin}
            title="Continue with google"
          >
            <GoogleIcon />
            <p className="-mt-0.5">Continue with google</p>
          </Button>
        </div>
      </div>
      <figure className="lg:block hidden">
        <Image src={SINGIN} alt="signin-image" priority draggable={false} />
      </figure>
    </div>
  );
}
