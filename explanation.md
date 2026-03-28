# Emolive Project Explanation

## 🌟 Overview
**Emolive** is a client-side web application that performs real-time emotion detection using your webcam. Unlike traditional ML apps that run heavily on a backend server, Emolive runs **entirely in your browser**.

It uses **AI (Artificial Intelligence)** to map your face and **Heuristics (Math)** to interpret that map into human emotions.

## 🏗️ Architecture

The application follows a simple but powerful pipeline:

```mermaid
graph LR
    A[Webcam Feed] --> B[MediaPipe AI]
    B --> C{Face Landmarker}
    C -->|52 Blendshapes| D[Emotion Logic]
    D -->|Scores| E[UI Display]
```

1.  **Input**: The webcam stream is captured via the browser's `getUserMedia` API.
2.  **Processing**: Every video frame is sent to the **MediaPipe Face Landmarker**. I runs on the GPU (via WebGL) for extreme speed.
3.  **Output**: The AI returns a list of **Blendshapes**—numerical values (0.0 to 1.0) representing specific facial muscle movements.
4.  **Interpretation**: Our custom Javascript logic translates these muscle movements into emotional states.

## 🧠 The Core Logic ("How it thinks")

The heart of the application is in `src/emotion-utils.js`. We don't just ask the AI "Is this person happy?". Instead, we calculate it based on facial physics.

We define an emotion as a sum of specific muscle movements. For example:

### 😄 Happy
We define happiness as a combination of:
*   Mouth Corners Rising (`mouthSmileLeft`, `mouthSmileRight`)
*   Cheeks Lifting (`cheekSquintLeft`, `cheekSquintRight`)

### 😠 Angry
We define anger as:
*   Brows Lowering (`browDownLeft`, `browDownRight`)
*   Jaw Jutting (`jawForward`)
*   Eyes Squinting (`eyeSquintLeft`, `eyeSquintRight`)

### 😲 Surprised
We define surprise as:
*   Eyes Widening (`eyeWideLeft`, `eyeWideRight`)
*   Jaw Dropping (`jawOpen`)
*   Brows Raising (`browInnerUp`)

The app calculates a score for **all 7 emotions** simultaneously for every single frame. The emotion with the highest score "wins" and is displayed on screen.

## 📂 File Structure

*   **`index.html`**: The main entry point. It contains the HTML structure, including the hidden video element and the visible canvas overlay.
*   **`src/main.js`**: The controller.
    *   Initializes the webcam.
    *   Loads the heavy AI models.
    *   Runs the `requestAnimationFrame` loop that drives the app.
    *   Draws the green face mesh on the canvas.
*   **`src/emotion-utils.js`**: The brain. Contains the `detectEmotion(blendshapes)` function that performs the math described above.
*   **`src/style.css`**: The visuals. Uses modern CSS to create the floating cards, glassmorphism effects, and responsive layout.

## 🛠️ Technologies Used

*   **Vite**: For lightning-fast development and building.
*   **Google MediaPipe**: For state-of-the-art face tracking.
*   **Vanilla JS**: No heavy frontend frameworks (React/Vue) needed for this specific use case, keeping it lightweight.
