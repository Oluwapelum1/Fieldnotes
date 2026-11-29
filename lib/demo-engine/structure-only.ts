// lib/demo-engine/structure-only.ts — Pure structure-only pass for visitor-pasted custom text (Honesty Rule 3.1)

export interface StructureOnlyResult {
  isScriptedFallback: true;
  honestNotice: string;
  lineCount: number;
  wordCount: number;
  charCount: number;
  lines: Array<{
    id: string;
    index: number;
    text: string;
    highlighted: boolean;
  }>;
  placeholderSteps: Array<{
    id: string;
    label: string;
    detail: string;
  }>;
  placeholderChips: Array<{
    label: string;
    type: 'sourced' | 'inferred' | 'unknown';
    description: string;
  }>;
}

/** Localizable copy (messages/*.json → ui.structure). English is the default. */
export interface StructureOnlyCopy {
  notice: string;
  countLabel: string;
  countDetail: string;
  boundaryLabel: string;
  boundaryMany: string;
  boundaryOne: string;
  previewLabel: string;
  previewDetail: string;
  chipLine: string;
  chipLineDesc: string;
  chipInferred: string;
  chipInferredDesc: string;
  chipCheck: string;
  chipCheckDesc: string;
}

export const HONEST_CUSTOM_INPUT_NOTICE =
  "This demo is scripted, so it can't read your text. Here is what the live product would show: steps, sources and anything it is unsure about.";

export const DEFAULT_STRUCTURE_COPY: StructureOnlyCopy = {
  notice: HONEST_CUSTOM_INPUT_NOTICE,
  countLabel: 'Count structure',
  countDetail: '{lines} lines, {words} words measured locally',
  boundaryLabel: 'Boundary markers',
  boundaryMany: 'Highlighted line 1 and line {last}',
  boundaryOne: 'Highlighted line 1',
  previewLabel: 'Live product preview',
  previewDetail: 'Placeholder cards showing how steps, source chips and caveats appear',
  chipLine: 'line 1',
  chipLineDesc: 'Example sourced chip pointing to your opening line',
  chipInferred: 'inferred',
  chipInferredDesc: 'Example inferred badge when two lines are combined',
  chipCheck: 'check',
  chipCheckDesc: 'Example red-pencil caveat when a number or date needs checking',
};

function fillTokens(template: string, values: Record<string, number>): string {
  return template.replace(/\{(\w+)\}/g, (m, k: string) => (k in values ? String(values[k]) : m));
}

/** Hard cap so a huge paste can never freeze the main thread (counts stay exact up to this size). */
export const MAX_CUSTOM_INPUT_CHARS = 20000;

/**
 * Pure function that performs a strictly structural pass on visitor-supplied text.
 * Counts lines and words, highlights the first and last non-empty lines, and returns
 * structural placeholder steps and chips without ever pretending to analyse content.
 *
 * The second argument is either a custom notice string (legacy) or a full localized copy object.
 */
export function runStructureOnlyPass(
  rawText: string,
  copyOrNotice?: string | Partial<StructureOnlyCopy>
): StructureOnlyResult {
  const copy: StructureOnlyCopy =
    typeof copyOrNotice === 'string'
      ? { ...DEFAULT_STRUCTURE_COPY, notice: copyOrNotice }
      : { ...DEFAULT_STRUCTURE_COPY, ...(copyOrNotice ?? {}) };

  const trimmed = rawText.slice(0, MAX_CUSTOM_INPUT_CHARS).trim();
  const rawLines = trimmed.length > 0 ? trimmed.split(/\r?\n/) : [];
  const nonEmptyLines = rawLines
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  const words =
    trimmed.length > 0 ? trimmed.split(/\s+/).filter((w) => w.length > 0) : [];

  const lineCount = nonEmptyLines.length;
  const wordCount = words.length;
  const charCount = trimmed.length;

  const lines = nonEmptyLines.slice(0, 200).map((text, index) => ({
    id: `custom-line-${index + 1}`,
    index,
    text,
    highlighted: index === 0 || (lineCount > 1 && index === lineCount - 1),
  }));

  return {
    isScriptedFallback: true,
    honestNotice: copy.notice,
    lineCount,
    wordCount,
    charCount,
    lines,
    placeholderSteps: [
      {
        id: 'struct-s1',
        label: copy.countLabel,
        detail: fillTokens(copy.countDetail, { lines: lineCount, words: wordCount }),
      },
      {
        id: 'struct-s2',
        label: copy.boundaryLabel,
        detail: lineCount > 1 ? fillTokens(copy.boundaryMany, { last: lineCount }) : copy.boundaryOne,
      },
      {
        id: 'struct-s3',
        label: copy.previewLabel,
        detail: copy.previewDetail,
      },
    ],
    placeholderChips: [
      { label: copy.chipLine, type: 'sourced', description: copy.chipLineDesc },
      { label: copy.chipInferred, type: 'inferred', description: copy.chipInferredDesc },
      { label: copy.chipCheck, type: 'unknown', description: copy.chipCheckDesc },
    ],
  };
}
