/* Data lives in physiology-figures.json so the build does not parse megabytes of string literals. */
import data from './physiology-figures.json';
export const physiologyFigures: Record<string, string> = data as Record<string, string>;
