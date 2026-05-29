from flask import Blueprint, request, jsonify
from services.message_service import (
    create_chat,
    get_user_chats,
    get_chat_by_id,
    send_message,
    get_chat_messages,
    mark_chat_seen
)

message_bp = Blueprint("message_routes", __name__)


@message_bp.route("/chat/create", methods=["POST"])
def create_chat_route():
    try:
        data = request.get_json()
        current_uid = data.get("currentUid")
        target_uid = data.get("targetUid")

        if not current_uid or not target_uid:
            return jsonify({
                "success": False,
                "message": "currentUid and targetUid are required"
            }), 400

        chat = create_chat(current_uid, target_uid)

        return jsonify({
            "success": True,
            "chat": chat
        }), 200

    except Exception as e:
        return jsonify({
            "success": False,
            "message": str(e)
        }), 500


@message_bp.route("/chats/<uid>", methods=["GET"])
def get_chats_route(uid):
    try:
        chats = get_user_chats(uid)

        return jsonify({
            "success": True,
            "chats": chats
        }), 200

    except Exception as e:
        return jsonify({
            "success": False,
            "message": str(e)
        }), 500


@message_bp.route("/chat/<chat_id>", methods=["GET"])
def get_chat_route(chat_id):
    try:
        chat = get_chat_by_id(chat_id)

        if not chat:
            return jsonify({
                "success": False,
                "message": "Chat not found"
            }), 404

        return jsonify({
            "success": True,
            "chat": chat
        }), 200

    except Exception as e:
        return jsonify({
            "success": False,
            "message": str(e)
        }), 500


@message_bp.route("/chat/<chat_id>/messages", methods=["GET"])
def get_messages_route(chat_id):
    try:
        messages = get_chat_messages(chat_id)

        return jsonify({
            "success": True,
            "messages": messages
        }), 200

    except Exception as e:
        return jsonify({
            "success": False,
            "message": str(e)
        }), 500


@message_bp.route("/message/send", methods=["POST"])
def send_message_route():
    try:
        data = request.get_json()

        if not data.get("chatId") or not data.get("senderId"):
            return jsonify({
                "success": False,
                "message": "chatId and senderId are required"
            }), 400

        if data.get("messageType", "text") == "text" and not data.get("text"):
            return jsonify({
                "success": False,
                "message": "text is required"
            }), 400

        message = send_message(data)

        return jsonify({
            "success": True,
            "messageData": message
        }), 201

    except Exception as e:
        return jsonify({
            "success": False,
            "message": str(e)
        }), 500


@message_bp.route("/chat/<chat_id>/seen", methods=["POST"])
def mark_seen_route(chat_id):
    try:
        data = request.get_json()
        uid = data.get("uid")

        if not uid:
            return jsonify({
                "success": False,
                "message": "uid is required"
            }), 400

        result = mark_chat_seen(chat_id, uid)

        return jsonify({
            "success": True,
            "data": result
        }), 200

    except Exception as e:
        return jsonify({
            "success": False,
            "message": str(e)
        }), 500