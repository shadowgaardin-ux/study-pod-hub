import { StudyMascot } from "@/components/study-mascot";
import { Progress } from "@/components/ui/progress";

export function PracticeProgress({ answered, total, score }: { answered: number; total: number; score: number }) {
  if (!total) return null;
  const complete = answered === total;
  return (
    <div className="flex items-center gap-3 rounded-lg bg-secondary/50 p-4" role="status" aria-live="polite">
      {complete ? <StudyMascot celebrating className="size-14" label="Practice complete" /> : null}
      <div className="min-w-0 flex-1 space-y-2">
        <div className="flex flex-wrap justify-between gap-2 text-xs">
          <span className="font-semibold">{complete ? "Practice complete — nice work!" : `${answered} of ${total} answered`}</span>
          <span className="text-muted-foreground">{score}/{total} correct</span>
        </div>
        <Progress value={(answered / total) * 100} aria-label="Quiz progress" />
      </div>
    </div>
  );
}