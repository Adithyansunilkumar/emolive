import './style.css';
import { FaceLandmarker, FilesetResolver } from '@mediapipe/tasks-vision';
import { detectEmotion } from './emotion-utils.js';

// DOM elements
const video = document.getElementById('webcam');
const canvas = document.getElementById('canvas');
const emojiDisplay = document.getElementById('emoji-display');
const emotionLabel = document.getElementById('emotion-label');
const confidenceDisplay = document.getElementById('confidence');
const statusDisplay = document.getElementById('status');
const faceIndicator = document.getElementById('face-indicator');

let faceLandmarker;
let lastEmotion = 'neutral';
let animationFrameId;

/**
 * Initialize MediaPipe Face Landmarker
 */
async function initializeFaceLandmarker() {
  try {
    statusDisplay.textContent = 'Loading AI model...';

    const vision = await FilesetResolver.forVisionTasks(
      'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm'
    );

    faceLandmarker = await FaceLandmarker.createFromOptions(vision, {
      baseOptions: {
        modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task',
        delegate: 'GPU'
      },
      outputFaceBlendshapes: true,
      outputFacialTransformationMatrixes: false,
      runningMode: 'VIDEO',
      numFaces: 5
    });

    statusDisplay.textContent = 'Model loaded! Starting webcam...';
    return true;
  } catch (error) {
    console.error('Error initializing Face Landmarker:', error);
    statusDisplay.textContent = 'Error loading model. Please refresh.';
    return false;
  }
}

/**
 * Initialize webcam stream
 */
async function initializeWebcam() {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: {
        width: { ideal: 1280 },
        height: { ideal: 720 },
        facingMode: 'user'
      },
      audio: false
    });

    video.srcObject = stream;

    // Wait for video to be ready
    await new Promise((resolve) => {
      video.onloadedmetadata = () => {
        // Set canvas dimensions to match video
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        resolve();
      };
    });

    statusDisplay.textContent = 'Ready! Make a face 😊';
    return true;
  } catch (error) {
    console.error('Error accessing webcam:', error);
    statusDisplay.textContent = 'Camera access denied. Please allow camera access.';
    return false;
  }
}

/**
 * Process video frame and detect emotions
 */
function detectEmotionFromFrame() {
  if (!faceLandmarker || !video.readyState === 4) {
    animationFrameId = requestAnimationFrame(detectEmotionFromFrame);
    return;
  }

  const startTimeMs = performance.now();

  // Detect face landmarks and blendshapes
  const results = faceLandmarker.detectForVideo(video, startTimeMs);

  // Clear canvas
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (results.faceLandmarks && results.faceLandmarks.length > 0) {
    // Draw all detected faces
    drawAllFaces(ctx, results.faceLandmarks);

    // Use the first face for emotion detection
    const blendshapes = results.faceBlendshapes[0].categories;
    const emotionResult = detectEmotion(blendshapes);

    // Update UI
    updateEmotionDisplay(emotionResult);
    updateFaceIndicator(true, results.faceLandmarks.length);
  } else {
    // No face detected
    updateFaceIndicator(false, 0);
    if (lastEmotion !== 'neutral') {
      updateEmotionDisplay({
        emotion: 'neutral',
        emoji: '😐',
        confidence: 0
      });
    }
  }

  // Continue loop
  animationFrameId = requestAnimationFrame(detectEmotionFromFrame);
}

/**
 * Draw all detected faces on the canvas
 */
function drawAllFaces(ctx, faceLandmarks) {
  faceLandmarks.forEach((landmarks, index) => {
    // Calculate bounding box from landmarks
    let minX = 1, minY = 1, maxX = 0, maxY = 0;

    landmarks.forEach(landmark => {
      minX = Math.min(minX, landmark.x);
      minY = Math.min(minY, landmark.y);
      maxX = Math.max(maxX, landmark.x);
      maxY = Math.max(maxY, landmark.y);
    });

    // Convert normalized coordinates to canvas coordinates
    const x = minX * canvas.width;
    const y = minY * canvas.height;
    const width = (maxX - minX) * canvas.width;
    const height = (maxY - minY) * canvas.height;

    // Draw bounding box
    ctx.strokeStyle = index === 0 ? '#22c55e' : '#6366f1'; // Green for primary, blue for others
    ctx.lineWidth = index === 0 ? 4 : 2;
    ctx.shadowBlur = index === 0 ? 15 : 10;
    ctx.shadowColor = index === 0 ? '#22c55e' : '#6366f1';

    // Draw rounded rectangle
    const radius = 10;
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + width - radius, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
    ctx.lineTo(x + width, y + height - radius);
    ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    ctx.lineTo(x + radius, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
    ctx.stroke();

    // Reset shadow
    ctx.shadowBlur = 0;

    // Draw label for primary face
    if (index === 0) {
      ctx.fillStyle = '#22c55e';
      ctx.font = 'bold 16px Inter, sans-serif';
      ctx.fillText('🎯 Tracking', x, y - 10);
    }
  });
}

/**
 * Update the face indicator in the UI
 */
function updateFaceIndicator(faceDetected, faceCount = 0) {
  if (faceDetected) {
    faceIndicator.classList.add('active');
    const faceText = faceCount > 1 ? `${faceCount} Faces Detected` : 'Face Detected';
    faceIndicator.querySelector('.indicator-text').textContent = faceText;
  } else {
    faceIndicator.classList.remove('active');
    faceIndicator.querySelector('.indicator-text').textContent = 'No Face Detected';
  }
}

/**
 * Update the emotion display in the UI
 */
function updateEmotionDisplay({ emotion, emoji, confidence }) {
  // Update emoji with animation if emotion changed
  if (emotion !== lastEmotion) {
    emojiDisplay.classList.remove('changed');
    void emojiDisplay.offsetWidth; // Trigger reflow
    emojiDisplay.classList.add('changed');
    lastEmotion = emotion;
  }

  emojiDisplay.textContent = emoji;
  emotionLabel.textContent = emotion.charAt(0).toUpperCase() + emotion.slice(1);
  confidenceDisplay.textContent = `Confidence: ${confidence.toFixed(0)}%`;
}

/**
 * Main initialization
 */
async function main() {
  const modelLoaded = await initializeFaceLandmarker();
  if (!modelLoaded) return;

  const webcamReady = await initializeWebcam();
  if (!webcamReady) return;

  // Start detection loop
  detectEmotionFromFrame();
}

// Start the app
main();

// Cleanup on page unload
window.addEventListener('beforeunload', () => {
  if (animationFrameId) {
    cancelAnimationFrame(animationFrameId);
  }
  if (video.srcObject) {
    video.srcObject.getTracks().forEach(track => track.stop());
  }
});
