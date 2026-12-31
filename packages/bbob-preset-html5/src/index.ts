/* eslint-disable indent */
import { createPreset } from "@bbob/preset";
import defaultTags from "./defaultTags.js";
export type * from "@bbob/preset";

export default createPreset(defaultTags, undefined, { onlyAllowTags: true, escapeHTML: true });
