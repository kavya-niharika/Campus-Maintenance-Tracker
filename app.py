
import os
from dotenv import load_dotenv
from flask import Flask, request, jsonify, send_from_directory
import mysql.connector

load_dotenv()

app = Flask(__name__, static_folder="frontend", static_url_path="")
@app.route("/")
def home():
    return send_from_directory("frontend", "index.html")


def get_db_connection():
    return mysql.connector.connect(
        host=os.getenv("DB_HOST"),
        user=os.getenv("DB_USER"),
        password=os.getenv("DB_PASSWORD"),
        database=os.getenv("DB_NAME")
    )


VALID_STATUSES = ["open", "in_progress", "resolved"]


@app.route("/requests", methods=["POST"])
def create_request():
    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({"error": "Invalid JSON"}), 400

    location = data.get("location")
    description = data.get("description")

    if not isinstance(location, str) or not location.strip() or len(location) > 100:
        return jsonify({"error": "Invalid location"}), 400

    if not isinstance(description, str) or not description.strip() or len(description) > 255:
        return jsonify({"error": "Invalid description"}), 400

    db = get_db_connection()
    cursor = db.cursor(dictionary=True)

    cursor.execute(
        "INSERT INTO maintenance_requests (location, description) VALUES (%s, %s)",
        (location.strip(), description.strip())
    )
    db.commit()

    request_id = cursor.lastrowid

    cursor.execute(
        "SELECT * FROM maintenance_requests WHERE request_id = %s",
        (request_id,)
    )
    result = cursor.fetchone()

    cursor.close()
    db.close()

    return jsonify(result), 201


@app.route("/requests", methods=["GET"])
def get_requests():
    status = request.args.get("status")

    db = get_db_connection()
    cursor = db.cursor(dictionary=True)

    if status:
        if status not in VALID_STATUSES:
            cursor.close()
            db.close()
            return jsonify({"error": "Invalid status"}), 400

        cursor.execute(
            "SELECT * FROM maintenance_requests WHERE status = %s",
            (status,)
        )
    else:
        cursor.execute("SELECT * FROM maintenance_requests")

    results = cursor.fetchall()

    cursor.close()
    db.close()

    return jsonify(results), 200


@app.route("/requests/<int:request_id>/status", methods=["PATCH"])
def update_status(request_id):
    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({"error": "Invalid JSON"}), 400

    status = data.get("status")

    if not isinstance(status, str) or status not in VALID_STATUSES:
        return jsonify({"error": "Invalid status"}), 400

    db = get_db_connection()
    cursor = db.cursor(dictionary=True)

    cursor.execute(
        "SELECT * FROM maintenance_requests WHERE request_id = %s",
        (request_id,)
    )
    existing = cursor.fetchone()

    if not existing:
        cursor.close()
        db.close()
        return jsonify({"error": "Request not found"}), 404

    cursor.execute(
        "UPDATE maintenance_requests SET status = %s WHERE request_id = %s",
        (status, request_id)
    )
    db.commit()

    cursor.execute(
        "SELECT * FROM maintenance_requests WHERE request_id = %s",
        (request_id,)
    )
    result = cursor.fetchone()

    cursor.close()
    db.close()

    return jsonify(result), 200


if __name__ == "__main__":
    app.run(debug=True)
