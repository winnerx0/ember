import React from "react";

type SQLToken = { text: string; className?: string };

const keywordSet = new Set(
  "CREATE TABLE IF NOT EXISTS ALTER ADD CONSTRAINT FOREIGN KEY REFERENCES PRIMARY UNIQUE DEFAULT INDEX ON".split(" "),
);
const typeSet = new Set(
  "UUID TEXT VARCHAR INTEGER BIGINT SMALLINT SERIAL BIGSERIAL BOOLEAN TIMESTAMP TIMESTAMPTZ DATE JSON JSONB NUMERIC REAL BYTEA CHAR".split(" "),
);

export function tokenizeSQL(sql: string): SQLToken[] {
  const tokens: SQLToken[] = [];
  // Match comments and quoted values before words so their contents stay literal.
  const parts = /--[^\n]*|'(?:''|[^'])*'|"(?:""|[^"])*"|\b[A-Za-z_][A-Za-z_0-9]*\b/g;
  let lastIndex = 0;
  for (const match of sql.matchAll(parts)) {
    const index = match.index!;
    if (index > lastIndex) tokens.push({ text: sql.slice(lastIndex, index) });
    const text = match[0];
    if (text.startsWith("--")) tokens.push({ text, className: "sql-comment" });
    else if (text.startsWith("'")) tokens.push({ text, className: "sql-string" });
    else if (text.startsWith('"')) tokens.push({ text });
    else if (keywordSet.has(text.toUpperCase())) tokens.push({ text, className: "sql-keyword" });
    else if (typeSet.has(text.toUpperCase())) tokens.push({ text, className: "sql-type" });
    else tokens.push({ text });
    lastIndex = index + text.length;
  }
  if (lastIndex < sql.length) tokens.push({ text: sql.slice(lastIndex) });
  return tokens;
}

export function SQLPreview({ sql }: { sql: string }) {
  return (
    <pre className="sql-code whitespace-pre-wrap text-foreground">
      {tokenizeSQL(sql).map((token, index) =>
        token.className ? (
          <span className={token.className} key={index}>{token.text}</span>
        ) : (
          token.text
        ),
      )}
    </pre>
  );
}
