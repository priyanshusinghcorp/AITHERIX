import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFile } from 'node:fs/promises';
import worker from '../worker/index.js';
import { generatePdfBytes, generateZipBytes, extractZipEntries } from '../worker/file-gen.js';
import { trimHistoryForBudget } from '../worker/models.js';

class FakeD1 {
  constructor() {
    this.sqlite = new DatabaseSync(':memory:');
    this.sqlite.exec('PRAGMA foreign_keys=ON');
    this.delayCompleteInsert = false;
    this.completeInsertStarted = null;
    this.completeInsertGate = null;
  }
  async migrate() {
    for (const file of ['0001_initial.sql', '0002_security_and_checkpoint_snapshots.sql', '0003_query_indexes.sql', '0004_fallback_metadata.sql', '0005_multi_user_auth_and_vault.sql']) {
      this.sqlite.exec(await readFile(new URL(`../migrations/${file}`, import.meta.url), 'utf8'));
    }
  }
  prepare(sql) {
    const owner = this;
    const db = this.sqlite;
    return {
      bind(...values) {
        return {
          async run() {
            if (owner.delayCompleteInsert && sql.includes('INSERT OR IGNORE INTO messages') && values[6] === 'complete') {
              owner.delayCompleteInsert = false;
              owner.completeInsertStarted?.();
              await owner.completeInsertGate;
            }
            return db.prepare(sql).run(...values);
          },
          async first() { return db.prepare(sql).get(...values) || null; },
          async all() { return { results: db.prepare(sql).all(...values) }; }
        };
      }
    };
  }
}
function deferred() {
  let resolve;
  const promise = new Promise(done => { resolve = done; });
  return { promise, resolve };
}

class FakeKV {
  constructor() { this.items = new Map(); }
  async put(key, value, options = {}) {
    // Real Workers KV rate-limits repeated writes to one key. The app should
    // create a fresh key for every saved revision instead of overwriting it.
    assert.equal(this.items.has(key), false, `Workers KV key was written more than once: ${key}`);
    let bytes;
    if (typeof value === 'string') bytes = new TextEncoder().encode(value);
    else if (value instanceof ArrayBuffer) bytes = new Uint8Array(value);
    else if (ArrayBuffer.isView(value)) bytes = new Uint8Array(value.buffer, value.byteOffset, value.byteLength);
    else if (value instanceof ReadableStream) bytes = new Uint8Array(await new Response(value).arrayBuffer());
    else bytes = new Uint8Array();
    assert.ok(bytes.byteLength <= 25 * 1024 * 1024, 'KV value must fit within the 25 MiB service limit.');
    this.items.set(key, { bytes: bytes.slice(), metadata: options.metadata || {} });
  }
  async getWithMetadata(key, type = 'text') {
    const item = this.items.get(key);
    if (!item) return { value: null, metadata: null };
    const bytes = item.bytes.slice();
    let value;
    if (type === 'arrayBuffer') value = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
    else if (type === 'stream') value = new Response(bytes).body;
    else if (type === 'json') value = JSON.parse(new TextDecoder().decode(bytes));
    else value = new TextDecoder().decode(bytes);
    return { value, metadata: item.metadata };
  }
  async delete(key) { this.items.delete(key); }
}

const DB = new FakeD1(); await DB.migrate();
const FILE_KV = new FakeKV();
const env = {
  APP_NAME: 'Test workspace', APP_PASSWORD: 'integration-password',
  SESSION_SECRET: 'integration-test-secret-at-least-32-characters-long',
  MAX_UPLOAD_MB: '8', DB, FILE_KV,
  AI: { async run() { return { response: 'Mock AI response for integration testing.' }; } }
};
const base = 'https://workspace.test';
const call = (path, options = {}, cookie = '') => worker.fetch(new Request(base + path, { ...options, headers: { ...(options.headers || {}), ...(cookie ? { cookie } : {}) } }), env);
const login = await call('/api/auth/login', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ password: 'integration-password' }) });
assert.equal(login.status, 200);
const cookie = login.headers.get('set-cookie').split(';')[0];
const healthCheck = await call('/api/health');
assert.equal(healthCheck.headers.get('x-content-type-options'), 'nosniff');
assert.equal(healthCheck.headers.get('x-frame-options'), 'DENY');
assert.equal((await healthCheck.json()).fileStorageConfigured, true);

// Nonexistent projects must return 404 instead of 500 foreign-key failures.
assert.equal((await call('/api/projects/does-not-exist', { method: 'PATCH', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ name: 'X' }) }, cookie)).status, 404);
assert.equal((await call('/api/projects/does-not-exist/conversations', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' }, cookie)).status, 404);
assert.equal((await call('/api/projects/does-not-exist/memory', {}, cookie)).status, 404);
assert.equal((await call('/api/projects/does-not-exist/memory', { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ summary: 'X' }) }, cookie)).status, 404);
assert.equal((await call('/api/projects/does-not-exist/handoff', {}, cookie)).status, 404);

const crossOriginWrite = await call('/api/projects', {
  method: 'POST', headers: { 'content-type': 'application/json', origin: 'https://attacker.example', 'sec-fetch-site': 'cross-site' },
  body: JSON.stringify({ name: 'Should not be created' })
}, cookie);
assert.equal(crossOriginWrite.status, 403, 'Cross-origin state-changing requests must be rejected.');

const projectResponse = await call('/api/projects', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ name: 'Integration project', description: 'Test project' }) }, cookie);
assert.equal(projectResponse.status, 201);
const project = (await projectResponse.json()).project;

const chatResponse = await call('/api/projects/' + project.id + '/conversations', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' }, cookie);
assert.equal(chatResponse.status, 201);
const conversation = (await chatResponse.json()).conversation;

const replyResponse = await call('/api/chat', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({
  projectId: project.id, conversationId: conversation.id, text: 'Write a hello-world example.', provider: 'cloudflare',
  model: '@cf/meta/llama-3.1-8b-instruct', autoFallback: false
}) }, cookie);
assert.equal(replyResponse.status, 200);
assert.match((await replyResponse.json()).reply, /Mock AI response/);
const streamResponse = await call('/api/chat/stream', { method: 'POST', headers: { 'content-type': 'application/json', 'accept': 'text/event-stream' }, body: JSON.stringify({
  projectId: project.id, conversationId: conversation.id, text: 'Continue with a streamed answer.', provider: 'cloudflare',
  model: '@cf/meta/llama-3.1-8b-instruct', autoFallback: false
}) }, cookie);
assert.equal(streamResponse.status, 200);
assert.match(streamResponse.headers.get('content-type'), /text\/event-stream/);
assert.ok(streamResponse.headers.get('x-assistant-message-id'));
assert.ok(streamResponse.headers.get('x-user-message-id'));
const streamBody = await streamResponse.text();
assert.match(streamBody, /"type":"meta"/);
assert.match(streamBody, /"type":"delta"/);
assert.match(streamBody, /Mock AI response/);
assert.match(streamBody, /"type":"done"/);

env.GROQ_API_KEY = 'mock-groq-key';
const originalFetch = globalThis.fetch;
globalThis.fetch = async () => new Response(
  'data: {"choices":[{"delta":{"content":"Streaming "}}]}\n\ndata: {"choices":[{"delta":{"content":"works"}}]}\n\ndata: [DONE]\n\n',
  { status: 200, headers: { 'content-type': 'text/event-stream' } }
);
const liveStreamResponse = await call('/api/chat/stream', { method: 'POST', headers: { 'content-type': 'application/json', 'accept': 'text/event-stream' }, body: JSON.stringify({
  projectId: project.id, conversationId: conversation.id, text: 'Test provider token streaming.', provider: 'groq',
  model: 'llama-3.3-70b-versatile', autoFallback: false
}) }, cookie);
const liveStreamBody = await liveStreamResponse.text();
globalThis.fetch = originalFetch;
assert.equal(liveStreamResponse.status, 200);
assert.match(liveStreamBody, /Streaming /);
assert.match(liveStreamBody, /works/);
assert.match(liveStreamBody, /"type":"done"/);

// A provider that fails after sending text should leave a clearly marked partial answer.
globalThis.fetch = async () => new Response(
  'data: {"choices":[{"delta":{"content":"Half an answer"}}]}\n\ndata: {"error":{"message":"The provider disconnected"}}\n\n',
  { status: 200, headers: { 'content-type': 'text/event-stream' } }
);
const interruptedResponse = await call('/api/chat/stream', { method: 'POST', headers: { 'content-type': 'application/json', 'accept': 'text/event-stream' }, body: JSON.stringify({
  projectId: project.id, conversationId: conversation.id, text: 'Test a broken stream.', provider: 'groq', model: 'llama-3.3-70b-versatile', autoFallback: false
}) }, cookie);
const interruptedBody = await interruptedResponse.text();
assert.match(interruptedBody, /Half an answer/);
assert.match(interruptedBody, /"type":"error"/);

// A failure before the first token must remove the unused user message.
const beforeEmptyFailure = (await DB.prepare('SELECT COUNT(*) AS count FROM messages WHERE conversation_id = ?').bind(conversation.id).first()).count;
globalThis.fetch = async () => new Response(
  'data: {"error":{"message":"No response started"}}\n\n',
  { status: 200, headers: { 'content-type': 'text/event-stream' } }
);
const emptyFailure = await call('/api/chat/stream', { method: 'POST', headers: { 'content-type': 'application/json', 'accept': 'text/event-stream' }, body: JSON.stringify({
  projectId: project.id, conversationId: conversation.id, text: 'Test a stream with no tokens.', provider: 'groq', model: 'llama-3.3-70b-versatile', autoFallback: false
}) }, cookie);
assert.match(await emptyFailure.text(), /"type":"error"/);
const afterEmptyFailure = (await DB.prepare('SELECT COUNT(*) AS count FROM messages WHERE conversation_id = ?').bind(conversation.id).first()).count;
assert.equal(afterEmptyFailure, beforeEmptyFailure, 'A failed stream with no text must not leave an extra user message.');

globalThis.fetch = originalFetch;
const messagesResponse = await call(`/api/conversations/${conversation.id}/messages`, {}, cookie);
const savedMessages = (await messagesResponse.json()).messages;
assert.equal(savedMessages.length, 8);
assert.equal(savedMessages.at(-1).status, 'interrupted');
assert.equal(savedMessages.at(-1).content, 'Half an answer');

// Cancel a live stream after its first token and make sure that partial text is kept.
const cancellationStream = new ReadableStream({
  start(controller) {
    controller.enqueue(new TextEncoder().encode('data: {\"choices\":[{\"delta\":{\"content\":\"Stopped after this token\"}}]}\n\n'));
  }
});
globalThis.fetch = async () => new Response(cancellationStream, { status: 200, headers: { 'content-type': 'text/event-stream' } });
const cancelResponse = await call('/api/chat/stream', { method: 'POST', headers: { 'content-type': 'application/json', 'accept': 'text/event-stream' }, body: JSON.stringify({
  projectId: project.id, conversationId: conversation.id, text: 'Test a user-cancelled stream.', provider: 'groq', model: 'llama-3.3-70b-versatile', autoFallback: false
}) }, cookie);
const cancelReader = cancelResponse.body.getReader();
let cancelText = '';
while (!cancelText.includes('Stopped after this token')) {
  const part = await cancelReader.read();
  if (part.done) break;
  cancelText += new TextDecoder().decode(part.value);
}
assert.match(cancelText, /Stopped after this token/);
await cancelReader.cancel('User pressed Stop');
const cancelledMessages = (await (await call(`/api/conversations/${conversation.id}/messages`, {}, cookie)).json()).messages;
assert.equal(cancelledMessages.at(-1).status, 'interrupted');
assert.equal(cancelledMessages.at(-1).content, 'Stopped after this token');
globalThis.fetch = originalFetch;

// Register the D1 save before waiting for a slow provider cancellation.
const slowProviderCancel = deferred();
let upstreamCancelStarted = false;
let waitUntilCalls = 0;
let waitUntilTask = null;
let waitUntilWasRegisteredFirst = false;
const orderedCancelProvider = new ReadableStream({
  start(controller) {
    controller.enqueue(new TextEncoder().encode('data: {"choices":[{"delta":{"content":"Save before provider cleanup"}}]}\n\n'));
  },
  cancel() {
    upstreamCancelStarted = true;
    waitUntilWasRegisteredFirst = waitUntilCalls > 0;
    return slowProviderCancel.promise;
  }
});
globalThis.fetch = async () => new Response(orderedCancelProvider, { status: 200, headers: { 'content-type': 'text/event-stream' } });
const cancelContext = {
  waitUntil(task) { waitUntilCalls++; waitUntilTask = task; }
};
const orderedCancelResponse = await worker.fetch(new Request(base + '/api/chat/stream', {
  method: 'POST', headers: { 'content-type': 'application/json', 'accept': 'text/event-stream', cookie },
  body: JSON.stringify({ projectId: project.id, conversationId: conversation.id, text: 'Test waitUntil ordering.', provider: 'groq', model: 'llama-3.3-70b-versatile', autoFallback: false })
}), env, cancelContext);
const orderedCancelId = orderedCancelResponse.headers.get('x-assistant-message-id');
const orderedCancelReader = orderedCancelResponse.body.getReader();
let orderedCancelText = '';
while (!orderedCancelText.includes('Save before provider cleanup')) {
  const part = await orderedCancelReader.read();
  if (part.done) break;
  orderedCancelText += new TextDecoder().decode(part.value);
}
const orderedCancelPending = orderedCancelReader.cancel('Stop while provider cleanup is slow');
while (!upstreamCancelStarted) await new Promise(resolve => setTimeout(resolve, 0));
assert.equal(waitUntilWasRegisteredFirst, true, 'waitUntil must be registered before waiting for provider cancellation.');
slowProviderCancel.resolve();
await orderedCancelPending;
await waitUntilTask;
const orderedCancelSaved = await DB.prepare('SELECT * FROM messages WHERE id = ?').bind(orderedCancelId).first();
assert.equal(orderedCancelSaved.status, 'interrupted');
assert.equal(orderedCancelSaved.content, 'Save before provider cleanup');
globalThis.fetch = originalFetch;

// Stop can arrive while D1 is saving the completed answer. Both paths must share the same write.
const completeInsertGate = deferred();
const completeInsertStarted = deferred();
DB.delayCompleteInsert = true;
DB.completeInsertGate = completeInsertGate.promise;
DB.completeInsertStarted = () => completeInsertStarted.resolve();
let completionProviderController;
const completionRaceProvider = new ReadableStream({
  start(controller) {
    completionProviderController = controller;
    controller.enqueue(new TextEncoder().encode('data: {"choices":[{"delta":{"content":"Answer right before Stop"}}]}\n\n'));
  }
});
globalThis.fetch = async () => new Response(completionRaceProvider, { status: 200, headers: { 'content-type': 'text/event-stream' } });
const raceWaitUntilTasks = [];
const raceContext = { waitUntil(task) { raceWaitUntilTasks.push(task); } };
const raceResponse = await worker.fetch(new Request(base + '/api/chat/stream', {
  method: 'POST', headers: { 'content-type': 'application/json', 'accept': 'text/event-stream', cookie },
  body: JSON.stringify({ projectId: project.id, conversationId: conversation.id, text: 'Stop during the completion save.', provider: 'groq', model: 'llama-3.3-70b-versatile', autoFallback: false })
}), env, raceContext);
const raceAssistantId = raceResponse.headers.get('x-assistant-message-id');
const raceReader = raceResponse.body.getReader();
let raceText = '';
while (!raceText.includes('Answer right before Stop')) {
  const part = await raceReader.read();
  if (part.done) break;
  raceText += new TextDecoder().decode(part.value);
}
completionProviderController.enqueue(new TextEncoder().encode('data: [DONE]\n\n'));
completionProviderController.close();
await completeInsertStarted.promise;
const raceCancelPending = raceReader.cancel('Stop while completion is saving');
assert.equal(raceWaitUntilTasks.length, 1, 'The active completion save should be registered with waitUntil on Stop.');
completeInsertGate.resolve();
await raceCancelPending;
await Promise.all(raceWaitUntilTasks);
const raceRows = await DB.prepare('SELECT * FROM messages WHERE id = ?').bind(raceAssistantId).all();
assert.equal(raceRows.results.length, 1, 'A Stop during completion must not insert a duplicate assistant message.');
assert.equal(raceRows.results[0].status, 'complete', 'The already-running normal save keeps its completed status.');
globalThis.fetch = originalFetch;

const memoryResponse = await call(`/api/projects/${project.id}/memory`, { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify({
  summary: 'A test project.', currentTask: 'Verify the workspace.', completed: ['Create the project'], decisions: ['Use D1'], nextSteps: ['Deploy']
}) }, cookie);
assert.equal(memoryResponse.status, 200);

const form = new FormData(); form.append('file', new File(['print("hello")'], 'hello.py', { type: 'text/x-python' }));
const uploadResponse = await call(`/api/projects/${project.id}/files`, { method: 'POST', body: form }, cookie);
assert.equal(uploadResponse.status, 201);
const uploaded = (await uploadResponse.json()).file;
const originalStorageKey = (await DB.prepare('SELECT r2_key FROM files WHERE id = ?').bind(uploaded.id).first()).r2_key;
const contentResponse = await call(`/api/files/${uploaded.id}/content`, {}, cookie);
assert.equal((await contentResponse.json()).content, 'print("hello")');

// Binary uploads should round-trip without changing bytes.
const binaryBytes = new Uint8Array([0, 255, 10, 13, 128, 65, 66, 67]);
const binaryForm = new FormData();
binaryForm.append('file', new File([binaryBytes], 'sample.bin', { type: 'application/octet-stream' }));
const binaryUpload = await call(`/api/projects/${project.id}/files`, { method: 'POST', body: binaryForm }, cookie);
assert.equal(binaryUpload.status, 201);
const binaryFile = (await binaryUpload.json()).file;
const binaryDownload = await call(`/api/files/${binaryFile.id}/download`, {}, cookie);
assert.equal(binaryDownload.status, 200);
assert.deepEqual(new Uint8Array(await binaryDownload.arrayBuffer()), binaryBytes);

const saveResponse = await call(`/api/files/${uploaded.id}`, { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ content: 'print("updated")' }) }, cookie);
assert.equal(saveResponse.status, 200);
const editedStorageKey = (await DB.prepare('SELECT r2_key FROM files WHERE id = ?').bind(uploaded.id).first()).r2_key;
assert.notEqual(editedStorageKey, originalStorageKey, 'Each saved revision must use a new KV key.');
assert.equal(FILE_KV.items.has(originalStorageKey), true, 'The previous file version remains available under its immutable KV key.');
const versionsResponse = await call(`/api/files/${uploaded.id}/versions`, {}, cookie);
const version = (await versionsResponse.json()).versions[0];
assert.ok(version);
const restoreResponse = await call(`/api/files/${uploaded.id}/restore/${version.id}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' }, cookie);
assert.equal(restoreResponse.status, 200);
const restoredContent = await call(`/api/files/${uploaded.id}/content`, {}, cookie);
assert.equal((await restoredContent.json()).content, 'print("hello")');

// An oversized edit must be rejected before a history copy is written.
const versionsBeforeOversize = (await (await call(`/api/files/${uploaded.id}/versions`, {}, cookie)).json()).versions.length;
env.MAX_UPLOAD_MB = '1';
const tooLargeEdit = await call(`/api/files/${uploaded.id}`, {
  method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ content: 'x'.repeat(1024 * 1024 + 1) })
}, cookie);
assert.equal(tooLargeEdit.status, 413);
const versionsAfterOversize = await call(`/api/files/${uploaded.id}/versions`, {}, cookie);
assert.equal((await versionsAfterOversize.json()).versions.length, versionsBeforeOversize);
env.MAX_UPLOAD_MB = '8';

// Repeated saves and restores must never leave more than twenty versions behind.
for (let i = 0; i < 25; i++) {
  const save = await call(`/api/files/${uploaded.id}`, {
    method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ content: `print(\"saved version ${i}\")` })
  }, cookie);
  assert.equal(save.status, 200);
}
let versionList = (await (await call(`/api/files/${uploaded.id}/versions`, {}, cookie)).json()).versions;
assert.equal(versionList.length, 20);
for (let i = 0; i < 5; i++) {
  const restore = await call(`/api/files/${uploaded.id}/restore/${versionList[0].id}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' }, cookie);
  assert.equal(restore.status, 200);
  versionList = (await (await call(`/api/files/${uploaded.id}/versions`, {}, cookie)).json()).versions;
  assert.equal(versionList.length, 20);
}

// Checkpoints now include file contents, not only the Project Brain fields.
const checkpointContent = await call(`/api/files/${uploaded.id}`, {
  method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ content: 'checkpoint file content' })
}, cookie);
assert.equal(checkpointContent.status, 200);
const checkpointResponse = await call(`/api/projects/${project.id}/checkpoints`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ label: 'File snapshot checkpoint' }) }, cookie);
assert.equal(checkpointResponse.status, 201);
const checkpointData = await checkpointResponse.json();
const checkpoint = checkpointData.checkpoint;
assert.equal(checkpointData.filesIncluded, 2);

const removeCheckpointFile = await call(`/api/files/${uploaded.id}`, { method: 'DELETE' }, cookie);
assert.equal(removeCheckpointFile.status, 200);
const afterCheckpointFile = await call(`/api/files/generated`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ projectId: project.id, name: 'later.txt', content: 'created after checkpoint' }) }, cookie);
assert.equal(afterCheckpointFile.status, 201);
await call(`/api/projects/${project.id}/memory`, { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ summary: 'Changed after checkpoint', currentTask: 'Another task', completed: [], decisions: [], nextSteps: [] }) }, cookie);
const checkpointRestore = await call(`/api/projects/${project.id}/checkpoints/${checkpoint.id}/restore`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' }, cookie);
assert.equal(checkpointRestore.status, 200);
assert.equal((await checkpointRestore.json()).filesRestored, true);
const checkpointFileContent = await call(`/api/files/${uploaded.id}/content`, {}, cookie);
assert.equal((await checkpointFileContent.json()).content, 'checkpoint file content');
const restoredBinary = await call(`/api/files/${binaryFile.id}/download`, {}, cookie);
assert.deepEqual(new Uint8Array(await restoredBinary.arrayBuffer()), binaryBytes);
const filesAfterCheckpoint = (await (await call(`/api/projects/${project.id}/files`, {}, cookie)).json()).files;
assert.equal(filesAfterCheckpoint.some(file => file.name === 'later.txt'), false);
const restoredMemory = await call(`/api/projects/${project.id}/memory`, {}, cookie);
assert.equal((await restoredMemory.json()).memory.summary, 'A test project.');

// Checkpoints now use reference-counted KV keys (no duplicated blobs on snapshot).
const snapshotFileKeys = [...FILE_KV.items.keys()];
assert.ok(snapshotFileKeys.length >= 2);
const deleteCheckpoint = await call(`/api/projects/${project.id}/checkpoints/${checkpoint.id}`, { method: 'DELETE' }, cookie);
assert.equal(deleteCheckpoint.status, 200);

const handoff = await call(`/api/projects/${project.id}/handoff`, {}, cookie);
assert.equal(handoff.status, 200);
assert.equal((await handoff.json()).project.name, 'Integration project');

const download = await call(`/api/files/${uploaded.id}/download`, {}, cookie);
assert.equal(download.status, 200);
assert.equal(await download.text(), 'checkpoint file content');

const deleteResponse = await call(`/api/projects/${project.id}`, { method: 'DELETE' }, cookie);
assert.equal(deleteResponse.status, 200);
assert.equal(FILE_KV.items.size, 0);

// New feature checks: Groq max_tokens cap, 413 fallback reason persisted, vision auto-routing,
// image generation intent saving to KV/D1, BYOK keys & /api/providers/test.
const featureProj = (await (await call('/api/projects', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ name: 'Feature tests' }) }, cookie)).json()).project;
const featureConv = (await (await call(`/api/projects/${featureProj.id}/conversations`, { method: 'POST', body: '{}' }, cookie)).json()).conversation;

// 1) Groq per-model max_tokens & 413 Request Too Large falls back to Cloudflare with persisted fallback_json
let seenGroqMaxTokens = null;
globalThis.fetch = async (url, init) => {
  if (String(url).includes('api.groq.com')) {
    const parsed = JSON.parse(init.body);
    seenGroqMaxTokens = parsed.max_tokens;
    return new Response(JSON.stringify({ error: { message: 'Request too large for model on tokens per minute (TPM)' } }), { status: 413, headers: { 'content-type': 'application/json' } });
  }
  return originalFetch(url, init);
};
const fallbackRes = await call('/api/chat', {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({
    projectId: featureProj.id,
    conversationId: featureConv.id,
    text: 'Explain recursion simply.',
    provider: 'groq',
    model: 'llama-3.1-8b-instant',
    autoFallback: true,
  }),
}, cookie);
globalThis.fetch = originalFetch;
assert.equal(fallbackRes.status, 200);
assert.equal(seenGroqMaxTokens, 1536, 'Groq llama-3.1-8b-instant must cap max_tokens to 1536.');
const fallbackJson = await fallbackRes.json();
assert.equal(fallbackJson.fallbackUsed, true);
assert.equal(fallbackJson.actualProvider, 'cloudflare');
assert.match(fallbackJson.fallbackInfo.attempts[0].reason, /413|too large/i);

const savedFeatureMsgs = (await (await call(`/api/conversations/${featureConv.id}/messages`, {}, cookie)).json()).messages;
const lastSaved = savedFeatureMsgs.at(-1);
assert.ok(lastSaved.fallback_json, 'Fallback reason must be persisted in D1.');
assert.equal(JSON.parse(lastSaved.fallback_json).attempts[0].status, 413);

// 2) Vision auto-routing when attaching image to text-only Groq model
let cfVisionModelUsed = null;
const origAi = env.AI;
env.AI = {
  async run(model, input) {
    cfVisionModelUsed = model;
    if (model.includes('flux')) return { image: btoa('fake-image-bytes-'.repeat(8)) };
    return { response: `Saw image with ${model}` };
  },
};
const savedGroqKey = env.GROQ_API_KEY;
env.GROQ_API_KEY = '';
const visionRes = await call('/api/chat', {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({
    projectId: featureProj.id,
    conversationId: featureConv.id,
    text: 'What is in this photo?',
    provider: 'cloudflare',
    model: '@cf/meta/llama-3.3-70b-instruct-fp8-fast',
    attachments: [{ name: 'pic.jpg', type: 'image/jpg', size: 120, dataUrl: 'data:image/jpg;base64,AAAA' }],
    autoFallback: true,
  }),
}, cookie);
assert.equal(visionRes.status, 200);
const visionJson = await visionRes.json();
assert.equal(cfVisionModelUsed, '@cf/mistralai/mistral-small-3.1-24b-instruct', 'Image attachment must auto-route to a vision model.');
assert.equal(visionJson.fallbackUsed, true);
assert.match(visionJson.fallbackInfo.routingNote, /cannot read images/i);

// 3) Image generation intent ("make a car image") generates & stores a real file in KV/D1
const imgRes = await call('/api/chat', {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({
    projectId: featureProj.id,
    conversationId: featureConv.id,
    text: 'make a car image',
    provider: 'cloudflare',
    model: '@cf/meta/llama-3.3-70b-instruct-fp8-fast',
  }),
}, cookie);
assert.equal(imgRes.status, 200);
const imgJson = await imgRes.json();
assert.ok(imgJson.generatedImage?.url, 'Image intent must return a generated image attachment.');
assert.match(imgJson.actualModel, /flux/i);
const imgDownload = await call(imgJson.generatedImage.url + '?inline=1', {}, cookie);
assert.equal(imgDownload.status, 200);
assert.match(imgDownload.headers.get('content-disposition') || '', /^inline;/);

// 4) BYOK key overrides / enables provider & /api/providers/test works
const testByokRes = await call('/api/providers/test', {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ provider: 'groq', byokKeys: { groq: { key: 'user-pasted-groq-key', prefer: true } } }),
}, cookie);
const testByokData = await testByokRes.json();
assert.equal(testByokRes.status, 200);
assert.equal(typeof testByokData.ok, 'boolean');

const modelsRes = await call('/api/models?provider=cloudflare', {}, cookie);
const cfModels = (await modelsRes.json()).models;
assert.ok(cfModels.some(m => m.id === '@cf/meta/llama-3.3-70b-instruct-fp8-fast'), 'Cloudflare must not default to deprecated llama-3.1-8b-instruct.');
assert.ok(cfModels.some(m => m.capabilities?.vision), 'Cloudflare model list must advertise vision models.');
assert.ok(cfModels.some(m => m.capabilities?.imageGen), 'Cloudflare model list must advertise image generation models.');

env.AI = origAi;
env.GROQ_API_KEY = savedGroqKey;
await call(`/api/projects/${featureProj.id}`, { method: 'DELETE' }, cookie);

// D1 keeps this lockout even though the Worker request handlers are separate calls.
for (let attempt = 1; attempt <= 10; attempt++) {
  const wrong = await call('/api/auth/login', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ password: 'not-the-password' }) });
  assert.equal(wrong.status, attempt === 10 ? 429 : 401);
}
const blocked = await call('/api/auth/login', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ password: 'integration-password' }) });
assert.equal(blocked.status, 429);

// 5) File generation & context trimming checks
const pdfBytes = generatePdfBytes({ title: 'Café Report', content: 'Price: €50 · Copyright © 2027' });
const pdfLatin1 = Array.from(pdfBytes).map(b => String.fromCharCode(b)).join('');
assert.match(pdfLatin1, /Caf\xe9/, 'PDF must encode Latin-1 accents as single WinAnsi bytes, not UTF-8.');
const zipBytes = generateZipBytes([{ name: 'a.txt', content: 'hello' }, { name: 'b.txt', content: 'x'.repeat(200) }]);
const unpackedCap = await extractZipEntries(zipBytes, { maxEntryBytes: 50 });
assert.equal(unpackedCap.entries.find(e => e.name === 'a.txt')?.content, 'hello');
assert.equal(unpackedCap.entries.find(e => e.name === 'b.txt')?.skipped, 'too_large');
const multiFileMsg = `Read these:\n\n===== BEGIN FILE 1/2: a.txt (300 chars, full) =====\n${'a'.repeat(300)}\n===== END FILE 1/2: a.txt =====\n\n===== BEGIN FILE 2/2: b.txt (300 chars, full) =====\n${'b'.repeat(300)}\n===== END FILE 2/2: b.txt =====`;
const tightTrim = trimHistoryForBudget([{ role: 'user', content: multiFileMsg }], 500, 4);
assert.equal(tightTrim[0].content.includes('truncated -'), false, 'Trimmed count must never be negative.');

// 6) Streaming file artifact must not duplicate pre-artifact text in delta events.
const artifactProj = (await (await call('/api/projects', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ name: 'Artifact test' }) }, cookie)).json()).project;
const savedGroqKey2 = env.GROQ_API_KEY;
env.GROQ_API_KEY = 'mock-groq-key';
globalThis.fetch = async () => new Response(
  [
    'data: {"choices":[{"delta":{"content":"Here is your file:\\n\\n"}}]}\n\n',
    'data: {"choices":[{"delta":{"content":"<<<AITHERIX_FILE name=\\"hello.txt\\">>>\\nhi\\n<<<END_AITHERIX_FILE>>>"}}]}\n\n',
    'data: [DONE]\n\n',
  ].join(''),
  { status: 200, headers: { 'content-type': 'text/event-stream' } }
);
const artStream = await call('/api/chat/stream', {
  method: 'POST',
  headers: { 'content-type': 'application/json', 'accept': 'text/event-stream' },
  body: JSON.stringify({ projectId: artifactProj.id, text: 'make hello.txt', provider: 'groq', model: 'openai/gpt-oss-120b', autoFallback: false }),
}, cookie);
const artBody = await artStream.text();
globalThis.fetch = originalFetch;
env.GROQ_API_KEY = savedGroqKey2;
const deltaCount = (artBody.match(/"type":"delta"/g) || []).length;
assert.equal(deltaCount, 1, 'Pre-artifact text must not be emitted twice as duplicate deltas.');
assert.match(artBody, /"type":"file"/);
await call(`/api/projects/${artifactProj.id}`, { method: 'DELETE' }, cookie);

DB.sqlite.close();
console.log('Integration tests passed: projects, chat persistence, memory, text and binary Workers KV uploads, version history, checkpoints, handoff, download and deletion.');
