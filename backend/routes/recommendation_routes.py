from flask import Blueprint, jsonify
from services.recommendation_service import (
    get_recommended_posts
)

recommendation_bp = Blueprint(
    "recommendation_routes",
    __name__
)


# -----------------------------------
# GET SMART RECOMMENDED FEED
# -----------------------------------
@recommendation_bp.route(
    "/recommendations/<uid>",
    methods=["GET"]
)
def recommended_feed(uid):
    try:
        posts = get_recommended_posts(uid)

        return jsonify({
            "success": True,
            "posts": posts
        }), 200

    except Exception as e:
        return jsonify({
            "success": False,
            "message": str(e)
        }), 500