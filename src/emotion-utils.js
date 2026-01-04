/**
 * Emotion detection utilities using MediaPipe Face Landmarker blendshapes
 */

const EMOTION_MAPPING = {
  happy: '😄',
  sad: '😢',
  angry: '😠',
  surprised: '😲',
  fearful: '😨',
  disgusted: '🤢',
  neutral: '😐'
};

/**
 * Analyzes facial blendshapes and determines the dominant emotion
 * @param {Array} blendshapes - Array of blendshape objects from MediaPipe
 * @returns {Object} - { emotion: string, confidence: number, emoji: string }
 */
export function detectEmotion(blendshapes) {
  if (!blendshapes || blendshapes.length === 0) {
    return { emotion: 'neutral', confidence: 0, emoji: EMOTION_MAPPING.neutral };
  }

  // Create a map for easy access
  const shapeMap = {};
  blendshapes.forEach(shape => {
    shapeMap[shape.categoryName] = shape.score;
  });

  // Emotion detection logic based on blendshapes
  const scores = {
    happy: 0,
    sad: 0,
    angry: 0,
    surprised: 0,
    fearful: 0,
    disgusted: 0,
    neutral: 0
  };

  // Happy: mouth smile + cheek squint
  scores.happy = (
    (shapeMap['mouthSmileLeft'] || 0) * 0.5 +
    (shapeMap['mouthSmileRight'] || 0) * 0.5 +
    (shapeMap['cheekSquintLeft'] || 0) * 0.3 +
    (shapeMap['cheekSquintRight'] || 0) * 0.3
  );

  // Sad: mouth frown + inner brow raised
  scores.sad = (
    (shapeMap['mouthFrownLeft'] || 0) * 0.5 +
    (shapeMap['mouthFrownRight'] || 0) * 0.5 +
    (shapeMap['browInnerUp'] || 0) * 0.4
  );

  // Angry: brow down + jaw forward + mouth press + eye squint
  scores.angry = (
    (shapeMap['browDownLeft'] || 0) * 1.2 +
    (shapeMap['browDownRight'] || 0) * 1.2 +
    (shapeMap['jawForward'] || 0) * 0.8 +
    (shapeMap['mouthPressLeft'] || 0) * 0.6 +
    (shapeMap['mouthPressRight'] || 0) * 0.6 +
    (shapeMap['eyeSquintLeft'] || 0) * 0.5 +
    (shapeMap['eyeSquintRight'] || 0) * 0.5 +
    (shapeMap['mouthFrownLeft'] || 0) * 0.4 +
    (shapeMap['mouthFrownRight'] || 0) * 0.4
  );

  // Surprised: eyes wide + jaw open + brows up
  scores.surprised = (
    (shapeMap['eyeWideLeft'] || 0) * 0.6 +
    (shapeMap['eyeWideRight'] || 0) * 0.6 +
    (shapeMap['jawOpen'] || 0) * 0.5 +
    (shapeMap['browInnerUp'] || 0) * 0.4 +
    (shapeMap['browOuterUpLeft'] || 0) * 0.3 +
    (shapeMap['browOuterUpRight'] || 0) * 0.3
  );

  // Fearful: eyes wide + mouth stretched
  scores.fearful = (
    (shapeMap['eyeWideLeft'] || 0) * 0.4 +
    (shapeMap['eyeWideRight'] || 0) * 0.4 +
    (shapeMap['mouthStretchLeft'] || 0) * 0.3 +
    (shapeMap['mouthStretchRight'] || 0) * 0.3
  );

  // Disgusted: nose sneer + upper lip raised
  scores.disgusted = (
    (shapeMap['noseSneerLeft'] || 0) * 0.5 +
    (shapeMap['noseSneerRight'] || 0) * 0.5 +
    (shapeMap['mouthUpperUpLeft'] || 0) * 0.3 +
    (shapeMap['mouthUpperUpRight'] || 0) * 0.3
  );

  // Neutral: low scores across all emotions
  const maxEmotionScore = Math.max(...Object.values(scores).filter((_, i) => i < 6));
  scores.neutral = maxEmotionScore < 0.3 ? 1 - maxEmotionScore : 0;

  // Find dominant emotion
  let dominantEmotion = 'neutral';
  let maxScore = scores.neutral;

  for (const [emotion, score] of Object.entries(scores)) {
    if (score > maxScore) {
      maxScore = score;
      dominantEmotion = emotion;
    }
  }

  return {
    emotion: dominantEmotion,
    confidence: Math.min(maxScore * 100, 100),
    emoji: EMOTION_MAPPING[dominantEmotion]
  };
}
