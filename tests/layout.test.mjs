import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const [html, css, app, worker] = await Promise.all([
  readFile(new URL('../public/index.html', import.meta.url), 'utf8'),
  readFile(new URL('../public/styles.css', import.meta.url), 'utf8'),
  readFile(new URL('../public/app.js', import.meta.url), 'utf8'),
  readFile(new URL('../worker/index.js', import.meta.url), 'utf8')
]);

assert.match(html, /name="viewport" content="width=device-width, initial-scale=1\.0(, interactive-widget=resizes-content)?"/);
assert.match(html, /id="open-sidebar"[^>]*aria-controls="sidebar"[^>]*aria-expanded="false"/);
assert.match(css, /min-width:\s*320px/);
assert.match(css, /@media\s*\(max-width:\s*1050px\)/);
assert.match(css, /@media\s*\(max-width:\s*760px\)/);
assert.match(css, /@media\s*\(max-width:\s*420px\)/);
assert.match(css, /height:\s*100dvh/);
assert.match(css, /env\(safe-area-inset-bottom\)/);
assert.match(css, /\.app-shell\s*\{\s*display:\s*block/);
assert.match(css, /\.sidebar\s*\{[^}]*position:\s*fixed/s);
assert.match(css, /\.file-workspace\s*\{[^}]*minmax\(0,1fr\)/s);
assert.match(app, /setAttribute\('aria-expanded', 'true'\)/);
assert.match(app, /setAttribute\('aria-expanded', 'false'\)/);
assert.match(app, /async function waitForStoppedTurn\(/);
assert.doesNotMatch(app, /setTimeout\(resolve,\s*180\)/, 'Stop should not depend on one fixed save delay.');
assert.match(worker, /ctx\.waitUntil\(persistenceTask\)/);
assert.match(worker, /ORDER BY updated_at DESC, rowid DESC LIMIT 1/);
assert.match(worker, /SELECT \* FROM projects ORDER BY updated_at DESC, rowid DESC/);

// Catch a broken stylesheet before it reaches the browser.
assert.equal((css.match(/\{/g) || []).length, (css.match(/\}/g) || []).length);
assert.match(css, /\.toggle-label input:focus-visible \+ \.toggle/);
assert.match(css, /:root\[data-theme="light"\] \.composer/);
assert.match(css, /:root\[data-theme="light"\] \.message-bubble/);
assert.match(css, /@media \(prefers-reduced-motion: reduce\)/);
assert.match(css, /\.md-table-block:not\(\.force-table\)/, 'Mobile card-table layout must exist for readability.');
assert.match(css, /\.fallback-banner/, 'Fallback banner styling must exist.');
assert.match(app, /data-byok-save/, 'BYOK API key paste UI must exist.');
assert.match(app, /data-label=/, 'Markdown table cells must include data-label for mobile card layout.');
assert.match(worker, /getMaxTokens\(/, 'Per-model max_tokens adjustment must exist.');
assert.match(worker, /handleChatRequest\(/, 'chat and streamChat must share one unified handler.');

console.log('Layout and stop-flow checks passed: responsive breakpoints, safe areas, mobile navigation, card tables, fallback banners, BYOK keys, and confirmed save polling.');
