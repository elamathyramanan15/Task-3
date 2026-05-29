from flask import Blueprint, request, jsonify
from services.story_service import (
    create_story,
    get_all_stories,
    get_user_stories,
    delete_story
)

story_bp = Blueprint("story_routes", __name__)


@story_bp.route("/story/create", methods=["POST"])
def create_new_story():
    try:
        data = request.get_json()

        if not data.get("uid") or not data.get("mediaUrl"):
            return jsonify({
                "success": False,
                "message": "uid and mediaUrl are required"
            }), 400

        story = create_story(data)

        return jsonify({
            "success": True,
            "message": "Story created successfully",
            "story": story
        }), 201

    except Exception as e:
        return jsonify({
            "success": False,
            "message": str(e)
        }), 500


@story_bp.route("/stories", methods=["GET"])
def fetch_stories():
    try:
        current_uid = request.args.get("uid")
        stories = get_all_stories(current_uid)

        return jsonify({
            "success": True,
            "stories": stories
        }), 200

    except Exception as e:
        return jsonify({
            "success": False,
            "message": str(e)
        }), 500


@story_bp.route("/stories/user/<uid>", methods=["GET"])
def fetch_user_stories(uid):
    try:
        stories = get_user_stories(uid)

        return jsonify({
            "success": True,
            "stories": stories
        }), 200

    except Exception as e:
        return jsonify({
            "success": False,
            "message": str(e)
        }), 500


@story_bp.route("/story/<story_id>/delete", methods=["DELETE"])
def delete_user_story(story_id):
    try:
        data = request.get_json()
        uid = data.get("uid")

        if not uid:
            return jsonify({
                "success": False,
                "message": "uid is required"
            }), 400

        result = delete_story(story_id, uid)

        if result is None:
            return jsonify({
                "success": False,
                "message": "Story not found"
            }), 404

        if result.get("error"):
            return jsonify({
                "success": False,
                "message": result["error"]
            }), 403

        return jsonify({
            "success": True,
            "message": "Story deleted successfully"
        }), 200

    except Exception as e:
        return jsonify({
            "success": False,
            "message": str(e)
        }), 500