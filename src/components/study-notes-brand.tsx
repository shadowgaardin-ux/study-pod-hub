import logoAsset from "@/assets/study-notes-glass-mark.png.asset.json";
import { cn } from "@/lib/utils";
import { useEffect, useRef, useState } from "react";

// Asset serving is provided by Lovable, not by external deployments such as Vercel.
const logoUrl = new URL(logoAsset.url, "https://study-pod-hub.lovable.app").href;

/** Use the approved glass icon and the same wordmark on every branded screen. */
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
        className="size-10 shrink-0 overflow-hidden rounded-[23%] shadow-sm"
      >
        <img
          ref={imageRef}
          src={useFallback ? "/favicon.png?v=glass" : logoUrl}
          alt=""
          width={840}
          height={840}
          fetchPriority="high"
          className="size-full object-contain"
          onError={() => setUseFallback(true)}
        />
      </span>
      <span className="whitespace-nowrap font-serif text-lg font-semibold text-foreground">
        Study Notes
      </span>
    </span>
  );
}
