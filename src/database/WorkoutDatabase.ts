import * as SQLite from 'expo-sqlite';

import type {
    WorkoutHistoryRecord,
} from '@/types/history';

interface HistoryRow {
  payload: string;
}

export class WorkoutDatabase {

  private static instance: WorkoutDatabase;

  private databasePromise:
    Promise<SQLite.SQLiteDatabase> | null = null;

  private constructor() {}

  public static getInstance(): WorkoutDatabase {

    if (!WorkoutDatabase.instance) {
      WorkoutDatabase.instance =
        new WorkoutDatabase();
    }

    return WorkoutDatabase.instance;
  }

  private async initialize():
    Promise<SQLite.SQLiteDatabase> {

    const db = await SQLite.openDatabaseAsync(
      'pacefold.db'
    );

    await db.execAsync(`
      PRAGMA journal_mode = WAL;

      CREATE TABLE IF NOT EXISTS workout_history (
        id TEXT PRIMARY KEY NOT NULL,
        workout_id TEXT NOT NULL,
        workout_name TEXT NOT NULL,
        status TEXT NOT NULL,
        started_at TEXT NOT NULL,
        finished_at TEXT NOT NULL,
        duration_seconds INTEGER NOT NULL,
        total_reps INTEGER NOT NULL,
        completed_sets INTEGER NOT NULL,
        payload TEXT NOT NULL
      );

      CREATE INDEX IF NOT EXISTS
        idx_workout_history_finished
      ON workout_history(finished_at);
    `);

    return db;
  }

  public async getDatabase():
    Promise<SQLite.SQLiteDatabase> {

    if (!this.databasePromise) {

      this.databasePromise =
        this.initialize().catch((error) => {

          this.databasePromise = null;

          throw error;
        });
    }

    return this.databasePromise;
  }

  public async saveWorkout(
    result: WorkoutHistoryRecord
  ): Promise<void> {

    // Ignore abandoned sessions without completed sets.

    if (
      result.status === 'cancelled' &&
      result.completedSets === 0
    ) {
      return;
    }

    const db = await this.getDatabase();

    await db.runAsync(
      `
      INSERT OR IGNORE INTO workout_history (
        id,
        workout_id,
        workout_name,
        status,
        started_at,
        finished_at,
        duration_seconds,
        total_reps,
        completed_sets,
        payload
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `,
      [
        result.id,
        result.workoutId,
        result.workoutName,
        result.status,
        result.startedAt,
        result.finishedAt,
        result.durationSeconds,
        result.totalReps,
        result.completedSets,
        JSON.stringify(result),
      ]
    );
  }

  public async getAllWorkouts():
    Promise<WorkoutHistoryRecord[]> {

    const db = await this.getDatabase();

    const rows =
      await db.getAllAsync<HistoryRow>(
        `
        SELECT payload
        FROM workout_history
        ORDER BY finished_at DESC
        `
      );

    return rows.map(
      (row) =>
        JSON.parse(row.payload) as WorkoutHistoryRecord
    );
  }

  public async getWorkoutById(
    id: string
  ): Promise<WorkoutHistoryRecord | null> {

    const db = await this.getDatabase();

    const row =
      await db.getFirstAsync<HistoryRow>(
        `
        SELECT payload
        FROM workout_history
        WHERE id = ?
        `,
        [id]
      );

    return row
      ? JSON.parse(row.payload)as WorkoutHistoryRecord: null;
  }

  public async deleteWorkout(
    id: string
  ): Promise<void> {

    const db = await this.getDatabase();

    await db.runAsync(
      `
      DELETE FROM workout_history
      WHERE id = ?
      `,
      [id]
    );
  }

  public async clearHistory():
    Promise<void> {

    const db = await this.getDatabase();

    await db.runAsync(
      'DELETE FROM workout_history'
    );
  }
}

export const workoutDatabase =
  WorkoutDatabase.getInstance();