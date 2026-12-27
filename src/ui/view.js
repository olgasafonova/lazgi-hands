/** Reflects app state in the page. */

const LABELS = { watch: 'Watch & Learn', perform: 'Your Turn!' };

export function createView(byId) {
  const status = byId('status');

  const setPressed = (id, pressed) => byId(id).setAttribute('aria-pressed', String(pressed));

  const setStatus = (kind, message) => {
    status.dataset.kind = kind;
    byId('status-text').textContent = message;
  };

  return {
    showMode(mode) {
      document.body.dataset.mode = mode;
      byId('mode-indicator').textContent = LABELS[mode];
      setPressed('btn-learn', mode === 'watch');
      setPressed('btn-perform', mode === 'perform');
    },
    showSound(on) {
      byId('btn-sound').textContent = `Sound: ${on ? 'On' : 'Off'}`;
      setPressed('btn-sound', on);
    },
    showLoading: () => setStatus('loading', 'Getting the camera and hand tracking ready'),
    showError: (error) => setStatus('error', `${describe(error)} Press Perform to try again.`),
    clearStatus: () => setStatus('idle', '')
  };
}

function describe(error) {
  if (error.name === 'NotAllowedError') return 'Perform needs your camera. Allow it in the browser settings.';
  if (error.name === 'NotFoundError') return 'No camera found.';
  return error.message;
}
