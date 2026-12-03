// Improve the mirrored app's menu, career tabs, and certificate dialogs.
let lastDialog = null;
let returnFocus = null;
function syncAccessibility() {
  const menu = document.querySelector('button[aria-label="Toggle navigation drawer menu"]');
  if (menu) {
    const drawer = document.querySelector('#root > nav > div:nth-child(2)');
    drawer.id = 'mobile-navigation';
    const open = drawer.className.includes('max-h-[500px]');
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-controls', drawer.id);
    drawer.inert = !open || getComputedStyle(drawer).display === 'none';
  }
  document.querySelectorAll('#experience button').forEach(button => {
    const active = Boolean(button.querySelector('[style*="linear-gradient"]'));
    button.setAttribute('aria-pressed', String(active));
  });
  const close = document.querySelector('button[aria-label*="Close"]');
  const dialog = close?.closest('div.fixed');
  if (dialog && dialog !== lastDialog) {
    returnFocus = document.activeElement;
    dialog.setAttribute('role', 'dialog');
    dialog.setAttribute('aria-modal', 'true');
    const title = dialog.querySelector('h3, h2');
    if (title) { title.id = 'certificate-title'; dialog.setAttribute('aria-labelledby', title.id); }
    close.focus();
  }
  if (!dialog && lastDialog) returnFocus?.focus();
  lastDialog = dialog;
}
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    if (lastDialog) lastDialog.querySelector('button[aria-label*="Close"]')?.click();
    else document.querySelector('button[aria-expanded="true"]')?.click();
  }
  if (event.key === 'Tab' && lastDialog) {
    const focusable = [...lastDialog.querySelectorAll('a[href],button,[tabindex="0"]')];
    const first = focusable[0], last = focusable.at(-1);
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  }
});
document.querySelector('#root')?.addEventListener('click', () => requestAnimationFrame(syncAccessibility));
window.addEventListener('resize', syncAccessibility);
new MutationObserver(() => syncAccessibility()).observe(document.querySelector('#root'), {childList:true, subtree:true});
