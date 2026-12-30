import {
	ActivityType,
	Client,
	GatewayIntentBits,
	REST,
	Routes,
} from "discord.js";
import { config } from "dotenv";

config({ path: ".env.production" });

const client = new Client({ intents: [GatewayIntentBits.Guilds] });

client.once("clientReady", async () => {
	const clientId = client.application.id;

	client.user.setActivity({
		name: "🚧 Maintence Mode 🚧",
		type: ActivityType.Custom,
	});

	const rest = new REST({ version: "10" }).setToken(process.env.TOKEN);

	try {
		console.log("Removing all global commands...");

		const globalCommands = await rest.get(Routes.applicationCommands(clientId));
		for (const cmd of globalCommands) {
			await rest.delete(Routes.applicationCommand(clientId, cmd.id));
			console.log(`Global command "${cmd.name}" removed`);
		}
		console.log("All global commands removed.");

		for (const [guildId, guild] of client.guilds.cache) {
			try {
				console.log(
					`Removing commands from guild "${guild.name}" (${guildId})...`,
				);
				const guildCommands = await rest.get(
					Routes.applicationGuildCommands(clientId, guildId),
				);
				for (const cmd of guildCommands) {
					await rest.delete(
						Routes.applicationGuildCommand(clientId, guildId, cmd.id),
					);
					console.log(
						`Command "${cmd.name}" removed from guild "${guild.name}"`,
					);
				}
			} catch (err) {
				console.warn(`Could not access guild "${guild.name}": ${err.message}`);
			}
		}

		console.log("Finished removing commands from all accessible guilds.");
	} catch (error) {
		console.error(error);
	} finally {
		client.destroy();
	}
});

client.login(process.env.TOKEN);
