// Importa las funciones desde api.js que manejan las peticiones
import { generateRecipeSync } from './api';

// Función para consultar recetas de manera sincrónica (para "Browse")
export const fetchRecipesSync = async (preferences, options) => {
  try {
    // Verificar que las preferencias sean un objeto
    if (!preferences || typeof preferences !== 'object') {
      throw new Error('Preferencias deben ser un objeto');
    }

    // Preparar los datos para la solicitud
    const requestData = {
      foods: Array.isArray(preferences.foods) ? preferences.foods : [],
      budget: preferences.budget || '',
      time: preferences.time || '',
      condition: preferences.condition || '',
      preference: preferences.preference || '',
      people: Number(preferences.people) || 1,
      plan_type: preferences.plan_type || 'single',
      meal_type: preferences.meal_type || '',
      region: preferences.region || '',
      language: options.language,
    };

    // Iniciar el proceso de generación de receta sincrónica (para Browse)
    const recetas = await generateRecipeSync(requestData);

    if (recetas.length === 0) {
      throw new Error('No se encontraron recetas');
    }

    return recetas;

  } catch (error) {
    console.error('Error en fetchRecipesSync:', error);
    throw error;
  }
};