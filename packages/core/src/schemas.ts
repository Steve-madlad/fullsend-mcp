import { z } from "zod";

export const telegramSendMessageRequestSchema = z.object({
  chat_id: z.string().min(1, "Chat ID is required"),
  text: z.string().min(1, "Text is required"),
});

export const telegramSendMessageInputSchema = z.object({
  chatId: z.string().min(1, "Chat ID is required"),
  message: z.string().min(1, "Message is required"),
});

export const telegramSendMessageOptionSchema =
  telegramSendMessageInputSchema.extend({
    botToken: z.string().min(1, "Bot Token is required"),
  });

export const telegramSendMessageResponseSchema = z.object({
  ok: z.boolean(),
  result: z
    .object({
      message_id: z.number(),
    })
    .optional(),
  description: z.string().optional(),
});

export const telegramSendMessageOutputSchema = z.object({
  ok: z.literal(true),
  chatId: z.string(),
  messageId: z.number(),
});

export type TelegramMessageInput = z.infer<
  typeof telegramSendMessageInputSchema
>;
export type TelegramMessageOutput = z.infer<
  typeof telegramSendMessageOutputSchema
>;
export type TelegramMessageOptions = z.infer<
  typeof telegramSendMessageOptionSchema
>;
