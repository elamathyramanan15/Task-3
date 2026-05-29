from config.firebase_config import db
from datetime import datetime
import uuid


def add_comment(post_id, data):
    comment_id = str(uuid.uuid4())

    comment_data = {
        "commentId": comment_id,
        "postId": post_id,
        "uid": data.get("uid"),
        "username": data.get("username"),
        "userProfile": data.get("userProfile", ""),
        "text": data.get("text"),
        "likes": [],
        "likesCount": 0,
        "createdAt": datetime.utcnow().isoformat()
    }

    db.collection("posts")\
      .document(post_id)\
      .collection("comments")\
      .document(comment_id)\
      .set(comment_data)

    post_ref = db.collection("posts").document(post_id)
    post_doc = post_ref.get()

    if post_doc.exists:
        current_count = post_doc.to_dict().get("commentsCount", 0)

        post_ref.update({
            "commentsCount": current_count + 1
        })

    return comment_data


def get_post_comments(post_id):
    comments_ref = db.collection("posts")\
        .document(post_id)\
        .collection("comments")\
        .stream()

    comments = []

    for comment in comments_ref:
        comments.append(comment.to_dict())

    comments.sort(
        key=lambda x: x.get("createdAt", ""),
        reverse=False
    )

    return comments