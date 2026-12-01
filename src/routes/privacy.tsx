import { createFileRoute } from "@tanstack/react-router";
import { LegalDocument } from "@/components/legal-document";

export const Route = createFileRoute("/privacy")({
  head: () => ({ meta: [{ title: "Privacy Policy — Study Notes" }, { name: "description", content: "How Study Notes handles account, lecture, study and collaboration information." }, { property: "og:title", content: "Privacy Policy — Study Notes" }, { property: "og:description", content: "How Study Notes handles account, lecture, study and collaboration information." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: () => <LegalDocument kind="privacy" />,
});
