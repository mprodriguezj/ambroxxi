from flask import Flask, request, jsonify
from gemma_helper import generate_recipe
from flask_cors import CORS
import threading
import time

app = Flask(__name__)
CORS(app)

# Lista para simular la cancelación de procesos
active_processes = {}

# Función para generar receta de forma síncrona (sincrónica)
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

# Función para generar receta en segundo plano (asíncrona)
def generate_recipe_async(data, process_id):
    try:
        output = generate_recipe(data)
        
        # Corregir el campo 'ingrredientes' por 'ingredientes' en el output
        if 'recetas' in output:
            for receta in output['recetas']:
                if 'ingrredientes' in receta:
                    receta['ingredientes'] = receta.pop('ingrredientes')

        # Marcar el proceso como completado
        active_processes[process_id]["status"] = "completed"
        active_processes[process_id]["result"] = output['recetas']

        print(f"Proceso {process_id} completado.")
    except Exception as e:
        # Marcar el proceso como fallido
        active_processes[process_id]["status"] = "failed"
        active_processes[process_id]["error"] = str(e)
        print(f"Error en el proceso {process_id}: {str(e)}")

# Ruta para generar receta de forma síncrona (para Browse)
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

# Ruta para generar receta asíncrona (para Modal)
@app.route("/api/generate/async", methods=["POST"])
def generate_async():
    try:
        data = request.get_json(force=True)
        print("Datos recibidos para generación asíncrona:", data)

        # Crear un ID único para la solicitud
        process_id = str(id(data))
        active_processes[process_id] = {"status": "running", "result": None, "error": None}

        # Generar receta en segundo plano (asíncrona)
        threading.Thread(target=generate_recipe_async, args=(data, process_id)).start()

        # Devolver el ID del proceso
        return jsonify({"process_id": process_id, "message": "Generación de receta iniciada en segundo plano."})
    
    except Exception as e:
        print(f"Error al generar receta asíncrona: {str(e)}")
        return jsonify({"error": f"Error al generar receta: {str(e)}"}), 500


# Ruta para cancelar un proceso (en segundo plano)
@app.route("/api/cancel", methods=["POST"])
def cancel():
    try:
        data = request.get_json(force=True)
        process_id = data.get('process_id')

        if process_id and process_id in active_processes:
            if active_processes[process_id]["status"] == "running":
                # Iniciar un hilo para simular la cancelación en segundo plano
                threading.Thread(target=cancel_process, args=(process_id,)).start()
                return jsonify({"message": f"Proceso {process_id} cancelado exitosamente."})
            else:
                return jsonify({"error": "El proceso ya ha sido completado, fallido o no existe."}), 400
        else:
            return jsonify({"error": "Proceso no encontrado."}), 404

    except Exception as e:
        return jsonify({"error": f"Error al cancelar el proceso: {str(e)}"}), 500

# Función de cancelación (simulando en segundo plano)
def cancel_process(process_id):
    time.sleep(2)  # Simulamos un retraso en la cancelación
    active_processes[process_id]["status"] = "cancelled"
    print(f"Proceso {process_id} ha sido cancelado.")

if __name__ == "__main__":
    app.run(debug=True, port=5000)
