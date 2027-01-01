const disclosure = document.querySelector<HTMLDetailsElement>('header details');

if (disclosure) {
  const summary = disclosure.querySelector('summary');

  const close = (returnFocus: boolean) => {
    if (!disclosure.open) return;
    disclosure.open = false;
    if (returnFocus && summary) summary.focus();
  };

  disclosure.addEventListener('click', (event) => {
    if ((event.target as Element).closest('a')) close(false);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') close(true);
  });

  document.addEventListener('pointerdown', (event) => {
    if (disclosure.open && !disclosure.contains(event.target as Node)) close(false);
  });
}
