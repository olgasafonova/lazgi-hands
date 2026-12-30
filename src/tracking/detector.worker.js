/**
 * Finds hands and arms in camera frames, in a background thread.
 *
 * One frame takes longer to analyse than a screen has between two pictures.
 * On the main thread that made the ikat animation wait for every frame.
 */

import { FilesetResolver, HandLandmarker, PoseLandmarker } from '@mediapipe/tasks-vision';

const WASM = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.5.0/wasm';
const MODELS = 'https://storage.googleapis.com/mediapipe-models';
const HAND_MODEL = `${MODELS}/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task`;
const POSE_MODEL = `${MODELS}/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task`;

let handModel;
let poseModel;

async function createModel(Model, files, modelAssetPath, options = {}) {
  const create = (delegate) =>
    Model.createFromOptions(files, {
      ...options,
      baseOptions: { modelAssetPath, delegate },
      canvas: new OffscreenCanvas(1, 1),
      runningMode: 'VIDEO'
    });
  return create('GPU').catch(() => create('CPU'));
}

function detect(image) {
  const time = performance.now();
  const { landmarks, handedness } = handModel.detectForVideo(image, time);
  const pose = poseModel.detectForVideo(image, time);
  return { landmarks, handedness, poseLandmarks: pose.landmarks[0] ?? null };
}

async function load() {
  const files = await FilesetResolver.forVisionTasks(WASM, true);
  handModel = await createModel(HandLandmarker, files, HAND_MODEL, { numHands: 2 });
  // The library drops its loader after each model and the browser runs a module
  // address only once, so the second model needs an address of its own.
  const poseFiles = { ...files, wasmLoaderPath: `${files.wasmLoaderPath}?pose` };
  poseModel = await createModel(PoseLandmarker, poseFiles, POSE_MODEL);

  // The first analysis is slow. Do it now, while the loading message shows.
  const blank = new OffscreenCanvas(480, 640);
  blank.getContext('2d').fillRect(0, 0, blank.width, blank.height);
  detect(blank);
}

const handlers = {
  load,
  detect: ({ image }) => {
    try {
      return detect(image);
    } finally {
      image.close();
    }
  }
};

self.onmessage = async ({ data }) => {
  try {
    self.postMessage({ result: await handlers[data.task](data) });
  } catch (err) {
    self.postMessage({ error: err.message });
  }
};
