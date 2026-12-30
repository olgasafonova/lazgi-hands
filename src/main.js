/** Lazgi Hands: wires the page together. Behaviour lives in the modules. */

import { Sound } from './audio/sound.js';
import { createModes } from './modes.js';
import { startCamera } from './tracking/camera.js';
import { Tracker } from './tracking/tracker.js';
import { setupAboutDialog } from './ui/about-dialog.js';
import { setupShortcuts } from './ui/shortcuts.js';
import { setupSplash } from './ui/splash.js';
import { createView } from './ui/view.js';
import { Stage } from './visuals/stage.js';

const byId = (id) => document.getElementById(id);
const cameraVideo = byId('video-feed');

const stage = new Stage(byId('canvas-container'));
const tracker = new Tracker({
  video: cameraVideo,
  onResults: (results) => stage.update(results),
  onStalled: (stalls) => modes.recover(stalls)
});
const modes = createModes({
  stage,
  tracker,
  sound: new Sound(`${import.meta.env.BASE_URL}assets/video/gulsanam-music.mp4`),
  lesson: byId('learn-video'),
  view: createView(byId)
});

byId('btn-learn').addEventListener('click', modes.watch);
byId('btn-perform').addEventListener('click', modes.perform);
byId('btn-sound').addEventListener('click', modes.toggleSound);

setupSplash({ splash: byId('splash'), button: byId('btn-enter'), app: byId('app'), onEnter: modes.watch });
setupAboutDialog({ dialog: byId('info-modal'), openButton: byId('btn-info') });
setupShortcuts(modes, { isBlocked: () => byId('app').inert || byId('info-modal').open });

// Load the drawing and tracking while the splash screen is up, so Perform starts
// at once. Phones wait for the Perform button, to save mobile data.
if (matchMedia('(min-width: 1000px)').matches) {
  Promise.all([stage.prepare(), tracker.prepare()]).catch((err) => console.warn('Early loading failed:', err.message));
}

// ?record shows the camera over the splash screen, for screen recordings.
if (new URLSearchParams(location.search).has('record')) {
  document.body.dataset.record = '';
  startCamera(cameraVideo).catch((err) => console.warn('Camera unavailable:', err.message));
}
