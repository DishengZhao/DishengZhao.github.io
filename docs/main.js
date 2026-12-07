const $ = selector => document.querySelector(selector);
const root = document.documentElement;
const nav = $('nav');
if ($('#visits article')) {
  $('#visits').hidden = false;
  $('nav a[href="#visits"]').hidden = false;
}
const links = Array.from(nav.querySelectorAll('a:not([hidden])'));
const dialog = $('#bibtex-dialog');
const citation = $('#bibtex-text');

function highlight() {
  const scrollRange = root.scrollHeight - innerHeight;
  const progress = scrollRange > 0 ? Math.max(0, Math.min(1, scrollY / scrollRange)) : 0;
  root.style.setProperty('--page-progress', progress);
  const atEnd = scrollY >= scrollRange - 2;
  const active = links.filter(a => atEnd || $(a.hash).getBoundingClientRect().top <= 112).pop() || links[0];
  for (const a of links) {
    if (a === active) a.setAttribute('aria-current', 'location');
    else a.removeAttribute('aria-current');
  }
}
addEventListener('scroll', highlight, {passive:true});
addEventListener('resize', highlight);
highlight();

function menu(open) {
  nav.classList.toggle('open', open);
  $('#menu').setAttribute('aria-expanded', open);
  $('#menu use').setAttribute('href', open ? '#X' : '#Menu');
}
document.addEventListener('click', e => {
  menu(!!e.target.closest('#menu') && !nav.classList.contains('open'));
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && nav.classList.contains('open')) {
    menu(false);
    $('#menu').focus();
  }
});

const english = () => root.lang === 'en';
function language(en) {
  root.lang = en ? 'en' : 'zh-CN';
  document.title = en ? 'Disheng Zhao · Civil Aviation University of China' : '赵棣圣 Disheng Zhao · 中国民航大学';
  $('#language').setAttribute('aria-label', en ? '切换为中文' : 'Switch to English');
  $('#cv-download').href = 'assets/Disheng-Zhao-' + (en ? 'en' : 'zh') + '.pdf';
}
language(new URLSearchParams(location.search).get('lang') === 'en');
$('#language').onclick = () => {
  const section = $(nav.querySelector('[aria-current]').hash);
  const offset = section.getBoundingClientRect().top;
  language(!english());
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    if (english()) url.searchParams.set('lang', 'en');
    else url.searchParams.delete('lang');
    history.replaceState(null, '', url);
  }
  scrollBy({top:section.getBoundingClientRect().top - offset,behavior:'instant'});
  highlight();
};

const filters = document.querySelectorAll('.filters button');
for (const button of filters) button.onclick = () => {
  const type = button.dataset.type;
  for (const item of filters) item.setAttribute('aria-pressed', item === button);
  for (const paper of document.querySelectorAll('.paper')) {
    paper.hidden = type !== 'all' && paper.dataset.type !== type;
  }
};

let timer;
async function copy(source) {
  const notice = $('output');
  (dialog.open ? dialog : document.body).append(notice);
  try {
    await navigator.clipboard.writeText(source.textContent);
    notice.textContent = english() ? 'Copied' : '已复制';
  } catch {
    getSelection().selectAllChildren(source);
    notice.textContent = english() ? 'Text selected. Copy manually.' : '已选中文本，请手动复制';
  }
  clearTimeout(timer);
  timer = setTimeout(() => notice.textContent = '', 2200);
}
$('#software').addEventListener('contextmenu', event => {
  if (event.target.matches('.certificate')) event.preventDefault();
});
$('#copy').onclick = () => copy($('#email'));
$('#papers').addEventListener('click', event => {
  const button = event.target.closest('[data-cite]');
  if (!button) return;

  const template = button.closest('.paper').querySelector('template.bibtex');
  citation.textContent = template.content.textContent.trim();
  dialog.showModal();
});

const figureDialog = $('#figure-dialog');
const fullFigure = figureDialog.querySelector('img');
const figureScale = $('#figure-scale');

function showActualSize(actual) {
  figureDialog.classList.toggle('actual-size', actual);
  figureScale.setAttribute('aria-pressed', actual);
}
figureScale.onclick = () => showActualSize(!figureDialog.classList.contains('actual-size'));
$('#papers').addEventListener('click', event => {
  const button = event.target.closest('.figure-zoom');
  if (!button) return;

  const thumbnail = button.querySelector('img');
  const title = button.closest('.paper').querySelector('h3').textContent.trim();
  showActualSize(false);
  $('#figure-title').textContent = title;
  fullFigure.alt = thumbnail.alt || title;
  fullFigure.src = button.dataset.full || thumbnail.currentSrc || thumbnail.src;
  figureDialog.showModal();
});

function closeOnBackdrop(event) {
  const modal = event.currentTarget;
  if (event.target !== modal) return;
  const bounds = modal.getBoundingClientRect();
  if (event.clientX < bounds.left || event.clientX > bounds.right ||
      event.clientY < bounds.top || event.clientY > bounds.bottom) {
    modal.close();
  }
}

for (const modal of [dialog, figureDialog]) modal.addEventListener('click', closeOnBackdrop);

$('#copy-bib').onclick = () => copy(citation);
