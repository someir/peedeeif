import { ToolCard } from "@/components/tools/tool-card";
import { GROUP_LABELS, GROUP_ORDER, toolsInGroup } from "@/lib/constants";

export default function HomePage() {
  return (
    <main className="mx-auto flex w-full max-w-[960px] flex-col gap-8 px-4 py-10">
      <section className="max-w-2xl">
        <h1 className="text-3xl font-semibold tracking-tight text-foreground">
          PDF jobs, done in the browser
        </h1>
        <p className="mt-3 text-base text-muted-foreground">
          Organize, edit, convert or compress a file on your device. Sign in
          if you want a copy in your own GitHub repository.
        </p>
      </section>
      <div id="tools" className="flex flex-col gap-8">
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
    </main>
  );
}
