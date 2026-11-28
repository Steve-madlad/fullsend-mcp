---
name: fullsend
description: Send Telegram messages and work with Fullsend through its MCP tool or CLI. Use when a user asks to send a Telegram message, use or inspect Fullsend, verify it manually, or choose between MCP and CLI.
---

# Fullsend

Use Fullsend to send Telegram messages at the user's request, or to inspect and verify the available Fullsend interfaces when asked.

## Choose an interface

1. **Fullsend MCP is connected and available:** Use MCP. Discover the Fullsend tool and inspect its schema if needed. The Telegram tool is named `telegram` and takes two required string fields: `chatId` (the Telegram chat or user ID) and `message` (the exact text to send). Call it with those fields. The MCP connection supplies its own bot credentials; do not pass a bot token as a tool argument.
2. **Fullsend MCP is not connected, unavailable, or cannot complete the task:** The `fullsend` CLI is an option if a shell is available and the CLI is installed and configured. Run `fullsend telegram "<CHAT_ID>" "<MESSAGE>"`, replacing both placeholders with the recipient ID and exact message. Quote the arguments so spaces and punctuation stay intact. Use the CLI's existing credentials; do not expose credentials in command output or ask the user to paste a bot token into chat.
3. **CLI is installed but not configured:** Tell the user to configure it in their own environment with `fullsend init --telegram-bot-token "<BOT_TOKEN>"`. Do not ask them to send the token in chat or run setup with a token supplied through conversation. After setup, retry the send only when the original request still authorizes it.
4. **Neither interface is usable:** Explain whether MCP is disconnected or the CLI is missing/unconfigured, then ask for the minimum needed to proceed. Do not claim the message was sent.

## Sending rules

- Send only when the user explicitly asks to send or clearly authorizes the specific recipient and text. If the recipient or message is missing or ambiguous, ask a focused question before sending.
- Preserve the user's wording. Do not add, rewrite, or infer message content without authorization.
- Use MCP by default when it is connected and available. Choose CLI as the fallback when MCP is not connected or cannot complete the request; do not require MCP when CLI is a usable option.
- For requests to use or inspect the Fullsend toolset, discover the available Fullsend MCP tools and their schemas. Do not send a message unless requested.
- For manual verification, check MCP connectivity/tool availability or CLI installation/configuration, as applicable. Do not send a test message unless asked.
- Check the result from the interface used. Report success only when its response confirms success; include the destination and message ID when available. If it errors or the result is unclear, say so plainly.
