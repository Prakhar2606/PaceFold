import * as SQLite from 'expo-sqlite';

export class NutritionDatabase {

  private static instance:
    NutritionDatabase;

  private databasePromise:
    Promise<SQLite.SQLiteDatabase> | null =
      null;

  private constructor() {}

  public static getInstance():
    NutritionDatabase {

    if (!NutritionDatabase.instance) {

      NutritionDatabase.instance =
        new NutritionDatabase();
    }

    return NutritionDatabase.instance;
  }

  public async getDatabase():
    Promise<SQLite.SQLiteDatabase> {

    if (!this.databasePromise) {

      this.databasePromise =
        this.initialize().catch(error => {

          this.databasePromise = null;

          throw error;
        });
    }

    return this.databasePromise;
  }

  private async initialize():
    Promise<SQLite.SQLiteDatabase> {

    const database =
      await SQLite.openDatabaseAsync(
        'pacefold-nutrition.db'
      );

    try {

      await database.execAsync(`
        PRAGMA journal_mode = WAL;

        CREATE TABLE IF NOT EXISTS food_diary (

          id TEXT PRIMARY KEY NOT NULL,

          food_id TEXT NOT NULL,

          food_name TEXT NOT NULL,

          meal_type TEXT NOT NULL
            CHECK (
              meal_type IN (
                'breakfast',
                'lunch',
                'snacks',
                'dinner'
              )
            ),

          entry_date TEXT NOT NULL,

          quantity REAL NOT NULL
            CHECK (quantity > 0),

          serving_unit TEXT NOT NULL,

          calories REAL NOT NULL
            CHECK (calories >= 0),

          protein REAL NOT NULL
            CHECK (protein >= 0),

          carbohydrates REAL NOT NULL
            CHECK (carbohydrates >= 0),

          fat REAL NOT NULL
            CHECK (fat >= 0),

          created_at TEXT NOT NULL,

          updated_at TEXT NOT NULL
        );

        CREATE INDEX IF NOT EXISTS
          idx_food_diary_date

        ON food_diary(entry_date);

        CREATE INDEX IF NOT EXISTS
          idx_food_diary_date_meal

        ON food_diary(
          entry_date,
          meal_type
        );
      `);

      return database;

    } catch (error) {

      await database.closeAsync()
        .catch(() => {});

      throw error;
    }
  }
}

export const nutritionDatabase =
  NutritionDatabase.getInstance();