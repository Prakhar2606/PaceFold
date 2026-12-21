import {
    nutritionDatabase,
} from '@/database/NutritionDatabase';

import {
    MEAL_TYPES,
    type CreateFoodDiaryEntry,
    type FoodDiaryEntry,
    type MealType,
    type UpdateFoodDiaryEntry,
} from '@/types/foodDiary';

interface FoodDiaryRow {

  id: string;

  food_id: string;

  food_name: string;

  meal_type: MealType;

  entry_date: string;

  quantity: number;

  serving_unit: string;

  calories: number;

  protein: number;

  carbohydrates: number;

  fat: number;

  created_at: string;

  updated_at: string;
}

export class FoodDiaryRepository {

  private static instance:
    FoodDiaryRepository;

  private constructor() {}

  public static getInstance():
    FoodDiaryRepository {

    if (!FoodDiaryRepository.instance) {

      FoodDiaryRepository.instance =
        new FoodDiaryRepository();
    }

    return FoodDiaryRepository.instance;
  }

  private generateId(): string {

    return (
      `food-${Date.now()}-` +
      Math.random()
        .toString(36)
        .slice(2, 11)
    );
  }

  private validateDate(date: string): void {

    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {

      throw new Error(
        'Invalid date format. Use YYYY-MM-DD.'
      );
    }

    const parsed =
      new Date(`${date}T00:00:00Z`);

    if (
      !Number.isFinite(parsed.getTime()) ||
      parsed.toISOString().slice(0, 10)
        !== date
    ) {

      throw new Error('Invalid calendar date.');
    }
  }

  private validateEntry(
    entry: CreateFoodDiaryEntry
  ): void {

    this.validateDate(entry.date);

    if (!MEAL_TYPES.includes(entry.mealType)) {

      throw new Error('Invalid meal type.');
    }

    if (
      !entry.foodId.trim() ||
      !entry.foodName.trim() ||
      !entry.servingUnit.trim()
    ) {

      throw new Error(
        'Food information is incomplete.'
      );
    }

    if (
      !Number.isFinite(entry.quantity) ||
      entry.quantity <= 0
    ) {

      throw new Error('Invalid food quantity.');
    }

    const nutrients = [
      entry.nutrients.calories,
      entry.nutrients.protein,
      entry.nutrients.carbohydrates,
      entry.nutrients.fat,
    ];

    if (
      nutrients.some(
        value =>
          !Number.isFinite(value) ||
          value < 0
      )
    ) {

      throw new Error(
        'Invalid nutrition values.'
      );
    }
  }

  private mapRow(
    row: FoodDiaryRow
  ): FoodDiaryEntry {

    return {

      id: row.id,

      foodId: row.food_id,

      foodName: row.food_name,

      mealType: row.meal_type,

      date: row.entry_date,

      quantity: row.quantity,

      servingUnit: row.serving_unit,

      nutrients: {

        calories: row.calories,

        protein: row.protein,

        carbohydrates: row.carbohydrates,

        fat: row.fat,
      },

      createdAt: row.created_at,

      updatedAt: row.updated_at,
    };
  }

  public async initialize(): Promise<void> {

    await nutritionDatabase.getDatabase();
  }

  public async addEntry(
    input: CreateFoodDiaryEntry
  ): Promise<FoodDiaryEntry> {

    this.validateEntry(input);

    const database =
      await nutritionDatabase.getDatabase();

    const timestamp =
      new Date().toISOString();

    const entry: FoodDiaryEntry = {

      ...input,

      id: this.generateId(),

      createdAt: timestamp,

      updatedAt: timestamp,
    };

    await database.runAsync(

      `
      INSERT INTO food_diary (

        id,
        food_id,
        food_name,
        meal_type,
        entry_date,
        quantity,
        serving_unit,
        calories,
        protein,
        carbohydrates,
        fat,
        created_at,
        updated_at

      ) VALUES (
        ?, ?, ?, ?, ?, ?, ?,
        ?, ?, ?, ?, ?, ?
      )
      `,

      [
        entry.id,

        entry.foodId,

        entry.foodName,

        entry.mealType,

        entry.date,

        entry.quantity,

        entry.servingUnit,

        entry.nutrients.calories,

        entry.nutrients.protein,

        entry.nutrients.carbohydrates,

        entry.nutrients.fat,

        entry.createdAt,

        entry.updatedAt,
      ]
    );

    return entry;
  }

  public async getEntryById(
    id: string
  ): Promise<FoodDiaryEntry | null> {

    const database =
      await nutritionDatabase.getDatabase();

    const row =
      await database.getFirstAsync<FoodDiaryRow>(

        `
        SELECT *
        FROM food_diary
        WHERE id = ?
        `,

        [id]
      );

    return row
      ? this.mapRow(row)
      : null;
  }

  public async getEntriesByDate(
    date: string
  ): Promise<FoodDiaryEntry[]> {

    this.validateDate(date);

    const database =
      await nutritionDatabase.getDatabase();

    const rows =
      await database.getAllAsync<FoodDiaryRow>(

        `
        SELECT *
        FROM food_diary

        WHERE entry_date = ?

        ORDER BY created_at ASC, id ASC
        `,

        [date]
      );

    return rows.map(
      row => this.mapRow(row)
    );
  }

  public async getEntriesByMeal(
    date: string,
    mealType: MealType
  ): Promise<FoodDiaryEntry[]> {

    this.validateDate(date);

    const database =
      await nutritionDatabase.getDatabase();

    const rows =
      await database.getAllAsync<FoodDiaryRow>(

        `
        SELECT *
        FROM food_diary

        WHERE entry_date = ?
        AND meal_type = ?

        ORDER BY created_at ASC, id ASC
        `,

        [date, mealType]
      );

    return rows.map(
      row => this.mapRow(row)
    );
  }

  public async getEntriesByDateRange(

    startDate: string,

    endDate: string

  ): Promise<FoodDiaryEntry[]> {

    this.validateDate(startDate);

    this.validateDate(endDate);

    if (startDate > endDate) {

      throw new Error(
        'Start date must precede end date.'
      );
    }

    const database =
      await nutritionDatabase.getDatabase();

    const rows =
      await database.getAllAsync<FoodDiaryRow>(

        `
        SELECT *
        FROM food_diary

        WHERE entry_date BETWEEN ? AND ?

        ORDER BY entry_date DESC,
          created_at ASC
        `,

        [startDate, endDate]
      );

    return rows.map(
      row => this.mapRow(row)
    );
  }

  public async updateEntry(

    id: string,

    changes: UpdateFoodDiaryEntry

  ): Promise<FoodDiaryEntry> {

    const existing =
      await this.getEntryById(id);

    if (!existing) {

      throw new Error(
        'Food entry not found.'
      );
    }

    if (
      changes.quantity !== undefined &&
      changes.quantity !== existing.quantity &&
      !changes.nutrients
    ) {

      throw new Error(
        'Updated quantity requires updated nutrition.'
      );
    }

    const updated: FoodDiaryEntry = {

      ...existing,

      ...changes,

      nutrients:
        changes.nutrients ??
        existing.nutrients,

      updatedAt:
        new Date().toISOString(),
    };

    this.validateEntry(updated);

    const database =
      await nutritionDatabase.getDatabase();

    const result = await database.runAsync(

      `
      UPDATE food_diary

      SET meal_type = ?,

          entry_date = ?,

          quantity = ?,

          calories = ?,

          protein = ?,

          carbohydrates = ?,

          fat = ?,

          updated_at = ?

      WHERE id = ?
      `,

      [
        updated.mealType,

        updated.date,

        updated.quantity,

        updated.nutrients.calories,

        updated.nutrients.protein,

        updated.nutrients.carbohydrates,

        updated.nutrients.fat,

        updated.updatedAt,

        id,
      ]
    );

    if (result.changes === 0) {

      throw new Error(
        'Food entry no longer exists.'
      );
    }

    return updated;
  }

  public async deleteEntry(
    id: string
  ): Promise<void> {

    const database =
      await nutritionDatabase.getDatabase();

    await database.runAsync(

      `
      DELETE FROM food_diary
      WHERE id = ?
      `,

      [id]
    );
  }

  public async clearDate(
    date: string
  ): Promise<void> {

    this.validateDate(date);

    const database =
      await nutritionDatabase.getDatabase();

    await database.runAsync(

      `
      DELETE FROM food_diary
      WHERE entry_date = ?
      `,

      [date]
    );
  }

  public async getLoggedDates():
    Promise<string[]> {

    const database =
      await nutritionDatabase.getDatabase();

    const rows =
      await database.getAllAsync<{
        entry_date: string;
      }>(

        `
        SELECT DISTINCT entry_date

        FROM food_diary

        ORDER BY entry_date DESC
        `
      );

    return rows.map(
      row => row.entry_date
    );
  }

  public async clearAll(): Promise<void> {

    const database =
      await nutritionDatabase.getDatabase();

    await database.runAsync(
      'DELETE FROM food_diary'
    );
  }
}

export const foodDiaryRepository =
  FoodDiaryRepository.getInstance();