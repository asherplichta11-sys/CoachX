const packagePreview = document.querySelector('.package-preview');
const previewTitle = document.querySelector('#package-preview-title');
const previewGrid = document.querySelector('.package-preview-grid');

for (const link of document.querySelectorAll('[data-package-choice]')) {
  link.addEventListener('click', (event) => {
    if (typeof packagePreview.showModal !== 'function' ||
        event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

    const examples = Array.from(document.querySelectorAll('#examples .example-grid > figure'))
      .filter((figure) => figure.dataset.package === link.dataset.packageChoice);
    if (!examples.length) return;

    event.preventDefault();
    previewTitle.textContent = link.getAttribute('aria-label');
    previewGrid.replaceChildren(...examples.map((figure) => {
      const preview = figure.cloneNode(true);
      preview.removeAttribute('id');
      return preview;
    }));
    packagePreview.showModal();
  });
}
