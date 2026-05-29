from flask import Blueprint, request, jsonify
from services.note_service import (
    create_or_update_note,
    get_notes_for_user,
    delete_note
)

note_bp = Blueprint("note_routes", __name__)


@note_bp.route("/notes/<uid>", methods=["GET"])
def fetch_notes(uid):
    try:
        notes = get_notes_for_user(uid)

        return jsonify({
            "success": True,
            "notes": notes
        }), 200

    except Exception as e:
        return jsonify({
            "success": False,
            "message": str(e)
        }), 500


@note_bp.route("/notes/<uid>", methods=["PUT"])
def save_note(uid):
    try:
        data = request.get_json()

        note = create_or_update_note(uid, data)

        if note is None:
            return jsonify({
                "success": False,
                "message": "Note text is required"
            }), 400

        return jsonify({
            "success": True,
            "message": "Note saved successfully",
            "note": note
        }), 200

    except Exception as e:
        return jsonify({
            "success": False,
            "message": str(e)
        }), 500


@note_bp.route("/notes/<uid>", methods=["DELETE"])
def remove_note(uid):
    try:
        result = delete_note(uid)

        if result is None:
            return jsonify({
                "success": False,
                "message": "Note not found"
            }), 404

        return jsonify({
            "success": True,
            "message": "Note deleted successfully"
        }), 200

    except Exception as e:
        return jsonify({
            "success": False,
            "message": str(e)
        }), 500