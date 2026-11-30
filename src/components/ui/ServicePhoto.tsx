import { SERVICE_IMAGE_URLS, type ServiceSlug } from "@/lib/site";
import { cn } from "@/lib/utils";

export function ServicePhoto({ slug, className }: { slug: ServiceSlug; className?: string }) {
  const imageUrl = SERVICE_IMAGE_URLS[slug];

  return (
    <div className={cn("aspect-[4/3] overflow-hidden rounded-lg bg-softblue", className)} aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={imageUrl}
        alt=""
        loading="lazy"
        decoding="async"
        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
      />
    </div>
  );
}
