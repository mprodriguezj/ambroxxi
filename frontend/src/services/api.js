const backendURL = 'http://localhost:5000'; // Valor por defecto para desarrollo

export const generateRecipeSync = async (data) => {
  try {
    const response = await fetch(`${backendURL}/api/generate/sync`, {  // Usamos la URL desde la variable de entorno
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Error al generar receta.');
    }

    const result = await response.json();
    return result.recetas;
  } catch (error) {
    console.error('Error en la generación síncrona:', error);
    throw error;
  }
};