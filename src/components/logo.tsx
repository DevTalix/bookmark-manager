import Image from "next/image";
import Link from "next/link";

export default function Logo({
  size = 36,
  showText = true,
  href = "/dashboard",
  variant = "dark",
}: {
  size?: number;
  showText?: boolean;
  href?: string;
  variant?: "dark" | "light";
}) {
  const base = variant === "light" ? "text-slate-900" : "text-white";
  return (
    <Link href={href} className="inline-flex items-center gap-2.5">
      <Image
        src="/logo.png"
        alt="BookiMang logo"
        width={size}
        height={size}
        className="rounded-lg object-contain"
        priority
      />
      {showText && (
        <span className="text-lg font-extrabold tracking-tight">
          <span className={base}>Booki</span>
          <span className="text-orange-500">Mang</span>
        </span>
      )}
    </Link>
  );
}
