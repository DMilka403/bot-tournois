# Bot Tournois

Bot Discord pour créer des tournois et gérer les inscriptions de joueurs.

## Commandes

- `/tournoi creer` : crée un tournoi avec un nom et une date facultative. Réservé aux membres avec la permission « Gérer le serveur ».
- `/tournoi inscription` : inscrit le joueur au tournoi indiqué par son identifiant.
- `/tournoi inscrits` : affiche les joueurs inscrits à un tournoi.

## Prérequis

- Node.js 22.24 ou plus récent
- Une application Discord avec un bot

## Configuration

1. Crée une application et un bot sur le [Discord Developer Portal](https://discord.com/developers/applications).
2. Copie `.env.example` vers `.env` et renseigne `DISCORD_TOKEN` et `DISCORD_CLIENT_ID`.
3. Pour un enregistrement immédiat des commandes sur un serveur de test, renseigne aussi `DISCORD_GUILD_ID` avec l’identifiant de ce serveur. Sans cette variable, les commandes sont enregistrées globalement.
4. Invite le bot avec les permissions « Commandes de l’application » et « Envoyer des messages ».
5. Ne partage jamais la valeur de `DISCORD_TOKEN`.

## Installation

```bash
npm install
npm run dev
```

## Vérifications

```bash
npm test
npm run build
```

Pour démarrer la version compilée :

```bash
npm run build
npm start
```

Les tournois et inscriptions sont stockés dans `data/tournois.sqlite` par défaut.
