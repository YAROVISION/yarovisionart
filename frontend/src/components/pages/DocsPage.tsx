import { useEffect, useMemo, useState, type MouseEvent } from "react";
import { BookOpen, Search } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useLocation, useSearch } from "wouter";
import { ROUTE_APP_DOCS } from "@/app-routes";
import { StreamMarkdown } from "@/components/copilot/StreamMarkdown";
import { PageHeader } from "@/components/shared/page-shell/PageHeader";
import { PageShell } from "@/components/shared/page-shell/PageShell";
import { useReturnTo } from "@/components/shared/page-shell/return-to";
import { Button } from "@/components/ui/button";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import docsEn from "@/data/docs-en.json";
import docsUk from "@/data/docs-uk.json";

interface DocEntry {
  slug: string;
  title: string;
  content: string;
}

type DocLang = "uk" | "en";

const DOCS_BY_LANG: Record<DocLang, DocEntry[]> = {
  uk: docsUk as DocEntry[],
  en: docsEn as DocEntry[],
};

const DOC_GROUPS: { id: string; labels: Record<DocLang, string>; slugs: string[] }[] = [
  { id: "overview", labels: { uk: "Огляд", en: "Overview" }, slugs: ["index"] },
  {
    id: "guide",
    labels: { uk: "Посібник користувача", en: "User Guide" },
    slugs: [
      "guide/getting-started",
      "guide/providers",
      "guide/agent-engines",
      "guide/workflows",
      "guide/market",
      "guide/comfyui",
      "guide/asset-storage",
      "guide/files-and-trash",
      "guide/jianying-export",
      "guide/upgrade-1.0",
      "guide/faq",
    ],
  },
  {
    id: "ops",
    labels: { uk: "Експлуатація", en: "Operations" },
    slugs: ["ops/deployment", "ops/migrate-to-postgres"],
  },
  {
    id: "dev",
    labels: { uk: "Для розробників", en: "Developer" },
    slugs: ["dev/architecture", "dev/contributing"],
  },
];

const UI_TEXT: Record<DocLang, { searchPlaceholder: string; searchAria: string; emptySearch: string }> = {
  uk: {
    searchPlaceholder: "Пошук у документації...",
    searchAria: "Пошук у документації",
    emptySearch: "Нічого не знайдено.",
  },
  en: {
    searchPlaceholder: "Search docs...",
    searchAria: "Search documentation",
    emptySearch: "No matching documentation pages.",
  },
};

function parseInternalDocSlug(href: string, knownSlugs: Set<string>): string | null {
  let path = href;
  if (path.startsWith("https://docs.arc-reel.com/en/")) {
    path = path.slice("https://docs.arc-reel.com/en/".length);
  } else if (path.startsWith("/en/")) {
    path = path.slice("/en/".length);
  } else {
    return null;
  }
  const clean = path.split("#")[0].split("?")[0].replace(/\/+$/, "");
  const slug = clean === "" ? "index" : clean;
  return knownSlugs.has(slug) ? slug : null;
}

export function DocsPage() {
  const { t, i18n } = useTranslation("common");
  const goBack = useReturnTo();
  const search = useSearch();
  const [, setLocation] = useLocation();
  const [query, setQuery] = useState("");
  const [docLang, setDocLang] = useState<DocLang>(() => (i18n.language === "en" ? "en" : "uk"));

  const entries = DOCS_BY_LANG[docLang];
  const docBySlug = useMemo(() => new Map(entries.map((doc) => [doc.slug, doc])), [entries]);
  const knownSlugs = useMemo(() => new Set(entries.map((doc) => doc.slug)), [entries]);

  const activeSlug = useMemo(() => {
    const param = new URLSearchParams(search).get("doc");
    return param && docBySlug.has(param) ? param : "index";
  }, [search, docBySlug]);

  const activeDoc = docBySlug.get(activeSlug) ?? entries[0];

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [activeSlug, docLang]);

  const selectDoc = (slug: string) => {
    setLocation(slug === "index" ? `~${ROUTE_APP_DOCS}` : `~${ROUTE_APP_DOCS}?doc=${encodeURIComponent(slug)}`);
  };

  const handleContentClick = (event: MouseEvent<HTMLDivElement>) => {
    const anchor = (event.target as HTMLElement | null)?.closest("a");
    if (!anchor) return;
    const href = anchor.getAttribute("href");
    if (!href) return;
    const targetSlug = parseInternalDocSlug(href, knownSlugs);
    if (targetSlug) {
      event.preventDefault();
      selectDoc(targetSlug);
    }
  };

  const normalizedQuery = query.trim().toLowerCase();
  const filteredGroups = useMemo(() => {
    return DOC_GROUPS.map((group) => ({
      id: group.id,
      label: group.labels[docLang],
      items: group.slugs
        .map((slug) => docBySlug.get(slug))
        .filter((doc): doc is DocEntry => {
          if (!doc) return false;
          if (!normalizedQuery) return true;
          return (
            doc.title.toLowerCase().includes(normalizedQuery) ||
            doc.content.toLowerCase().includes(normalizedQuery)
          );
        }),
    })).filter((group) => group.items.length > 0);
  }, [docLang, docBySlug, normalizedQuery]);

  const ui = UI_TEXT[docLang];

  const langSwitcher = (
    <div role="group" aria-label="Documentation language" className="inline-flex items-center rounded-md border border-border p-0.5">
      <Button
        type="button"
        size="xs"
        variant={docLang === "uk" ? "secondary" : "ghost"}
        aria-pressed={docLang === "uk"}
        onClick={() => setDocLang("uk")}
      >
        Українська
      </Button>
      <Button
        type="button"
        size="xs"
        variant={docLang === "en" ? "secondary" : "ghost"}
        aria-pressed={docLang === "en"}
        onClick={() => setDocLang("en")}
      >
        English
      </Button>
    </div>
  );

  const sidebar = (
    <aside className="hidden w-64 shrink-0 overflow-y-auto border-r border-border p-3 md:flex md:flex-col md:gap-3">
      <InputGroup className="h-8">
        <InputGroupAddon>
          <Search aria-hidden />
        </InputGroupAddon>
        <InputGroupInput
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={ui.searchPlaceholder}
          aria-label={ui.searchAria}
          className="text-xs"
        />
      </InputGroup>

      <nav aria-label={t("documentation")} className="flex flex-col gap-3">
        {filteredGroups.map((group) => (
          <div key={group.id} className="flex flex-col gap-0.5">
            <div className="px-2 py-1 text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
              {group.label}
            </div>
            {group.items.map((doc) => {
              const isActive = doc.slug === activeDoc.slug;
              return (
                <button
                  key={doc.slug}
                  type="button"
                  onClick={() => selectDoc(doc.slug)}
                  aria-current={isActive ? "page" : undefined}
                  className={`flex items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm transition-colors ${
                    isActive
                      ? "bg-muted font-medium text-foreground"
                      : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
                  }`}
                >
                  <BookOpen className="size-3.5 shrink-0" aria-hidden />
                  <span className="truncate">{doc.title}</span>
                </button>
              );
            })}
          </div>
        ))}
        {filteredGroups.length === 0 && (
          <p className="px-2 py-1 text-xs text-muted-foreground">{ui.emptySearch}</p>
        )}
      </nav>
    </aside>
  );

  return (
    <PageShell
      header={<PageHeader back={{ label: t("back"), onClick: goBack }} title={t("documentation")} actions={langSwitcher} />}
      sidebar={sidebar}
      tier="constrained"
    >
      <article onClick={handleContentClick} className="prose-sm max-w-prose min-w-0 text-foreground">
        <StreamMarkdown content={activeDoc.content} />
      </article>
    </PageShell>
  );
}
