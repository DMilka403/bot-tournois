import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

export interface Tournament {
  id: number;
  name: string;
  date: string | null;
  createdBy: string;
  createdAt: string;
}

interface TournamentRow {
  id: number;
  name: string;
  date: string | null;
  created_by: string;
  created_at: string;
}

interface PlayerRow {
  player_id: string;
}

export type RegistrationResult = 'registered' | 'already_registered' | 'tournament_not_found';

export class TournamentDatabase {
  private readonly database: DatabaseSync;

  constructor(path = ':memory:') {
    if (path !== ':memory:') {
      mkdirSync(dirname(path), { recursive: true });
    }

    this.database = new DatabaseSync(path);
    this.database.exec(`
      PRAGMA foreign_keys = ON;
      CREATE TABLE IF NOT EXISTS tournaments (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        date TEXT,
        created_by TEXT NOT NULL,
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
      CREATE TABLE IF NOT EXISTS registrations (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        tournament_id INTEGER NOT NULL,
        player_id TEXT NOT NULL,
        registered_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (tournament_id) REFERENCES tournaments(id) ON DELETE CASCADE,
        UNIQUE (tournament_id, player_id)
      );
    `);
  }

  close(): void {
    this.database.close();
  }

  createTournament(name: string, date: string | null, createdBy: string): Tournament {
    const result = this.database
      .prepare('INSERT INTO tournaments (name, date, created_by) VALUES (?, ?, ?)')
      .run(name, date, createdBy);
    const tournament = this.getTournament(Number(result.lastInsertRowid));

    if (!tournament) {
      throw new Error('Tournoi introuvable après création');
    }

    return tournament;
  }

  getTournament(id: number): Tournament | null {
    const row = this.database
      .prepare('SELECT id, name, date, created_by, created_at FROM tournaments WHERE id = ?')
      .get(id) as TournamentRow | undefined;

    return row ? this.toTournament(row) : null;
  }

  registerPlayer(tournamentId: number, playerId: string): RegistrationResult {
    if (!this.getTournament(tournamentId)) {
      return 'tournament_not_found';
    }

    const result = this.database
      .prepare(`
        INSERT INTO registrations (tournament_id, player_id)
        VALUES (?, ?)
        ON CONFLICT (tournament_id, player_id) DO NOTHING
      `)
      .run(tournamentId, playerId);

    return Number(result.changes) === 1 ? 'registered' : 'already_registered';
  }

  getRegisteredPlayerIds(tournamentId: number): string[] {
    const rows = this.database
      .prepare('SELECT player_id FROM registrations WHERE tournament_id = ? ORDER BY registered_at, id')
      .all(tournamentId) as unknown as PlayerRow[];

    return rows.map((row) => row.player_id);
  }

  private toTournament(row: TournamentRow): Tournament {
    return {
      id: row.id,
      name: row.name,
      date: row.date,
      createdBy: row.created_by,
      createdAt: row.created_at,
    };
  }
}
