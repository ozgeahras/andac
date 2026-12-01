/** What every andaç carries: the day its failure happened and what broke. */
export interface AndacMeta {
  /** The incident's date, not the commit's: "2026-11-30" or "30 November 2026". */
  born: string;
  /** What broke, the measured number, why. */
  story: string;
}

export declare class AndacError extends Error {
  constructor(meta: AndacMeta, message: string, options?: { cause?: unknown });
  readonly born: string;
  readonly story: string;
}

/** Throws a TypeError for an andaç without a real date or without a story; returns the date. */
export declare function checkMeta(meta: AndacMeta): Date;

/** Wraps a check so its failure message starts with the story (sync or async). */
export declare function withStory<F extends (...args: any[]) => any>(meta: AndacMeta, check: F): F;

/** A count that may only fall. Throws above the ceiling, and (strict, the default) below it too. */
export declare function ratchet(meta: AndacMeta, counts: { actual: number; ceiling: number; strict?: boolean }): number;

/** A known gap shown grey until `until`, red after it. */
export declare function quiet(meta: AndacMeta, period: { until: string; today?: Date }): { quiet: true; daysLeft: number };

export declare function findDates(text: string): { date: Date; text: string; index: number }[];
export declare function findDate(text: string): Date | null;
export declare function isoDay(date: Date): string;
export declare function readStory(
  text: string,
  options?: { minWords?: number; requireNumber?: boolean; today?: Date },
): { date: Date | null; words: number; hasNumber: boolean; problems: string[] };
