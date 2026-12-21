/* Data lives in human-rights-figures.json so the build does not parse megabytes of string literals. */
import data from './human-rights-figures.json';
export const humanRightsFigures: Record<string, string> = data as Record<string, string>;
