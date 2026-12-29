import type { ImageSource } from 'expo-image';

export type Dish = {
  id: string;
  name: string;
  ingredients: string;
  category: 'chicken' | 'other';
  image: ImageSource;
  protein: number;
  carbs: number;
  fat: number;
};

/** The dishes on the website's /menu page: same names, photos and nutrition (grams). */
export const DISHES: Dish[] = [
  { id: 'menu1', name: 'Butter Chicken', category: 'chicken', protein: 28, carbs: 12, fat: 8, image: require('@/assets/images/menu/menu1.webp'), ingredients: 'Chicken breast, tomato purée, Greek yogurt (instead of cream), ginger, garlic, garam masala, turmeric.' },
  { id: 'menu2', name: 'Spiced Scrambled Eggs', category: 'other', protein: 18, carbs: 24, fat: 9, image: require('@/assets/images/menu/menu2.webp'), ingredients: 'Egg whites & whole eggs, onions, tomatoes, green chilies, cilantro, whole wheat toast, spray of olive oil.' },
  { id: 'menu3', name: 'Shrimp Wraps', category: 'other', protein: 22, carbs: 30, fat: 6, image: require('@/assets/images/menu/menu3.webp'), ingredients: 'Grilled shrimp, whole wheat tortilla, lettuce, bell peppers, lemon juice, light yogurt sauce.' },
  { id: 'menu4', name: 'Chicken Pakora', category: 'chicken', protein: 24, carbs: 15, fat: 5, image: require('@/assets/images/menu/menu4.webp'), ingredients: 'Chicken breast pieces, chickpea flour (besan), cumin, chili powder, ginger, baked instead of fried.' },
  { id: 'menu5', name: 'Chicken Biryani', category: 'chicken', protein: 26, carbs: 45, fat: 7, image: require('@/assets/images/menu/menu5.webp'), ingredients: 'Basmati rice, lean chicken, saffron, cardamom, cinnamon, onions, minimal olive oil, yogurt.' },
  { id: 'menu6', name: 'Chickpea Garden Salad', category: 'other', protein: 10, carbs: 35, fat: 4, image: require('@/assets/images/menu/menu6.webp'), ingredients: 'Chickpeas, cucumber, tomato, pomegranate, parsley, lemon juice, dash of olive oil, salt.' },
  { id: 'menu7', name: 'Meatballs with Rice', category: 'other', protein: 25, carbs: 40, fat: 9, image: require('@/assets/images/menu/menu7.webp'), ingredients: 'Lean ground beef or chicken, tomato sauce, garlic, parsley, basmati rice, onions, black pepper.' },
  { id: 'menu8', name: 'Vibrant Quinoa Salad', category: 'other', protein: 8, carbs: 38, fat: 5, image: require('@/assets/images/menu/menu8.webp'), ingredients: 'Quinoa, red cabbage, cucumber, carrots, parsley, lemon-tahini dressing (light), black pepper.' },
  { id: 'menu9', name: 'Toasted Chicken Wrap', category: 'chicken', protein: 25, carbs: 28, fat: 6, image: require('@/assets/images/menu/menu9.webp'), ingredients: 'Grilled chicken breast, thin wrap, lettuce, cucumber, light garlic yogurt dip.' },
  { id: 'menu10', name: 'Lemon Herb Baked Fish', category: 'other', protein: 24, carbs: 5, fat: 8, image: require('@/assets/images/menu/menu10.webp'), ingredients: 'Fish fillet (Whitefish/Salmon), lemon slices, olives, green peppercorns, spinach, herbs.' },
];

/** Same rule as the website: 4 kcal per gram of protein and carbs, 9 per gram of fat. */
export const caloriesOf = (dish: Dish) => dish.protein * 4 + dish.carbs * 4 + dish.fat * 9;
