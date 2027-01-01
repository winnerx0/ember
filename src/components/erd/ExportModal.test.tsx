import assert from "node:assert/strict";
import test from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { SQLPreview, tokenizeSQL } from "./SQLPreview";

test("keeps markup-like SQL content literal while preserving source text", () => {
  const sql = `CREATE TABLE "<img src=x onerror=alert(1)>" (label TEXT DEFAULT '<script>alert(1)</script>');\n-- DROP TABLE users;`;
  const tokens = tokenizeSQL(sql);

  assert.equal(tokens.map((token) => token.text).join(""), sql);
  assert.deepEqual(
    tokens.filter((token) => token.className).map(({ text, className }) => [text, className]),
    [
      ["CREATE", "sql-keyword"],
      ["TABLE", "sql-keyword"],
      ["TEXT", "sql-type"],
      ["DEFAULT", "sql-keyword"],
      ["'<script>alert(1)</script>'", "sql-string"],
      ["-- DROP TABLE users;", "sql-comment"],
    ],
  );
});

test("preserves whitespace and does not highlight words inside comments or strings", () => {
  const sql = '  CREATE\nTABLE "field-- name" (v TEXT DEFAULT \'CREATE TEXT\'); -- ALTER TABLE\n';
  const tokens = tokenizeSQL(sql);

  assert.equal(tokens.map((token) => token.text).join(""), sql);
  assert.deepEqual(
    tokens.filter((token) => token.className).map(({ text, className }) => [text, className]),
    [
      ["CREATE", "sql-keyword"],
      ["TABLE", "sql-keyword"],
      ["TEXT", "sql-type"],
      ["DEFAULT", "sql-keyword"],
      ["'CREATE TEXT'", "sql-string"],
      ["-- ALTER TABLE", "sql-comment"],
    ],
  );
});

test("renders SQL as escaped React text with highlighting spans", () => {
  const sql = `CREATE TABLE "<img src=x onerror=alert(1)>" (v TEXT DEFAULT '<b>');`;
  const html = renderToStaticMarkup(<SQLPreview sql={sql} />);

  assert.match(html, /<span class="sql-keyword">CREATE<\/span>/);
  assert.match(html, /&lt;img src=x onerror=alert\(1\)&gt;/);
  assert.match(html, /&lt;b&gt;/);
  assert.doesNotMatch(html, /<img\b|<b>/);
  const renderedText = html.replace(/<[^>]*>/g, "").replaceAll("&lt;", "<").replaceAll("&gt;", ">").replaceAll("&quot;", '"').replaceAll("&#x27;", "'").replaceAll("&amp;", "&");
  assert.equal(renderedText, sql);
});
