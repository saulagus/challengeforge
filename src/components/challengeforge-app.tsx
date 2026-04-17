"use client";

import { type ReactNode, useMemo, useState } from "react";

import { challengeToMarkdown } from "@/lib/export/markdown";
import {
  categories,
  challengeSchema,
  difficultyLevels,
  timeboxes,
  type Challenge,
  type ChallengeFilters,
  type ChallengeSection,
  type GenerationSource,
} from "@/lib/schema/challenge";
import {
  readHistory,
  removeFromHistory,
  saveToHistory,
} from "@/lib/storage/history";

type ApiResponse = {
  challenge?: Challenge;
  generationSource?: GenerationSource;
  warning?: string;
  error?: {
    code: string;
    message: string;
  };
};

type ThemeName = "cyan" | "purple" | "dark";

type ThemeClasses = {
  page: string;
  header: string;
  headerTitle: string;
  headerText: string;
  panel: string;
  heading: string;
  primaryButton: string;
  secondaryButton: string;
  emptyState: string;
  card: string;
  cardTitle: string;
  text: string;
  subheading: string;
  selectLabel: string;
  selectInput: string;
  removeButton: string;
};

const themeOptions: ThemeName[] = ["cyan", "purple", "dark"];
const THEME_STORAGE_KEY = "challengeforge-theme-v1";

const themeClasses: Record<ThemeName, ThemeClasses> = {
  cyan: {
    page: "bg-gradient-to-b from-cyan-100 to-white",
    header: "rounded-2xl border border-cyan-200 bg-cyan-50 p-6 shadow-sm",
    headerTitle: "text-cyan-950",
    headerText: "text-cyan-800",
    panel: "rounded-2xl border border-cyan-200 bg-white p-4 shadow-sm",
    heading: "text-cyan-950",
    primaryButton:
      "h-11 rounded-lg bg-cyan-700 px-4 font-semibold text-white transition hover:bg-cyan-600 disabled:cursor-not-allowed disabled:bg-cyan-300",
    secondaryButton:
      "rounded-md border border-cyan-300 px-3 py-1.5 text-sm font-medium text-cyan-900 transition hover:bg-cyan-50 disabled:cursor-not-allowed disabled:opacity-50",
    emptyState:
      "rounded-2xl border border-dashed border-cyan-300 bg-cyan-50 p-8 text-center text-cyan-800",
    card: "rounded-2xl border border-cyan-200 bg-white p-5 shadow-sm",
    cardTitle: "text-cyan-950",
    text: "text-cyan-900",
    subheading: "text-cyan-950",
    selectLabel: "text-cyan-900",
    selectInput:
      "h-11 w-full rounded-lg border border-cyan-300 bg-white px-3 text-sm text-cyan-950 outline-none ring-cyan-200 transition focus:ring-2",
    removeButton: "mt-2 text-xs font-medium text-orange-700 hover:text-orange-600",
  },
  purple: {
    page: "bg-gradient-to-b from-violet-100 to-white",
    header: "rounded-2xl border border-violet-200 bg-violet-50 p-6 shadow-sm",
    headerTitle: "text-violet-950",
    headerText: "text-violet-800",
    panel: "rounded-2xl border border-violet-200 bg-white p-4 shadow-sm",
    heading: "text-violet-950",
    primaryButton:
      "h-11 rounded-lg bg-violet-700 px-4 font-semibold text-white transition hover:bg-violet-600 disabled:cursor-not-allowed disabled:bg-violet-300",
    secondaryButton:
      "rounded-md border border-violet-300 px-3 py-1.5 text-sm font-medium text-violet-900 transition hover:bg-violet-50 disabled:cursor-not-allowed disabled:opacity-50",
    emptyState:
      "rounded-2xl border border-dashed border-violet-300 bg-violet-50 p-8 text-center text-violet-800",
    card: "rounded-2xl border border-violet-200 bg-white p-5 shadow-sm",
    cardTitle: "text-violet-950",
    text: "text-violet-900",
    subheading: "text-violet-950",
    selectLabel: "text-violet-900",
    selectInput:
      "h-11 w-full rounded-lg border border-violet-300 bg-white px-3 text-sm text-violet-950 outline-none ring-violet-200 transition focus:ring-2",
    removeButton: "mt-2 text-xs font-medium text-amber-700 hover:text-amber-600",
  },
  dark: {
    page: "bg-gradient-to-b from-slate-900 to-slate-950",
    header: "rounded-2xl border border-slate-700 bg-slate-900 p-6 shadow-sm",
    headerTitle: "text-slate-100",
    headerText: "text-slate-300",
    panel: "rounded-2xl border border-slate-700 bg-slate-900 p-4 shadow-sm",
    heading: "text-slate-100",
    primaryButton:
      "h-11 rounded-lg bg-teal-500 px-4 font-semibold text-slate-950 transition hover:bg-teal-400 disabled:cursor-not-allowed disabled:bg-teal-700",
    secondaryButton:
      "rounded-md border border-slate-600 px-3 py-1.5 text-sm font-medium text-slate-100 transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50",
    emptyState:
      "rounded-2xl border border-dashed border-slate-600 bg-slate-900 p-8 text-center text-slate-300",
    card: "rounded-2xl border border-slate-700 bg-slate-900 p-5 shadow-sm",
    cardTitle: "text-slate-100",
    text: "text-slate-200",
    subheading: "text-slate-100",
    selectLabel: "text-slate-200",
    selectInput:
      "h-11 w-full rounded-lg border border-slate-600 bg-slate-800 px-3 text-sm text-slate-100 outline-none ring-slate-500 transition focus:ring-2",
    removeButton: "mt-2 text-xs font-medium text-rose-400 hover:text-rose-300",
  },
};

const sectionLabels: Record<ChallengeSection, string> = {
  problem: "Problem",
  constraints: "Constraints",
  rubric: "Rubric",
  mvpChecklist: "MVP Checklist",
  architectureBlueprint: "Architecture Blueprint",
  stretchGoals: "Stretch Goals",
};

const initialFilters: ChallengeFilters = {
  category: "ai",
  difficulty: "beginner",
  timebox: "24h",
};

export function ChallengeForgeApp() {
  const [filters, setFilters] = useState<ChallengeFilters>(initialFilters);
  const [challenge, setChallenge] = useState<Challenge | null>(null);
  const [history, setHistory] = useState<Challenge[]>(() => readHistory());
  const [isGenerating, setIsGenerating] = useState(false);
  const [busySection, setBusySection] = useState<ChallengeSection | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [theme, setTheme] = useState<ThemeName>(() => readStoredTheme());

  const hasChallenge = useMemo(() => challenge !== null, [challenge]);
  const activeChallenge = challenge;
  const classes = themeClasses[theme];

  function updateTheme(nextTheme: ThemeName) {
    setTheme(nextTheme);
    if (typeof window !== "undefined") {
      window.localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
    }
  }

  async function requestChallenge(
    payload: object,
  ): Promise<{ challenge: Challenge; warning?: string } | null> {
    setError(null);
    const response = await fetch("/api/challenges", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = (await response.json()) as ApiResponse;
    if (!response.ok || !data.challenge) {
      setError(data.error?.message ?? "Generation failed. Try again.");
      return null;
    }

    const parsed = challengeSchema.safeParse(data.challenge);
    if (!parsed.success) {
      setError("The generated challenge did not pass schema validation.");
      return null;
    }

    return { challenge: parsed.data, warning: data.warning };
  }

  async function generateChallenge() {
    setIsGenerating(true);
    try {
      const generated = await requestChallenge({ filters });
      if (!generated) {
        return;
      }
      setNotice(generated.warning ?? null);
      setChallenge(generated.challenge);
      setHistory(saveToHistory(generated.challenge));
    } finally {
      setIsGenerating(false);
    }
  }

  async function regenerateChallengeSection(section: ChallengeSection) {
    if (!challenge) {
      return;
    }

    setBusySection(section);
    try {
      const generated = await requestChallenge({
        filters,
        section,
        currentChallenge: challenge,
      });

      if (!generated) {
        return;
      }

      setNotice(generated.warning ?? null);
      setChallenge(generated.challenge);
      setHistory(saveToHistory(generated.challenge));
    } finally {
      setBusySection(null);
    }
  }

  function exportMarkdown() {
    if (!challenge) {
      return;
    }

    const content = challengeToMarkdown(challenge);
    const file = new Blob([content], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(file);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${challenge.problem.title.toLowerCase().replaceAll(" ", "-")}.md`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  async function copyMarkdown() {
    if (!challenge) {
      return;
    }
    await navigator.clipboard.writeText(challengeToMarkdown(challenge));
  }

  function loadFromHistory(item: Challenge) {
    setChallenge(item);
    setFilters({
      category: item.meta.category,
      difficulty: item.meta.difficulty,
      timebox: item.meta.timebox,
    });
    setError(null);
    setNotice(null);
  }

  function removeHistoryItem(challengeId: string) {
    setHistory(removeFromHistory(challengeId));
  }

  return (
    <div className={`mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8 ${classes.page}`}>
      <header className={classes.header}>
        <p className={`text-sm font-semibold uppercase tracking-wide ${classes.text}`}>
          ChallengeForge
        </p>
        <h1 className={`mt-2 text-3xl font-bold ${classes.headerTitle}`}>
          Hackathon Problem Generator
        </h1>
        <p className={`mt-2 ${classes.headerText}`}>
          Generate realistic prompts, constraints, rubrics, MVP checklists, and
          architecture blueprints for student hackathon practice.
        </p>
      </header>

      <section className={`grid gap-4 rounded-2xl p-6 shadow-sm md:grid-cols-5 md:items-end ${classes.panel}`}>
        <SelectField
          id="category"
          label="Category"
          value={filters.category}
          onChange={(value) =>
            setFilters((current) => ({
              ...current,
              category: value as ChallengeFilters["category"],
            }))
          }
          options={categories}
          classes={classes}
        />
        <SelectField
          id="difficulty"
          label="Difficulty"
          value={filters.difficulty}
          onChange={(value) =>
            setFilters((current) => ({
              ...current,
              difficulty: value as ChallengeFilters["difficulty"],
            }))
          }
          options={difficultyLevels}
          classes={classes}
        />
        <SelectField
          id="timebox"
          label="Timebox"
          value={filters.timebox}
          onChange={(value) =>
            setFilters((current) => ({
              ...current,
              timebox: value as ChallengeFilters["timebox"],
            }))
          }
          options={timeboxes}
          classes={classes}
        />
        <button
          type="button"
          onClick={generateChallenge}
          disabled={isGenerating}
          className={classes.primaryButton}
        >
          {isGenerating ? "Generating..." : "Generate Challenge"}
        </button>
        <SelectField
          id="theme"
          label="Theme"
          value={theme}
          onChange={(value) => updateTheme(value as ThemeName)}
          options={themeOptions}
          classes={classes}
        />
      </section>

      {error && (
        <p className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </p>
      )}

      {notice && (
        <p className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950">
          {notice}
        </p>
      )}

      <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
        <section className="space-y-4">
          {!activeChallenge ? (
            <div className={classes.emptyState}>
              Generate your first challenge to start practicing.
            </div>
          ) : (
            <>
              <Card
                title={activeChallenge.problem.title}
                sectionKey="problem"
                onRegenerate={regenerateChallengeSection}
                busySection={busySection}
                classes={classes}
              >
                <p className={classes.text}>{activeChallenge.problem.scenario}</p>
                <h3 className={`mt-3 font-semibold ${classes.subheading}`}>Expected Users</h3>
                <List items={activeChallenge.problem.expectedUsers} classes={classes} />
              </Card>

              <Card
                title="Constraints"
                sectionKey="constraints"
                onRegenerate={regenerateChallengeSection}
                busySection={busySection}
                classes={classes}
              >
                <SubList title="Team" items={activeChallenge.constraints.team} classes={classes} />
                <SubList title="Budget" items={activeChallenge.constraints.budget} classes={classes} />
                <SubList title="Technical" items={activeChallenge.constraints.technical} classes={classes} />
                <SubList
                  title="Compliance"
                  items={activeChallenge.constraints.compliance}
                  classes={classes}
                />
              </Card>

              <Card
                title="Judging Rubric"
                sectionKey="rubric"
                onRegenerate={regenerateChallengeSection}
                busySection={busySection}
                classes={classes}
              >
                <ul className="space-y-2">
                  {activeChallenge.rubric.map((item) => (
                    <li key={item.criterion} className="rounded-lg bg-black/5 p-3">
                      <p className={`font-semibold ${classes.subheading}`}>
                        {item.criterion} ({item.weight}%)
                      </p>
                      <p className={`text-sm ${classes.text}`}>{item.scoringGuidance}</p>
                    </li>
                  ))}
                </ul>
              </Card>

              <Card
                title="MVP Checklist"
                sectionKey="mvpChecklist"
                onRegenerate={regenerateChallengeSection}
                busySection={busySection}
                collapsible
                initiallyOpen={false}
                classes={classes}
              >
                <List items={activeChallenge.mvpChecklist} checkbox classes={classes} />
              </Card>

              <Card
                title="Architecture Blueprint"
                sectionKey="architectureBlueprint"
                onRegenerate={regenerateChallengeSection}
                busySection={busySection}
                collapsible
                initiallyOpen={false}
                classes={classes}
              >
                <SubList
                  title="Components"
                  items={activeChallenge.architectureBlueprint.components}
                  classes={classes}
                />
                <SubList
                  title="Data Flow"
                  items={activeChallenge.architectureBlueprint.dataFlow}
                  classes={classes}
                />
                <SubList
                  title="Key Integrations"
                  items={activeChallenge.architectureBlueprint.keyIntegrations}
                  classes={classes}
                />
              </Card>

              <Card
                title="Stretch Goals"
                sectionKey="stretchGoals"
                onRegenerate={regenerateChallengeSection}
                busySection={busySection}
                collapsible
                initiallyOpen={false}
                classes={classes}
              >
                <List items={activeChallenge.stretchGoals} classes={classes} />
              </Card>
            </>
          )}
        </section>

        <aside className="space-y-4">
          <section className={classes.panel}>
            <h2 className={`text-lg font-semibold ${classes.heading}`}>Actions</h2>
            <div className="mt-3 space-y-2">
              <button
                type="button"
                onClick={copyMarkdown}
                disabled={!hasChallenge}
                className={`w-full ${classes.secondaryButton}`}
              >
                Copy Markdown
              </button>
              <button
                type="button"
                onClick={exportMarkdown}
                disabled={!hasChallenge}
                className={`w-full ${classes.secondaryButton}`}
              >
                Export Markdown
              </button>
            </div>
          </section>

          <section className={classes.panel}>
            <h2 className={`text-lg font-semibold ${classes.heading}`}>Local History</h2>
            {history.length === 0 ? (
              <p className={`mt-3 text-sm ${classes.text}`}>No saved challenges yet.</p>
            ) : (
              <ul className="mt-3 space-y-2">
                {history.map((item) => (
                  <li
                    key={item.meta.id}
                    className="rounded-lg border border-current/20 p-3 text-sm"
                  >
                    <button
                      type="button"
                      onClick={() => loadFromHistory(item)}
                      className={`w-full text-left font-semibold ${classes.heading}`}
                    >
                      {item.problem.title}
                    </button>
                    <p className={`mt-1 text-xs ${classes.text}`}>
                      {item.meta.category} - {item.meta.difficulty} - {item.meta.timebox}
                    </p>
                    <button
                      type="button"
                      onClick={() => removeHistoryItem(item.meta.id)}
                      className={classes.removeButton}
                    >
                      Remove
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </aside>
      </div>
    </div>
  );
}

function readStoredTheme(): ThemeName {
  if (typeof window === "undefined") {
    return "cyan";
  }
  const rawTheme = window.localStorage.getItem(THEME_STORAGE_KEY);
  if (!rawTheme) {
    return "cyan";
  }
  return themeOptions.includes(rawTheme as ThemeName)
    ? (rawTheme as ThemeName)
    : "cyan";
}

function Card({
  title,
  sectionKey,
  onRegenerate,
  busySection,
  children,
  classes,
  collapsible = false,
  initiallyOpen = true,
}: {
  title: string;
  sectionKey: ChallengeSection;
  onRegenerate: (section: ChallengeSection) => Promise<void>;
  busySection: ChallengeSection | null;
  children: ReactNode;
  classes: ThemeClasses;
  collapsible?: boolean;
  initiallyOpen?: boolean;
}) {
  const isBusy = busySection === sectionKey;
  const [isOpen, setIsOpen] = useState(initiallyOpen);
  return (
    <article className={classes.card}>
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className={`text-xl font-semibold ${classes.cardTitle}`}>{title}</h2>
        <div className="flex items-center gap-2">
          {collapsible && (
            <button
              type="button"
              onClick={() => setIsOpen((current) => !current)}
              className={classes.secondaryButton}
            >
              {isOpen ? "Hide" : "Show"} Hints
            </button>
          )}
          <button
            type="button"
            onClick={() => onRegenerate(sectionKey)}
            disabled={isBusy}
            className={classes.secondaryButton}
          >
            {isBusy ? "Refreshing..." : `Regenerate ${sectionLabels[sectionKey]}`}
          </button>
        </div>
      </div>
      {isOpen ? (
        <div className="space-y-3">{children}</div>
      ) : (
        <p className={`text-sm ${classes.text}`}>
          Hidden by default. Click the Show Hints button to reveal this section.
        </p>
      )}
    </article>
  );
}

function List({
  items,
  classes,
  checkbox = false,
}: {
  items: string[];
  classes: ThemeClasses;
  checkbox?: boolean;
}) {
  return (
    <ul className="space-y-1.5">
      {items.map((item) => (
        <li key={item} className={classes.text}>
          {checkbox ? `[ ] ${item}` : `- ${item}`}
        </li>
      ))}
    </ul>
  );
}

function SubList({
  title,
  items,
  classes,
}: {
  title: string;
  items: string[];
  classes: ThemeClasses;
}) {
  return (
    <div>
      <h3 className={`font-semibold ${classes.subheading}`}>{title}</h3>
      <List items={items} classes={classes} />
    </div>
  );
}

function SelectField({
  id,
  label,
  value,
  onChange,
  options,
  classes,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: readonly string[];
  classes: ThemeClasses;
}) {
  return (
    <label htmlFor={id} className="space-y-2">
      <span className={`block text-sm font-medium ${classes.selectLabel}`}>{label}</span>
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={classes.selectInput}
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </label>
  );
}
