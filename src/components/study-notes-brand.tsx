import logoAsset from "@/assets/study-notes-logo.png.asset.json";
import { cn } from "@/lib/utils";
import { useEffect, useRef, useState } from "react";

// Asset serving is provided by Lovable, not by external deployments such as Vercel.
const logoUrl = new URL(logoAsset.url, "https://study-pod-hub.lovable.app").href;

/** Render the exact uploaded artwork with theme-aware contrast, never redraw it. */
export function StudyNotesBrand({ className }: { className?: string }) {
  const [useFallback, setUseFallback] = useState(false);
  const imageRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    // The server-rendered image can fail before React attaches its error handler.
    const image = imageRef.current;
    if (image?.complete && image.naturalWidth === 0) setUseFallback(true);
  }, []);

  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <span
        aria-hidden="true"
        className="study-brand-mark size-12 shrink-0 overflow-hidden"
      >
        <img
          ref={imageRef}
          src={useFallback ? "/favicon.png?v=exact-logo" : logoUrl}
          alt=""
          width={1865}
          height={1328}
          fetchPriority="high"
          className="size-full scale-[1.65] object-contain"
          onError={() => setUseFallback(true)}
        />
      </span>
      <span className="whitespace-nowrap font-serif text-lg font-semibold text-foreground">
        Study Notes
      </span>
    </span>
  );
}
