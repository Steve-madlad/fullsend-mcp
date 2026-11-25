import {
  telegramSendMessageOptionSchema,
  telegramSendMessageOutputSchema,
  telegramSendMessageRequestSchema,
  telegramSendMessageResponseSchema,
  type TelegramMessageOptions,
  type TelegramMessageOutput,
} from "./schemas";

export async function sendTelegramMessage(
  input: TelegramMessageOptions,
): Promise<TelegramMessageOutput> {
  const parsedInput = telegramSendMessageOptionSchema.parse(input);
  const parsedRequestBody = telegramSendMessageRequestSchema.parse({
    chat_id: input.chatId,
    text: input.message,
  });

  const response = await fetch(
    `https://api.telegram.org/bot${parsedInput.botToken}/sendMessage`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: await Response.json(parsedRequestBody).text(),
    },
  );

  const data = telegramSendMessageResponseSchema.parse(await response.json());

  if (!response.ok || !data.ok || !data.result) {
    throw new Error(data.description || "Telegram request failed");
  }

  return telegramSendMessageOutputSchema.parse({
    ok: true,
    chatId: parsedInput.chatId,
    messageId: data.result.message_id,
  });
}
