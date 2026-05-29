from config.firebase_config import db
from datetime import datetime


def get_user_basic(uid):
    user_doc = db.collection("users").document(uid).get()

    if not user_doc.exists:
        return {
            "uid": uid,
            "username": "user",
            "name": "",
            "profilePicUrl": ""
        }

    data = user_doc.to_dict()
    data["uid"] = uid

    return {
        "uid": uid,
        "username": data.get("username", "") or data.get("email", "").split("@")[0],
        "name": data.get("name", ""),
        "profilePicUrl": data.get("profilePicUrl", "") or data.get("profilePic", "")
    }


def create_or_update_note(uid, data):
    note_text = data.get("text", "").strip()
    audience = data.get("audience", "followers")

    if not note_text:
        return None

    user = get_user_basic(uid)

    note_data = {
        "uid": uid,
        "text": note_text,
        "audience": audience,
        "username": user.get("username", ""),
        "name": user.get("name", ""),
        "profilePicUrl": user.get("profilePicUrl", ""),
        "updatedAt": datetime.utcnow().isoformat()
    }

    db.collection("notes").document(uid).set(note_data)

    return note_data


def get_notes_for_user(uid):
    own_note_doc = db.collection("notes").document(uid).get()
    own_note = own_note_doc.to_dict() if own_note_doc.exists else None

    user_doc = db.collection("users").document(uid).get()
    following_ids = []

    if user_doc.exists:
        following_ids = user_doc.to_dict().get("following", [])

    following_notes = []

    for following_uid in following_ids:
        note_doc = db.collection("notes").document(following_uid).get()

        if note_doc.exists:
            following_notes.append(note_doc.to_dict())

    following_notes.sort(
        key=lambda x: x.get("updatedAt", ""),
        reverse=True
    )

    return {
        "ownNote": own_note,
        "followingNotes": following_notes
    }


def delete_note(uid):
    note_ref = db.collection("notes").document(uid)
    note_doc = note_ref.get()

    if not note_doc.exists:
        return None

    note_ref.delete()

    return True