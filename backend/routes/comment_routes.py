from flask import Blueprint, request, jsonify
from services.comment_service import (
    add_comment,
    get_post_comments
)

comment_bp = Blueprint("comment_routes", __name__)


@comment_bp.route("/posts/<post_id>/comment", methods=["POST"])
def create_comment(post_id):
    try:
        data = request.get_json()

        if not data.get("uid") or not data.get("text"):
            return jsonify({
                "success": False,
                "message": "uid and text are required"
            }), 400

        comment = add_comment(post_id, data)

        return jsonify({
            "success": True,
            "comment": comment
        }), 201

    except Exception as e:
        return jsonify({
            "success": False,
            "message": str(e)
        }), 500


@comment_bp.route("/posts/<post_id>/comments", methods=["GET"])
def fetch_comments(post_id):
    try:
        comments = get_post_comments(post_id)

        return jsonify({
            "success": True,
            "comments": comments
        }), 200

    except Exception as e:
        return jsonify({
            "success": False,
            "message": str(e)
        }), 500