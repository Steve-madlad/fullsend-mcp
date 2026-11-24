import { Command } from "commander";

type TelegramResponse = {
  ok: boolean;
  result?: {
    message_id?: number;
  };
  description?: string;
};
const program = new Command();
program
  .name("fullsend")
  .description("Fullsend CLI")
  .command("telegram")
  .description("Send a Telegram message")
  .argument("<chatId>", "Telegram chat ID:")
  .argument("<message>", "Message to send")
  .action(async (chatId: string, message: string) => {
    const token = process.env.TELEGRAM_BOT_TOKEN;
    
    if (!token) {
      console.error("Missing Telegram token");
      process.exit(1);
    }

    if (!chatId) {
      console.error("Missing chatId");
      process.exit(1);
    }

    if (!message) {
      console.error("Missing message");
      process.exit(1);
    }

    const response = await fetch(
      `https://api.telegram.org/bot${token}/sendMessage`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          chat_id: chatId,
          text: message,
        }),
      },
    );

    const data = await response.json() as TelegramResponse

    if (!response.ok || !data.ok) {
      const detail = data.description ?? response.statusText;
      console.error(`Telegram API request failed: ${detail}`)
      process.exit(1)
    }
    console.log("data", data);
    console.log("Message sent to", chatId);
  });

await program.parseAsync(process.argv);
