/** Downloads MediaPipe Holistic (hands + pose) the first time it is needed. */

const CDN = 'https://cdn.jsdelivr.net/npm/@mediapipe/holistic@0.5.1675471629';

function loadScript(src) {
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = src;
    script.crossOrigin = 'anonymous';
    script.onload = resolve;
    script.onerror = () => {
      script.remove();
      reject(new Error('Hand tracking could not be downloaded. Check your connection or ad blocker.'));
    };
    document.head.append(script);
  });
}

export async function createHolistic() {
  if (!window.Holistic) await loadScript(`${CDN}/holistic.js`);

  const holistic = new window.Holistic({ locateFile: (file) => `${CDN}/${file}` });
  holistic.setOptions({
    modelComplexity: 1, // 0 downloads less but measured no faster
    smoothLandmarks: true,
    minDetectionConfidence: 0.5,
    minTrackingConfidence: 0.5
  });
  await holistic.initialize();
  return holistic;
}
