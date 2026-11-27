#!/usr/bin/env node

import { McpServer } from "@modelcontextprotocol/server";
import { StdioServerTransport } from "@modelcontextprotocol/server/stdio";
import { sendTelegramMessage, telegramSendMessageInputSchema } from "@stv-madlabs/fullsend-core";

const server = new McpServer({
  name: "fullsend-local",
  version: "0.1.2",
});

function getTelegramToken() {
  const token = process.env.TELEGRAM_BOT_TOKEN;

  if (!token) {
    throw new Error("TELEGRAM_BOT_TOKEN is required. Configure it in your MCP client environment.");
  }

  return token;
}

server.registerTool(
  "telegram",
  {
    title: "Telegram",
    description: "Send a Telegram message.",
    inputSchema: telegramSendMessageInputSchema,
  },
  async (input) => {
    const token = getTelegramToken();

    const response = await sendTelegramMessage({ ...input, botToken: token });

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

const transport = new StdioServerTransport();
await server.connect(transport);
