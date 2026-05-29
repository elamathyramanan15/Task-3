from config.firebase_config import db
from datetime import datetime
from services.notification_service import create_notification


def create_user_if_not_exists(uid, email="", username=""):
    user_ref = db.collection("users").document(uid)
    user_doc = user_ref.get()

    if not user_doc.exists:
        user_data = {
            "uid": uid,
            "userId": uid,
            "email": email,
            "username": username,
            "name": "",
            "bio": "",
            "profilePic": "",
            "profilePicUrl": "",
            "followers": [],
            "following": [],
            "followersCount": 0,
            "followingCount": 0,
            "postsCount": 0,
            "createdAt": datetime.utcnow().isoformat()
        }
        user_ref.set(user_data)
        return user_data

    return user_doc.to_dict()


def get_user_profile(uid):
    user_ref = db.collection("users").document(uid)
    user_doc = user_ref.get()

    if not user_doc.exists:
        return None

    return user_doc.to_dict()


def sync_user_profile_photo(uid, profile_pic_url):
    posts_ref = db.collection("posts").where("uid", "==", uid).stream()
    for post in posts_ref:
        db.collection("posts").document(post.id).update({
            "userProfile": profile_pic_url
        })

    comments_ref = db.collection("comments").where("uid", "==", uid).stream()
    for comment in comments_ref:
        db.collection("comments").document(comment.id).update({
            "userProfile": profile_pic_url
        })

    stories_ref = db.collection("stories").where("uid", "==", uid).stream()
    for story in stories_ref:
        db.collection("stories").document(story.id).update({
            "userProfile": profile_pic_url
        })

    notifications_ref = db.collection("notifications").where("senderUid", "==", uid).stream()
    for notification in notifications_ref:
        db.collection("notifications").document(notification.id).update({
            "userProfile": profile_pic_url
        })


def sync_user_username(uid, username):
    posts_ref = db.collection("posts").where("uid", "==", uid).stream()
    for post in posts_ref:
        db.collection("posts").document(post.id).update({
            "username": username
        })

    comments_ref = db.collection("comments").where("uid", "==", uid).stream()
    for comment in comments_ref:
        db.collection("comments").document(comment.id).update({
            "username": username
        })

    stories_ref = db.collection("stories").where("uid", "==", uid).stream()
    for story in stories_ref:
        db.collection("stories").document(story.id).update({
            "username": username
        })

    notifications_ref = db.collection("notifications").where("senderUid", "==", uid).stream()
    for notification in notifications_ref:
        db.collection("notifications").document(notification.id).update({
            "username": username
        })


def update_user_profile(uid, data):
    user_ref = db.collection("users").document(uid)
    user_doc = user_ref.get()

    if not user_doc.exists:
        return None

    allowed_fields = [
        "username",
        "name",
        "bio",
        "profilePic",
        "profilePicUrl",
        "gender",
        "website"
    ]

    update_data = {}

    for field in allowed_fields:
        if field in data:
            update_data[field] = data[field]

    update_data["updatedAt"] = datetime.utcnow().isoformat()

    user_ref.update(update_data)

    if "profilePicUrl" in data:
        sync_user_profile_photo(uid, data.get("profilePicUrl", ""))

    if "username" in data:
        sync_user_username(uid, data.get("username", ""))

    updated_doc = user_ref.get()
    return updated_doc.to_dict()


def get_all_users():
    users_ref = db.collection("users").stream()

    users = []
    for user in users_ref:
        user_data = user.to_dict()
        user_data["uid"] = user.id
        users.append(user_data)

    return users


def search_users(query):
    users_ref = db.collection("users").stream()

    result = []
    query = str(query or "").lower().strip()

    for user in users_ref:
        user_data = user.to_dict()
        uid = user.id

        username = str(user_data.get("username", "") or "").lower()
        name = str(user_data.get("name", "") or "").lower()
        email = str(user_data.get("email", "") or "").lower()

        fallback_username = email.split("@")[0] if email else ""
        search_text = f"{username} {name} {email} {fallback_username} {uid}".lower()

        if query == "" or query in search_text:
            result.append({
                "uid": uid,
                "username": user_data.get("username", "") or fallback_username or "user",
                "name": user_data.get("name", "") or fallback_username,
                "email": user_data.get("email", ""),
                "bio": user_data.get("bio", ""),
                "profilePicUrl": user_data.get("profilePicUrl", ""),
                "profilePic": user_data.get("profilePic", ""),
                "followersCount": user_data.get("followersCount", 0),
                "followingCount": user_data.get("followingCount", 0),
                "postsCount": user_data.get("postsCount", 0)
            })

    result.sort(key=lambda x: x.get("username", "").lower())

    return result


def toggle_follow(current_uid, target_uid):
    if current_uid == target_uid:
        return {
            "error": "You cannot follow yourself"
        }

    current_user_ref = db.collection("users").document(current_uid)
    target_user_ref = db.collection("users").document(target_uid)

    current_user_doc = current_user_ref.get()
    target_user_doc = target_user_ref.get()

    if not current_user_doc.exists or not target_user_doc.exists:
        return None

    current_user = current_user_doc.to_dict()
    target_user = target_user_doc.to_dict()

    current_following = current_user.get("following", [])
    target_followers = target_user.get("followers", [])

    if target_uid in current_following:
        current_following.remove(target_uid)

        if current_uid in target_followers:
            target_followers.remove(current_uid)

        following = False
    else:
        current_following.append(target_uid)

        if current_uid not in target_followers:
            target_followers.append(current_uid)

        following = True

    current_user_ref.update({
        "following": current_following,
        "followingCount": len(current_following)
    })

    target_user_ref.update({
        "followers": target_followers,
        "followersCount": len(target_followers)
    })

    if following:
        create_notification({
            "receiverUid": target_uid,
            "senderUid": current_uid,
            "username": current_user.get("username", "") or current_user.get("email", "").split("@")[0],
            "userProfile": current_user.get("profilePicUrl", "") or current_user.get("profilePic", ""),
            "type": "follow",
            "text": "started following you.",
            "postId": "",
            "postThumb": ""
        })

    return {
        "currentUid": current_uid,
        "targetUid": target_uid,
        "following": following,
        "followingCount": len(current_following),
        "followersCount": len(target_followers)
    }


def get_followers_list(uid):
    user_doc = db.collection("users").document(uid).get()

    if not user_doc.exists:
        return None

    followers_ids = user_doc.to_dict().get("followers", [])
    followers = []

    for follower_id in followers_ids:
        follower_doc = db.collection("users").document(follower_id).get()

        if follower_doc.exists:
            data = follower_doc.to_dict()

            followers.append({
                "uid": follower_id,
                "username": data.get("username", ""),
                "name": data.get("name", ""),
                "profilePicUrl": data.get("profilePicUrl", "")
            })

    return followers


def get_following_list(uid):
    user_doc = db.collection("users").document(uid).get()

    if not user_doc.exists:
        return None

    following_ids = user_doc.to_dict().get("following", [])
    following = []

    for following_id in following_ids:
        following_doc = db.collection("users").document(following_id).get()

        if following_doc.exists:
            data = following_doc.to_dict()

            following.append({
                "uid": following_id,
                "username": data.get("username", ""),
                "name": data.get("name", ""),
                "profilePicUrl": data.get("profilePicUrl", "")
            })

    return following