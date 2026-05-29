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
            "email": "",
            "profilePicUrl": "",
            "profilePic": ""
        }

    user_data = user_doc.to_dict()
    user_data["uid"] = uid

    if not user_data.get("username"):
        email = user_data.get("email", "")
        user_data["username"] = email.split("@")[0] if email else "user"

    return user_data


def create_chat(current_uid, target_uid):
    chats_ref = db.collection("chats").stream()

    for chat in chats_ref:
        data = chat.to_dict()
        participants = data.get("participants", [])

        if current_uid in participants and target_uid in participants and len(participants) == 2:
            data["chatId"] = chat.id
            data["otherUser"] = get_user_basic(target_uid)
            return data

    chat_id = str(uuid.uuid4())

    chat_data = {
        "chatId": chat_id,
        "participants": [current_uid, target_uid],
        "lastMessage": None,
        "createdAt": datetime.utcnow().isoformat(),
        "lastUpdated": datetime.utcnow().isoformat()
    }

    db.collection("chats").document(chat_id).set(chat_data)

    chat_data["otherUser"] = get_user_basic(target_uid)

    return chat_data


def get_unread_count(chat_id, uid):
    messages_ref = db.collection("messages") \
        .where("chatId", "==", chat_id) \
        .where("receiverId", "==", uid) \
        .where("seen", "==", False) \
        .stream()

    return len(list(messages_ref))


def get_user_chats(uid):
    chats_ref = db.collection("chats").stream()
    chats = []

    for chat in chats_ref:
        chat_data = chat.to_dict()
        chat_data["chatId"] = chat.id

        participants = chat_data.get("participants", [])

        if uid in participants:
            other_uid = ""

            for participant in participants:
                if participant != uid:
                    other_uid = participant
                    break

            chat_data["otherUser"] = get_user_basic(other_uid)
            chat_data["unreadCount"] = get_unread_count(chat.id, uid)

            chats.append(chat_data)

    chats.sort(
        key=lambda x: x.get("lastUpdated", x.get("createdAt", "")),
        reverse=True
    )

    return chats


def get_chat_by_id(chat_id):
    chat_doc = db.collection("chats").document(chat_id).get()

    if not chat_doc.exists:
        return None

    chat_data = chat_doc.to_dict()
    chat_data["chatId"] = chat_doc.id

    participants = chat_data.get("participants", [])

    if len(participants) >= 2:
        chat_data["users"] = [get_user_basic(uid) for uid in participants]

    return chat_data


def send_message(data):
    message_id = str(uuid.uuid4())

    chat_id = data.get("chatId")
    sender_id = data.get("senderId")
    text = data.get("text", "")
    message_type = data.get("messageType", "text")
    shared_post = data.get("sharedPost", None)

    chat_doc = db.collection("chats").document(chat_id).get()

    if not chat_doc.exists:
        raise Exception("Chat not found")

    chat_data = chat_doc.to_dict()
    participants = chat_data.get("participants", [])

    receiver_id = ""

    for uid in participants:
        if uid != sender_id:
            receiver_id = uid
            break

    message_data = {
        "messageId": message_id,
        "chatId": chat_id,
        "senderId": sender_id,
        "receiverId": receiver_id,
        "text": text,
        "messageType": message_type,
        "sharedPost": shared_post,
        "createdAt": datetime.utcnow().isoformat(),
        "seen": False
    }

    db.collection("messages").document(message_id).set(message_data)

    last_message_text = text

    if message_type == "post":
        last_message_text = "Shared a post"

    db.collection("chats").document(chat_id).update({
        "lastMessage": {
            **message_data,
            "text": last_message_text
        },
        "lastUpdated": datetime.utcnow().isoformat()
    })

    return message_data


def get_chat_messages(chat_id):
    messages_ref = db.collection("messages").where("chatId", "==", chat_id).stream()

    messages = []

    for message in messages_ref:
        message_data = message.to_dict()
        message_data["messageId"] = message.id
        messages.append(message_data)

    messages.sort(key=lambda x: x.get("createdAt", ""))

    return messages


def mark_chat_seen(chat_id, uid):
    messages_ref = db.collection("messages") \
        .where("chatId", "==", chat_id) \
        .where("receiverId", "==", uid) \
        .where("seen", "==", False) \
        .stream()

    updated = 0

    for message in messages_ref:
        db.collection("messages").document(message.id).update({
            "seen": True
        })
        updated += 1

    return {
        "chatId": chat_id,
        "uid": uid,
        "updated": updated
    }