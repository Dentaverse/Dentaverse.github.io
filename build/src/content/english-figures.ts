/* Data lives in english-figures.json so the build does not parse megabytes of string literals. */
import data from './english-figures.json';
export const englishFigures: Record<string, string> = data as Record<string, string>;
