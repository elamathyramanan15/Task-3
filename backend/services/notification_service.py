from config.firebase_config import db
from datetime import datetime
import uuid


def get_user_basic(uid):
    user_doc = db.collection("users").document(uid).get()

    if not user_doc.exists:
        return {
            "uid": uid,
            "username": "user",
            "name": "",
            "profilePicUrl": "",
            "profilePic": ""
        }

    data = user_doc.to_dict()
    data["uid"] = uid

    if not data.get("username"):
        email = data.get("email", "")
        data["username"] = email.split("@")[0] if email else "user"

    return data


def get_post_basic(post_id):
    if not post_id:
        return {}

    post_doc = db.collection("posts").document(post_id).get()

    if not post_doc.exists:
        return {}

    post = post_doc.to_dict()

    return {
        "postId": post_id,
        "postThumb": post.get("mediaUrl", ""),
        "postCaption": post.get("caption", ""),
        "postOwnerUid": post.get("uid", "")
    }


def create_notification(data):
    receiver_uid = data.get("receiverUid")
    sender_uid = data.get("senderUid")

    if receiver_uid == sender_uid:
        return None

    notification_id = str(uuid.uuid4())

    sender = get_user_basic(sender_uid)
    post = get_post_basic(data.get("postId", ""))

    notification_data = {
        "id": notification_id,
        "notificationId": notification_id,
        "receiverUid": receiver_uid,
        "senderUid": sender_uid,
        "username": sender.get("username", "user"),
        "userProfile": sender.get("profilePicUrl", "") or sender.get("profilePic", ""),
        "type": data.get("type"),
        "text": data.get("text", ""),
        "postId": data.get("postId", ""),
        "postThumb": data.get("postThumb", "") or post.get("postThumb", ""),
        "postCaption": post.get("postCaption", ""),
        "isRead": False,
        "createdAt": datetime.utcnow().isoformat()
    }

    db.collection("notifications").document(notification_id).set(notification_data)

    return notification_data


def get_user_notifications(uid):
    user_doc = db.collection("users").document(uid).get()
    following = []

    if user_doc.exists:
        following = user_doc.to_dict().get("following", [])

    notifications_ref = (
        db.collection("notifications")
        .where("receiverUid", "==", uid)
        .stream()
    )

    notifications = []

    for notification in notifications_ref:
        data = notification.to_dict()
        data["id"] = notification.id
        data["notificationId"] = notification.id

        sender_uid = data.get("senderUid", "")
        sender = get_user_basic(sender_uid)

        data["username"] = sender.get("username", data.get("username", "user"))
        data["userProfile"] = (
            sender.get("profilePicUrl", "")
            or sender.get("profilePic", "")
            or data.get("userProfile", "")
        )

        post = get_post_basic(data.get("postId", ""))

        data["postThumb"] = data.get("postThumb", "") or post.get("postThumb", "")
        data["postCaption"] = data.get("postCaption", "") or post.get("postCaption", "")
        data["following"] = sender_uid in following

        notifications.append(data)

    notifications.sort(
        key=lambda x: x.get("createdAt", ""),
        reverse=True
    )

    return notifications


def mark_notification_as_read(notification_id):
    notification_ref = db.collection("notifications").document(notification_id)
    notification_doc = notification_ref.get()

    if not notification_doc.exists:
        return None

    notification_ref.update({
        "isRead": True
    })

    return True


def mark_all_notifications_as_read(uid):
    notifications_ref = (
        db.collection("notifications")
        .where("receiverUid", "==", uid)
        .stream()
    )

    for notification in notifications_ref:
        db.collection("notifications").document(notification.id).update({
            "isRead": True
        })

    return True