(() => {
  const invitation = document.querySelector('.invitation-flow');
  if (!invitation || !('IntersectionObserver' in window)) return;

  const targets = [...invitation.querySelectorAll('[data-motion]')];
  const reveal = (node) => {
    node.classList.add('has-entered');
    observer.unobserve(node);
  };
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) reveal(entry.target);
    }
  }, { root: invitation, threshold: .08 });

  for (const target of targets) observer.observe(target);
  invitation.addEventListener('focusin', (event) => {
    const target = event.target.closest('[data-motion]');
    if (target) reveal(target);
  });
  invitation.classList.add('motion-ready');
})();
