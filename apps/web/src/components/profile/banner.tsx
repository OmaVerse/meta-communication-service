import Image from "next/image";
import BG from "@/assets/bg.jpg";

export default function Banner() {
  return (
    <div className="w-full h-52 overflow-hidden">
      <Image
        src={BG}
        alt="banner-image"
        priority
        className="object-cover h-52 w-full"
      />
    </div>
  );
}
