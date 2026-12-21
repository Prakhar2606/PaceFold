import type { FoodItem } from '@/types/nutrition';

export type FoodCategory =
  | 'Breakfast'
  | 'Breads'
  | 'Rice & Grains'
  | 'Dal & Pulses'
  | 'Vegetables'
  | 'Dairy'
  | 'Fruits'
  | 'Nuts & Seeds'
  | 'Snacks'
  | 'Beverages'
  | 'Non-Veg'
  | 'Other';

export interface SearchableFood extends FoodItem {
  category: FoodCategory;
  aliases: string[];
  popular: boolean;
}

type Diet = 'veg' | 'vegan' | 'egg' | 'nonveg';

function food(
  id: string,
  name: string,
  category: FoodCategory,
  servingSize: number,
  servingUnit: string,
  calories: number,
  protein: number,
  carbohydrates: number,
  fat: number,
  diet: Diet,
  aliases: string[] = [],
  popular = false
): SearchableFood {
  return {
    id,
    name,
    category,
    servingSize,
    servingUnit,
    nutrients: {
      calories,
      protein,
      carbohydrates,
      fat,
    },
    isVegetarian:
      diet === 'veg' || diet === 'vegan',
    isVegan: diet === 'vegan',
    containsEgg: diet === 'egg',
    aliases,
    popular,
  };
}

export const FOODS: SearchableFood[] = [

  // ==========================
  // INDIAN BREAKFAST
  // ==========================

  food('poha', 'Vegetable Poha', 'Breakfast',
    150, 'g', 220, 5, 35, 7, 'vegan',
    ['poha', 'chivda', 'पोहा'], true),

  food('upma', 'Vegetable Upma', 'Breakfast',
    150, 'g', 210, 5, 32, 7, 'vegan',
    ['suji', 'rava', 'उपमा']),

  food('idli', 'Idli', 'Breakfast',
    1, 'piece', 60, 2, 12, 0.5, 'vegan',
    ['idly', 'इडली'], true),

  food('dosa', 'Plain Dosa', 'Breakfast',
    1, 'piece', 170, 4, 27, 5, 'vegan',
    ['dosai', 'डोसा']),

  food('masala-dosa', 'Masala Dosa', 'Breakfast',
    1, 'piece', 300, 7, 45, 10, 'vegan',
    ['aloo dosa']),

  food('besan-chilla', 'Besan Chilla', 'Breakfast',
    1, 'piece', 130, 6, 16, 5, 'vegan',
    ['cheela', 'chila', 'बेसन चीला'], true),

  food('moong-chilla', 'Moong Dal Chilla', 'Breakfast',
    1, 'piece', 120, 7, 15, 3.5, 'vegan',
    ['moong cheela']),

  food('daliya', 'Cooked Vegetable Daliya', 'Breakfast',
    150, 'g', 165, 5, 28, 4, 'vegan',
    ['dalia', 'broken wheat', 'दलिया']),

  food('oats', 'Rolled Oats (Dry)', 'Breakfast',
    40, 'g', 150, 5, 27, 3, 'vegan',
    ['oatmeal', 'ओट्स'], true),

  food('sabudana', 'Sabudana Khichdi', 'Breakfast',
    150, 'g', 280, 4, 48, 9, 'vegan',
    ['sago', 'साबूदाना']),

  food('dhokla', 'Khaman Dhokla', 'Breakfast',
    100, 'g', 160, 6, 24, 4.5, 'vegan',
    ['khaman', 'ढोकला']),

  food('uttapam', 'Vegetable Uttapam', 'Breakfast',
    1, 'piece', 180, 5, 30, 4.5, 'vegan',
    ['utthapam']),

  // ==========================
  // BREADS
  // ==========================

  food('roti', 'Whole Wheat Roti', 'Breads',
    1, 'piece', 110, 3.5, 22, 0.8, 'vegan',
    ['chapati', 'phulka', 'fulka', 'रोटी', 'चपाती'], true),

  food('ghee-roti', 'Roti with Ghee', 'Breads',
    1, 'piece', 155, 3.5, 22, 5.8, 'veg',
    ['ghee chapati']),

  food('paratha', 'Plain Paratha', 'Breads',
    1, 'piece', 220, 5, 30, 9, 'vegan',
    ['parantha', 'पराठा']),

  food('aloo-paratha', 'Aloo Paratha', 'Breads',
    1, 'piece', 280, 6, 40, 10.5, 'vegan',
    ['potato paratha', 'आलू पराठा'], true),

  food('paneer-paratha', 'Paneer Paratha', 'Breads',
    1, 'piece', 320, 12, 35, 15, 'veg'),

  food('gobhi-paratha', 'Gobhi Paratha', 'Breads',
    1, 'piece', 240, 6, 34, 9, 'vegan',
    ['gobi paratha']),

  food('puri', 'Puri', 'Breads',
    1, 'piece', 110, 2, 13, 5.5, 'vegan',
    ['poori', 'पूरी']),

  food('bhatura', 'Bhatura', 'Breads',
    1, 'piece', 250, 5, 33, 11, 'veg',
    ['bhature']),

  food('naan', 'Plain Naan', 'Breads',
    1, 'piece', 260, 8, 45, 6, 'veg'),

  food('butter-naan', 'Butter Naan', 'Breads',
    1, 'piece', 310, 8, 45, 11.5, 'veg'),

  food('brown-bread', 'Whole Wheat Bread', 'Breads',
    1, 'slice', 75, 3, 13, 1.2, 'veg',
    ['brown bread', 'toast']),

  food('white-bread', 'White Bread', 'Breads',
    1, 'slice', 80, 2.5, 15, 1.1, 'veg'),

  // ==========================
  // RICE AND GRAINS
  // ==========================

  food('white-rice', 'Cooked White Rice', 'Rice & Grains',
    100, 'g', 130, 2.7, 28, 0.3, 'vegan',
    ['chawal', 'rice', 'भात', 'चावल'], true),

  food('brown-rice', 'Cooked Brown Rice', 'Rice & Grains',
    100, 'g', 123, 2.7, 26, 1, 'vegan'),

  food('jeera-rice', 'Jeera Rice', 'Rice & Grains',
    150, 'g', 230, 4, 40, 6, 'vegan'),

  food('veg-pulao', 'Vegetable Pulao', 'Rice & Grains',
    150, 'g', 240, 5, 40, 7, 'vegan',
    ['pulav', 'पुलाव']),

  food('veg-biryani', 'Vegetable Biryani', 'Rice & Grains',
    200, 'g', 320, 7, 50, 10, 'vegan'),

  food('khichdi', 'Moong Dal Khichdi', 'Rice & Grains',
    200, 'g', 230, 9, 37, 5, 'vegan',
    ['khichri', 'खिचड़ी'], true),

  food('quinoa', 'Cooked Quinoa', 'Rice & Grains',
    100, 'g', 120, 4.4, 21, 1.9, 'vegan'),

  food('fried-rice', 'Vegetable Fried Rice', 'Rice & Grains',
    200, 'g', 330, 7, 49, 12, 'vegan'),

  food('millet', 'Cooked Millet', 'Rice & Grains',
    100, 'g', 119, 3.5, 24, 1, 'vegan',
    ['bajra', 'millet']),

  // ==========================
  // DAL AND PULSES
  // ==========================

  food('arhar-dal', 'Cooked Arhar Dal', 'Dal & Pulses',
    150, 'g', 170, 9, 25, 4, 'vegan',
    ['toor dal', 'tur dal', 'dal', 'दाल'], true),

  food('dal-tadka', 'Dal Tadka', 'Dal & Pulses',
    150, 'g', 190, 9, 25, 6, 'vegan',
    ['yellow dal'], true),

  food('moong-dal', 'Cooked Moong Dal', 'Dal & Pulses',
    150, 'g', 160, 10, 25, 2, 'vegan',
    ['mung dal', 'मूंग दाल']),

  food('masoor-dal', 'Cooked Masoor Dal', 'Dal & Pulses',
    150, 'g', 175, 12, 28, 1.5, 'vegan',
    ['red lentils']),

  food('chana-dal', 'Cooked Chana Dal', 'Dal & Pulses',
    150, 'g', 200, 10, 30, 4.5, 'vegan'),

  food('rajma', 'Rajma Curry', 'Dal & Pulses',
    150, 'g', 210, 10, 30, 6, 'vegan',
    ['kidney beans', 'राजमा'], true),

  food('chole', 'Chole Curry', 'Dal & Pulses',
    150, 'g', 240, 11, 32, 8, 'vegan',
    ['chickpeas', 'chana', 'छोले'], true),

  food('black-chana', 'Boiled Black Chana', 'Dal & Pulses',
    100, 'g', 164, 8.9, 27, 2.6, 'vegan',
    ['kala chana']),

  food('sprouts', 'Steamed Moong Sprouts', 'Dal & Pulses',
    100, 'g', 40, 4, 6, 0.4, 'vegan',
    ['ankurit moong', 'sprouted mung']),

  food('soya-chunks', 'Soya Chunks (Dry)', 'Dal & Pulses',
    50, 'g', 173, 26, 16.5, 0.3, 'vegan',
    ['soy chunks', 'nutrela'], true),

  food('dal-makhani', 'Dal Makhani', 'Dal & Pulses',
    150, 'g', 250, 10, 28, 11, 'veg'),

  food('sambar', 'Vegetable Sambar', 'Dal & Pulses',
    150, 'g', 110, 5, 16, 3, 'vegan',
    ['sambhar']),

  // ==========================
  // VEGETABLES
  // ==========================

  food('aloo-sabzi', 'Aloo Sabzi', 'Vegetables',
    100, 'g', 135, 2.5, 20, 5, 'vegan',
    ['potato curry', 'आलू']),

  food('bhindi', 'Bhindi Sabzi', 'Vegetables',
    100, 'g', 110, 2, 10, 7, 'vegan',
    ['okra', 'lady finger', 'भिंडी']),

  food('gobhi', 'Gobhi Sabzi', 'Vegetables',
    100, 'g', 90, 3, 9, 5, 'vegan',
    ['cauliflower', 'गोभी']),

  food('lauki', 'Lauki Sabzi', 'Vegetables',
    100, 'g', 65, 1.5, 6, 4, 'vegan',
    ['bottle gourd', 'घिया', 'लौकी']),

  food('palak', 'Cooked Palak', 'Vegetables',
    100, 'g', 65, 3, 6, 3.5, 'vegan',
    ['spinach', 'पालक']),

  food('mixed-veg', 'Mixed Vegetable Sabzi', 'Vegetables',
    100, 'g', 110, 3, 14, 5, 'vegan',
    ['mix veg', 'sabji', 'sabzi'], true),

  food('aloo-gobhi', 'Aloo Gobhi', 'Vegetables',
    100, 'g', 120, 3, 16, 5, 'vegan'),

  food('baingan', 'Baingan Bharta', 'Vegetables',
    100, 'g', 100, 2, 10, 6, 'vegan',
    ['brinjal', 'eggplant']),

  food('cucumber', 'Cucumber', 'Vegetables',
    100, 'g', 15, 0.7, 3.6, 0.1, 'vegan',
    ['kheera', 'kakdi', 'खीरा']),

  food('carrot', 'Raw Carrot', 'Vegetables',
    100, 'g', 41, 0.9, 10, 0.2, 'vegan',
    ['gajar', 'गाजर']),

  food('beetroot', 'Beetroot', 'Vegetables',
    100, 'g', 43, 1.6, 10, 0.2, 'vegan',
    ['chukandar', 'चुकंदर']),

  food('tomato', 'Tomato', 'Vegetables',
    100, 'g', 18, 0.9, 3.9, 0.2, 'vegan',
    ['tamatar', 'टमाटर']),

  // ==========================
  // DAIRY
  // ==========================

  food('paneer', 'Full Fat Paneer', 'Dairy',
    100, 'g', 265, 18, 3, 20, 'veg',
    ['cottage cheese', 'पनीर'], true),

  food('milk', 'Toned Milk', 'Dairy',
    250, 'ml', 150, 8, 12, 7.5, 'veg',
    ['doodh', 'दूध'], true),

  food('full-milk', 'Full Cream Milk', 'Dairy',
    250, 'ml', 225, 8, 12, 16, 'veg'),

  food('curd', 'Plain Curd', 'Dairy',
    100, 'g', 61, 3.5, 4.7, 3.3, 'veg',
    ['dahi', 'yogurt', 'दही'], true),

  food('greek-yogurt', 'Plain Greek Yogurt', 'Dairy',
    100, 'g', 75, 9, 4, 2.5, 'veg'),

  food('chaas', 'Plain Buttermilk', 'Dairy',
    250, 'ml', 65, 3.5, 7, 2.5, 'veg',
    ['chaach', 'chhach', 'छाछ']),

  food('lassi', 'Sweet Lassi', 'Dairy',
    250, 'ml', 220, 7, 35, 6, 'veg'),

  food('cheese', 'Cheese Slice', 'Dairy',
    1, 'slice', 65, 4, 1, 5, 'veg'),

  food('ghee', 'Ghee', 'Dairy',
    5, 'g', 45, 0, 0, 5, 'veg',
    ['clarified butter', 'घी']),

  food('butter', 'Butter', 'Dairy',
    10, 'g', 72, 0.1, 0.1, 8, 'veg'),

  food('paneer-bhurji', 'Paneer Bhurji', 'Dairy',
    150, 'g', 310, 18, 9, 23, 'veg'),

  food('palak-paneer', 'Palak Paneer', 'Dairy',
    150, 'g', 240, 12, 10, 17, 'veg'),

  // ==========================
  // FRUITS
  // ==========================

  food('banana', 'Banana', 'Fruits',
    1, 'medium', 105, 1.3, 27, 0.4, 'vegan',
    ['kela', 'केला'], true),

  food('apple', 'Apple', 'Fruits',
    1, 'medium', 95, 0.5, 25, 0.3, 'vegan',
    ['seb', 'सेब'], true),

  food('orange', 'Orange', 'Fruits',
    1, 'medium', 62, 1.2, 15, 0.2, 'vegan',
    ['santra', 'संतरा']),

  food('mango', 'Mango', 'Fruits',
    100, 'g', 60, 0.8, 15, 0.4, 'vegan',
    ['aam', 'आम']),

  food('papaya', 'Papaya', 'Fruits',
    100, 'g', 43, 0.5, 11, 0.3, 'vegan',
    ['papita', 'पपीता']),

  food('guava', 'Guava', 'Fruits',
    100, 'g', 68, 2.6, 14, 1, 'vegan',
    ['amrood', 'अमरूद']),

  food('pomegranate', 'Pomegranate Seeds', 'Fruits',
    100, 'g', 83, 1.7, 19, 1.2, 'vegan',
    ['anar', 'anaar', 'अनार']),

  food('watermelon', 'Watermelon', 'Fruits',
    100, 'g', 30, 0.6, 7.6, 0.2, 'vegan',
    ['tarbooz', 'तरबूज']),

  food('grapes', 'Grapes', 'Fruits',
    100, 'g', 69, 0.7, 18, 0.2, 'vegan',
    ['angoor', 'अंगूर']),

  food('pineapple', 'Pineapple', 'Fruits',
    100, 'g', 50, 0.5, 13, 0.1, 'vegan',
    ['ananas']),

  food('pear', 'Pear', 'Fruits',
    100, 'g', 57, 0.4, 15, 0.1, 'vegan',
    ['nashpati']),

  food('kiwi', 'Kiwi', 'Fruits',
    100, 'g', 61, 1.1, 15, 0.5, 'vegan'),

  // ==========================
  // NUTS AND SEEDS
  // ==========================

  food('almonds', 'Almonds', 'Nuts & Seeds',
    10, 'g', 58, 2.1, 2.2, 5, 'vegan',
    ['badam', 'बादाम'], true),

  food('cashews', 'Cashews', 'Nuts & Seeds',
    10, 'g', 55, 1.8, 3, 4.4, 'vegan',
    ['kaju', 'काजू']),

  food('walnuts', 'Walnuts', 'Nuts & Seeds',
    10, 'g', 65, 1.5, 1.4, 6.5, 'vegan',
    ['akhrot']),

  food('peanuts', 'Roasted Peanuts', 'Nuts & Seeds',
    30, 'g', 170, 7.5, 5, 14, 'vegan',
    ['moongfali', 'groundnuts']),

  food('chia', 'Chia Seeds', 'Nuts & Seeds',
    10, 'g', 49, 1.7, 4.2, 3.1, 'vegan'),

  food('flax', 'Flax Seeds', 'Nuts & Seeds',
    10, 'g', 53, 1.8, 2.9, 4.2, 'vegan',
    ['alsi']),

  food('pumpkin-seeds', 'Pumpkin Seeds', 'Nuts & Seeds',
    10, 'g', 56, 3, 1.1, 4.9, 'vegan'),

  food('peanut-butter', 'Peanut Butter', 'Nuts & Seeds',
    15, 'g', 90, 3.8, 3, 7.5, 'vegan'),

  // ==========================
  // SNACKS
  // ==========================

  food('roasted-chana', 'Roasted Chana', 'Snacks',
    30, 'g', 110, 6, 18, 1.8, 'vegan',
    ['bhuna chana'], true),

  food('makhana', 'Dry Roasted Makhana', 'Snacks',
    30, 'g', 105, 3, 22, 0.3, 'vegan',
    ['fox nuts', 'मखाना']),

  food('samosa', 'Aloo Samosa', 'Snacks',
    1, 'piece', 260, 5, 30, 13, 'vegan',
    ['समोसा']),

  food('kachori', 'Dal Kachori', 'Snacks',
    1, 'piece', 230, 5, 27, 11, 'vegan'),

  food('pakora', 'Vegetable Pakora', 'Snacks',
    100, 'g', 280, 7, 29, 15, 'vegan',
    ['pakoda', 'bhajiya']),

  food('biscuits', 'Marie Biscuits', 'Snacks',
    30, 'g', 130, 2, 22, 4, 'veg'),

  food('namkeen', 'Mixed Namkeen', 'Snacks',
    30, 'g', 160, 4, 14, 10, 'vegan'),

  food('popcorn', 'Air Popped Popcorn', 'Snacks',
    25, 'g', 97, 3.2, 19, 1.1, 'vegan'),

  food('sandwich', 'Vegetable Sandwich', 'Snacks',
    1, 'piece', 220, 6, 32, 8, 'veg'),

  food('gulab-jamun', 'Gulab Jamun', 'Snacks',
    1, 'piece', 150, 2, 22, 6, 'veg'),

  food('rasgulla', 'Rasgulla', 'Snacks',
    1, 'piece', 125, 3, 25, 1.5, 'veg'),

  food('dark-chocolate', 'Dark Chocolate', 'Snacks',
    20, 'g', 120, 1.5, 9, 8.5, 'veg'),

  // ==========================
  // BEVERAGES
  // ==========================

  food('tea', 'Milk Tea with Sugar', 'Beverages',
    150, 'ml', 80, 2, 12, 2.7, 'veg',
    ['chai', 'चाय'], true),

  food('tea-no-sugar', 'Milk Tea without Sugar', 'Beverages',
    150, 'ml', 48, 2, 4, 2.7, 'veg',
    ['sugar free chai']),

  food('black-tea', 'Unsweetened Black Tea', 'Beverages',
    150, 'ml', 2, 0, 0.5, 0, 'vegan'),

  food('coffee', 'Milk Coffee with Sugar', 'Beverages',
    150, 'ml', 90, 3, 12, 3.3, 'veg'),

  food('black-coffee', 'Unsweetened Black Coffee', 'Beverages',
    150, 'ml', 3, 0.3, 0, 0, 'vegan'),

  food('coconut-water', 'Coconut Water', 'Beverages',
    250, 'ml', 48, 0.5, 11, 0, 'vegan',
    ['nariyal pani']),

  food('orange-juice', 'Orange Juice', 'Beverages',
    200, 'ml', 90, 1.4, 21, 0.4, 'vegan'),

  food('lemon-water', 'Unsweetened Lemon Water', 'Beverages',
    250, 'ml', 8, 0.1, 2, 0, 'vegan',
    ['nimbu pani']),

  food('cola', 'Regular Cola', 'Beverages',
    250, 'ml', 105, 0, 26, 0, 'vegan'),

  // ==========================
  // NON-VEGETARIAN
  // ==========================

  food('boiled-egg', 'Boiled Egg', 'Non-Veg',
    1, 'large', 78, 6.3, 0.6, 5.3, 'egg',
    ['anda', 'अंडा', 'egg'], true),

  food('egg-white', 'Cooked Egg White', 'Non-Veg',
    1, 'large', 17, 3.6, 0.2, 0, 'egg'),

  food('omelette', 'Two Egg Omelette', 'Non-Veg',
    1, 'serving', 200, 13, 2, 15, 'egg'),

  food('egg-bhurji', 'Egg Bhurji', 'Non-Veg',
    150, 'g', 220, 14, 6, 15.5, 'egg'),

  food('chicken-breast', 'Cooked Chicken Breast', 'Non-Veg',
    100, 'g', 165, 31, 0, 3.6, 'nonveg',
    ['grilled chicken', 'chicken'], true),

  food('chicken-curry', 'Chicken Curry', 'Non-Veg',
    150, 'g', 250, 22, 8, 14, 'nonveg'),

  food('chicken-biryani', 'Chicken Biryani', 'Non-Veg',
    200, 'g', 360, 18, 46, 12, 'nonveg'),

  food('fish', 'Cooked Rohu Fish', 'Non-Veg',
    100, 'g', 130, 22, 0, 4.7, 'nonveg',
    ['machli', 'मछली']),

  food('fish-curry', 'Fish Curry', 'Non-Veg',
    150, 'g', 220, 20, 7, 12.5, 'nonveg'),

  food('mutton', 'Mutton Curry', 'Non-Veg',
    150, 'g', 300, 22, 7, 20, 'nonveg'),

  // ==========================
  // OTHER
  // ==========================

  food('tofu', 'Firm Tofu', 'Other',
    100, 'g', 144, 17, 3, 8.7, 'vegan',
    ['soy paneer']),

  food('whey', 'Whey Protein Powder', 'Other',
    30, 'g', 120, 24, 3, 1.5, 'veg',
    ['protein powder', 'whey protein']),

  food('sugar', 'Sugar', 'Other',
    5, 'g', 20, 0, 5, 0, 'vegan',
    ['chini', 'चीनी']),

  food('jaggery', 'Jaggery', 'Other',
    10, 'g', 38, 0, 9.5, 0, 'vegan',
    ['gur', 'gud', 'गुड़']),

  food('oil', 'Cooking Oil', 'Other',
    5, 'g', 45, 0, 0, 5, 'vegan',
    ['tel', 'refined oil']),

  food('honey', 'Honey', 'Other',
    10, 'g', 30, 0, 8, 0, 'veg',
    ['shahad', 'शहद']),

  food('litti', 'Litti without Ghee', 'Other',
    1, 'piece', 170, 6, 29, 3.5, 'vegan',
    ['लिट्टी']),

  food('chokha', 'Aloo Baingan Chokha', 'Other',
    100, 'g', 95, 2, 14, 3.5, 'vegan',
    ['चोखा']),
];

export function getFoodById(
  id: string
): SearchableFood | undefined {
  return FOODS.find(item => item.id === id);
}

export const FOOD_CATEGORIES: FoodCategory[] = [
  'Breakfast',
  'Breads',
  'Rice & Grains',
  'Dal & Pulses',
  'Vegetables',
  'Dairy',
  'Fruits',
  'Nuts & Seeds',
  'Snacks',
  'Beverages',
  'Non-Veg',
  'Other',
];