// Función para generar receta síncrona (para Browse)
export const generateRecipeSync = async (data) => {
  try {
    const response = await fetch('http://localhost:5000/api/generate/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });

    const responseData = await response.json();

    if (!response.ok) {
      throw new Error(responseData.error || `HTTP error! status: ${response.status}`);
    }

    return responseData.recetas; // Retorna las recetas generadas de forma síncrona
  } catch (error) {
    console.error('Error en generateRecipeSync:', error);
    throw error;
  }
};

// Función para generar receta asíncrona (para Modal)
export const generateRecipeAsync = async (data) => {
  try {
    const response = await fetch('http://localhost:5000/api/generate/async', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });

    const responseData = await response.json();

    if (!response.ok) {
      throw new Error(responseData.error || `HTTP error! status: ${response.status}`);
    }

    // Retorna el process_id para luego consultar el estado
    return responseData.process_id;
  } catch (error) {
    console.error('Error en generateRecipeAsync:', error);
    throw error;
  }
};

// Función para cancelar un proceso en el backend
export const cancelProcess = async (processId) => {
  try {
    const response = await fetch('http://localhost:5000/api/cancel', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ process_id: processId }),
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || `HTTP error! status: ${response.status}`);
    }

    return data;
  } catch (error) {
    console.error('Error al cancelar el proceso:', error);
    throw error;
  }
};
