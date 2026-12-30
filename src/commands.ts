import {
  ChatInputCommandInteraction,
  MessageFlags,
  PermissionFlagsBits,
  SlashCommandBuilder,
} from 'discord.js';
import { TournamentDatabase } from './database.js';

export const tournamentCommand = new SlashCommandBuilder()
  .setName('tournoi')
  .setDescription('Gérer les tournois et les inscriptions')
  .addSubcommand((subcommand) =>
    subcommand
      .setName('creer')
      .setDescription('Créer un tournoi')
      .addStringOption((option) =>
        option
          .setName('nom')
          .setDescription('Nom du tournoi')
          .setRequired(true)
          .setMaxLength(100),
      )
      .addStringOption((option) =>
        option
          .setName('date')
          .setDescription('Date du tournoi')
          .setRequired(false)
          .setMaxLength(100),
      ),
  )
  .addSubcommand((subcommand) =>
    subcommand
      .setName('inscription')
      .setDescription('S’inscrire à un tournoi')
      .addIntegerOption((option) =>
        option
          .setName('tournoi')
          .setDescription('Identifiant du tournoi')
          .setRequired(true)
          .setMinValue(1),
      ),
  )
  .addSubcommand((subcommand) =>
    subcommand
      .setName('inscrits')
      .setDescription('Afficher les joueurs inscrits')
      .addIntegerOption((option) =>
        option
          .setName('tournoi')
          .setDescription('Identifiant du tournoi')
          .setRequired(true)
          .setMinValue(1),
      ),
  );

export async function handleTournamentCommand(
  interaction: ChatInputCommandInteraction,
  database: TournamentDatabase,
): Promise<void> {
  try {
    const subcommand = interaction.options.getSubcommand();

    if (subcommand === 'creer') {
      await createTournament(interaction, database);
      return;
    }

    if (subcommand === 'inscription') {
      await registerPlayer(interaction, database);
      return;
    }

    if (subcommand === 'inscrits') {
      await listRegisteredPlayers(interaction, database);
    }
  } catch (error) {
    console.error(error);
    const response = {
      content: 'Une erreur est survenue. Réessaie plus tard.',
      flags: MessageFlags.Ephemeral,
    } as const;

    if (interaction.replied || interaction.deferred) {
      await interaction.followUp(response);
    } else {
      await interaction.reply(response);
    }
  }
}

async function createTournament(
  interaction: ChatInputCommandInteraction,
  database: TournamentDatabase,
): Promise<void> {
  if (!interaction.memberPermissions?.has(PermissionFlagsBits.ManageGuild)) {
    await interaction.reply({
      content: 'Seuls les membres avec la permission « Gérer le serveur » peuvent créer un tournoi.',
      flags: MessageFlags.Ephemeral,
    });
    return;
  }

  const name = interaction.options.getString('nom', true).trim();
  const date = interaction.options.getString('date')?.trim() || null;

  if (!name) {
    await interaction.reply({
      content: 'Le nom du tournoi ne peut pas être vide.',
      flags: MessageFlags.Ephemeral,
    });
    return;
  }

  const tournament = database.createTournament(name, date, interaction.user.id);
  const dateLine = tournament.date ? `\nDate : ${tournament.date}` : '';

  await interaction.reply({
    content: `Tournoi créé : **${tournament.name}**\nID : \`${tournament.id}\`${dateLine}`,
    allowedMentions: { parse: [] },
  });
}

async function registerPlayer(
  interaction: ChatInputCommandInteraction,
  database: TournamentDatabase,
): Promise<void> {
  const tournamentId = interaction.options.getInteger('tournoi', true);
  const result = database.registerPlayer(tournamentId, interaction.user.id);

  if (result === 'tournament_not_found') {
    await interaction.reply({
      content: 'Aucun tournoi ne correspond à cet identifiant.',
      flags: MessageFlags.Ephemeral,
    });
    return;
  }

  if (result === 'already_registered') {
    await interaction.reply({
      content: 'Tu es déjà inscrit à ce tournoi.',
      flags: MessageFlags.Ephemeral,
    });
    return;
  }

  await interaction.reply({
    content: `Inscription confirmée au tournoi \`${tournamentId}\`.`,
    allowedMentions: { parse: [] },
  });
}

async function listRegisteredPlayers(
  interaction: ChatInputCommandInteraction,
  database: TournamentDatabase,
): Promise<void> {
  const tournamentId = interaction.options.getInteger('tournoi', true);
  const tournament = database.getTournament(tournamentId);

  if (!tournament) {
    await interaction.reply({
      content: 'Aucun tournoi ne correspond à cet identifiant.',
      flags: MessageFlags.Ephemeral,
    });
    return;
  }

  const playerIds = database.getRegisteredPlayerIds(tournamentId);
  const content = playerIds.length === 0
    ? `Aucun joueur inscrit au tournoi **${tournament.name}**.`
    : `Joueurs inscrits au tournoi **${tournament.name}** :\n${playerIds
        .map((playerId) => `<@${playerId}>`)
        .join('\n')}`;

  await interaction.reply({
    content,
    allowedMentions: { parse: [] },
  });
}
