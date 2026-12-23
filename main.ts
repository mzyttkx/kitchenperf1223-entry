// Kitchen Perfume: a Santal 33-inspired formula in grams.
//
// Honesty first: this is "inspired by", not a clone, and the text says
// so. The architecture mirrors the original's dry woody-leather idea --
// Iso E Super as the velvety backbone, sandalwood and Atlas cedar for
// the wood, cardamom and violet leaf for the green-spicy lift, a small
// leather accord and ambroxan for the skin-like dry-down -- but the
// ratios are a home perfumer's, weighed on a 0.01g scale, not a lab's.
// Dilution to 12% keeps it wearable rather than room-clearing, and the
// maceration plus patch-test steps are not decoration: undiluted
// fragrance materials on skin are how kitchen perfumery goes wrong.
//
// Deterministic by construction: the message is a constant, validated
// against the 1000-character cap before writing, and every run
// produces byte-for-byte the same `entry.txt`.

import { mkdirSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";

/** Bounty cap for this entry, in characters. */
const MAX_LENGTH = 1000;

/** The entry itself. Kept verbatim; do not reword or re-punctuate. */
const TEXT =
  "Santal 33-inspired, not a dupe: for 20g concentrate, weigh the sticky iris butter 0.6g and violet leaf absolute 0.4g onto DPG 3.0g first, then add Iso E Super 6.0g, sandalwood oil 3.0g, cedarwood Atlas 2.4g, cardamom CO2 0.8g, leather accord 0.8g, ambroxan 10% in DPG 2.0g and dry papyrus accord 1.0g. Rest 48h, then dilute 3.6g concentrate in 26.4g perfumer's alcohol (12% in a 30g bottle) and label it with the date. Macerate sealed and dark 3-4 weeks, shaking daily in week 1; test on a blotter, not skin, while it settles. Patch-test the diluted spray on your inner elbow for 24h first; skip it if irritated, pregnant or allergic, and keep off broken skin, eyes and flames. Expect drier and greener, less creamy than the original.";

/**
 * Reject anything that would break the format before it reaches disk:
 * empty text, line breaks, control characters, stray surrounding
 * whitespace, or a message over the character cap.
 */
function validateText(text: string): void {
  if (!text.trim()) throw new Error("Text must not be empty.");
  if (text !== text.trim())
    throw new Error("Text must not have leading or trailing whitespace.");
  if (/[\r\n]/.test(text)) throw new Error("Text must be a single line.");
  // eslint-disable-next-line no-control-regex
  if (/[\u0000-\u001f\u007f]/.test(text))
    throw new Error("Text must not contain control characters.");
  if (text.length > MAX_LENGTH)
    throw new Error(`Text is ${text.length} characters; the limit is ${MAX_LENGTH}.`);

}

/**
 * Output directory: $OUTPUT_DIR wins, then $MAKEFUN_OUTPUT_DIR, then
 * the conventional `/output`. Blank values count as unset so a stray
 * empty export cannot redirect the entry into the working directory.
 */
function resolveOutputDir(env: NodeJS.ProcessEnv): string {
  for (const candidate of [env.OUTPUT_DIR, env.MAKEFUN_OUTPUT_DIR]) {
    const trimmed = candidate?.trim();
    if (trimmed) return trimmed;
  }
  return "/output";
}

/** Atomic write via a sibling temp file, so no run can leave a torn entry. */
function writeEntry(outputDir: string, text: string): string {
  mkdirSync(outputDir, { recursive: true });
  const target = join(outputDir, "entry.txt");
  const temp = join(outputDir, ".entry.txt.tmp");
  writeFileSync(temp, `${text}\n`, "utf8");
  renameSync(temp, target);
  return target;
}

function main(): void {
  validateText(TEXT);
  const outputPath = writeEntry(resolveOutputDir(process.env), TEXT);
  console.log(`Wrote ${TEXT.length}-character text to ${outputPath}`);
}

main();
