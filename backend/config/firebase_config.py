import firebase_admin
from firebase_admin import credentials, firestore

cred = credentials.Certificate("config/serviceAccountkey.json")

if not firebase_admin._apps:
    firebase_admin.initialize_app(cred)

db = firestore.client()

print("Firebase Connected Successfully")