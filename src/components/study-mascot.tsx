import { cn } from "@/lib/utils";

/** Original Study Notes companion: a small, expressive book with guiding gestures. */
export function StudyMascot({ className, celebrating = false, pointing = false, label = "Study Notes companion" }: { className?: string; celebrating?: boolean; pointing?: boolean; label?: string }) {
  return (
    <svg viewBox="0 0 120 120" role="img" aria-label={label} className={cn("study-mascot", celebrating && "is-celebrating", pointing && "is-pointing", className)}>
      <ellipse className="mascot-shadow" cx="60" cy="105" rx="29" ry="6" />
      <g className="mascot-body">
        <path className="mascot-arm mascot-arm-left" d="M36 69 Q20 67 18 54" />
        <path className="mascot-arm mascot-arm-right" d="M84 69 Q100 62 102 48" />
        <circle className="mascot-hand" cx="18" cy="52" r="4" />
        <circle className="mascot-hand" cx="102" cy="46" r="4" />
        <path className="mascot-book" d="M60 30 Q43 21 30 29 V87 Q45 80 60 89 Q75 80 90 87 V29 Q77 21 60 30Z" />
        <path className="mascot-page" d="M60 30 Q43 21 30 29 V87 Q45 80 60 89Z" />
        <path className="mascot-spine" d="M60 31 V87" />
        <path className="mascot-line" d="M38 39 Q47 36 53 40 M67 40 Q75 36 82 39" />
        <ellipse className="mascot-eye" cx="48" cy="57" rx="2.6" ry="3.4" />
        <ellipse className="mascot-eye" cx="72" cy="57" rx="2.6" ry="3.4" />
        <path className="mascot-smile" d="M51 68 Q60 77 69 68" />
        <circle className="mascot-cheek" cx="42" cy="66" r="3" />
        <circle className="mascot-cheek" cx="78" cy="66" r="3" />
      </g>
      {celebrating ? <g className="mascot-sparks" aria-hidden="true"><path d="M22 25v10M17 30h10M96 19v12M90 25h12" /><circle cx="94" cy="91" r="3" /><circle cx="24" cy="91" r="2.5" /></g> : null}
    </svg>
  );
}
