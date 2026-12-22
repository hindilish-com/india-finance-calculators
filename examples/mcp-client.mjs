/**
 * Minimal Node 18+ client example for the Hindilish.com read-only MCP endpoint.
 * Endpoint: https://hindilish.com/mcp
 * Server Card (SEP-1649): https://hindilish.com/.well-known/mcp/server-card.json
 *
 * Usage: node examples/mcp-client.mjs
 */

const MCP_ENDPOINT = 'https://hindilish.com/mcp';

async function rpc(method, params = {}, id = 1) {
  const res = await fetch(MCP_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ jsonrpc: '2.0', id, method, params }),
  });

  if (!res.ok) {
    throw new Error(`HTTP ${res.status}: ${await res.text()}`);
  }

  const data = await res.json();
  if (data.error) {
    throw new Error(`MCP error ${data.error.code}: ${data.error.message}`);
  }
  return data.result;
}

async function main() {
  console.log('1) Listing available MCP tools on Hindilish.com...');
  const tools = await rpc('tools/list', {}, 1);
  console.log(tools.tools?.map((t) => `- ${t.name}: ${t.description}`).join('\n'));

  console.log('\n2) Searching Hindi/Hinglish articles for "income tax"...');
  const search = await rpc(
    'tools/call',
    { name: 'search_articles', arguments: { query: 'income tax', limit: 3 } },
    2,
  );
  console.log(JSON.stringify(search, null, 2));

  console.log('\n3) Fetching live Indian gold & silver rates...');
  const metals = await rpc(
    'tools/call',
    { name: 'get_metal_rates', arguments: {} },
    3,
  );
  console.log(JSON.stringify(metals, null, 2));
}

main().catch((err) => {
  console.error(err.message);
  process.exitCode = 1;
});
