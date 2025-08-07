import requests
import json

def generate_recipe(user_input: dict):
    cantidad = 1
    if user_input.get("plan_type") == "weekly":
        cantidad = 7
    elif user_input.get("plan_type") == "monthly":
        cantidad = 30

    # Obtener los valores del usuario o establecer "sin restricción" por defecto
    region = user_input.get("region") or "sin restricción"
    meal_type = user_input.get("meal_type") or "sin restricción"
    time = user_input.get("time") or "sin restricción"
    budget = user_input.get("budget") or "sin restricción"
    currency = user_input.get("currency") or "COP"
    condition = user_input.get("condition") or "sin restricción"
    preference = user_input.get("preference") or "sin restricción"
    people = user_input.get("people") or 1
    ingredientes_disponibles = user_input.get("foods") or ["sin restricción"]
    language = user_input.get("language")

    # Determinar el idioma
    if language.startswith("es"):
        language = "español"
    else:
        language = "inglés"

    # Crear el prompt final con las condiciones y restricciones
    final_prompt = f"""
Por favor, genera exactamente {cantidad} receta(s) **solo en {language}**, sin texto adicional, sin instrucciones ni comentarios antes o después del JSON.
Receta(s) de tipo {meal_type} para {people} persona(s), propias de la región {region}, que pueda(n) prepararse en un tiempo máximo de {time} minutos y con un presupuesto máximo de {budget} {currency}.
 
Cada receta debe cumplir con las siguientes condiciones:
- La receta debe respetar las **condiciones médicas** siguientes: {condition}.
- La receta debe seguir las **preferencias alimentarias** siguientes: {preference}.
- La receta debe usar principalmente los siguientes **ingredientes disponibles** en la nevera: {ingredientes_disponibles}.

**IMPORTANTE**:
- Si no se especifica presupuesto, tiempo o tipo de comida, condición médica, preferencia alimentaria o ingredientes disponibles estos deben ser tratados como "sin restricción".
- La respuesta debe estar en un formato JSON **válido** y debe **utilizar exactamente las mismas claves** que se presentan a continuación. 
No se deben cometer errores de ortografía, ni modificar, agregar o eliminar claves del formato proporcionado. El formato debe ser el siguiente:

{{
  "recetas": [
    {{
      "nombre": "",
      "descripcion": "",
      "etiquetas": [],
      "personas": "",
      "tiempo_preparacion": "",
      "calorias_porcion": "",
      "ingredientes": [{{ "nombre": "", "cantidad": "" }}],
      "pasos": [""]
    }}
  ]
}}
"""

    try:
        # Realizar la solicitud POST a la API
        response = requests.post(
            "http://localhost:11434/api/generate",
            json={"model": "gemma3n:latest", "prompt": final_prompt, "stream": False}
        )
        response.raise_for_status()
        data = response.json()

        try:
            raw_response = data["response"]

            # Limpiar el texto para quitar backticks y espacios
            clean_response = raw_response.strip()
            if clean_response.startswith("```json"):
                clean_response = clean_response[len("```json"):].strip()
            if clean_response.endswith("```"):
                clean_response = clean_response[:-len("```")].strip()

            # Parsear el JSON limpio
            recipe = json.loads(clean_response)
            return recipe

        except json.JSONDecodeError as e:
            return {"error": f"JSON inválido: {e}", "raw": data["response"]}

    except Exception as e:
        return {"error": str(e)}
