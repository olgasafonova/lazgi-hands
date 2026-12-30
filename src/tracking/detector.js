/** Talks to the background thread that finds hands and arms. */

const LOAD_ERROR = 'Hand tracking could not start. Check your connection or ad blocker, or update your browser.';

/** Loads the models the first time they are needed. Takes one task at a time. */
export async function createDetector() {
  const worker = new Worker(new URL('./detector.worker.js', import.meta.url), { type: 'module' });

  const run = (message, transfer = []) =>
    new Promise((resolve, reject) => {
      worker.onmessage = ({ data }) => (data.error ? reject(new Error(data.error)) : resolve(data.result));
      worker.onerror = (event) => reject(new Error(event.message || 'The background thread stopped.'));
      worker.postMessage(message, transfer);
    });

  try {
    await run({ task: 'load' });
  } catch (err) {
    worker.terminate();
    console.warn('Tracking did not load:', err.message);
    throw new Error(LOAD_ERROR);
  }

  return {
    stopped: false,
    stop() {
      this.stopped = true;
      worker.terminate();
    },
    async detect(video) {
      const image = await createImageBitmap(video);
      const frame = { width: image.width, height: image.height };
      return { ...(await run({ task: 'detect', image }, [image])), frame };
    }
  };
}
