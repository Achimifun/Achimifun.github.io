'use strict';

// Decorative wireframe surface behind the portrait.
function drawSurface() {
  const svg = document.querySelector('.landscape');
  const ns = 'http://www.w3.org/2000/svg';
  const point = (u, v) => {
    const x = 840 * u + 138 * v;
    const z = 130 * Math.exp(-((u - .24) ** 2 * 57 + (v - .23) ** 2 * 4))
      + 204 * Math.exp(-((u - .71) ** 2 * 52 + (v - .42) ** 2 * 4))
      + 65 * Math.exp(-((u - .51) ** 2 * 35 + (v - .9) ** 2 * 7));
    const y = 196 + 152 * v - z + Math.sin(11 * u + 4 * v) * 16;
    return [x.toFixed(1), y.toFixed(1)];
  };
  const segments = [];
  const curve = (n, f) => 'M' + Array.from({length:n + 1}, (_, i) => f(i/n).join(',')).join('L');
  for (let i=0; i<=32; i++) segments.push(curve(124, u=>point(u,i/32)));
  for (let j=0; j<=88; j++) segments.push(curve(44, v=>point(j/88,v)));
  const path = document.createElementNS(ns,'path');
  path.setAttribute('d', segments.join(''));
  path.setAttribute('stroke','#bd5736');
  path.setAttribute('stroke-width','.72');
  path.setAttribute('opacity','.56');
  svg.append(path);
}
drawSurface();

const nav = document.querySelector('nav');
const menu = document.querySelector('.menu');
const language = document.querySelector('.lang');
const copy = document.querySelector('.copy');
const feedback = document.getElementById('feedback');
const links = Array.from(nav.querySelectorAll('a'));
const blocks = links.map(a => document.querySelector(a.hash));
const localized = Array.from(document.querySelectorAll('[data-en]'), node => ({
  node, chinese: Array.from(node.childNodes)
}));
let english = false;
let current = -1;
function highlight() {
  const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
  let index = 0;
  blocks.forEach((block,i) => {
    if (block.getBoundingClientRect().top <= 104) index = i;
  });
  if (atEnd) {
    const target = links.findIndex(link => link.hash === location.hash);
    index = target >= 0 && blocks[target].getBoundingClientRect().top >= 0
      ? target : blocks.length - 1;
  }
  if (current === index) return;
  current = index;
  links.forEach((a,i)=>{
    if (i === index) a.setAttribute('aria-current','location');
    else a.removeAttribute('aria-current');
  });
}
function setOpen(open) {
  menu.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('open',open);
}
menu.addEventListener('click',()=>setOpen(!nav.classList.contains('open')));
document.addEventListener('click',e=>{if (!menu.contains(e.target)) setOpen(false)});
document.addEventListener('keydown',e=>{
  if(e.key === 'Escape' && nav.classList.contains('open')){
    setOpen(false);
    menu.focus();
  }
});
language.addEventListener('click',()=>{
  const active = blocks[current];
  const offset = active.getBoundingClientRect().top;
  english = !english;
  document.documentElement.lang = english ? 'en' : 'zh-CN';
  document.title = english ? 'Mingyu Fan · Beijing Technology and Business University' : '范铭宇 Mingyu Fan · 北京工商大学';
  for (const {node,chinese} of localized) {
    if (english) node.textContent = node.dataset.en;
    else node.replaceChildren(...chinese);
  }
  language.setAttribute('aria-label', english ? '切换为中文' : 'Switch to English');
  menu.setAttribute('aria-label',english ? 'Menu' : '菜单');
  nav.setAttribute('aria-label',english ? 'Navigation' : '主导航');
  copy.setAttribute('aria-label',english ? 'Copy email address' : '复制邮箱');
  feedback.textContent = '';
  window.scrollBy({top:active.getBoundingClientRect().top - offset,behavior:'instant'});
  highlight();
});
let timer;
copy.addEventListener('click',async()=>{
  const email = document.querySelector('.mailbox a');
  try {
    await navigator.clipboard.writeText(email.textContent);
    feedback.textContent = english ? 'Copied' : '邮箱已复制';
  } catch {
    const range = document.createRange();
    range.selectNodeContents(email);
    const selection = getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    feedback.textContent = english ? 'Select Copy to continue' : '已选中，请手动复制';
  }
  clearTimeout(timer);
  timer = setTimeout(()=>{feedback.textContent=''},2500);
});
for(const button of [menu,language,copy]) button.hidden = false;
window.addEventListener('scroll',highlight,{passive:true});
window.addEventListener('resize',highlight);
window.addEventListener('hashchange',highlight);
window.addEventListener('load',highlight);
highlight();
