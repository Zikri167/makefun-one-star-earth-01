import { mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ENTRY: string =
  "1 star for Planet Earth: crooked 23.5 degrees, so half my year is frostbite, half sunburn. Front desk calls the tilt a feature.";

function validateEntry(text: string): void {
  if (text.includes("\n") || text.includes("\r")) {
    throw new Error("entry must be exactly one line");
  }
  const codePoints: number = [...text].length;
  if (codePoints < 1 || codePoints > 159) {
    throw new Error(`entry length ${codePoints} outside 1-159 characters`);
  }
  if (text.trim().length === 0) {
    throw new Error("entry must not be only whitespace");
  }
  if (text !== text.trim()) {
    throw new Error("entry must not have leading or trailing whitespace");
  }
}

function main(): void {
  validateEntry(ENTRY);

  const outputDir: string =
    process.env.MAKEFUN_OUTPUT_DIR ?? process.env.OUTPUT_DIR ?? "/output";
  mkdirSync(outputDir, { recursive: true });

  const entryPath: string = join(outputDir, "entry.txt");
  writeFileSync(entryPath, ENTRY, "utf8");

  const written: string = readFileSync(entryPath, "utf8");
  if (written !== ENTRY) {
    throw new Error("read-back content does not match entry text");
  }
  if ([...written].length !== [...ENTRY].length) {
    throw new Error("read-back character count does not match entry text");
  }
  validateEntry(written);
  const expectedBytes: number = Buffer.byteLength(ENTRY, "utf8");
  const actualBytes: number = statSync(entryPath).size;
  if (actualBytes !== expectedBytes) {
    throw new Error(
      `byte length mismatch: expected ${expectedBytes}, found ${actualBytes}`,
    );
  }
}

main();
