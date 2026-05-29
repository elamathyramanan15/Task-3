from flask import Blueprint, request, jsonify
from config.firebase_config import db
from services.otp_service import generate_otp
from services.email_service import send_otp_email
from datetime import datetime, timedelta
from firebase_admin import auth

auth_bp = Blueprint("auth", __name__)


@auth_bp.route("/signup", methods=["POST"])
def signup():
    data = request.json
    print("Signup data received:", data)

    email = data.get("email")
    password = data.get("password")
    name = data.get("name")
    username = data.get("username")
    dob = data.get("dob")

    if not email or not password or not name or not username or not dob:
        return jsonify({
            "message": "Email, password, name, username and dob are required"
        }), 400

    otp = generate_otp()

    print("\n==============================")
    print("📩 OTP GENERATED:", otp)
    print("==============================\n")

    temp_user = {
        "email": email,
        "otp": otp,
        "username": username,
        "name": name,
        "dob": dob,
        "password": password,
        "createdAt": datetime.now(),
        "expiresAt": datetime.now() + timedelta(minutes=5)
    }

    db.collection("temp_signup").document(email).set(temp_user)

    email_sent = send_otp_email(email, otp)

    if not email_sent:
        return jsonify({
            "message": "Failed to send OTP email"
        }), 500

    return jsonify({
        "message": "Signup successful. OTP sent to email"
    }), 200


@auth_bp.route("/verify-otp", methods=["POST"])
def verify_otp():
    data = request.json
    print("Verify OTP data received:", data)

    email = data.get("email")
    otp = data.get("otp")

    if not email or not otp:
        return jsonify({
            "message": "Email and OTP are required"
        }), 400

    user_ref = db.collection("temp_signup").document(email)
    user_doc = user_ref.get()

    if not user_doc.exists:
        return jsonify({
            "message": "User not found"
        }), 404

    user_data = user_doc.to_dict()

    expires_at = user_data.get("expiresAt")

    if expires_at and datetime.now() > expires_at.replace(tzinfo=None):
        user_ref.delete()
        return jsonify({
            "message": "OTP expired. Please signup again"
        }), 401

    if user_data["otp"] != otp:
        return jsonify({
            "message": "Invalid OTP"
        }), 401

    try:
        firebase_user = auth.create_user(
            email=user_data["email"],
            password=user_data["password"],
            display_name=user_data["username"]
        )

        user_id = firebase_user.uid

    except Exception as e:
        print("Firebase Auth Error:", str(e))
        return jsonify({
            "message": "Failed to create Firebase Auth user",
            "error": str(e)
        }), 500

    verified_user = {
        "userId": user_id,
        "username": user_data["username"],
        "email": user_data["email"],
        "name": user_data["name"],
        "dob": user_data["dob"],
        "bio": "",
        "profilePicUrl": "",
        "followersCount": 0,
        "followingCount": 0,
        "createdAt": datetime.now()
    }

    db.collection("users").document(user_id).set(verified_user)

    user_ref.delete()

    return jsonify({
        "message": "OTP verified successfully",
        "userId": user_id
    }), 200


@auth_bp.route("/all-users", methods=["GET"])
def all_users():
    users = db.collection("users").stream()

    user_list = []

    for user in users:
        user_list.append(user.to_dict())

    return jsonify(user_list), 200


@auth_bp.route("/temp-signup", methods=["GET"])
def temp_signup():
    users = db.collection("temp_signup").stream()

    user_list = []

    for user in users:
        user_list.append(user.to_dict())

    return jsonify(user_list), 200