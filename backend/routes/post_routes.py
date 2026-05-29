from flask import Blueprint, request, jsonify
from services.post_service import (
    create_post,
    get_feed_posts,
    get_user_posts,
    get_saved_posts,
    toggle_like,
    add_comment,
    get_post_comments,
    toggle_save
)

post_bp = Blueprint("post_routes", __name__)


@post_bp.route("/post/create", methods=["POST"])
def create_new_post():
    try:
        data = request.get_json()

        required_fields = ["uid", "mediaUrl"]

        for field in required_fields:
            if not data.get(field):
                return jsonify({
                    "success": False,
                    "message": f"{field} is required"
                }), 400

        post = create_post(data)

        return jsonify({
            "success": True,
            "message": "Post created successfully",
            "post": post
        }), 201

    except Exception as e:
        return jsonify({
            "success": False,
            "message": str(e)
        }), 500


@post_bp.route("/posts/feed", methods=["GET"])
def feed_posts():
    try:
        posts = get_feed_posts()

        return jsonify({
            "success": True,
            "posts": posts
        }), 200

    except Exception as e:
        return jsonify({
            "success": False,
            "message": str(e)
        }), 500


@post_bp.route("/posts/user/<uid>", methods=["GET"])
def user_posts(uid):
    try:
        posts = get_user_posts(uid)

        return jsonify({
            "success": True,
            "posts": posts
        }), 200

    except Exception as e:
        return jsonify({
            "success": False,
            "message": str(e)
        }), 500


@post_bp.route("/posts/saved/<uid>", methods=["GET"])
def saved_posts(uid):
    try:
        posts = get_saved_posts(uid)

        return jsonify({
            "success": True,
            "posts": posts
        }), 200

    except Exception as e:
        return jsonify({
            "success": False,
            "message": str(e)
        }), 500


@post_bp.route("/posts/<post_id>/like", methods=["POST"])
def like_post(post_id):
    try:
        data = request.get_json()
        uid = data.get("uid")

        if not uid:
            return jsonify({
                "success": False,
                "message": "uid is required"
            }), 400

        result = toggle_like(post_id, uid)

        if result is None:
            return jsonify({
                "success": False,
                "message": "Post not found"
            }), 404

        return jsonify({
            "success": True,
            "message": "Like status updated",
            "data": result
        }), 200

    except Exception as e:
        return jsonify({
            "success": False,
            "message": str(e)
        }), 500


@post_bp.route("/posts/<post_id>/comments", methods=["POST"])
def create_comment(post_id):
    try:
        data = request.get_json()

        if not data.get("uid") or not data.get("text"):
            return jsonify({
                "success": False,
                "message": "uid and text are required"
            }), 400

        comment = add_comment(post_id, data)

        if comment is None:
            return jsonify({
                "success": False,
                "message": "Post not found"
            }), 404

        return jsonify({
            "success": True,
            "message": "Comment added successfully",
            "comment": comment
        }), 201

    except Exception as e:
        return jsonify({
            "success": False,
            "message": str(e)
        }), 500


@post_bp.route("/posts/<post_id>/comments", methods=["GET"])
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


@post_bp.route("/posts/<post_id>/save", methods=["POST"])
def save_post(post_id):
    try:
        data = request.get_json()
        uid = data.get("uid")

        if not uid:
            return jsonify({
                "success": False,
                "message": "uid is required"
            }), 400

        result = toggle_save(post_id, uid)

        if result is None:
            return jsonify({
                "success": False,
                "message": "Post not found"
            }), 404

        return jsonify({
            "success": True,
            "message": "Save status updated",
            "data": result
        }), 200

    except Exception as e:
        return jsonify({
            "success": False,
            "message": str(e)
        }), 500