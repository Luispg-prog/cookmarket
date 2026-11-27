import { 
  collection, 
  doc, 
  setDoc, 
  deleteDoc, 
  onSnapshot, 
  getDocs,
  writeBatch
} from 'firebase/firestore';
import { db } from './config';
import { handleFirestoreError, OperationType } from './firestoreErrors';
import { Recipe, PantryItem, ScheduledMeal, PlannedRecipe, PantryCategory } from '../types';
import { INITIAL_RECIPES, INITIAL_PANTRY } from '../data/initialData';

// ----------------------------------------------------
// 1. SHARED RECIPES (Accessible to all users)
// ----------------------------------------------------
export function subscribeToRecipes(
  onUpdate: (recipes: Recipe[]) => void,
  onError?: (err: Error) => void
) {
  const path = 'recipes';
  const recipesCol = collection(db, path);

  return onSnapshot(
    recipesCol,
    async (snapshot) => {
      // If collection is empty, seed with initial recipes so app is rich out of the box
      if (snapshot.empty) {
        try {
          const batch = writeBatch(db);
          for (const recipe of INITIAL_RECIPES) {
            const recipeDoc = doc(db, 'recipes', recipe.id);
            batch.set(recipeDoc, {
              ...recipe,
              authorId: 'system',
              authorName: 'Chef GastroPlan',
              createdAt: new Date().toISOString()
            });
          }
          await batch.commit();
        } catch {
          // If seeding fails (e.g. non-auth visitor), fallback to in-memory initial recipes
          onUpdate(INITIAL_RECIPES);
          return;
        }
      } else {
        const recipesList: Recipe[] = [];
        snapshot.forEach((docSnap) => {
          recipesList.push({ id: docSnap.id, ...docSnap.data() } as Recipe);
        });
        onUpdate(recipesList);
      }
    },
    (error) => {
      if (onError) onError(error);
      handleFirestoreError(error, OperationType.GET, path);
    }
  );
}

export async function addSharedRecipe(recipe: Recipe, author?: { uid: string; displayName?: string | null }) {
  const path = 'recipes';
  try {
    const docRef = doc(db, path, recipe.id);
    await setDoc(docRef, {
      ...recipe,
      authorId: author?.uid || recipe.authorId || 'anonymous',
      authorName: author?.displayName || recipe.authorName || 'Cocinero de la Comunidad',
      createdAt: recipe.createdAt || new Date().toISOString()
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `${path}/${recipe.id}`);
  }
}

export async function deleteSharedRecipe(recipeId: string) {
  const path = `recipes/${recipeId}`;
  try {
    await deleteDoc(doc(db, 'recipes', recipeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ----------------------------------------------------
// 2. USER PRIVATE PANTRY
// ----------------------------------------------------
export function subscribeToUserPantry(
  userId: string,
  onUpdate: (items: PantryItem[]) => void,
  onError?: (err: Error) => void
) {
  const path = `users/${userId}/pantry`;
  const colRef = collection(db, 'users', userId, 'pantry');

  return onSnapshot(
    colRef,
    async (snapshot) => {
      if (snapshot.empty) {
        // First-time initialization for this user with baseline pantry
        try {
          const batch = writeBatch(db);
          for (const item of INITIAL_PANTRY) {
            const itemRef = doc(db, 'users', userId, 'pantry', item.id);
            batch.set(itemRef, item);
          }
          await batch.commit();
        } catch {
          onUpdate(INITIAL_PANTRY);
          return;
        }
      } else {
        const list: PantryItem[] = [];
        snapshot.forEach((docSnap) => {
          list.push({ id: docSnap.id, ...docSnap.data() } as PantryItem);
        });
        onUpdate(list);
      }
    },
    (error) => {
      if (onError) onError(error);
      handleFirestoreError(error, OperationType.GET, path);
    }
  );
}

export async function saveUserPantryItem(userId: string, item: PantryItem) {
  const path = `users/${userId}/pantry/${item.id}`;
  try {
    const docRef = doc(db, 'users', userId, 'pantry', item.id);
    await setDoc(docRef, item, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteUserPantryItem(userId: string, itemId: string) {
  const path = `users/${userId}/pantry/${itemId}`;
  try {
    await deleteDoc(doc(db, 'users', userId, 'pantry', itemId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function batchUpdateUserPantry(userId: string, items: PantryItem[]) {
  const path = `users/${userId}/pantry`;
  try {
    const batch = writeBatch(db);
    for (const item of items) {
      const itemRef = doc(db, 'users', userId, 'pantry', item.id);
      batch.set(itemRef, item, { merge: true });
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// ----------------------------------------------------
// 3. USER PRIVATE SCHEDULED MEALS (Month Calendar)
// ----------------------------------------------------
export function subscribeToUserScheduledMeals(
  userId: string,
  onUpdate: (meals: ScheduledMeal[]) => void,
  onError?: (err: Error) => void
) {
  const path = `users/${userId}/scheduledMeals`;
  const colRef = collection(db, 'users', userId, 'scheduledMeals');

  return onSnapshot(
    colRef,
    (snapshot) => {
      const list: ScheduledMeal[] = [];
      snapshot.forEach((docSnap) => {
        list.push({ id: docSnap.id, ...docSnap.data() } as ScheduledMeal);
      });
      onUpdate(list);
    },
    (error) => {
      if (onError) onError(error);
      handleFirestoreError(error, OperationType.GET, path);
    }
  );
}

export async function saveUserScheduledMeal(userId: string, meal: ScheduledMeal) {
  const path = `users/${userId}/scheduledMeals/${meal.id}`;
  try {
    const docRef = doc(db, 'users', userId, 'scheduledMeals', meal.id);
    await setDoc(docRef, meal, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteUserScheduledMeal(userId: string, mealId: string) {
  const path = `users/${userId}/scheduledMeals/${mealId}`;
  try {
    await deleteDoc(doc(db, 'users', userId, 'scheduledMeals', mealId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function batchSaveUserScheduledMeals(userId: string, meals: ScheduledMeal[]) {
  const path = `users/${userId}/scheduledMeals`;
  try {
    const batch = writeBatch(db);
    // Delete existing and set new
    const existingSnap = await getDocs(collection(db, 'users', userId, 'scheduledMeals'));
    existingSnap.forEach(d => batch.delete(d.ref));
    for (const meal of meals) {
      const mealRef = doc(db, 'users', userId, 'scheduledMeals', meal.id);
      batch.set(mealRef, meal);
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// ----------------------------------------------------
// 4. USER PRIVATE PLANNED RECIPES
// ----------------------------------------------------
export function subscribeToUserPlannedRecipes(
  userId: string,
  onUpdate: (planned: PlannedRecipe[]) => void,
  onError?: (err: Error) => void
) {
  const path = `users/${userId}/plannedRecipes`;
  const colRef = collection(db, 'users', userId, 'plannedRecipes');

  return onSnapshot(
    colRef,
    (snapshot) => {
      const list: PlannedRecipe[] = [];
      snapshot.forEach((docSnap) => {
        list.push(docSnap.data() as PlannedRecipe);
      });
      onUpdate(list);
    },
    (error) => {
      if (onError) onError(error);
      handleFirestoreError(error, OperationType.GET, path);
    }
  );
}

export async function batchSaveUserPlannedRecipes(userId: string, planned: PlannedRecipe[]) {
  const path = `users/${userId}/plannedRecipes`;
  try {
    const batch = writeBatch(db);
    const existingSnap = await getDocs(collection(db, 'users', userId, 'plannedRecipes'));
    existingSnap.forEach(d => batch.delete(d.ref));
    for (const p of planned) {
      const planRef = doc(db, 'users', userId, 'plannedRecipes', p.recipeId);
      batch.set(planRef, p);
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// ----------------------------------------------------
// 5. USER PRIVATE MANUAL SHOPPING ITEMS
// ----------------------------------------------------
export interface ManualShoppingItemData {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  category: PantryCategory;
  checked: boolean;
}

export function subscribeToUserManualShoppingItems(
  userId: string,
  onUpdate: (items: ManualShoppingItemData[]) => void,
  onError?: (err: Error) => void
) {
  const path = `users/${userId}/manualShoppingItems`;
  const colRef = collection(db, 'users', userId, 'manualShoppingItems');

  return onSnapshot(
    colRef,
    (snapshot) => {
      const list: ManualShoppingItemData[] = [];
      snapshot.forEach((docSnap) => {
        list.push({ id: docSnap.id, ...docSnap.data() } as ManualShoppingItemData);
      });
      onUpdate(list);
    },
    (error) => {
      if (onError) onError(error);
      handleFirestoreError(error, OperationType.GET, path);
    }
  );
}

export async function saveUserManualShoppingItem(userId: string, item: ManualShoppingItemData) {
  const path = `users/${userId}/manualShoppingItems/${item.id}`;
  try {
    const docRef = doc(db, 'users', userId, 'manualShoppingItems', item.id);
    await setDoc(docRef, item, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteUserManualShoppingItem(userId: string, itemId: string) {
  const path = `users/${userId}/manualShoppingItems/${itemId}`;
  try {
    await deleteDoc(doc(db, 'users', userId, 'manualShoppingItems', itemId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
