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

function webFrame(url, title) {
  const frame = document.createElement('iframe');
  frame.title = title;
  frame.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-forms allow-popups allow-presentation');
  frame.allowFullscreen = true;
  frame.src = url.href;
  return frame;
}

function showAddress(viewport, url, title) {
  const twitchHost = ['twitch.tv', 'www.twitch.tv', 'm.twitch.tv'].includes(url.hostname);
  const match = twitchHost && url.pathname.match(/^\/([a-z0-9_]{1,25})\/?$/i);
  const channel = match && match[1].toLowerCase();
  const sitePages = ['directory', 'downloads', 'drops', 'inventory', 'jobs', 'login', 'messages', 'search', 'settings', 'signup', 'subscriptions', 'turbo', 'videos', 'wallet'];
  const embedChannel = Boolean(channel && !sitePages.includes(channel));
  viewport.classList.toggle('twitch-channel', embedChannel);
  if (!embedChannel) {
    viewport.replaceChildren(webFrame(url, title + ' · ' + url.hostname));
    return;
  }
  if (!location.hostname) {
    viewport.textContent = 'Para cargar Twitch, abre el mosaico desde su web publicada o desde localhost.';
    return;
  }
  const player = new URL('https://player.twitch.tv/');
  player.searchParams.set('channel', channel);
  player.searchParams.set('autoplay', 'false');
  const chat = new URL('/embed/' + channel + '/chat', 'https://www.twitch.tv');
  const parents = new Set([location.hostname]);
  for (const origin of Array.from(location.ancestorOrigins || [])) {
    if (/^https?:\/\//.test(origin)) parents.add(new URL(origin).hostname);
  }
  for (const domain of parents) {
    player.searchParams.append('parent', domain);
    chat.searchParams.append('parent', domain);
  }
  const videoFrame = webFrame(player, 'Directo de ' + channel);
  videoFrame.allow = 'fullscreen; picture-in-picture; autoplay; encrypted-media';
  const chatFrame = webFrame(chat, 'Chat de ' + channel);
  chatFrame.sandbox.add('allow-popups-to-escape-sandbox', 'allow-storage-access-by-user-activation');
  viewport.replaceChildren(videoFrame, chatFrame);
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
    showAddress(viewport, url, title);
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
