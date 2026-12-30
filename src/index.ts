import { existsSync } from 'node:fs';
import { Client, Events, GatewayIntentBits, REST, Routes } from 'discord.js';
import { handleTournamentCommand, tournamentCommand } from './commands.js';
import { TournamentDatabase } from './database.js';

if (existsSync('.env')) {
  process.loadEnvFile('.env');
}

const token = process.env.DISCORD_TOKEN;
const clientId = process.env.DISCORD_CLIENT_ID;
const guildId = process.env.DISCORD_GUILD_ID;
const databasePath = process.env.DATABASE_PATH ?? 'data/tournois.sqlite';

if (!token || !clientId) {
  throw new Error('DISCORD_TOKEN et DISCORD_CLIENT_ID sont requis');
}

const database = new TournamentDatabase(databasePath);
const client = new Client({ intents: [GatewayIntentBits.Guilds] });

client.once(Events.ClientReady, (readyClient) => {
  console.log(`Connecté en tant que ${readyClient.user.tag}`);
});

client.on(Events.InteractionCreate, async (interaction) => {
  if (!interaction.isChatInputCommand() || interaction.commandName !== 'tournoi') {
    return;
  }

  await handleTournamentCommand(interaction, database);
});

const rest = new REST({ version: '10' }).setToken(token);
const route = guildId
  ? Routes.applicationGuildCommands(clientId, guildId)
  : Routes.applicationCommands(clientId);

await rest.put(route, { body: [tournamentCommand.toJSON()] });
await client.login(token);
