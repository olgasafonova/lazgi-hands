/**
 * Finds hands and arms in camera frames, in a background thread.
 *
 * One frame takes longer to analyse than a screen has between two pictures.
 * On the main thread that made the ikat animation wait for every frame.
 */

import { FilesetResolver, HandLandmarker, PoseLandmarker } from '@mediapipe/tasks-vision';

const WASM = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.5.0/wasm';
// Served with the site: Google's own server sometimes took over 5 seconds.
const MODELS = `${import.meta.env.BASE_URL}assets/models`;

let handModel;
let poseModel;
let graphicsLost = false; // the models then see nothing, without an error

async function download(file) {
  const response = await fetch(`${MODELS}/${file}`);
  if (!response.ok) throw new Error(`${file} could not be downloaded (${response.status}).`);
  return new Uint8Array(await response.arrayBuffer());
}

function createCanvas() {
  const canvas = new OffscreenCanvas(1, 1);
  canvas.addEventListener('webglcontextlost', () => {
    graphicsLost = true;
  });
  return canvas;
}

async function createModel(Model, files, modelAssetBuffer, options = {}) {
  const create = (delegate) =>
    Model.createFromOptions(files, {
      ...options,
      baseOptions: { modelAssetBuffer, delegate },
      canvas: createCanvas(),
      runningMode: 'VIDEO'
    });
  return create('GPU').catch(() => create('CPU'));
}

function detect(image) {
  if (graphicsLost) throw new Error('The graphics card was reset.');
  const time = performance.now();
  const { landmarks, handedness } = handModel.detectForVideo(image, time);
  const pose = poseModel.detectForVideo(image, time);
  return { landmarks, handedness, poseLandmarks: pose.landmarks[0] ?? null };
}

async function load() {
  const [files, handFile, poseFile] = await Promise.all([
    FilesetResolver.forVisionTasks(WASM, true),
    download('hand_landmarker.task'),
    download('pose_landmarker_lite.task')
  ]);
  handModel = await createModel(HandLandmarker, files, handFile, { numHands: 2 });
  // The library drops its loader after each model and the browser runs a module
  // address only once, so the second model needs an address of its own.
  const poseFiles = { ...files, wasmLoaderPath: `${files.wasmLoaderPath}?pose` };
  poseModel = await createModel(PoseLandmarker, poseFiles, poseFile);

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
