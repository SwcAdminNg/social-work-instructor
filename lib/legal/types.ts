/**
 * Legal documents as data. Strings may hold [label](href) links; plain email
 * addresses are linked when rendered.
 */
export type LegalBlock =
  | string
  | { list: string[]; ordered?: boolean }
  | { table: { head?: string[]; rows: string[][] } };

export type LegalDocSection = { id: string; title: string; blocks: LegalBlock[] };

export type LegalPart = {
  id: string;
  /** Shown above the title, such as "Schedule One". */
  label?: string;
  title: string;
  intro: LegalBlock[];
  sections: LegalDocSection[];
};

export type LegalDoc = {
  /** Bump both dates whenever the wording changes. */
  updated: string;
  updatedIso: string;
  title: string;
  parts: LegalPart[];
};
