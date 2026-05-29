from flask import Blueprint, request, jsonify
from services.user_service import (
    create_user_if_not_exists,
    get_user_profile,
    update_user_profile,
    get_all_users,
    search_users,
    toggle_follow,
    get_followers_list,
    get_following_list
)

user_bp = Blueprint("user_routes", __name__)


@user_bp.route("/user/create", methods=["POST"])
def create_user():
    try:
        data = request.get_json()

        uid = data.get("uid")
        email = data.get("email", "")
        username = data.get("username", "")

        if not uid:
            return jsonify({
                "success": False,
                "message": "UID is required"
            }), 400

        user = create_user_if_not_exists(uid, email, username)

        return jsonify({
            "success": True,
            "message": "User created or already exists",
            "user": user
        }), 200

    except Exception as e:
        return jsonify({
            "success": False,
            "message": str(e)
        }), 500


@user_bp.route("/user/<uid>", methods=["GET"])
def get_user(uid):
    try:
        user = get_user_profile(uid)

        if not user:
            return jsonify({
                "success": False,
                "message": "User not found"
            }), 404

        return jsonify({
            "success": True,
            "user": user
        }), 200

    except Exception as e:
        return jsonify({
            "success": False,
            "message": str(e)
        }), 500


@user_bp.route("/user/<uid>", methods=["PUT"])
def update_user(uid):
    try:
        data = request.get_json()

        updated_user = update_user_profile(uid, data)

        if not updated_user:
            return jsonify({
                "success": False,
                "message": "User not found"
            }), 404

        return jsonify({
            "success": True,
            "message": "User profile updated successfully",
            "user": updated_user
        }), 200

    except Exception as e:
        return jsonify({
            "success": False,
            "message": str(e)
        }), 500


@user_bp.route("/users", methods=["GET"])
def get_users():
    try:
        users = get_all_users()

        return jsonify({
            "success": True,
            "users": users
        }), 200

    except Exception as e:
        return jsonify({
            "success": False,
            "message": str(e)
        }), 500


@user_bp.route("/users/search", methods=["GET"])
def search_users_route():
    try:
        query = request.args.get("q", "")

        users = search_users(query)

        return jsonify({
            "success": True,
            "users": users
        }), 200

    except Exception as e:
        return jsonify({
            "success": False,
            "message": str(e)
        }), 500


@user_bp.route("/user/follow", methods=["POST"])
def follow_user():
    try:
        data = request.get_json()

        current_uid = data.get("currentUid")
        target_uid = data.get("targetUid")

        if not current_uid or not target_uid:
            return jsonify({
                "success": False,
                "message": "currentUid and targetUid are required"
            }), 400

        result = toggle_follow(current_uid, target_uid)

        if result is None:
            return jsonify({
                "success": False,
                "message": "User not found"
            }), 404

        if result.get("error"):
            return jsonify({
                "success": False,
                "message": result["error"]
            }), 400

        return jsonify({
            "success": True,
            "message": "Follow status updated",
            "data": result
        }), 200

    except Exception as e:
        return jsonify({
            "success": False,
            "message": str(e)
        }), 500


@user_bp.route("/user/<uid>/followers", methods=["GET"])
def followers_list(uid):
    try:
        followers = get_followers_list(uid)

        if followers is None:
            return jsonify({
                "success": False,
                "message": "User not found"
            }), 404

        return jsonify({
            "success": True,
            "followers": followers
        }), 200

    except Exception as e:
        return jsonify({
            "success": False,
            "message": str(e)
        }), 500


@user_bp.route("/user/<uid>/following", methods=["GET"])
def following_list(uid):
    try:
        following = get_following_list(uid)

        if following is None:
            return jsonify({
                "success": False,
                "message": "User not found"
            }), 404

        return jsonify({
            "success": True,
            "following": following
        }), 200

    except Exception as e:
        return jsonify({
            "success": False,
            "message": str(e)
        }), 500