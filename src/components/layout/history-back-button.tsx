import { useNavigate } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

export function HistoryBackButton({ fallback = "/pods" }: { fallback?: "/pods" | "/" }) {
  const navigate = useNavigate();
  return <Button type="button" variant="ghost" size="sm" className="-ml-2 min-h-11 text-muted-foreground" onClick={() => {
    if (window.history.length > 1) window.history.back();
    else void navigate({ to: fallback });
  }}><ArrowLeft className="size-4" />Back</Button>;
}
