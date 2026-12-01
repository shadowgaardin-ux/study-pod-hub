import { createFileRoute } from "@tanstack/react-router";
import { LegalDocument } from "@/components/legal-document";

export const Route = createFileRoute("/data-privacy")({
  head: () => ({ meta: [{ title: "Your Data & Privacy — Study Notes" }, { name: "description", content: "Manage and understand your Study Notes lectures, profile, exports and account data." }, { property: "og:title", content: "Your Data & Privacy — Study Notes" }, { property: "og:description", content: "Manage and understand your Study Notes lectures, profile, exports and account data." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: () => <LegalDocument kind="data-privacy" />,
});
