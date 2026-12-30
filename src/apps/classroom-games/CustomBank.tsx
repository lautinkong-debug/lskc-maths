"use client";

import { classroomGamePlayerCopy as words } from "@/lib/copy";
import { parseBank } from "./questions";
import styles from "./games.module.css";

/** The teacher's own questions: typed, pasted or imported from a file. */
export default function CustomBank({
  raw,
  minOptions,
  threeLanes = false,
  onRaw,
  onError,
}: {
  raw: string;
  minOptions: 3 | 4;
  threeLanes?: boolean;
  onRaw: (raw: string) => void;
  onError: (message: string) => void;
}) {
  return (
    <div>
      <label htmlFor="cg-bank">{words.questions}</label>
      <p id="cg-format" className={styles.hint}>
        {words.format} {threeLanes && words.formatThree}
      </p>
      <textarea
        id="cg-bank"
        rows={5}
        value={raw}
        aria-describedby="cg-format"
        placeholder={words.example}
        onChange={(e) => onRaw(e.target.value)}
      />
      <label>
        {words.file}
        <input
          type="file"
          accept=".txt,.json,text/plain,application/json"
          onChange={async (event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            if (!file) return;
            try {
              const text = await file.text();
              parseBank(text, minOptions);
              onRaw(text);
            } catch (cause) {
              onError(
                cause instanceof Error ? cause.message : words.importFailed,
              );
            }
          }}
        />
      </label>
    </div>
  );
}
