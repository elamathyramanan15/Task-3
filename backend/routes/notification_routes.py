from flask import Blueprint, jsonify
from services.notification_service import (
    get_user_notifications,
    mark_notification_as_read,
    mark_all_notifications_as_read
)

notification_bp = Blueprint("notification_routes", __name__)


@notification_bp.route("/notifications/<uid>", methods=["GET"])
def fetch_notifications(uid):
    try:
        notifications = get_user_notifications(uid)

        return jsonify({
            "success": True,
            "notifications": notifications
        }), 200

    except Exception as e:
        return jsonify({
            "success": False,
            "message": str(e)
        }), 500


@notification_bp.route("/notifications/<notification_id>/read", methods=["PUT"])
def read_notification(notification_id):
    try:
        result = mark_notification_as_read(notification_id)

        if result is None:
            return jsonify({
                "success": False,
                "message": "Notification not found"
            }), 404

        return jsonify({
            "success": True,
            "message": "Notification marked as read"
        }), 200

    except Exception as e:
        return jsonify({
            "success": False,
            "message": str(e)
        }), 500


@notification_bp.route("/notifications/<uid>/read-all", methods=["PUT"])
def read_all_notifications(uid):
    try:
        mark_all_notifications_as_read(uid)

        return jsonify({
            "success": True,
            "message": "All notifications marked as read"
        }), 200

    except Exception as e:
        return jsonify({
            "success": False,
            "message": str(e)
        }), 500