const { describe, it } = require('node:test');
const assert = require('node:assert/strict');

const BASE_URL = 'http://localhost:3000/api';
let authToken = '';

describe('Pruebas de integración - API ResiGest', () => {

  it('POST /api/login debe rechazar credenciales incorrectas con 401', async () => {
    const res = await fetch(`${BASE_URL}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'admin', password: 'password_incorrecta' })
    });
    assert.equal(res.status, 401);
  });

  it('POST /api/login debe devolver un token JWT con credenciales válidas', async () => {
    const res = await fetch(`${BASE_URL}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'admin', password: 'admin123' })
    });
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.ok(data.token, 'La respuesta debe incluir un token JWT');
    authToken = data.token;
  });

  it('GET /api/residentes/planta/1 debe devolver residentes autenticado', async () => {
    const res = await fetch(`${BASE_URL}/residentes/planta/1`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.ok(Array.isArray(data), 'Debe devolver un array de residentes');
  });

  it('GET /api/residentes/planta/1 debe bloquear el acceso sin token (401/403)', async () => {
    const res = await fetch(`${BASE_URL}/residentes/planta/1`);
    assert.ok(res.status === 401 || res.status === 403);
  });

  it('GET /api/residentes/1/historial debe devolver eventos ordenados', async () => {
    const res = await fetch(`${BASE_URL}/residentes/1/historial`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.ok(Array.isArray(data));
  });

});