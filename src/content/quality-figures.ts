/* Data lives in quality-figures.json so the build does not parse megabytes of string literals. */
import data from './quality-figures.json';
export const qualityFigures: Record<string, string> = data as Record<string, string>;
