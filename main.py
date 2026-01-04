
import cv2
import numpy as np
import tensorflow as tf

# Load the TFLite model and allocate tensors.
model_path = "models/model.tflite"
interpreter = None
try:
    interpreter = tf.lite.Interpreter(model_path=model_path)
    interpreter.allocate_tensors()
    input_details = interpreter.get_input_details()
    output_details = interpreter.get_output_details()
    print("Model loaded successfully.")
except Exception as e:
    print(f"Warning: Could not load model from {model_path}. Emotion detection will be disabled.")
    print(f"Error: {e}")

# Emotion labels (standard for FER-2013 dataset usually used for these models)

# Emotion labels (standard for FER-2013 dataset usually used for these models)
EMOTIONS = ["Angry", "Disgust", "Fear", "Happy", "Sad", "Surprise", "Neutral"]

# Emoji mapping
EMOJI_MAP = {
    "Angry": "😠",
    "Disgust": "🤢",
    "Fear": "mw",
    "Happy": "😀",
    "Sad": "😢",
    "Surprise": "😲",
    "Neutral": "😐"
}

# Load Face Detection Cascade
face_cascade = cv2.CascadeClassifier('models/haarcascade_frontalface_default.xml')

def detect_emotion(face_image):
    if interpreter is None:
        return "Neutral"

    # Preprocess the image to match model input requirements
    # The model expects 48x48 grayscale images, normalized to [0, 1]
    # Check input shape from details if needed, but 48x48 is standard for this specific model
    
    try:
        roi = cv2.resize(face_image, (48, 48))
        roi = cv2.cvtColor(roi, cv2.COLOR_BGR2GRAY)
        roi = roi.astype("float32") / 255.0
        roi = np.expand_dims(roi, axis=0)
        roi = np.expand_dims(roi, axis=-1) # Add channel dimension (1, 48, 48, 1)

        # Set input tensor
        interpreter.set_tensor(input_details[0]['index'], roi)

        # Run inference
        interpreter.invoke()

        # Get output tensor
        output_data = interpreter.get_tensor(output_details[0]['index'])
        
        # Get dominant emotion
        prediction = np.argmax(output_data)
        return EMOTIONS[prediction]
    except Exception as e:
        print(f"Error in emotion detection: {e}")
        return "Neutral"

def main():
    cap = cv2.VideoCapture(0)

    if not cap.isOpened():
        print("Error: Could not open webcam.")
        return

    print("Press 'q' to quit.")

    while True:
        ret, frame = cap.read()
        if not ret:
            break

        # Flip frame for mirror effect
        frame = cv2.flip(frame, 1)
        
        # Convert to grayscale for face detection
        gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
        
        # Detect faces
        faces = face_cascade.detectMultiScale(gray, scaleFactor=1.1, minNeighbors=5, minSize=(30, 30))

        for (x, y, w, h) in faces:
            # Extract face ROI
            face_roi = frame[y:y+h, x:x+w]
            
            # Detect Emotion
            emotion = detect_emotion(face_roi)
            emoji = EMOJI_MAP.get(emotion, "")

            # Draw bounding box
            cv2.rectangle(frame, (x, y), (x+w, y+h), (0, 255, 0), 2)
            
            # Display Emoji and Label
            # Use a large font for the emoji if possible, or just text
            # Note: OpenCV putText doesn't support color emojis well on all systems.
            # It usually renders them as text or boxes. 
            # For a "large emoji", we might need to use PIL to draw on the image or just stick to text for simplicity in this "lightweight" version.
            # Let's try to display the text label clearly first.
            
            label = f"{emotion} {emoji}"
            cv2.putText(frame, label, (x, y - 10), cv2.FONT_HERSHEY_SIMPLEX, 0.9, (0, 255, 0), 2)

        cv2.imshow('Emotion Detection', frame)

        if cv2.waitKey(1) & 0xFF == ord('q'):
            break

    cap.release()
    cv2.destroyAllWindows()

if __name__ == "__main__":
    main()
