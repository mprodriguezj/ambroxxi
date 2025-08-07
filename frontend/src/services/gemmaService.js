import { generateRecipe, getProcessStatus } from './api';

// Función para consultar recetas
export const fetchRecipes = async (preferences, options) => {
  try {
    // Validar que preferences es un objeto
    if (!preferences || typeof preferences !== 'object') {
      throw new Error('Preferencias deben ser un objeto');
    }

    // Preparar los datos para la solicitud
    const requestData = {
      foods: Array.isArray(preferences.foods) ? preferences.foods : [],
      budget: preferences.budget || "",
      time: preferences.time || "",
      condition: preferences.condition || "",
      preference: preferences.preference || "",
      people: Number(preferences.people) || 1,
      plan_type: preferences.plan_type || "single",
      meal_type: preferences.meal_type || "",
      region: preferences.region || "",
      language: options.language,
    };

    // Iniciar el proceso de generación de receta
    const response = await generateRecipe(requestData);

    // Verificar si el process_id fue retornado correctamente
    if (!response || !response.process_id) {
      throw new Error('El proceso de generación de receta no devolvió un process_id');
    }

    const processId = response.process_id;
    console.log(`Proceso de generación iniciado con process_id: ${processId}`);

    // Consultar el estado del proceso
    let processStatus = await getProcessStatus(processId);
    
    // Aquí, por ejemplo, podrías hacer un loop o un setInterval para comprobar el estado cada cierto tiempo
    while (processStatus && processStatus.status !== 'finished') {
      console.log(`El proceso aún está en estado: ${processStatus.status}`);
      // Esperar un poco antes de hacer la siguiente consulta
      await new Promise(resolve => setTimeout(resolve, 5000));  // 5 segundos de espera
      processStatus = await getProcessStatus(processId);
    }

    // Verificar si el proceso terminó correctamente
    if (processStatus.status !== 'finished') {
      throw new Error(`El proceso no terminó correctamente, estado: ${processStatus.status}`);
    }

    // Si el estado es "finished", devolver las recetas
    const recetas = Array.isArray(processStatus.recetas) ? processStatus.recetas : [processStatus.recetas];
    
    if (recetas.length === 0) {
      throw new Error('No se encontraron recetas');
    }

    return recetas;

  } catch (error) {
    console.error('Error en fetchRecipes:', error);
    throw error;
  }
};
