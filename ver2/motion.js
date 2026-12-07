(() => {
  const invitation = document.querySelector('.invitation-flow');
  if (!invitation || !('IntersectionObserver' in window)) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const step = 145;
  const nextBySection = new WeakMap();

  function reveal(target, delay = 0) {
    target.style.setProperty('--entry-delay', `${delay}ms`);
    target.classList.add('has-entered');
    observer.unobserve(target);
  }

  const observer = new IntersectionObserver((entries) => {
    const visible = entries.filter((entry) => entry.isIntersecting);
    visible.sort((a, b) => a.target.compareDocumentPosition(b.target) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1);
    const now = performance.now();

    for (const entry of visible) {
      const target = entry.target;
      if (target.classList.contains('has-entered')) continue;
      const section = target.closest('section');
      const start = Math.max(now, nextBySection.get(section) ?? now);
      nextBySection.set(section, start + step);
      reveal(target, start - now);
    }
  }, { root: invitation, threshold: .08 });

  // Measure natural word wrapping after the invitation becomes visible.
  function splitLines(paragraph) {
    const text = paragraph.firstChild;
    if (!text || text.nodeType !== Node.TEXT_NODE || paragraph.childNodes.length !== 1) return;
    const range = document.createRange();
    const lines = [];
    let lastTop;

    for (const word of text.data.matchAll(/\S+/g)) {
      range.setStart(text, word.index);
      range.setEnd(text, word.index + word[0].length);
      const top = range.getBoundingClientRect().top;
      if (lastTop === undefined || Math.abs(lastTop - top) > 1) lines.push([]);
      lines[lines.length - 1].push(word[0]);
      lastTop = top;
    }

    if (lines.length < 2) return;
    const fragment = document.createDocumentFragment();
    for (const words of lines) {
      if (fragment.lastChild) fragment.append(' ');
      const line = document.createElement('span');
      line.className = 'motion-line';
      line.dataset.motion = paragraph.dataset.motion;
      line.textContent = words.join(' ');
      fragment.append(line);
    }
    paragraph.removeAttribute('data-motion');
    paragraph.replaceChildren(fragment);
  }

  function start() {
    if (invitation.getAttribute('aria-hidden') === 'true') return;
    opening.disconnect();
    for (const paragraph of invitation.querySelectorAll('[data-motion-lines]')) splitLines(paragraph);
    for (const target of invitation.querySelectorAll('[data-motion]')) observer.observe(target);
  }

  const opening = new MutationObserver(start);
  invitation.classList.add('motion-ready');
  opening.observe(invitation, { attributes: true, attributeFilter: ['aria-hidden'] });
  start();

  invitation.addEventListener('focusin', (event) => {
    const target = event.target.closest('[data-motion]');
    if (target) reveal(target);
  });
})();
