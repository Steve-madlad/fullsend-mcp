import { Command } from "commander";
import { sendTelegramMessage } from "fullsend-core";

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

    const response = await sendTelegramMessage({botToken: token, chatId, message})

    console.log("data", response);
    console.log("Message sent to", response.chatId);
  });

await program.parseAsync(process.argv);
