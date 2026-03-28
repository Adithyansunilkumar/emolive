# Emolive

**Emolive** is a real-time emotion detection web application that runs entirely in your browser using **AI**.

## 🚀 Features
- **Real-time Emotions**: Detects 7 emotions (Happy, Sad, Angry, Surprise, Fear, Disgust, Neutral) instantly.
- **Privacy First**: All processing is done locally in your browser using **MediaPipe**. No video is sent to any server.
- **High Performance**: Powered by WebAssembly and GPU acceleration.
- **Modern UI**: Built with Vite and Glassmorphism design.

## 🛠️ Tech Stack
- **Framework**: [Vite](https://vitejs.dev/)
- **AI Engine**: [Google MediaPipe Face Landmarker](https://developers.google.com/mediapipe/solutions/vision/face_landmarker)
- **Language**: JavaScript (ES Modules)

## 📦 Installation

1.  **Install Dependencies**:
    ```bash
    npm install
    ```

2.  **Start the Development Server**:
    ```bash
    npm run dev
    ```

## 🎮 Usage
1. Open the local link (usually `http://localhost:5173`).
2. Allow camera access when prompted.
3. Make faces at the camera to see the AI detect your emotions!

## 📸 How it Works
The application tracks **52 facial blendshapes** (muscle movements) to calculate the probability of each emotion.

---
Built with ❤️ using MediaPipe and Vite.
