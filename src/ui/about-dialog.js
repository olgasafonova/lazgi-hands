/** About dialog. The native <dialog> handles focus and Escape. */

export function setupAboutDialog({ dialog, openButton }) {
  openButton.addEventListener('click', () => dialog.showModal());
  dialog.addEventListener('click', (event) => {
    const isBackdrop = event.target === dialog;
    if (isBackdrop || event.target.closest('.modal-close')) dialog.close();
  });
}
