import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../src/app';

test('GET /health antwortet ok und verrät kein Framework', async () => {
  const app = await createApp({ logger: false });
  await app.listen(0);
  try {
    const res = await fetch(`${await app.getUrl()}/health`);
    assert.equal(res.status, 200);
    assert.deepEqual(await res.json(), { status: 'ok' });
    assert.equal(res.headers.get('x-powered-by'), null);
  } finally {
    await app.close();
  }
});
