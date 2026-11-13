import Image from "next/image";

export function DirectoryLogo({
  name,
  slug,
  logoMediaId,
  size = 72,
}: {
  name: string;
  slug: string;
  logoMediaId: string | null;
  size?: number;
}) {
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  if (logoMediaId) {
    return (
      <Image
        src={`/api/directory/${encodeURIComponent(slug)}/logo`}
        alt={`${name} logo`}
        width={size}
        height={size}
        sizes={`${size}px`}
        className="h-full w-full rounded-xl object-contain"
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      className="flex h-full w-full items-center justify-center rounded-xl bg-navy-50 text-lg font-bold text-navy-800"
    >
      {initials || "N"}
    </span>
  );
}
