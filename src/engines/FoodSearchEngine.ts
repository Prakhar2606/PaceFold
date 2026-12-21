import {
    FOODS,
    type FoodCategory,
    type SearchableFood,
} from '@/data/foods';

import type {
    DietPreference,
} from '@/types/nutrition';

export type FoodCategoryFilter =
  | 'All'
  | 'High Protein'
  | FoodCategory;

export interface FoodSearchOptions {
  query?: string;
  category?: FoodCategoryFilter;
  dietPreference?: DietPreference;
  limit?: number;
}

export class FoodSearchEngine {

  constructor(
    private readonly foods: SearchableFood[] = FOODS
  ) {}

  private normalize(value: string): string {
    return value
      .normalize('NFC')
      .toLowerCase()
      .trim()
      .replace(/[-_,]+/g, ' ')
      .replace(/\s+/g, ' ');
  }

  private matchesDiet(
    food: SearchableFood,
    diet: DietPreference
  ): boolean {

    switch (diet) {

      case 'vegetarian':
        return food.isVegetarian;

      case 'vegan':
        return food.isVegan;

      case 'eggetarian':
        return food.isVegetarian ||
          food.containsEgg;

      case 'non-vegetarian':
      case 'no-preference':
      default:
        return true;
    }
  }

  private matchesCategory(
    food: SearchableFood,
    category: FoodCategoryFilter
  ): boolean {

    if (category === 'All') {
      return true;
    }

    if (category === 'High Protein') {

      const calories =
        food.nutrients.calories;

      if (calories <= 0) {
        return false;
      }

      return (
        food.nutrients.protein >= 5 &&
        food.nutrients.protein * 4 /
          calories >= 0.20
      );
    }

    return food.category === category;
  }

  private getSearchScore(
    food: SearchableFood,
    query: string
  ): number {

    if (!query) {
      return food.popular ? 10 : 1;
    }

    const name = this.normalize(food.name);

    const aliases = food.aliases.map(
      alias => this.normalize(alias)
    );

    if (name === query) {
      return 100;
    }

    if (aliases.includes(query)) {
      return 95;
    }

    if (name.startsWith(query)) {
      return 85;
    }

    if (
      aliases.some(alias =>
        alias.startsWith(query)
      )
    ) {
      return 75;
    }

    if (name.includes(query)) {
      return 65;
    }

    if (
      aliases.some(alias =>
        alias.includes(query)
      )
    ) {
      return 55;
    }

    const searchableText = [
      name,
      ...aliases,
      this.normalize(food.category),
    ].join(' ');

    const words = query.split(' ');

    if (
      words.every(word =>
        searchableText.includes(word)
      )
    ) {
      return 40;
    }

    return 0;
  }

  public search(
    options: FoodSearchOptions = {}
  ): SearchableFood[] {

    const {
      query = '',
      category = 'All',
      dietPreference = 'no-preference',
      limit,
    } = options;

    const normalizedQuery =
      this.normalize(query);

    const results = this.foods

      .filter(food =>
        this.matchesDiet(
          food,
          dietPreference
        )
      )

      .filter(food =>
        this.matchesCategory(
          food,
          category
        )
      )

      .map(food => ({
        food,
        score: this.getSearchScore(
          food,
          normalizedQuery
        ),
      }))

      .filter(item => item.score > 0)

      .sort((a, b) =>
        b.score - a.score ||
        a.food.name.localeCompare(b.food.name)
      )

      .map(item => item.food);

    return typeof limit === 'number'
      ? results.slice(0, Math.max(0, limit))
      : results;
  }

  public getPopularFoods(
    diet: DietPreference = 'no-preference',
    limit = 10
  ): SearchableFood[] {

    return this.foods

      .filter(food =>
        food.popular &&
        this.matchesDiet(food, diet)
      )

      .slice(0, limit);
  }

  public getById(
    id: string
  ): SearchableFood | undefined {

    return this.foods.find(
      food => food.id === id
    );
  }

  public getTotalFoods(): number {
    return this.foods.length;
  }

  public getSimilarFoods(
    foodId: string,
    diet: DietPreference = 'no-preference'
  ): SearchableFood[] {

    const selected = this.getById(foodId);

    if (!selected) {
      return [];
    }

    return this.foods

      .filter(food =>
        food.id !== foodId &&
        food.category === selected.category &&
        this.matchesDiet(food, diet)
      )

      .slice(0, 5);
  }
}

export const foodSearchEngine =
  new FoodSearchEngine();