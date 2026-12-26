/*
  Lays the steps side by side, where they fit, before the first paint: Process.astro writes this into
  the page just after them. The built page can't know the reader's screen, so it says 'column', and
  if the row came with React the section would change its height under a reader on their way past
  it (opening the page at #faq). useRowFits measures the same way, and keeps it right from then on.
*/
{
  const list = document.currentScript.parentElement.querySelector('[data-layout]');
  list.dataset.measuring = '';
  if (list.scrollWidth <= list.clientWidth + 1) list.dataset.layout = 'row';
  delete list.dataset.measuring;
}
