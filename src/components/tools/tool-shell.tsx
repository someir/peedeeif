import type { ReactNode } from "react";

import type { Tool } from "@/types/tool";

export function ToolShell({
  tool,
  children,
}: {
  tool: Tool;
  children?: ReactNode;
}) {
  return (
    <main className="mx-auto flex w-full max-w-[960px] flex-col gap-6 px-4 py-10">
      <header className="flex flex-col gap-3">
        <h1 className="text-2xl font-semibold tracking-tight">{tool.name}</h1>
        <p className="max-w-prose text-base">{tool.description}</p>
        <p className="w-fit rounded-full bg-muted px-3 py-1 text-sm font-medium text-foreground">
          Processed on your device
        </p>
      </header>
      {tool.ready ? (
        children
      ) : (
        <p className="w-fit rounded-full bg-accent px-3 py-1 text-sm font-medium text-accent-foreground">
          Coming next
        </p>
      )}
      <section aria-labelledby="how-it-works" className="flex flex-col gap-2">
        <h2 id="how-it-works" className="text-lg font-semibold">
          How it works
        </h2>
        <ol className="list-decimal space-y-1 pl-5 text-base">
          {tool.howItWorks.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </section>
      <section aria-labelledby="faq" className="flex flex-col gap-3">
        <h2 id="faq" className="text-lg font-semibold">
          Questions
        </h2>
        {tool.faq.map((item) => (
          <details key={item.question} className="rounded-lg border border-border px-3 py-2">
            <summary className="min-h-11 cursor-pointer py-2 font-medium">{item.question}</summary>
            <p className="pb-2 text-base">{item.answer}</p>
          </details>
        ))}
      </section>
    </main>
  );
}
