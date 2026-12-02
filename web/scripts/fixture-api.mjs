/**
 * Fixture API determinista para builds de CI y prerender.
 * Sirve los endpoints mínimos que la app consume en build/prerender,
 * evitando dependencia de la API de producción.
 */
import { createServer } from 'node:http';

const port = Number(process.env.FIXTURE_API_PORT ?? 4010);

const STYLES = [
  { slug: 'salsa', name: 'Salsa', sort: 1 },
  { slug: 'bachata', name: 'Bachata', sort: 2 },
  { slug: 'urbano', name: 'Urbano', sort: 3 },
];

const COMUNAS = ['Maipú', 'Providencia', 'Santiago'];

function academy(overrides = {}) {
  return {
    id: 'fixture-1',
    slug: 'latin-urban',
    name: 'Latin Urban',
    description: 'Academia de baile urbana y latina.',
    status: 'published',
    source_urls: [],
    cover_url: null,
    created_at: null,
    updated_at: null,
    verified_at: null,
    locations: [
      {
        label: null,
        address: 'Av. Providencia 1234',
        comuna: 'Providencia',
        lat: null,
        lng: null,
        source_url: null,
      },
    ],
    links: [],
    styles: [
      { slug: 'salsa', name: 'Salsa', confidence: null, evidence: null },
      { slug: 'bachata', name: 'Bachata', confidence: null, evidence: null },
    ],
    google: null,
    ...overrides,
  };
}

const ACADEMIES = [
  academy(),
  academy({
    id: 'fixture-2',
    slug: 'danza-casa',
    name: 'Danza Casa',
    description: 'Clases de salsa en Maipú.',
    locations: [
      {
        label: null,
        address: 'Plaza de Maipú',
        comuna: 'Maipú',
        lat: null,
        lng: null,
        source_url: null,
      },
    ],
    styles: [{ slug: 'salsa', name: 'Salsa', confidence: null, evidence: null }],
  }),
];

function json(res, status, body) {
  const payload = JSON.stringify(body);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'Access-Control-Allow-Origin': '*',
  });
  res.end(payload);
}

const server = createServer((req, res) => {
  const url = new URL(req.url ?? '/', `http://localhost:${port}`);
  const path = url.pathname.replace(/\/$/, '') || '/';

  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET,OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    });
    res.end();
    return;
  }

  if (path === '/styles') {
    json(res, 200, { items: STYLES });
    return;
  }

  if (path === '/comunas') {
    json(res, 200, { items: COMUNAS });
    return;
  }

  if (path === '/academies') {
    const page = Math.max(1, Number(url.searchParams.get('page') ?? '1'));
    const pageSize = Math.max(1, Number(url.searchParams.get('page_size') ?? '20'));
    const start = (page - 1) * pageSize;
    const items = ACADEMIES.slice(start, start + pageSize);
    json(res, 200, { items, page, page_size: pageSize, total: ACADEMIES.length });
    return;
  }

  const m = path.match(/^\/academies\/([^/]+)$/);
  if (m) {
    const slug = decodeURIComponent(m[1]);
    const found = ACADEMIES.find((a) => a.slug === slug);
    if (found) {
      json(res, 200, found);
      return;
    }
    json(res, 404, { detail: 'Not found' });
    return;
  }

  json(res, 404, { detail: 'Not found' });
});

server.listen(port, () => {
  console.log(`fixture API listening on http://localhost:${port}`);
});
