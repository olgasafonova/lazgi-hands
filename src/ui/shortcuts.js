/** Keyboard shortcuts: 1/L watch, 2/P perform, S sound, Space switch mode. */

const ACTIONS = {
  1: 'watch',
  l: 'watch',
  2: 'perform',
  p: 'perform',
  s: 'toggleSound',
  ' ': 'toggleMode'
};

export function actionFor(event) {
  const hasModifier = event.ctrlKey || event.metaKey || event.altKey;
  if (hasModifier || event.repeat) return undefined;
  // Space on a focused button already presses that button.
  if (event.key === ' ' && event.target.closest?.('button')) return undefined;
  return ACTIONS[event.key.toLowerCase()];
}

export function setupShortcuts(modes, { isBlocked }) {
  document.addEventListener('keydown', (event) => {
    const action = isBlocked() ? undefined : actionFor(event);
    if (!action) return;
    event.preventDefault();
    modes[action]();
  });
}
