import { WebStandardStreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js';
import { getSupabaseAdmin } from './_lib/supabaseAdmin.js';
import { resolveMcpCaller } from './_lib/mcpAuth.js';
import { createProPromptMcpServer } from './_lib/mcpServer.js';
import { SITE_URL } from './_lib/seoHtml.js';

const CORS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
  'Access-Control-Allow-Headers':
    'Content-Type, Authorization, X-API-Key, Accept, Mcp-Session-Id, MCP-Protocol-Version',
  'Access-Control-Expose-Headers': 'Mcp-Session-Id, MCP-Protocol-Version',
  'Cache-Control': 'no-store, no-cache, must-revalidate, private',
};

function withCors(response: Response, extraHeaders?: Record<string, string>): Response {
  const headers = new Headers(response.headers);
  for (const [k, v] of Object.entries(CORS_HEADERS)) {
    headers.set(k, v);
  }
  if (extraHeaders) {
    for (const [k, v] of Object.entries(extraHeaders)) {
      headers.set(k, v);
    }
  }
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

function normalizeAcceptHeader(request: Request): Request {
  const accept = (request.headers.get('accept') || '').toLowerCase();
  if (accept.includes('application/json') && accept.includes('text/event-stream')) {
    return request;
  }
  const headers = new Headers(request.headers);
  headers.set('accept', 'application/json, text/event-stream');
  return new Request(request.url, {
    method: request.method,
    headers,
    body: request.body,
    // Required by Node/undici when cloning a Request with a ReadableStream body
    duplex: 'half',
  } as RequestInit);
}

export async function OPTIONS(): Promise<Response> {
  return new Response(null, {
    status: 204,
    headers: CORS_HEADERS,
  });
}

export async function GET(request: Request): Promise<Response> {
  const accept = (request.headers.get('accept') || '').toLowerCase();
  if (accept.includes('text/event-stream')) {
    return new Response(
      JSON.stringify({
        jsonrpc: '2.0',
        error: {
          code: -32000,
          message: 'Method Not Allowed: this stateless MCP endpoint does not support GET SSE streams. Send POST requests instead.',
        },
        id: null,
      }),
      {
        status: 405,
        headers: {
          ...CORS_HEADERS,
          Allow: 'POST, OPTIONS',
          'Content-Type': 'application/json',
        },
      }
    );
  }

  return new Response(
    JSON.stringify(
      {
        name: 'propromptstudio',
        version: '1.0.0',
        transport: 'streamable-http',
        endpoint: `${SITE_URL}/api/mcp`,
        auth: {
          public: 'Connect with no API key to browse catalog, previews, and the free Solaire Atlas sample.',
          authenticated:
            'Send Authorization: Bearer pps_live_... (or X-API-Key) from a Studio Pro, active 30-day Trial, or Unlimited Lifetime account to unlock full Master Prompt templates.',
        },
        tools: ['whoami', 'list_categories', 'search_prompts', 'get_prompt', 'list_favorites'],
        resources: ['prompts://catalog', 'prompt://{id}'],
        prompts: ['use_master_prompt'],
        accountUrl: `${SITE_URL}/account?tab=mcp`,
      },
      null,
      2
    ),
    {
      status: 200,
      headers: {
        ...CORS_HEADERS,
        'Content-Type': 'application/json',
      },
    }
  );
}

export async function DELETE(): Promise<Response> {
  return new Response(
    JSON.stringify({
      jsonrpc: '2.0',
      error: {
        code: -32000,
        message: 'Method Not Allowed: stateless MCP server does not maintain deletable sessions.',
      },
      id: null,
    }),
    {
      status: 405,
      headers: {
        ...CORS_HEADERS,
        Allow: 'POST, OPTIONS',
        'Content-Type': 'application/json',
      },
    }
  );
}

export async function POST(request: Request): Promise<Response> {
  let transport: WebStandardStreamableHTTPServerTransport | null = null;
  let server: ReturnType<typeof createProPromptMcpServer> | null = null;

  try {
    const supabaseAdmin = getSupabaseAdmin();
    const caller = await resolveMcpCaller(supabaseAdmin, request);

    if (caller.invalidKey) {
      return new Response(
        JSON.stringify({
          jsonrpc: '2.0',
          error: {
            code: -32001,
            message: caller.authError || 'Invalid or revoked ProPrompt Studio API key.',
          },
          id: null,
        }),
        {
          status: 401,
          headers: {
            ...CORS_HEADERS,
            'Content-Type': 'application/json',
          },
        }
      );
    }

    const normalizedRequest = normalizeAcceptHeader(request);

    // Fresh server + transport per request to prevent cross-request state leaks
    server = createProPromptMcpServer(supabaseAdmin, caller);
    transport = new WebStandardStreamableHTTPServerTransport({
      sessionIdGenerator: undefined,
      enableJsonResponse: true,
    });

    await server.connect(transport);
    const response = await transport.handleRequest(normalizedRequest);
    return withCors(response);
  } catch (err: any) {
    console.error('[api/mcp] Unhandled MCP error:', err?.message || err);
    return new Response(
      JSON.stringify({
        jsonrpc: '2.0',
        error: {
          code: -32603,
          message: err?.message || 'Internal MCP server error.',
        },
        id: null,
      }),
      {
        status: 500,
        headers: {
          ...CORS_HEADERS,
          'Content-Type': 'application/json',
        },
      }
    );
  } finally {
    if (transport) {
      try {
        await transport.close();
      } catch {
        // Ignore close errors
      }
    }
    if (server) {
      try {
        await server.close();
      } catch {
        // Ignore close errors
      }
    }
  }
}
