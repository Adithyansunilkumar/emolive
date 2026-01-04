# Emotion Detection AI

A simple, lightweight emotion detection application that uses your webcam to detect faces and classify emotions into 7 categories: Angry, Disgust, Fear, Happy, Sad, Surprise, and Neutral.

## Features
- **Real-time Detection**: Uses OpenCV for fast face detection.
- **Lightweight**: Runs on CPU with a small TFLite model.
- **Privacy Focused**: All processing happens locally on your device.

## Setup

1.  **Install Dependencies**:
    ```bash
    pip install -r requirements.txt
    ```

2.  **Download Models**:
    Run the helper script to download the required TFLite model and Haar cascade file.
    ```bash
    python download_model.py
    ```
    
    > [!NOTE]
    > If the automatic download fails, you can manually download a FER-2013 TFLite model (e.g., from [GitHub](https://github.com/shubham0204/Face-Emotion-Recognition-TFLite/raw/master/app/src/main/assets/model.tflite) or [Kaggle](https://www.kaggle.com/)) and save it as `models/model.tflite`.
    > The application will still run without the model, but it will only detect faces, not emotions.

## Usage

Run the main application:
```bash
python main.py
```

- A window will open showing your webcam feed.
- The AI will draw a box around detected faces and display the predicted emotion.
- Press **'q'** to quit the application.

## Troubleshooting
- **Webcam not opening?** Ensure no other app is using the camera.
- **Slow performance?** This app is optimized for CPU, but very old hardware might still struggle. Ensure you have good lighting for better face detection.
