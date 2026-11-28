// Opcional: gera um esqueleto de tipos a partir do OpenAPI da API em execução.
// Os tipos usados pela aplicação são mantidos à mão em src/types/api.ts (contrato versionado no repo).
import { writeFile } from 'node:fs/promises';

const base = process.env.VITE_API_BASE_URL ?? 'http://localhost:3001/api/v1';
const url = `${base.replace(/\/$/, '')}/openapi.json`;

try {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const spec = await response.json();
  await writeFile('openapi.json', `${JSON.stringify(spec, null, 2)}\n`);
  console.log(`OpenAPI salvo em openapi.json (${url}).`);
} catch (error) {
  console.error(`Não foi possível ler ${url}:`, error);
  console.error('Dica: inicie a API em localhost:3001. Os tipos em src/types/api.ts já estão disponíveis.');
  process.exitCode = 1;
}
