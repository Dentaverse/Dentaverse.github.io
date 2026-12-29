/* Data lives in biochemistry-figures.json so the build does not parse megabytes of string literals. */
import data from './biochemistry-figures.json';
export const biochemistryFigures: Record<string, string> = data as Record<string, string>;
