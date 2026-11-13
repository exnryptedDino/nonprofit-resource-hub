import { startingGuides1 } from "./starting-1";
import { startingGuides2 } from "./starting-2";
import { startingGuides3 } from "./starting-3";
import { governanceGuides1 } from "./governance-1";
import { governanceGuides2 } from "./governance-2";
import { financeGuides1 } from "./finance-1";
import { financeGuides2 } from "./finance-2";
import { operationsGuides1 } from "./operations-1";
import { operationsGuides2 } from "./operations-2";
import { grantsGuides1 } from "./grants-1";
import { grantsGuides2 } from "./grants-2";
import { technologyGuides1 } from "./technology-1";
import { technologyGuides2 } from "./technology-2";
import { growthGuides } from "./growth";
import type { GuideSeed } from "./types";

export { PHASE3_CATEGORIES } from "./types";
export { SOURCES, sourceLine } from "./sources";
export type { CategorySlug, GuideSeed } from "./types";
export type { SourceKey } from "./sources";

export const PHASE3_GUIDES: GuideSeed[] = [
  ...startingGuides1,
  ...startingGuides2,
  ...startingGuides3,
  ...governanceGuides1,
  ...governanceGuides2,
  ...financeGuides1,
  ...financeGuides2,
  ...operationsGuides1,
  ...operationsGuides2,
  ...grantsGuides1,
  ...grantsGuides2,
  ...technologyGuides1,
  ...technologyGuides2,
  ...growthGuides,
];
