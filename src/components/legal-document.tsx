import { Link } from "@tanstack/react-router";
import { ArrowLeft, Database, ShieldCheck } from "lucide-react";
import { StudyNotesBrand } from "@/components/study-notes-brand";

export type LegalKind = "privacy" | "terms" | "data-privacy";

const CONTENT: Record<LegalKind, { title: string; intro: string; sections: { title: string; body: string[] }[] }> = {
  privacy: { title: "Privacy Policy", intro: "How information is handled when you use Study Notes.", sections: [
    { title: "Information you provide", body: ["Study Notes stores account details, optional study-profile information, lectures, notes, study materials and pod activity needed to provide the service."] },
    { title: "How information is used", body: ["Your information supports sign-in, recording and transcription, AI study tools, collaboration, plan limits and product support. Optional study-profile details can personalize pod suggestions."] },
    { title: "Sharing and visibility", body: ["Private notes are visible to their owner. Content shared to a Study Pod becomes available according to that pod’s membership and permissions. Public note links are accessible only after the owner creates them."] },
    { title: "Your choices", body: ["You can edit your study profile, manage appearance and notification preferences, export eligible notes, delete your own notes, and contact support about your account or data."] },
    { title: "Contact", body: ["Questions about privacy can be sent to shadowgaardin@gmail.com."] },
  ] },
  terms: { title: "Terms of Service", intro: "The basic rules for using Study Notes responsibly.", sections: [
    { title: "Using the service", body: ["Use Study Notes for lawful academic and collaborative purposes. You are responsible for content you upload or share and for having permission to record or distribute it."] },
    { title: "Accounts and access", body: ["Keep your Google account secure. Do not attempt to access another student’s private content, bypass pod permissions, disrupt the service or misuse AI features."] },
    { title: "Plans and billing", body: ["Available features and limits depend on the selected plan. Paid-plan activation follows verified payment. Prices and durations are shown before checkout."] },
    { title: "Study content and AI", body: ["AI-generated transcripts, summaries, flashcards and quizzes can contain mistakes. Review important academic material rather than relying on generated output without checking it."] },
    { title: "Questions", body: ["Questions about these terms can be sent to shadowgaardin@gmail.com."] },
  ] },
  "data-privacy": { title: "Your Data & Privacy", intro: "A practical guide to the information in your Study Notes account.", sections: [
    { title: "Private lectures and notes", body: ["Personal recordings and notes are private by default. You decide when to share a note with a pod or create a share link."] },
    { title: "Study profile", body: ["Department, program, level and interests are optional. You can skip onboarding, edit these details in Settings, or leave them empty."] },
    { title: "Exports and deletion", body: ["Use your Library to export supported note formats or delete your own notes. Deleted content cannot be restored from the app."] },
    { title: "Pod content", body: ["Pod members can access content shared within that pod according to its roles and rules. Leaving a pod does not automatically erase messages or materials you already contributed."] },
    { title: "Account data requests", body: ["For access, correction or account-deletion help, contact shadowgaardin@gmail.com."] },
  ] },
};

export function LegalDocument({ kind }: { kind: LegalKind }) {
  const content = CONTENT[kind];
  return <div className="min-h-screen bg-background px-4 py-5 sm:px-8"><header className="mx-auto flex max-w-3xl items-center justify-between"><StudyNotesBrand /><Link to="/" className="flex min-h-11 items-center gap-2 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="size-4" />Back home</Link></header><main className="mx-auto max-w-3xl py-10"><div className="flex items-center gap-3"><span className="icon-chip size-11">{kind === "data-privacy" ? <Database className="size-5" /> : <ShieldCheck className="size-5" />}</span><p className="text-xs font-semibold uppercase text-brand-sky">Study Notes · Legal & data</p></div><h1 className="mt-5 text-3xl font-bold sm:text-4xl">{content.title}</h1><p className="mt-3 text-muted-foreground">{content.intro}</p><p className="mt-2 text-xs text-muted-foreground">Last updated: December 1, 2026</p><div className="mt-8 space-y-4">{content.sections.map((section, index) => <section key={section.title} className="rounded-2xl bg-card/60 p-5 shadow-card"><h2 className="font-semibold">{index + 1}. {section.title}</h2>{section.body.map((paragraph) => <p key={paragraph} className="mt-3 text-sm leading-7 text-muted-foreground">{paragraph}</p>)}</section>)}</div><p className="mt-8 text-xs leading-5 text-muted-foreground">This page provides product information and should be reviewed by the service operator before relying on it as legal advice.</p></main></div>;
}
