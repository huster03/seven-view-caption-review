'use strict';
(() => {
const $ = id => document.getElementById(id);
const cameras = Object.keys(example.names);
const player = $('viewer');
const items = new Map();
const demo = [{cosmos:example.cosmos,plain:example.plain}];
let rows = demo, index = 0, style = 'cosmos', localFiles = new Map(), current = 0;
let wantedTime = 0, playing = false, ready = false, changing = 0;
let jsonURL, importing = 0;
const node = (tag, text, cls) => {
  const el=document.createElement(tag);
  if (text !== undefined) el.textContent=text;
  if (cls) el.className=cls;
  return el;
};
function getFile(name) {
  if (rows === demo) return 'media/' + name;
  if (!localFiles.has(name)) return '';
  if (!items.has(name)) items.set(name,URL.createObjectURL(localFiles.get(name)));
  return items.get(name);
}
function warn(text='') {
  $('notice').hidden=!text;
  $('notice').textContent=text;
}
function textPair(box, pair, cam) {
  box.replaceChildren();
  for (const lang of ['en','zh']) {
    const text = pair?.[lang];
    const p = node('p',undefined,lang==='en' ? 'caption'+(cam?' short':'') : 'translation');
    p.lang=lang;
    if (typeof text !== 'string' || !text.trim()) {
      p.textContent = lang==='en' ? 'No caption available.' : '这条样本暂无对应描述。';
    } else {
      const prefix = (cam ? [example.prefixes[cam][lang]] : example.leads[lang]).find(x=>text.startsWith(x));
      if (prefix) p.append(node('mark',prefix,'cameraPrefix'),text.slice(prefix.length));
      else p.textContent=text;
    }
    box.append(p);
  }
}
function wordCount(target, pair, global=false) {
  const words = (pair?.en || '').trim().split(/\s+/).filter(Boolean).length;
  const chars = (pair?.zh || '').replace(/[\s\p{P}]/gu,'').length;
  const lang = $('comparison').dataset.lang;
  const badge=$(target);
  badge.textContent=lang==='chinese' ? chars+' 字' : words+' 词';
  badge.dataset.band = global && lang!=='chinese' && words ? (words>=150&&words<=180 ? 'target' : words>=120&&words<=200 ? 'extra':'review') : '';
}
function showText() {
  const row=rows[index];
  if (!row[style]) style=row.cosmos ? 'cosmos':'plain';
  const item=row[style];
  for (const n of ['cosmos','plain']) {
    $(n).disabled=!row[n];
    $(n).setAttribute('aria-pressed',n===style);
  }
  $('formatInfo').textContent=style==='cosmos' ? '绿色标出全局开场语和各相机方向前缀。' : '显示原始描述，方便核对添加前缀前后的变化。';
  const cam=cameras[current];
  $('name').textContent=example.names[cam];
  $('camid').textContent=cam;
  textPair($('view'),item.view_captions[cam],cam);
  textPair($('global'),item.global_caption);
  wordCount('count',item.global_caption,true);
  wordCount('viewCount',item.view_captions[cam]);
  $('all').replaceChildren();
  cameras.forEach((c,i)=>{
    const box=node('div'),b=node('button',example.names[c]),pair=node('div');
    b.onclick=()=>{setCamera(i);player.hidden?$('cams').scrollIntoView({block:'center'}):player.scrollIntoView({block:'center'});};
    textPair(pair,item.view_captions[c],c);
    box.append(b,pair);
    $('all').append(box);
  });
  if (jsonURL) URL.revokeObjectURL(jsonURL);
  const file=style==='cosmos'?'bilingual.jsonl':'raw-bilingual.jsonl';
  $('bilingual').download=file;
  if (rows===demo) $('bilingual').href=file;
  else {
    const lines=rows.filter(r=>r[style]).map(r=>JSON.stringify(r[style]));
    jsonURL=URL.createObjectURL(new Blob([lines.join('\n')+'\n'],{type:'application/x-ndjson'}));
    $('bilingual').href=jsonURL;
  }
}
function noVideo(message) {
  player.hidden=true;
  $('noVideo').textContent=message;
  $('noVideo').hidden=false;
}
function loadPlayer(stem, reset) {
  const token=++changing;
  if (reset) {wantedTime=0;playing=false}
  else if (ready) {wantedTime=player.currentTime;playing=!player.paused}
  ready=false;
  player.pause();
  player.onloadedmetadata=player.onerror=null;
  let file=stem+'.mp4';
  if (rows!==demo && !localFiles.has(file) && localFiles.has(stem+'.webm')) file=stem+'.webm';
  const src=getFile(file), poster=getFile(stem+'.jpg');
  if (poster) player.poster=poster;
  else player.removeAttribute('poster');
  $('movie').setAttribute('aria-disabled',!src);
  if (!src) {
    player.removeAttribute('src');player.load();
    $('movie').removeAttribute('href');
    noVideo('未导入该相机视频。可导入 '+file+' 和标注文件一起查看。');
    return;
  }
  $('movie').href=src;
  $('movie').download=file;
  player.hidden=false;
  $('noVideo').hidden=true;
  player.onloadedmetadata=()=>{
    if (token!==changing) return;
    if (Number.isFinite(player.duration)) player.currentTime=Math.min(wantedTime,Math.max(0,player.duration-.04));
    ready=true;
    if (playing) player.play().catch(()=>{});
  };
  player.onerror=()=>{
    if (token===changing) noVideo('当前浏览器未能播放该视频，请点击“下载当前视频”查看。');
  };
  player.src=src;
  player.load();
}
function setCamera(i,reset=false) {
  current=i;
  Array.from($('cams').children).forEach((button,j)=>button.setAttribute('aria-pressed',i===j));
  showText();
  const cam=cameras[i],data=rows[index][style];
  loadPlayer(data.key+'-'+cam,reset);
  const hash=rows===demo ? '#DEMO/'+cam : '#local';
  if (location.hash!==hash) history.replaceState(null,'',hash);
}
function sample(i) {
  index=i;
  const local=rows!==demo, row=rows[i], item=row.cosmos||row.plain;
  $('mode').textContent=local ? '本地文件' : '原创合成示例';
  $('reset').hidden=!local;
  $('hint').hidden=local;
  $('title').textContent=local ? (i+1)+' / '+rows.length : '城市会车与路边厢式货车';
  $('spec').textContent=item.frames&&item.fps ? item.frames+' 帧 · '+item.fps+' fps · '+(item.frames/item.fps).toFixed(1)+' 秒' : '';
  $('picker').hidden=!local;
  $('picker').selectedIndex=i;
  $('strip').hidden=rows.length<2 || rows.length>100;
  Array.from($('strip').children).forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
  $('cams').replaceChildren();
  cameras.forEach((cam,j)=>{
    const b=node('button'),src=getFile(item.key+'-'+cam+'.jpg');
    if (src) {
      const img=node('img');img.alt='';img.src=src;
      b.append(img);
    }
    b.append(example.names[cam]);
    b.title=cam;
    b.onclick=()=>{if (current!==j) setCamera(j)};
    $('cams').append(b);
  });
  setCamera(current,true);
}
function init(data,files=new Map()) {
  for (const url of items.values()) URL.revokeObjectURL(url);
  items.clear();
  localFiles=files;
  rows=data;style='cosmos';
  $('picker').replaceChildren();$('strip').replaceChildren();warn();
  rows.forEach((row,i)=>{
    const item=row.cosmos||row.plain;
    $('picker').add(new Option([item.key,item.split].filter(Boolean).join(' · '),i));
    if (rows.length<=100) {
      const b=node('button',i+1);
      b.title=item.key;b.onclick=()=>sample(i);
      const n=(item.global_caption?.en||'').trim().split(/\s+/).filter(Boolean).length;
      b.dataset.band=n>=150&&n<=180?'target':n>=120&&n<=200?'extra':'review';
      $('strip').append(b);
    }
  });
  current=rows===demo ? Math.max(0,cameras.indexOf(location.hash.split('/')[1])) : 0;
  sample(0);
}
async function readFiles(input) {
  const token=++importing;
  const files=Array.from(input.files);
  input.value='';
  if(!files.length) return;
  const medias=new Map(), data=new Map();
  const labels=files.filter(f=>f.name.toLowerCase().endsWith('.jsonl'));
  const known=labels.filter(f=>['bilingual.jsonl','raw-bilingual.jsonl'].includes(f.name));
  try {
    if (!labels.length) throw Error('请选择中英标注 JSONL。');
    for (const f of files) if (/\.(mp4|webm|jpg)$/i.test(f.name)) medias.set(f.name,f);
    for (const f of known.length ? known : labels) {
      const lines=(await f.text()).replace(/^\uFEFF/,'').split(/\r?\n/);
      for (let n=0;n<lines.length;n++) {
        if (!lines[n].trim()) continue;
        let r;
        try {r=JSON.parse(lines[n])} catch {throw Error('第 '+(n+1)+' 行不是有效的 JSON。')}
        const valid=t=>t==null || (typeof t==='object'&&['en','zh'].every(l=>t[l]==null||typeof t[l]==='string'));
        if (!r || typeof r.key!=='string' || !r.key.trim() || !r.view_captions || !valid(r.global_caption) ||
            !cameras.some(k=>r.view_captions[k]) || !cameras.every(k=>valid(r.view_captions[k]))) {
          throw Error('第 '+(n+1)+' 行缺少样本编号或相机描述，请对照示例 JSONL。');
        }
        const format=f.name==='raw-bilingual.jsonl'?'plain':f.name==='bilingual.jsonl'||r.view_prefix_included||cameras.some(k=>r.view_captions[k]?.en?.startsWith(example.prefixes[k].en))?'cosmos':'plain';
        const pair=data.get(r.key)||{};
        if (pair[format]) throw Error('同一版本的样本编号重复，请选择单组文件。');
        pair[format]=r;
        data.set(r.key,pair);
      }
    }
    if(!data.size) throw Error('标注文件没有内容。');
    if(token===importing) init(Array.from(data.values()),medias);
  } catch (err) {if (token===importing) warn(err.message)}
}
$('picker').onchange=e=>sample(Number(e.target.value));
for (const n of ['cosmos','plain']) $(n).onclick=()=>{style=n;showText()};
for (const b of document.querySelectorAll('.languages button')) b.onclick=()=>{
  $('comparison').dataset.lang=b.dataset.lang;
  for (const q of document.querySelectorAll('.languages button')) q.setAttribute('aria-pressed',q===b);
  showText();
};
$('reset').onclick=()=>{importing++;init(demo)};
$('import').onclick=()=>$('files').click();
$('directory').onclick=()=>$('folder').click();
$('directory').hidden= !('webkitdirectory' in $('folder'));
for (const id of ['files','folder']) $(id).onchange=e=>readFiles(e.target);
window.addEventListener('hashchange',()=>{
  const i=cameras.indexOf(location.hash.split('/')[1]);
  if(rows===demo && i>=0 && i!==current) setCamera(i);
});
init(demo);
})();
