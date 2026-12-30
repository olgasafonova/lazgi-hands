/** Front camera access. */

const CONSTRAINTS = {
  audio: false,
  video: {
    facingMode: 'user',
    width: { ideal: 640 },
    height: { ideal: 480 },
    frameRate: { ideal: 30 }
  }
};

export async function startCamera(video) {
  if (video.srcObject?.active) return;
  if (!navigator.mediaDevices) {
    throw new Error('This browser does not give web pages access to the camera.');
  }

  video.srcObject = await navigator.mediaDevices.getUserMedia(CONSTRAINTS);
  await video.play();
  video.dataset.live = '';
}

export function stopCamera(video) {
  video.srcObject?.getTracks().forEach((track) => track.stop());
  video.srcObject = null;
  delete video.dataset.live;
}
