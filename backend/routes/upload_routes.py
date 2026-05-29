from flask import Blueprint, request, jsonify
from services.upload_service import upload_media

upload_bp = Blueprint("upload_routes", __name__)


@upload_bp.route("/upload", methods=["POST"])
def upload_file():
    try:
        file = request.files.get("file")
        folder = request.form.get("folder", "posts")

        if not file:
            return jsonify({
                "success": False,
                "message": "No file provided"
            }), 400

        result = upload_media(file, folder)

        return jsonify(result), 200

    except Exception as e:
        return jsonify({
            "success": False,
            "message": str(e)
        }), 500