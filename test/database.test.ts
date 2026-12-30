import assert from 'node:assert/strict';
import test from 'node:test';
import { TournamentDatabase } from '../src/database.js';

test('crée et récupère un tournoi', (context) => {
  const database = new TournamentDatabase();
  context.after(() => database.close());

  const tournament = database.createTournament('Tournoi FIFA', '2026-04-15', 'user-1');

  assert.equal(tournament.name, 'Tournoi FIFA');
  assert.equal(tournament.date, '2026-04-15');
  assert.equal(database.getTournament(tournament.id)?.createdBy, 'user-1');
});

test('inscrit un joueur une seule fois', (context) => {
  const database = new TournamentDatabase();
  context.after(() => database.close());
  const tournament = database.createTournament('Tournoi FIFA', null, 'user-1');

  assert.equal(database.registerPlayer(tournament.id, 'player-1'), 'registered');
  assert.equal(database.registerPlayer(tournament.id, 'player-1'), 'already_registered');
  assert.deepEqual(database.getRegisteredPlayerIds(tournament.id), ['player-1']);
});

test('refuse une inscription à un tournoi inexistant', (context) => {
  const database = new TournamentDatabase();
  context.after(() => database.close());

  assert.equal(database.registerPlayer(999, 'player-1'), 'tournament_not_found');
  assert.deepEqual(database.getRegisteredPlayerIds(999), []);
});
