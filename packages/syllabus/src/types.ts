// What the parser returns. Array order is file order; the importer turns it into sort_order.

export type Tier = "core" | "adv";

export interface ParsedTopic {
  /** Stable identity: slug of the title, or a `{#custom-id}` override (IMP-7). */
  slug: string;
  /** Without the tier tag, bold markers and `{#custom-id}`. */
  title: string;
  tier: Tier;
}

export interface ParsedSection {
  /** "2.2", or "6.0" for a module without `###` headings (IMP-2). */
  number: string;
  title: string;
  topics: ParsedTopic[];
}

export interface ParsedDoneWhenItem {
  slug: string;
  text: string;
}

export interface ParsedModule {
  number: number;
  title: string;
  sections: ParsedSection[];
  doneWhen: ParsedDoneWhenItem[];
}

export interface ParsedSyllabus {
  modules: ParsedModule[];
}
