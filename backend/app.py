from flask import Flask
from flask_cors import CORS
from config.cloudinary_config import *
from routes.auth_routes import auth_bp
from routes.user_routes import user_bp
from routes.post_routes import post_bp
from routes.story_routes import story_bp
from routes.notification_routes import notification_bp
from routes.message_routes import message_bp
from routes.note_routes import note_bp
from routes.recommendation_routes import recommendation_bp
from routes.upload_routes import upload_bp

app = Flask(__name__)

CORS(app)

app.register_blueprint(auth_bp)
app.register_blueprint(user_bp)
app.register_blueprint(post_bp)
app.register_blueprint(story_bp)
app.register_blueprint(notification_bp)
app.register_blueprint(message_bp)
app.register_blueprint(note_bp)
app.register_blueprint(recommendation_bp)
app.register_blueprint(upload_bp)


@app.route('/')
def home():
    return {
        "message": "Instagram Clone Backend Running",
        "firebase": "Connected Successfully"
    }

if __name__ == '__main__':
    app.run(debug=True)