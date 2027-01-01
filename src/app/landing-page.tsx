"use client";
import { useQuery } from "@tanstack/react-query";
import Image from "next/image";
import Link from "next/link";
import { ThemeToggle } from "~/components/ThemeToggle";
import { supabase } from "~/lib/supabase";
import { ArrowRight, Github } from "lucide-react";
import { SQLPreview } from "~/components/erd/SQLPreview";

const DEMO_TABLES = [
  { name: "users", columns: [["id", "uuid", "PK"], ["email", "text"], ["name", "text"]] },
  { name: "posts", columns: [["id", "uuid", "PK"], ["user_id", "uuid", "FK"], ["title", "text"]] },
  { name: "comments", columns: [["id", "uuid", "PK"], ["post_id", "uuid", "FK"], ["body", "text"]] },
];

const WORKFLOW = [
  { title: "Model your tables", description: "Define columns, PostgreSQL types, and constraints on the canvas." },
  { title: "Connect relationships", description: "Link tables and set cardinality to see how your data fits together." },
  { title: "Export PostgreSQL", description: "Review the generated DDL, then copy it or download a SQL file." },
];

const EXAMPLE_SQL = `CREATE TABLE "users" (
  "id" UUID PRIMARY KEY,
  "email" TEXT NOT NULL UNIQUE
);

CREATE TABLE "posts" (
  "id" UUID PRIMARY KEY,
  "user_id" UUID NOT NULL,
  "title" TEXT NOT NULL,
  FOREIGN KEY ("user_id") REFERENCES "users" ("id")
);`;

function MiniERD() {
  return (
    <div className="relative bg-background p-3 sm:p-8">
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-35"
        style={{
          backgroundImage: "radial-gradient(var(--muted-foreground) .75px, transparent .75px)",
          backgroundSize: "18px 18px",
        }}
      />
      <div className="relative grid grid-cols-2 gap-4 text-[10px] sm:gap-8 sm:text-xs">
        {DEMO_TABLES.map((table) => (
          <div
            key={table.name}
            className={
              table.name === "users" ? "relative min-w-0" :
              table.name === "posts" ? "relative min-w-0 before:absolute before:top-1/2 before:right-full before:w-4 before:border-t before:border-dashed before:border-primary sm:before:w-8" :
              "relative col-start-2 min-w-0 before:absolute before:bottom-full before:left-1/2 before:h-4 before:border-l before:border-dashed before:border-primary sm:before:h-8"
            }
          >
            <div className="overflow-hidden rounded-lg border border-border bg-card font-mono shadow-sm">
              <div className="flex items-center gap-2 border-b border-border bg-accent px-2 py-2.5 font-semibold sm:px-4">
                <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-primary" />
                {table.name}
              </div>
              {table.columns.map(([name, type, key]) => (
                <div key={name} className="flex items-center gap-1 border-b border-border/70 px-2 py-2 last:border-0 sm:gap-2 sm:px-4">
                  <span className="w-[2ch] shrink-0 font-semibold text-primary">{key}</span>
                  <span className="min-w-0 flex-1 truncate">{name}</span>
                  <span className="shrink-0 text-muted-foreground">{type}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function LandingPage() {
  const { data: user } = useQuery({
    queryKey: ["fetch-user"],
    queryFn: async () => {
      const { data } = await supabase.auth.getUser();
      return data.user;
    },
  });
  const startPath = user ? "/app" : "/auth";

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border">
        <nav aria-label="Main navigation" className="mx-auto flex h-[4.25rem] max-w-[90rem] items-center justify-between gap-4 px-5 sm:px-10">
          <Link href="/" className="flex items-center gap-2.5 text-lg font-semibold tracking-tight">
            <Image src="/logo.jpg" alt="" width={28} height={28} className="rounded-md" />
            Ember
          </Link>
          <div className="flex items-center gap-2 sm:gap-5">
            <a href="#how-it-works" className="hidden text-sm text-muted-foreground hover:text-foreground sm:inline">
              Workflow
            </a>
            <a
              href="https://github.com/winnerx0/ember"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Ember on GitHub"
              className="hidden items-center gap-2 text-sm text-muted-foreground hover:text-foreground sm:flex"
            >
              <Github size={17} aria-hidden="true" /> GitHub
            </a>
            <ThemeToggle />
            <Link href={startPath} className="rounded-md border border-border px-3 py-2 text-sm font-medium hover:bg-accent">
              {user ? "Projects" : "Sign in"}
            </Link>
          </div>
        </nav>
      </header>

      <main>
        <section className="mx-auto grid max-w-[90rem] items-center gap-12 px-5 pb-16 pt-15 sm:px-10 sm:pb-24 sm:pt-24 lg:grid-cols-[.86fr_1.14fr] lg:gap-14 xl:py-28">
          <div className="min-w-0">
            <p className="mb-6 flex items-center gap-2.5 font-mono text-xs tracking-wide text-muted-foreground">
              <span aria-hidden="true" className="h-px w-6 bg-primary" />
              PostgreSQL schema designer
            </p>
            <h1 className="max-w-xl text-[clamp(3rem,6.7vw,6.55rem)] font-semibold leading-[.93] tracking-[-.075em]">
              Design your <span className="text-primary">database visually.</span>
            </h1>
            <p className="mt-6 max-w-md text-base leading-relaxed text-muted-foreground sm:text-lg">
              Map tables and relationships on one canvas. Export your schema as PostgreSQL when it’s ready.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href={startPath} className="inline-flex min-h-11 items-center gap-3 rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground hover:opacity-90">
                {user ? "Open workspace" : "Start designing"}
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
              <a href="#how-it-works" className="inline-flex min-h-11 items-center rounded-md px-3 text-sm font-medium text-muted-foreground hover:bg-accent hover:text-foreground">
                See the workflow
              </a>
            </div>
          </div>

          <figure className="min-w-0 overflow-hidden rounded-xl border border-border bg-card shadow-[0_28px_78px_-44px_rgba(37,22,15,.6)]">
            <figcaption className="flex min-h-11 flex-wrap items-center justify-between gap-1 border-b border-border px-3 py-2 font-mono text-[11px] text-muted-foreground sm:px-4">
              <span>blog_schema</span><span>3 tables · 2 relationships</span>
            </figcaption>
            <MiniERD />
          </figure>
        </section>

        <section id="how-it-works" className="border-y border-border bg-card">
          <div className="mx-auto max-w-[90rem] px-5 py-13 sm:px-10 sm:py-20">
            <h2 className="mb-9 text-3xl font-semibold tracking-tight sm:text-4xl">From model to SQL</h2>
            <div className="grid divide-y divide-border border-y border-border sm:grid-cols-3 sm:divide-x sm:divide-y-0">
              {WORKFLOW.map(step => (
                <article key={step.title} className="py-6 sm:px-6 sm:first:pl-0">
                  <h3 className="mb-2 text-lg font-semibold tracking-tight">{step.title}</h3>
                  <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">{step.description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto grid max-w-[90rem] items-center gap-8 px-5 py-14 sm:px-10 sm:py-22 lg:grid-cols-[.78fr_1.22fr] lg:gap-20">
          <div>
            <h2 className="max-w-md text-3xl font-semibold leading-tight tracking-tight sm:text-5xl">Take your schema with you.</h2>
            <p className="mt-4 max-w-md text-base leading-relaxed text-muted-foreground">
              Export tables and foreign key constraints as readable SQL. Copy the statements or download the file for your PostgreSQL workflow.
            </p>
          </div>
          <figure className="min-w-0 overflow-hidden rounded-xl border border-border bg-card">
            <figcaption className="border-b border-border px-4 py-3 font-mono text-xs text-muted-foreground">schema.sql</figcaption>
            <div className="overflow-x-auto p-4 sm:p-6">
              <SQLPreview sql={EXAMPLE_SQL} />
            </div>
          </figure>
        </section>
      </main>

      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-[90rem] flex-wrap items-center justify-between gap-3 px-5 py-6 text-sm text-muted-foreground sm:px-10">
          <Link href="/" className="font-semibold text-foreground">Ember</Link>
          <a className="inline-flex items-center gap-2 hover:text-foreground" href="https://github.com/winnerx0/ember" target="_blank" rel="noopener noreferrer">
            <Github size={16} aria-hidden="true" /> GitHub
          </a>
        </div>
      </footer>
    </div>
  );
}
