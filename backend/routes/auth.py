import sqlite3
from database.database import get_user_by_email
from flask import Blueprint, request, jsonify
from database.database import create_connection, get_user_by_email
from services.auth_service import hash_password, verify_password

auth = Blueprint("auth", __name__)


@auth.route("/register", methods=["POST"])
def register():

    data = request.get_json(silent=True) or {}

    name = (data.get("name") or "").strip()
    email = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""

    if not name or not email or not password:
        return jsonify(
            {
                "success": False,
                "message": "Name, email, and password are required"
            }
        ), 400

    password = hash_password(password)

    connection = create_connection()
    cursor = connection.cursor()

    try:

        cursor.execute(
            """
            INSERT INTO users(name,email,password)
            VALUES(?,?,?)
            """,
            (name, email, password),
        )

        connection.commit()

        return jsonify(
            {
                "success": True,
                "message": "User Registered Successfully"
            }
        ), 201

    except sqlite3.IntegrityError:

        return jsonify(
            {
                "success": False,
                "message": "Email is already registered"
            }
        ), 409

    except Exception as e:

        return jsonify(
            {
                "success": False,
                "message": str(e)
            }
        ), 500

    finally:
        connection.close()


@auth.route("/login", methods=["POST"])
def login():
    data = request.get_json()
    email = data.get("email")
    password = data.get("password")
    user = get_user_by_email(email)
    if not user:
        return jsonify({
            "success": False,
            "message": "User not found"
        }), 404
    if not verify_password(password, user[3]):
        return jsonify({
            "success": False,
            "message": "Incorrect Password"
        }), 401
    return jsonify({
        "success": True,
        "message": "Login Successful",
        "user": {
            "id": user[0],
            "name": user[1],
            "email": user[2]
        }
    })
