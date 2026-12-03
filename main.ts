// The Router's Alibi — entry generator.
// Writes the router's excuse for dropping the connection to /output/entry.txt.
import { promises as fsPromises } from "node:fs";
import { join as joinPath } from "node:path";

// Everything the entry needs lives in one config object, so the
// wording, the limits and the output location are easy to audit.
const entryConfig = {
  // The router speaks for itself: it heard "quick sync" and bailed.
  excuse:
    "I didn't drop you — your boss said 'quick sync' and I panicked, so I left mid-sentence. You're welcome.",
  outputDir: "/output",
  outputName: "entry.txt",
  minChars: 1,
  maxChars: 140,
};

// Guard: the gate is 1-140 chars; validate() rejects anything outside it.
// validate() enforces the gate from RULES.txt: UTF-8 text of 1 to 140
// characters, and not only whitespace. Returns the trimmed line on
// success so the file never holds stray leading/trailing spaces.
function validate(candidate: string): string {
  const trimmed = candidate.trim();
  if (trimmed.length < entryConfig.minChars) {
    throw new Error("entry is empty");
  }
  if (trimmed.length > entryConfig.maxChars) {
    throw new Error(
      `entry is ${trimmed.length} chars, over the ${entryConfig.maxChars} limit`,
    );
  }
  if (!/\S/.test(trimmed)) {
    throw new Error("entry is only whitespace");
  }
  return trimmed;
}

// prepareFolder() makes sure the output directory exists before we
// write into it, creating any missing parents on the way.
async function prepareFolder(folder: string): Promise<void> {
  await fsPromises.mkdir(folder, { recursive: true });
}

// saveEntry() writes the validated excuse to its destination file.
async function saveEntry(text: string, folder: string, name: string): Promise<string> {
  const destination = joinPath(folder, name);
  await fsPromises.writeFile(destination, text, "utf8");
  return destination;
}

async function run(): Promise<void> {
  const finalText = validate(entryConfig.excuse);
  await prepareFolder(entryConfig.outputDir);
  const writtenTo = await saveEntry(finalText, entryConfig.outputDir, entryConfig.outputName);
  console.log(`wrote ${finalText.length} chars to ${writtenTo}`);
}

await run();
