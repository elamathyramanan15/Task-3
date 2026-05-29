from config.firebase_config import db


# -----------------------------
# EXTRACT TAGS FROM CAPTION
# -----------------------------
def extract_tags(text):
    if not text:
        return []

    text = text.lower()

    keywords = {
        "travel": ["travel", "trip", "vacation", "beach"],
        "nature": ["nature", "forest", "mountain", "river"],
        "animals": ["lion", "dog", "cat", "animal", "wildlife"],
        "cars": ["car", "bmw", "audi", "ferrari"],
        "food": ["food", "pizza", "burger", "cafe"],
        "fitness": ["gym", "fitness", "workout"],
        "fashion": ["fashion", "style", "outfit"],
        "technology": ["tech", "ai", "coding", "laptop"]
    }

    found_tags = []

    for tag, words in keywords.items():
        for word in words:
            if word in text:
                found_tags.append(tag)
                break

    return found_tags


# -----------------------------
# BUILD USER INTEREST PROFILE
# -----------------------------
def build_user_interest_profile(uid):
    posts_ref = db.collection("posts").stream()

    interest_scores = {}

    for post in posts_ref:
        post_data = post.to_dict()

        likes = post_data.get("likes", [])
        saves = post_data.get("savedBy", [])

        if uid in likes or uid in saves:
            caption = post_data.get("caption", "")
            tags = extract_tags(caption)

            for tag in tags:
                interest_scores[tag] = interest_scores.get(tag, 0) + 1

    return interest_scores


# -----------------------------
# CALCULATE POST SCORE
# -----------------------------
def calculate_post_score(post_data, user_interests):
    score = 0

    likes_count = len(post_data.get("likes", []))
    comments_count = len(post_data.get("comments", []))
    saves_count = len(post_data.get("savedBy", []))

    # Engagement score
    score += likes_count * 2
    score += comments_count * 3
    score += saves_count * 4

    # Interest matching
    caption = post_data.get("caption", "")
    tags = extract_tags(caption)

    for tag in tags:
        if tag in user_interests:
            score += user_interests[tag] * 5

    return score


# -----------------------------
# GET RECOMMENDED POSTS
# -----------------------------
def get_recommended_posts(uid):
    user_interests = build_user_interest_profile(uid)

    posts_ref = db.collection("posts").stream()

    scored_posts = []

    for post in posts_ref:
        post_data = post.to_dict()

        post_data["postId"] = post.id

        score = calculate_post_score(
            post_data,
            user_interests
        )

        post_data["recommendationScore"] = score

        scored_posts.append(post_data)

    scored_posts.sort(
        key=lambda x: x["recommendationScore"],
        reverse=True
    )

    return scored_posts