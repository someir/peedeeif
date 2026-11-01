import Link from "next/link";

import { ToolCard } from "@/components/tools/tool-card";
import { GROUP_LABELS, GROUP_ORDER, toolsInGroup } from "@/lib/constants";

const steps = [
  "Add a PDF or a few images. Nothing is uploaded while you work.",
  "Pick the options for that tool and run it. Long jobs show progress and can be cancelled.",
  "Download the result. Sign in only if you want to save it or put it in a repository.",
];

const questions = [
  {
    question: "Does a file leave this computer?",
    answer: "A tool runs in the browser. A file is uploaded only when you choose Save or Commit, and only after you confirm.",
  },
  {
    question: "What if the PDF has a password?",
    answer: "You will see a plain message. Unlocking is not available in this version.",
  },
  {
    question: "Can I keep a copy in GitHub?",
    answer: "Yes. Connect a repository, then commit from the result. You can also pull an older version back.",
  },
];

export default function HomePage() {
  return (
    <main className="mx-auto flex w-full max-w-[960px] flex-col gap-16 px-4 py-12">
      <section className="max-w-2xl">
        <p className="text-sm font-medium text-primary">Browser PDF tools</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight text-foreground">
          Work on a PDF here, then keep it if you want
        </h1>
        <p className="mt-4 text-base text-muted-foreground">
          Twelve tools for organizing, editing, converting and compressing. The work happens on your device. GitHub is there when you want a stored copy.
        </p>
        <Link
          href="#tools"
          className="mt-6 inline-flex min-h-11 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          See the tools
        </Link>
      </section>

      <div id="tools" className="flex flex-col gap-10">
        {GROUP_ORDER.map((group) => (
          <section key={group} aria-label={GROUP_LABELS[group]} className="flex flex-col gap-3">
            <h2 className="text-lg font-semibold">{GROUP_LABELS[group]}</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              {toolsInGroup(group).map((tool) => (
                <ToolCard key={tool.id} tool={tool} />
              ))}
            </div>
          </section>
        ))}
      </div>

      <section className="flex flex-col gap-4">
        <h2 className="text-2xl font-semibold tracking-tight">How it works</h2>
        <ol className="flex flex-col gap-3">
          {steps.map((step, index) => (
            <li key={step} className="flex gap-3 text-sm">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-medium text-primary-foreground">
                {index + 1}
              </span>
              <span className="pt-3">{step}</span>
            </li>
          ))}
        </ol>
      </section>

      <section className="flex flex-col gap-3 rounded-xl bg-card p-6">
        <h2 className="text-2xl font-semibold tracking-tight">Your file stays put</h2>
        <p className="max-w-2xl text-sm text-muted-foreground">
          There is no analytics script and no third-party tracker. Processing stays in the browser. Saving or committing is a separate step, and you are asked to sign in first.
        </p>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-2xl font-semibold tracking-tight">A copy in your repository</h2>
        <p className="max-w-2xl text-sm text-muted-foreground">
          After you sign in you can connect a repository, commit a result, pull a PDF back, and open an older version. Demo mode keeps that data on this computer.
        </p>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-2xl font-semibold tracking-tight">Questions</h2>
        {questions.map((item) => (
          <div key={item.question} className="flex flex-col gap-1">
            <h3 className="text-base font-medium">{item.question}</h3>
            <p className="text-sm text-muted-foreground">{item.answer}</p>
          </div>
        ))}
      </section>
    </main>
  );
}
