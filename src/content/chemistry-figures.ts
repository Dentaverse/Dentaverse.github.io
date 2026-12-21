/* Data lives in chemistry-figures.json so the build does not parse megabytes of string literals. */
import data from './chemistry-figures.json';
export const chemistryFigures: Record<string, string> = data as Record<string, string>;
