/** Loads a library from the web once; later calls reuse it. */

const loaded = new Map();

export function loadScript(src, errorMessage) {
  if (!loaded.has(src)) loaded.set(src, insertScript(src, errorMessage));
  return loaded.get(src);
}

function insertScript(src, errorMessage) {
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = src;
    script.crossOrigin = 'anonymous';
    script.onload = resolve;
    script.onerror = () => {
      script.remove();
      loaded.delete(src); // let the next call try again
      reject(new Error(errorMessage));
    };
    document.head.append(script);
  });
}
