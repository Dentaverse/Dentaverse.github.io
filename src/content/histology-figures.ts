/* Data lives in histology-figures.json so the build does not parse megabytes of string literals. */
import data from './histology-figures.json';
export const histologyFigures: Record<string, string> = data as Record<string, string>;
