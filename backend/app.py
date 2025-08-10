from flask import Flask, request, jsonify
from gemma_helper import generate_recipe
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

# Función para generar receta de forma síncrona
def generate_recipe_sync(data):
    try:
        output = generate_recipe(data)
        
        # Corregir el campo 'ingrredientes' por 'ingredientes' en el output
        if 'recetas' in output:
            for receta in output['recetas']:
                if 'ingrredientes' in receta:
                    receta['ingredientes'] = receta.pop('ingrredientes')

        return output['recetas']
    except Exception as e:
        print(f"Error en la generación síncrona: {str(e)}")
        return {"error": str(e)}


# Ruta para generar receta de forma síncrona
@app.route("/api/generate/sync", methods=["POST"])
def generate_sync():
    try:
        data = request.get_json(force=True)
        print("Datos recibidos para generación síncrona:", data)
        
        # Generar receta de forma síncrona
        result = generate_recipe_sync(data)
        
        if 'error' in result:
            return jsonify({"error": result['error']}), 500

        return jsonify({"recetas": result, "message": "Receta generada correctamente."})
    
    except Exception as e:
        print(f"Error al generar receta síncrona: {str(e)}")
        return jsonify({"error": f"Error al generar receta: {str(e)}"}), 500

if __name__ == "__main__":
    app.run(debug=True, port=5000)