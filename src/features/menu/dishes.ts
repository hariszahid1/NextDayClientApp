import type { ImageSource } from 'expo-image';

import type menuTexts from '@/locales/en/menu.json';

export type Dish = {
  /** Its name and ingredients are in src/locales/<language>/menu.json, under this id. */
  id: keyof typeof menuTexts.dishes;
  category: 'chicken' | 'other';
  image: ImageSource;
  protein: number;
  carbs: number;
  fat: number;
};

/** The dishes on the website's /menu page: same photos and nutrition (grams). */
export const DISHES: Dish[] = [
  { id: 'menu1', category: 'chicken', protein: 28, carbs: 12, fat: 8, image: require('@/assets/images/menu/menu1.webp') },
  { id: 'menu2', category: 'other', protein: 18, carbs: 24, fat: 9, image: require('@/assets/images/menu/menu2.webp') },
  { id: 'menu3', category: 'other', protein: 22, carbs: 30, fat: 6, image: require('@/assets/images/menu/menu3.webp') },
  { id: 'menu4', category: 'chicken', protein: 24, carbs: 15, fat: 5, image: require('@/assets/images/menu/menu4.webp') },
  { id: 'menu5', category: 'chicken', protein: 26, carbs: 45, fat: 7, image: require('@/assets/images/menu/menu5.webp') },
  { id: 'menu6', category: 'other', protein: 10, carbs: 35, fat: 4, image: require('@/assets/images/menu/menu6.webp') },
  { id: 'menu7', category: 'other', protein: 25, carbs: 40, fat: 9, image: require('@/assets/images/menu/menu7.webp') },
  { id: 'menu8', category: 'other', protein: 8, carbs: 38, fat: 5, image: require('@/assets/images/menu/menu8.webp') },
  { id: 'menu9', category: 'chicken', protein: 25, carbs: 28, fat: 6, image: require('@/assets/images/menu/menu9.webp') },
  { id: 'menu10', category: 'other', protein: 24, carbs: 5, fat: 8, image: require('@/assets/images/menu/menu10.webp') },
];

/** Same rule as the website: 4 kcal per gram of protein and carbs, 9 per gram of fat. */
export const caloriesOf = (dish: Dish) => dish.protein * 4 + dish.carbs * 4 + dish.fat * 9;
