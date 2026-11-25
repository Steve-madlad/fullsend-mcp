import { createClerkClient } from "@clerk/backend";
import { generateProtectedResourceMetadata } from "@clerk/mcp-tools/hono";
import {
  McpServer,
  WebStandardStreamableHTTPServerTransport,
} from "@modelcontextprotocol/server";
import {
  sendTelegramMessage,
  telegramSendMessageInputSchema,
} from "fullsend-core";
import { Context, Hono } from "hono";

const clerkPublishableKey = process.env.CLERK_PUBLISHABLE_KEY;
const clerkSecretKey = process.env.CLERK_SECRET_KEY;

if (!clerkPublishableKey || !clerkSecretKey) {
  throw new Error(
    `${!clerkPublishableKey ? "CLERK_PUBLISHABLE_KEY" : "CLERK_SECRET_KEY"} environment variable is missing`,
  );
}

const clerkClient = createClerkClient({
  publishableKey: clerkPublishableKey,
  secretKey: clerkSecretKey,
});

function createServer(botToken: string) {
  const server = new McpServer({
    name: "fullsend-remote",
    version: "0.1",
  });

  server.registerTool(
    "telegram",
    {
      title: "Telegram",
      description: "Send a Telegram message.",
      inputSchema: telegramSendMessageInputSchema,
    },
    async (input) => {
      const response = await sendTelegramMessage({ ...input, botToken });

      return {
        content: [
          {
            type: "text",
            text: `Sent Telegram message ${response.messageId} to chat ${response.chatId}`,
          },
        ],
        structuredContent: response,
      };
    },
  );

  return server;
}

function protectedResourceMetadataUrl(c: Context, botToken: string) {
  return new URL(
    `/.well-known/oauth-protected-resource/${botToken}/mcp`,
    c.req.url,
  ).toString();
}

function unauthorizedMcpResponse(c: Context, botToken: string) {
  c.header(
    "WWW-Authenticate",
    `Bearer resource_metadata="${protectedResourceMetadataUrl(c, botToken)}"`,
  );
  return c.json({ error: "Unauthorized" }, 401);
}

const app = new Hono();

app.get("/.well-known/oauth-protected-resource/:botToken/mcp", (c) => {
  return c.json(
    generateProtectedResourceMetadata({
      publishableKey: clerkPublishableKey,
      resourceUrl: new URL(
        `/${c.req.param("botToken")}/mcp`,
        c.req.url,
      ).toString(),
    }),
  );
});

app.post("/:botToken/mcp", async (c) => {
  const authHeader = c.req.header("authorization");
  const botToken = c.req.param("botToken");

  if (!authHeader?.startsWith("Bearer ")) {
    return unauthorizedMcpResponse(c, botToken);
  }

  try {
    const requestState = await clerkClient.authenticateRequest(c.req.raw, {
      acceptsToken: "oauth_token",
    });

    if (!requestState.isAuthenticated) {
      return unauthorizedMcpResponse(c, botToken);
    }
  } catch (error) {
    return unauthorizedMcpResponse(c, botToken);
  }
  const server = createServer(botToken);

  const transport = new WebStandardStreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
    enableJsonResponse: true,
  });

  await server.connect(transport);

  try {
    return await transport.handleRequest(c.req.raw);
  } finally {
    await server.close();
  }
});

app.notFound((c) => {
  return c.json({ error: "Not found" }, 404);
});

const port = Number(process.env.PORT ?? 3000);

export default {
  port,
  fetch: (req: Request) => {
    const url = new URL(req.url);
    url.protocol = req.headers.get("x-forwarded-proto") ?? url.protocol;
    url.host = req.headers.get("x-forwarded-host") ?? url.host;

    return app.fetch(new Request(url, req));
  },
};
