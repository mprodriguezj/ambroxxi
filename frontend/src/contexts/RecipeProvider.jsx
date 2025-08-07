import React, { useState, useEffect, useCallback } from 'react';
import RecipeContext from './RecipeContext';

export const RecipeProvider = ({ children }) => {
  const [activeRecipes, setActiveRecipes] = useState([]);
  const [historyRecipes, setHistoryRecipes] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // ──────────────────── Load from localStorage ────────────────────
  useEffect(() => {
    const loadRecipes = () => {
      try {
        const savedActive = JSON.parse(localStorage.getItem('activeRecipes')) || [];
        const savedHistory = JSON.parse(localStorage.getItem('historyRecipes')) || [];
        setActiveRecipes(savedActive);
        setHistoryRecipes(savedHistory);
      } catch (error) {
        console.error("Error loading from localStorage", error);
      } finally {
        setIsLoading(false);
      }
    };

    loadRecipes();
  }, []);

  // ──────────────────── Save to localStorage ──────────────────────
  useEffect(() => {
    if (!isLoading) {
      localStorage.setItem('activeRecipes', JSON.stringify(activeRecipes));
    }
  }, [activeRecipes, isLoading]);

  useEffect(() => {
    if (!isLoading) {
      localStorage.setItem('historyRecipes', JSON.stringify(historyRecipes));
    }
  }, [historyRecipes, isLoading]);

  // ──────────────────── Add to Active (from modal) ────────────────
  const addActiveRecipe = useCallback((recipe) => {
    const newRecipe = {
      ...recipe,
      id: `recipe_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
      addedDate: new Date().toISOString(),
      isFavorite: false,
      completed: false,
      isActive: true,
    };

    setActiveRecipes(prev => [...prev, newRecipe]);
    return newRecipe;
  }, []);

  // ──────────────────── Move to History ───────────────────────────
  const moveToHistory = useCallback((recipeId) => {
    setActiveRecipes(prev => {
      const recipe = prev.find(r => r.id === recipeId);
      if (!recipe) return prev;

      const updatedRecipe = {
        ...recipe,
        completed: true,
        completedDate: new Date().toISOString(),
        isActive: false
      };

      setHistoryRecipes(history => {
        if (!history.some(r => r.id === recipeId)) {
          return [...history, updatedRecipe];
        }
        return history;
      });

      return prev.filter(r => r.id !== recipeId);
    });
  }, []);

  // ──────────────────── Activate from Browse or History ───────────
  const addToActiveRecipes = useCallback((recipe) => {
    return new Promise((resolve, reject) => {
      const existingRecipe = activeRecipes.find(r => 
        r.id === recipe.id || 
        (r.nombre && recipe.nombre && 
        r.nombre.toLowerCase() === recipe.nombre.toLowerCase())
      );

      if (existingRecipe) {
        console.log('Receta duplicada encontrada:', existingRecipe);
        return reject('Recipe is already active');
      }

      const historyVersion = historyRecipes.find(r => r.id === recipe.id);
      const newId = recipe.id || `recipe-${Date.now()}`;

      const newRecipe = {
        ...recipe,
        id: newId,
        completed: false,
        isActive: true,
        addedDate: new Date().toISOString(),
        isFavorite: historyVersion?.isFavorite || false,
      };

      console.log('Añadiendo nueva receta activa:', newRecipe);
      setActiveRecipes(prev => [...prev, newRecipe]);

      if (historyVersion) {
        console.log('Eliminando del historial:', recipe.id);
        setHistoryRecipes(prev => prev.filter(r => r.id !== recipe.id));
      }

      resolve(newRecipe);
    });
  }, [activeRecipes, historyRecipes]);

  // ──────────────────── Toggle Favorite ───────────────────────────
  const toggleFavorite = useCallback((recipeId) => {
    setActiveRecipes(prev =>
      prev.map(r =>
        r.id === recipeId ? { ...r, isFavorite: !r.isFavorite } : r
      )
    );

    setHistoryRecipes(prev =>
      prev.map(r =>
        r.id === recipeId ? { ...r, isFavorite: !r.isFavorite } : r
      )
    );
  }, []);

  // ──────────────────── Remove from both lists ────────────────────
  const removeRecipe = useCallback((recipeId) => {
    setActiveRecipes(prev => prev.filter(r => r.id !== recipeId));
    setHistoryRecipes(prev => prev.filter(r => r.id !== recipeId));
  }, []);

  // ──────────────────── Reactivate from History ───────────────────
  const reactivateRecipe = useCallback(async (recipeId) => {
    return new Promise((resolve, reject) => {
      setHistoryRecipes(prevHistory => {
        const recipe = prevHistory.find(r => r.id === recipeId);
        if (!recipe) {
          reject('Recipe not found in history');
          return prevHistory;
        }

        const isDuplicate = activeRecipes.some(active => 
          active.id === recipeId || 
          active.nombre.toLowerCase() === recipe.nombre.toLowerCase()
        );

        if (isDuplicate) {
          reject(`La receta "${recipe.nombre}" ya está activa`);
          return prevHistory;
        }

        const newRecipe = {
          ...recipe,
          id: `rec_${Date.now()}`,
          isActive: true,
          completed: false,
          addedDate: new Date().toISOString()
        };

        setActiveRecipes(prev => [...prev, newRecipe]);
        return prevHistory.filter(r => r.id !== recipeId);
      });
    });
  }, [activeRecipes]);

  return (
    <RecipeContext.Provider value={{
      activeRecipes,
      historyRecipes,
      setHistoryRecipes,
      isLoading,
      addActiveRecipe,
      addToActiveRecipes,
      moveToHistory,
      toggleFavorite,
      removeRecipe,
      reactivateRecipe
    }}>
      {children}
    </RecipeContext.Provider>
  );
};
