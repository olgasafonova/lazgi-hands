/**
 * The two modes of the app.
 *
 * watch:   the dancer's video plays; canvas and tracking rest.
 * perform: the camera drives the ikat canvas; music plays if sound is on.
 */

const MAX_RESTARTS = 2;

export function createModes({ stage, tracker, sound, lesson, view }) {
  let mode = 'watch';
  let soundOn = false;

  const syncSound = () => sound.setPlaying(soundOn && mode === 'perform');

  function watch() {
    mode = 'watch';
    view.showMode(mode);
    view.clearStatus();
    tracker.pause();
    stage.stop();
    syncSound();
    lesson.currentTime = 0;
    lesson.play().catch((err) => console.warn('Video did not start:', err.message));
  }

  async function perform() {
    mode = 'perform';
    view.showMode(mode);
    lesson.pause();
    syncSound();
    view.showLoading();

    const error = await Promise.all([stage.start(), tracker.start()]).then(() => null, (err) => err);
    // The visitor may have gone back to Watch while the camera was starting.
    if (mode !== 'perform') return;
    if (error) {
      view.showError(error);
      return;
    }
    view.clearStatus();
    tracker.resume();
  }

  /** Tracking went silent: start it again, but not forever. */
  function recover(stalls) {
    tracker.reset();
    if (stalls > MAX_RESTARTS) {
      view.showError(new Error('Hand tracking keeps stopping.'));
      return;
    }
    console.warn('Tracking went silent, starting it again.');
    perform();
  }

  function toggleSound() {
    soundOn = !soundOn;
    view.showSound(soundOn);
    syncSound();
  }

  const toggleMode = () => (mode === 'watch' ? perform() : watch());

  return { watch, perform, recover, toggleSound, toggleMode };
}
