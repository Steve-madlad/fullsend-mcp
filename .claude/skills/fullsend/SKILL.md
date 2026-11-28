---
name: fullsend
description: Send Telegram messages through the Fullsend MCP tool or, when MCP is unavailable, the Fullsend CLI. Use when a user asks to send a Telegram message, use Fullsend, interact with the Fullsend toolset, verify Fullsend manually, or choose between Fullsend MCP and CLI workloads.
---

# Fullsend

Use Fullsend to send Telegram messages on the user's behalf.

## Choose the sending interface

1. Prefer the connected Fullsend MCP tool for agent workflows. Inspect its available tools and input schema, then call the Telegram sending tool with the required chat ID and message text.
2. Use the `fullsend` CLI only when the MCP tool is unavailable or cannot complete the request and a CLI is available and configured. Send with `fullsend telegram <chatId> <message>`; use only credentials already configured for Fullsend. Never ask the user to paste a bot token into chat or expose credentials in output.
3. If neither interface is available or configured, explain what is missing and ask for the minimum needed to proceed. Do not claim a message was sent.

## Sending and verification

- Send only when the user explicitly asks to send, or has clearly authorized the specific message and recipient. Confirm the exact text and recipient first if either is ambiguous or missing.
- Treat sending as an external action. Do not alter, expand, or add content to the user's message without authorization.
- Check the tool or CLI result. Report success only when it returns a successful result; include the destination and message identifier when available. If it fails or the result is unclear, state that plainly.
- For a manual verification request, inspect the available Fullsend tool or CLI result and configuration status without revealing secrets. Do not send a test message unless the user asks for one.
- Use MCP for tool-native agent work. Use CLI as a direct command-line fallback; do not switch interfaces when the current one can complete the requested work.
