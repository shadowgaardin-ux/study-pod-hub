import logoAsset from "@/assets/study-notes-glass-mark.png.asset.json";
import { cn } from "@/lib/utils";

/** Use the approved glass icon and the same wordmark on every branded screen. */
export function StudyNotesBrand({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <span
        aria-hidden="true"
        className="size-10 shrink-0 overflow-hidden rounded-[23%] shadow-sm"
      >
        <img src={logoAsset.url} alt="" width={840} height={840} fetchPriority="high" className="size-full object-contain" />
      </span>
      <span className="whitespace-nowrap font-serif text-lg font-semibold text-foreground">
        Study Notes
      </span>
    </span>
  );
}
