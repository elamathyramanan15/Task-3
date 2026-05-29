from config.firebase_config import db
from datetime import datetime
import uuid


def create_story(data):
    story_id = str(uuid.uuid4())

    story_data = {
        "storyId": story_id,
        "uid": data.get("uid"),
        "username": data.get("username", ""),
        "userProfile": data.get("userProfile", ""),
        "mediaUrl": data.get("mediaUrl"),
        "mediaType": data.get("mediaType", "image"),
        "createdAt": datetime.utcnow().isoformat()
    }

    db.collection("stories").document(story_id).set(story_data)

    return story_data


def get_all_stories(current_uid=None):
    stories_ref = db.collection("stories").stream()

    following_ids = []

    if current_uid:
        current_user_doc = db.collection("users").document(current_uid).get()

        if current_user_doc.exists:
            current_user_data = current_user_doc.to_dict()
            following_ids = current_user_data.get("following", [])

    story_groups = {}

    for story in stories_ref:
        data = story.to_dict()
        uid = data.get("uid")

        if not uid:
            continue

        if current_uid and uid != current_uid and uid not in following_ids:
            continue

        if uid not in story_groups:
            story_groups[uid] = {
                "id": uid,
                "uid": uid,
                "username": data.get("username", ""),
                "image": data.get("userProfile", ""),
                "stories": []
            }

        story_groups[uid]["stories"].append({
            "storyId": data.get("storyId", story.id),
            "mediaUrl": data.get("mediaUrl"),
            "mediaType": data.get("mediaType", "image"),
            "createdAt": data.get("createdAt", "")
        })

    return list(story_groups.values())


def get_user_stories(uid):
    stories_ref = db.collection("stories").where("uid", "==", uid).stream()

    stories = []

    for story in stories_ref:
        data = story.to_dict()
        data["storyId"] = story.id
        stories.append(data)

    stories.sort(key=lambda x: x.get("createdAt", ""), reverse=True)

    return stories


def delete_story(story_id, uid):
    story_ref = db.collection("stories").document(story_id)
    story_doc = story_ref.get()

    if not story_doc.exists:
        return None

    story_data = story_doc.to_dict()

    if story_data.get("uid") != uid:
        return {
            "error": "You can delete only your own story"
        }

    story_ref.delete()

    return {
        "storyId": story_id,
        "deleted": True
    }