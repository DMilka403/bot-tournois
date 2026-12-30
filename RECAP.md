# Bot Tournois — fiche recap

## Explication en 30 secondes

Bot Discord pour organiser des tournois entre amateurs. Un administrateur crée un tournoi, les joueurs s’inscrivent avec son identifiant, et le bot conserve les données ainsi que la liste des participants.

## Commandes Discord

| Commande | Qui peut l’utiliser ? | Action |
| --- | --- | --- |
| `/tournoi creer` | Membre avec la permission « Gérer le serveur » | Crée un tournoi avec un nom et une date facultative |
| `/tournoi inscription` | Tous les membres | Inscrit le joueur au tournoi indiqué par son identifiant |
| `/tournoi inscrits` | Tous les membres | Affiche les joueurs inscrits à un tournoi |

Exemple : le bot donne l’identifiant `1` après la création. Un joueur utilise alors `/tournoi inscription` avec `tournoi:1`.

## Relancer le bot sous Windows

Prérequis : Node.js 22.24 ou plus récent, le dossier du projet et un fichier `.env` correctement rempli.

1. Ouvre PowerShell dans le dossier du projet.
2. Lors du premier lancement uniquement, installe les dépendances :

```powershell
npm install
```

3. Lance le bot :

```powershell
npm run dev
```

4. Attends le message « Connecté en tant que ... ».
5. Pour arrêter le bot, utilise `Ctrl+C` dans PowerShell.

Les lancements suivants nécessitent seulement `npm run dev`.

## Fichier `.env`

Copie `.env.example` en `.env`, puis renseigne :

- `DISCORD_TOKEN` : token du bot, à garder secret ;
- `DISCORD_CLIENT_ID` : Application ID de l’application Discord ;
- `DISCORD_GUILD_ID` : identifiant du serveur de test ;
- `DATABASE_PATH=data/tournois.sqlite` : emplacement de la base de données.

Ne partage jamais la valeur de `DISCORD_TOKEN`.

## Vérifier le projet

```powershell
npm test
npm run build
```

## Organisation du code

- `src/index.ts` : connexion au bot et enregistrement des commandes ;
- `src/commands.ts` : commandes Discord et réponses ;
- `src/database.ts` : stockage des tournois et des inscriptions dans SQLite ;
- `test/database.test.ts` : tests du stockage.

## Points à savoir

- Le bot doit être invité sur le serveur avec les scopes `bot` et `applications.commands`.
- Les tournois et inscriptions sont stockés dans `data/tournois.sqlite`.
- Le bot s’arrête lorsque PowerShell est fermé ; l’hébergement permanent n’est pas encore configuré.
