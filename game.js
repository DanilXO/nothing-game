'use strict';
const cameras = [
  {name:'Северный берег', verb:'Осмотреть берег', description:'Тёплое окно домика под радиомачтой у горного озера.', notes:[
    'На секунду в окне стало темнее. Дежурный подул на чай.',
    'Поплавок у причала качнулся. Рыба передумала.',
    'Мачта мигнула дважды. Один раз по инструкции, второй — для луны.',
    'Утка пересекла отражение луны. Луна собралась обратно.'
  ]},
  {name:'Лесной кордон', verb:'Осмотреть кордон', description:'Сторожевая вышка между елями под серебристой луной.', notes:[
    'Из леса донёсся хруст. Сосна сбросила шишку и снова стоит.',
    'У вышки показалась тень с рогами. Лось осмотрел кордон первым.',
    'Ветер перебрал верхушки елей. Кажется, все на месте.',
    'На перила села сова. Приступила к параллельному дежурству.'
  ]},
  {name:'Старый маяк', verb:'Осмотреть маяк', description:'Полосатый маяк на скалистом мысе в сиреневых сумерках.', notes:[
    'Чайка села лицом к морю. Совещание с горизонтом открыто.',
    'На стекле фонаря проступил круг. Смотритель поставил кружку.',
    'Прибой подвинул камешек на ширину камешка.',
    'Смотритель помахал в камеру. Для протокола считайте это ветром.'
  ]}
];
const $ = id => document.getElementById(id);
const LIMIT = 90000;
const two = n => String(n).padStart(2,'0');
function stationTime(elapsed) {
  const minutes = (23*60 + Math.floor(7*60*elapsed/LIMIT)) % 1440;
  return two(Math.floor(minutes/60))+':'+two(minutes%60);
}
let camera, elapsed, lastTick, cursor, pending, logged, visited, ended;
function entry(body) {
  const row = document.createElement('li'), time = document.createElement('time');
  time.textContent = stationTime(elapsed);
  row.append(time,document.createTextNode(body));
  $('entries').prepend(row);
  $('entries').scrollTop = 0;
  $('count').textContent = two($('entries').children.length);
}
function showDuty() {
  $('pass').hidden = ended || !pending[camera];
  if (ended) {
    $('headline').textContent = logged === 0 ? 'Хранитель тишины.' : visited.size === 3 ? 'Летописец всего берега.' : 'Свидетель мелочей.';
    $('message').textContent = 'Смена сдана. Происшествий — 0. Наблюдений в журнале — '+logged+'.';
    $('action').textContent = 'Заступить снова';
  } else if (pending[camera]) {
    $('headline').textContent = 'Кажется, что-то было.';
    $('message').textContent = pending[camera];
    $('action').textContent = 'Записать в журнал';
  } else {
    const exhausted = cursor[camera] >= cameras[camera].notes.length;
    $('headline').textContent = exhausted ? 'Здесь всё замечено.' : 'На посту спокойно.';
    $('message').textContent = exhausted ? 'Можно сменить камеру или дождаться рассвета.' : 'Можно осмотреть пейзаж. Можно просто побыть здесь.';
    $('action').textContent = exhausted ? 'Сменить камеру' : cameras[camera].verb;
  }
}
function selectCamera(index) {
  camera = (index+cameras.length)%cameras.length;
  $('place').textContent = cameras[camera].name;
  $('camid').textContent = 'Камера '+two(camera+1)+' / 03';
  $('scene').setAttribute('aria-label',cameras[camera].description);
  paintCamera(camera); showDuty();
}
function updateClock() {
  const left = Math.ceil((LIMIT-elapsed)/1000);
  $('timer').textContent = ended ? 'Рассвет · 06:00' : 'До рассвета · '+two(Math.floor(left/60))+':'+two(left%60);
  $('clock').textContent = stationTime(elapsed);
  $('progress').style.width = (100*elapsed/LIMIT)+'%';
}
function tick(now = performance.now()) {
  const delta = now-lastTick; lastTick = now;
  if (ended || document.hidden || $('rules').open) return;
  elapsed = Math.min(LIMIT,elapsed+delta);
  if (elapsed === LIMIT) {
    ended = true; entry('Смена принята. Ничего не произошло.');
    $('shift').textContent='Смена завершена'; $('feed').textContent='Архив';
    showDuty();
  }
  updateClock();
}
function restart() {
  elapsed=0; lastTick=performance.now(); ended=false; logged=0; visited=new Set();
  cursor=[0,0,0]; pending=[null,null,null];
  $('entries').replaceChildren(); entry('Пост принят. Видимость хорошая.');
  $('shift').textContent='Ночная смена'; $('feed').textContent='В эфире';
  selectCamera(0); updateClock();
}
function finishNote(keep) {
  if (keep) {
    entry(cameras[camera].name+' · '+pending[camera]);
    logged++; visited.add(camera);
  }
  pending[camera]=null;
  showDuty();
  $('headline').textContent=keep?'Отметка принята.':'Пускай останется между нами.';
}
$('action').onclick=()=>{
  const wasEnded=ended;
  tick();
  if (wasEnded) return restart();
  if (ended) return;
  if (pending[camera]) return finishNote(true);
  if (cursor[camera] >= cameras[camera].notes.length) return selectCamera(camera+1);
  pending[camera]=cameras[camera].notes[cursor[camera]++];
  showDuty();
};
$('pass').onclick=()=>{tick(); if (!ended && pending[camera]) finishNote(false);};
$('prev').onclick=()=>selectCamera(camera-1);
$('next').onclick=()=>selectCamera(camera+1);
$('help').onclick=()=>{tick(); $('rules').showModal();};
$('rules').addEventListener('close',()=>{lastTick=performance.now();});
document.addEventListener('visibilitychange',()=>{lastTick=performance.now(); syncSound();});
let audioContext, wind, soundOn=false;
function syncSound() {
  if(!audioContext) return;
  wind.gain.setTargetAtTime(soundOn && !document.hidden ? .075 : 0,audioContext.currentTime,.25);
}
$('sound').onclick=async()=>{
  try {
    if(!audioContext){
      audioContext=new AudioContext();
      const buffer=audioContext.createBuffer(1,audioContext.sampleRate*3,audioContext.sampleRate);
      const samples=buffer.getChannelData(0);
      for(let i=0;i<samples.length;i++) samples[i]=Math.random()*2-1;
      const source=audioContext.createBufferSource(), filter=audioContext.createBiquadFilter();
      source.buffer=buffer; source.loop=true;
      filter.type='lowpass'; filter.frequency.value=780;
      wind=audioContext.createGain(); wind.gain.value=0;
      source.connect(filter).connect(wind).connect(audioContext.destination); source.start();
    }
    await audioContext.resume();
    soundOn=!soundOn; syncSound();
    $('sound').setAttribute('aria-pressed',String(soundOn));
    $('sound').textContent=soundOn?'Звук вкл.':'Звук выкл.';
  } catch {
    $('sound').textContent='Звук недоступен'; $('sound').disabled=true;
  }
};
restart();
setInterval(tick,200);
