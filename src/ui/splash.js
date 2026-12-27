/** Splash screen: blocks the app until the visitor enters. */

export function setupSplash({ splash, button, app, onEnter }) {
  app.inert = true;

  const enter = () => {
    document.removeEventListener('keydown', onKey);
    app.inert = false;
    splash.classList.add('leaving');
    setTimeout(() => splash.remove(), 600);
    onEnter();
  };
  const onKey = (event) => {
    if (event.key !== 'Enter') return;
    event.preventDefault(); // a focused button would also click
    enter();
  };

  button.addEventListener('click', enter, { once: true });
  document.addEventListener('keydown', onKey);
}
