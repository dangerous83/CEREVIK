addEventListener('load', () => setTimeout(() => {
  document.querySelectorAll('iframe').forEach((f, i) => {
    const w = f.contentWindow, q = s => w.document.querySelector(s);
    if (i < 2) w.scrollTo(0, q('.wall__form').getBoundingClientRect().top + w.scrollY - 330);
    else { const y = q('[data-yours]'); w.scrollTo(0, y.getBoundingClientRect().top + w.scrollY + (y.offsetHeight - w.innerHeight) * .97); }
  });
}, 3000));
