/* Data lives in hospital-figures.json so the build does not parse megabytes of string literals. */
import data from './hospital-figures.json';
export const hospitalFigures: Record<string, string> = data as Record<string, string>;
