/* Data lives in anatomy-figures.json so the build does not parse megabytes of string literals. */
import data from './anatomy-figures.json';
export const anatomyFigures: Record<string, string> = data as Record<string, string>;
