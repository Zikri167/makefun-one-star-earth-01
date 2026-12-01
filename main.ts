import { mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ENTRY: string =
  "1 star: mosquitoes check in free, earthquakes rearrange my furniture, and gravity breaks what's left.";

function codePointLength(text: string): number {
  return [...text].length;
}

function validateEntry(text: string): void {
  if (text.includes("\n") || text.includes("\r")) {
    throw new Error("entry must be exactly one line");
  }
  for (const ch of text) {
    const code = ch.codePointAt(0) ?? 0;
    if (code < 0x20 || code === 0x7f) {
      throw new Error("entry must not contain control characters");
    }
  }
  const length = codePointLength(text);
  if (length < 1 || length > 159) {
    throw new Error(`entry length ${length} is outside 1-159 characters`);
  }
  if (text.trim().length === 0) {
    throw new Error("entry must not be only whitespace");
  }
}

function main(): void {
  validateEntry(ENTRY);

  const outputDir: string =
    process.env.MAKEFUN_OUTPUT_DIR || process.env.OUTPUT_DIR || "/output";
  mkdirSync(outputDir, { recursive: true });

  const entryPath = join(outputDir, "entry.txt");
  writeFileSync(entryPath, ENTRY, "utf8");

  const written = readFileSync(entryPath, "utf8");
  validateEntry(written);
  if (written !== ENTRY) {
    throw new Error("entry.txt content does not match the entry text");
  }
  if (codePointLength(written) !== codePointLength(ENTRY)) {
    throw new Error("entry.txt character count does not match the entry text");
  }
  const expectedBytes = Buffer.byteLength(ENTRY, "utf8");
  const actualBytes = statSync(entryPath).size;
  if (actualBytes !== expectedBytes) {
    throw new Error(
      `entry.txt byte length ${actualBytes} does not match expected ${expectedBytes}`,
    );
  }

  console.log(
    `wrote ${entryPath} (${codePointLength(ENTRY)} characters, ${expectedBytes} bytes)`,
  );
}

main();
