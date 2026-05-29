from config.firebase_config import db
from datetime import datetime
from services.notification_service import create_notification
import uuid


def get_user_basic(uid):
    user_doc = db.collection("users").document(uid).get()

    if not user_doc.exists:
        return {
            "username": "user",
            "userProfile": ""
        }

    user_data = user_doc.to_dict()

    return {
        "username": user_data.get("username", "") or user_data.get("email", "").split("@")[0],
        "userProfile": user_data.get("profilePicUrl", "") or user_data.get("profilePic", "")
    }


def create_post(data):
    post_id = str(uuid.uuid4())

    post_data = {
        "postId": post_id,
        "uid": data.get("uid"),
        "username": data.get("username", ""),
        "userProfile": data.get("userProfile", ""),
        "mediaUrl": data.get("mediaUrl"),
        "mediaType": data.get("mediaType", "image"),
        "caption": data.get("caption", ""),
        "likes": [],
        "likesCount": 0,
        "commentsCount": 0,
        "savedBy": [],
        "createdAt": datetime.utcnow().isoformat()
    }

    db.collection("posts").document(post_id).set(post_data)

    user_ref = db.collection("users").document(data.get("uid"))
    user_doc = user_ref.get()

    if user_doc.exists:
        current_count = user_doc.to_dict().get("postsCount", 0)
        user_ref.update({
            "postsCount": current_count + 1
        })

    return post_data


def get_feed_posts():
    posts_ref = db.collection("posts").stream()

    posts = []
    for post in posts_ref:
        post_data = post.to_dict()
        post_data["postId"] = post.id
        posts.append(post_data)

    posts.sort(key=lambda x: x.get("createdAt", ""), reverse=True)

    return posts


def get_user_posts(uid):
    posts_ref = db.collection("posts").where("uid", "==", uid).stream()

    posts = []
    for post in posts_ref:
        post_data = post.to_dict()
        post_data["postId"] = post.id
        posts.append(post_data)

    posts.sort(key=lambda x: x.get("createdAt", ""), reverse=True)

    return posts


def get_saved_posts(uid):
    posts_ref = db.collection("posts").stream()

    saved_posts = []

    for post in posts_ref:
        post_data = post.to_dict()
        saved_by = post_data.get("savedBy", [])

        if uid in saved_by:
            post_data["postId"] = post.id
            saved_posts.append(post_data)

    saved_posts.sort(key=lambda x: x.get("createdAt", ""), reverse=True)

    return saved_posts


def toggle_like(post_id, uid):
    post_ref = db.collection("posts").document(post_id)
    post_doc = post_ref.get()

    if not post_doc.exists:
        return None

    post_data = post_doc.to_dict()
    likes = post_data.get("likes", [])

    if uid in likes:
        likes.remove(uid)
        liked = False
    else:
        likes.append(uid)
        liked = True

    post_ref.update({
        "likes": likes,
        "likesCount": len(likes)
    })

    if liked:
        sender = get_user_basic(uid)

        create_notification({
            "receiverUid": post_data.get("uid"),
            "senderUid": uid,
            "username": sender.get("username", ""),
            "userProfile": sender.get("userProfile", ""),
            "type": "like",
            "text": "liked your photo.",
            "postId": post_id,
            "postThumb": post_data.get("mediaUrl", "")
        })

    return {
        "postId": post_id,
        "liked": liked,
        "likesCount": len(likes)
    }


def add_comment(post_id, data):
    post_ref = db.collection("posts").document(post_id)
    post_doc = post_ref.get()

    if not post_doc.exists:
        return None

    comment_id = str(uuid.uuid4())

    comment_data = {
        "commentId": comment_id,
        "postId": post_id,
        "uid": data.get("uid"),
        "username": data.get("username", ""),
        "userProfile": data.get("userProfile", ""),
        "text": data.get("text"),
        "createdAt": datetime.utcnow().isoformat()
    }

    db.collection("comments").document(comment_id).set(comment_data)

    post_data = post_doc.to_dict()
    current_count = post_data.get("commentsCount", 0)

    post_ref.update({
        "commentsCount": current_count + 1
    })

    create_notification({
        "receiverUid": post_data.get("uid"),
        "senderUid": data.get("uid"),
        "username": data.get("username", ""),
        "userProfile": data.get("userProfile", ""),
        "type": "comment",
        "text": f'commented: "{data.get("text", "")}"',
        "postId": post_id,
        "postThumb": post_data.get("mediaUrl", "")
    })

    return comment_data


def get_post_comments(post_id):
    comments_ref = db.collection("comments").where("postId", "==", post_id).stream()

    comments = []
    for comment in comments_ref:
        comment_data = comment.to_dict()
        comment_data["commentId"] = comment.id
        comments.append(comment_data)

    comments.sort(key=lambda x: x.get("createdAt", ""))

    return comments


def toggle_save(post_id, uid):
    post_ref = db.collection("posts").document(post_id)
    post_doc = post_ref.get()

    if not post_doc.exists:
        return None

    post_data = post_doc.to_dict()
    saved_by = post_data.get("savedBy", [])

    if uid in saved_by:
        saved_by.remove(uid)
        saved = False
    else:
        saved_by.append(uid)
        saved = True

    post_ref.update({
        "savedBy": saved_by
    })

    return {
        "postId": post_id,
        "saved": saved
    }