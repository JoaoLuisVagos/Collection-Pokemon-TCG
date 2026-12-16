const test = require('node:test');
const assert = require('node:assert/strict');
const app = require('../src/app');

async function withServer(run) {
  const server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  const { port } = server.address();

  try {
    await run(`http://127.0.0.1:${port}`);
  } finally {
    await new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  }
}

test('health live endpoint responde 200 sem banco', async () => {
  await withServer(async (baseUrl) => {
    const response = await fetch(`${baseUrl}/health/live`);
    const payload = await response.json();

    assert.equal(response.status, 200);
    assert.deepEqual(payload, { ok: true });
  });
});

test('preflight CORS permite a origem publicada e os headers usados pela aplicação', async () => {
  await withServer(async (baseUrl) => {
    const response = await fetch(`${baseUrl}/users/login`, {
      method: 'OPTIONS',
      headers: {
        Origin: 'https://collection-pokemon-tcg-kappa.vercel.app',
        'Access-Control-Request-Method': 'POST',
        'Access-Control-Request-Headers': 'authorization,content-type',
      },
    });

    assert.equal(response.status, 204);
    assert.equal(
      response.headers.get('access-control-allow-origin'),
      'https://collection-pokemon-tcg-kappa.vercel.app'
    );
    assert.match(response.headers.get('access-control-allow-headers'), /authorization/i);
    assert.match(response.headers.get('access-control-allow-headers'), /content-type/i);
  });
});

test('preflight CORS nao libera origens desconhecidas', async () => {
  await withServer(async (baseUrl) => {
    const response = await fetch(`${baseUrl}/users/login`, {
      method: 'OPTIONS',
      headers: {
        Origin: 'https://origem-desconhecida.example',
        'Access-Control-Request-Method': 'POST',
      },
    });

    assert.equal(response.headers.get('access-control-allow-origin'), null);
  });
});

test('atualizacao de preços da coleção exige autenticação', async () => {
  await withServer(async (baseUrl) => {
    const response = await fetch(`${baseUrl}/collections/update-prices`, {
      method: 'POST',
    });

    assert.equal(response.status, 401);
    assert.deepEqual(await response.json(), { error: 'Token nao informado.' });
  });
});

test('health endpoint continua retornando 503 sem banco configurado', async () => {
  await withServer(async (baseUrl) => {
    const response = await fetch(`${baseUrl}/health`);
    const payload = await response.json();

    assert.equal(response.status, 503);
    assert.deepEqual(payload, { ok: false, database: false });
  });
});
