import { createFileRoute } from "@tanstack/react-router";
import { LegalDocument } from "@/components/legal-document";

export const Route = createFileRoute("/terms")({
  head: () => ({ meta: [{ title: "Terms of Service — Study Notes" }, { name: "description", content: "Terms for using Study Notes, AI study tools, plans and Study Pods." }, { property: "og:title", content: "Terms of Service — Study Notes" }, { property: "og:description", content: "Terms for using Study Notes, AI study tools, plans and Study Pods." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: () => <LegalDocument kind="terms" />,
});
