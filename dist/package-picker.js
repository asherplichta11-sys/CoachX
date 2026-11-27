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

const galleryTabs = document.querySelector('.gallery-tabs');
const tabs = Array.from(galleryTabs.querySelectorAll('[role="tab"]'));
const panels = tabs.map((tab) => document.getElementById(tab.getAttribute('aria-controls')));

function selectGalleryTab(index) {
  tabs.forEach((tab, position) => {
    const selected = position === index;
    tab.setAttribute('aria-selected', String(selected));
    tab.tabIndex = selected ? 0 : -1;
    panels[position].hidden = !selected;
  });
}

tabs.forEach((tab, index) => {
  const panel = panels[index];
  panel.setAttribute('role', 'tabpanel');
  panel.setAttribute('aria-labelledby', tab.id);
  panel.removeAttribute('aria-label');
  tab.addEventListener('click', () => selectGalleryTab(index));
  tab.addEventListener('keydown', (event) => {
    const next = {
      ArrowLeft: (index + tabs.length - 1) % tabs.length,
      ArrowRight: (index + 1) % tabs.length,
      Home: 0,
      End: tabs.length - 1
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    selectGalleryTab(next);
    tabs[next].focus();
  });
});

selectGalleryTab(0);
galleryTabs.hidden = false;
