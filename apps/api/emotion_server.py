from flask import Flask, request, jsonify
from flask_cors import CORS
import tensorflow as tf
from tensorflow.keras.models import Sequential
from tensorflow.keras.layers import Conv2D, MaxPooling2D, Dense, Dropout, Flatten, BatchNormalization
import numpy as np
import cv2
import base64

app = Flask(__name__)
CORS(app)

model = Sequential([
    Conv2D(32, (3,3), activation='relu', input_shape=(48,48,1), padding='same'),
    BatchNormalization(), Conv2D(32, (3,3), activation='relu', padding='same'),
    BatchNormalization(), MaxPooling2D(2,2), Dropout(0.25),
    Conv2D(64, (3,3), activation='relu', padding='same'),
    BatchNormalization(), Conv2D(64, (3,3), activation='relu', padding='same'),
    BatchNormalization(), MaxPooling2D(2,2), Dropout(0.25),
    Conv2D(128, (3,3), activation='relu', padding='same'),
    BatchNormalization(), Conv2D(128, (3,3), activation='relu', padding='same'),
    BatchNormalization(), MaxPooling2D(2,2), Dropout(0.25),
    Flatten(),
    Dense(512, activation='relu'), BatchNormalization(), Dropout(0.5),
    Dense(256, activation='relu'), BatchNormalization(), Dropout(0.5),
    Dense(7, activation='softmax')
])

model.load_weights('emotion_weights.weights.h5')
print("✅ Model loaded successfully!")

emotions = ['angry', 'disgusted', 'fearful', 'happy', 'neutral', 'sad', 'surprised']

suggestions = {
    'angry': ['Take a deep breath', 'Take a short break', 'Try relaxation exercises'],
    'disgusted': ['Take a break', 'Try a different topic', 'Ask for help'],
    'fearful': ['You can do this!', 'Start with easier topics', 'Ask AI chatbot for help'],
    'happy': ['Keep going!', 'Try a quiz', 'Move to next topic'],
    'neutral': ['Stay focused', 'Take notes', 'Try a practice problem'],
    'sad': ['Take a break', 'Listen to music', 'Talk to someone'],
    'surprised': ['Take a quiz', 'Write down what surprised you', 'Ask AI to explain more']
}

@app.route('/health', methods=['GET'])
def health():
    return jsonify({'status': 'ok', 'model': 'CNN Emotion Detection'})

@app.route('/emotion/detect', methods=['POST'])
def detect_emotion():
    data = request.json
    image_base64 = data.get('imageBase64')
    if not image_base64:
        return jsonify({'error': 'Image required'}), 400
    try:
        img_bytes = base64.b64decode(image_base64)
        img_array = np.frombuffer(img_bytes, np.uint8)
        img = cv2.imdecode(img_array, cv2.IMREAD_COLOR)
        if img is None:
            return jsonify({'emotion': 'neutral', 'confidence': 0.5, 'suggestions': suggestions['neutral']})
        face_cascade = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_frontalface_default.xml')
        gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
        faces = face_cascade.detectMultiScale(gray, 1.3, 5)
        if len(faces) == 0:
            return jsonify({'emotion': 'neutral', 'confidence': 0.5, 'suggestions': suggestions['neutral']})
        x, y, w, h = faces[0]
        face = gray[y:y+h, x:x+w]
        face = cv2.resize(face, (48, 48))
        face = face.astype('float32') / 255.0
        face = np.expand_dims(face, axis=-1)
        face = np.expand_dims(face, axis=0)
        prediction = model.predict(face, verbose=0)
        emotion_idx = np.argmax(prediction)
        emotion = emotions[emotion_idx]
        confidence = float(prediction[0][emotion_idx])
        print(f"Emotion detected: {emotion} ({confidence:.2f})")
        return jsonify({'emotion': emotion, 'confidence': confidence, 'suggestions': suggestions[emotion]})
    except Exception as e:
        print(f"Error: {e}")
        return jsonify({'emotion': 'neutral', 'confidence': 0.5, 'suggestions': suggestions['neutral']})

if __name__ == '__main__':
    app.run(port=5000, debug=True)