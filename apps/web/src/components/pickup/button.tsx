import Link from "next/link";

export default function PickupButton({
  link,
  title,
  text = "Edit Pickup",
  className,
}: {
  link: string;
  title: string;
  text?: string;
  className?: string;
}) {
  return (
    <Link href={link} target="_blank" className={className} title={title}>
      {text}
    </Link>
  );
}
