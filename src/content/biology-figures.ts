/* Data lives in biology-figures.json so the build does not parse megabytes of string literals. */
import data from './biology-figures.json';
export const biologyFigures: Record<string, string> = data as Record<string, string>;
