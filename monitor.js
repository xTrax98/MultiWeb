const wall = document.querySelector('#wall');
const template = document.querySelector('#panel');
const addButton = document.querySelector('#add');
const panelLimit = 10;
const gap = 16;
let nextId = 1;

function updateLayout() {
  const count = wall.childElementCount;
  document.querySelector('#empty').hidden = count !== 0;
  document.querySelector('#count').textContent = count + ' de ' + panelLimit + ' pantallas';
  addButton.disabled = count >= panelLimit;
  if (!count) return;
  const capacity = Math.max(1, Math.floor((wall.clientWidth + gap) / (400 + gap)));
  const columns = Math.min(capacity, Math.ceil(Math.sqrt(count)));
  wall.style.setProperty('--panel-width', 'calc((100% - ' + (columns - 1) * gap + 'px) / ' + columns + ')');
}

function webAddress(text) {
  const raw = text.trim();
  if (!raw || /\s/.test(raw) || /^[\\/]/.test(raw)) return null;
  const hasScheme = /^[a-z][a-z0-9+.-]*:/i.test(raw);
  const hostWithPort = /^[^/?#:@]+:\d+(?:[/?#]|$)/.test(raw);
  if (hasScheme && !hostWithPort && !/^https?:\/\//i.test(raw)) return null;
  try {
    const url = new URL(/^https?:\/\//i.test(raw) ? raw : 'https://' + raw);
    if (url.username || url.password) return null;
    return url;
  } catch {
    return null;
  }
}

function addPanel() {
  if (wall.childElementCount >= panelLimit) return;
  const panel = template.content.firstElementChild.cloneNode(true);
  const title = 'Pantalla ' + nextId++;
  const input = panel.querySelector('input');
  const viewport = panel.querySelector('.viewport');
  panel.querySelector('h3').textContent = title;
  input.setAttribute('aria-label', 'Dirección web de ' + title);
  input.addEventListener('input', () => input.setCustomValidity(''));
  panel.querySelector('form').addEventListener('submit', event => {
    event.preventDefault();
    const url = webAddress(input.value);
    if (!url) {
      input.setCustomValidity('Escribe una dirección web HTTP o HTTPS válida.');
      input.reportValidity();
      return;
    }
    const frame = document.createElement('iframe');
    frame.title = title + ' · ' + url.hostname;
    frame.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-forms allow-popups allow-presentation');
    frame.allowFullscreen = true;
    frame.src = url.href;
    viewport.replaceChildren(frame);
    input.value = url.href;
    panel.querySelector('a').href = url.href;
    panel.querySelector('footer').hidden = false;
  });
  const remove = panel.querySelector('.remove');
  remove.setAttribute('aria-label', 'Quitar ' + title);
  remove.addEventListener('click', () => {
    panel.remove();
    updateLayout();
    addButton.focus();
  });
  wall.append(panel);
  updateLayout();
  input.focus();
}

addButton.addEventListener('click', addPanel);
new ResizeObserver(updateLayout).observe(wall);
