(function(){
  const clicksToComplete = 8; 
  let clicks = 0;

  const heartWrap = document.getElementById('heartWrap');
  const fillPath = document.getElementById('fillPath');
  const progressBadge = document.getElementById('progressBadge');
  const modal = document.getElementById('cardModal');
  const closeBtn = document.getElementById('closeBtn');
  const replayBtn = document.getElementById('replaySong');

  const leftOutline = document.getElementById('leftOutline');
  const rightOutline = document.getElementById('rightOutline');

  function preparePath(path){
    const len = path.getTotalLength();
    path.style.strokeDasharray = len;
    path.style.strokeDashoffset = len;
    path.style.transition = 'stroke-dashoffset 500ms ease';
    return len;
  }

  const leftLen = preparePath(leftOutline);
  const rightLen = preparePath(rightOutline);

  function updateVisuals(){
    const progress = Math.min(clicks / clicksToComplete, 1);
    const percent = Math.round(progress * 100);
    progressBadge.textContent = percent + '%';

    leftOutline.style.strokeDashoffset = leftLen * (1 - progress);
    rightOutline.style.strokeDashoffset = rightLen * (1 - progress);
    fillPath.style.opacity = Math.max(0.15, progress);

    const svg = document.querySelector('.heart-svg');
    const shift = 14 * (1 - progress); 
    leftOutline.style.transform = 'translateX(${-shift }px)';
    rightOutline.style.transform = 'translateX(${ shift }px)';
    leftOutline.style.transition = 'transform 420ms ease';
    rightOutline.style.transition = 'transform 420ms ease';

    if(progress >= 1){ onComplete(); }
  }

  let completed = false;
  function onComplete(){
    if(completed) return;
    completed = true;
    modal.setAttribute('aria-hidden','false');
    playMelody();
  }

  function playMelody(){
    try{
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      const ctx = new AudioContext();
      const now = ctx.currentTime;
      const notes = [440, 523.25, 659.25, 783.99, 659.25, 523.25, 440];
      let t = now;
      notes.forEach((freq)=>{
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        gain.gain.value = 0;
        osc.connect(gain);
        gain.connect(ctx.destination);
        const dur = 0.35;
        osc.start(t);
        gain.gain.linearRampToValueAtTime(0.12, t + 0.02);
        gain.gain.linearRampToValueAtTime(0.0, t + dur);
        osc.stop(t + dur + 0.02);
        t += dur * 0.95;
      });
    }catch(e){
      console.warn('Audio no disponible:', e);
    }
  }

  function addClick(){
    if(completed) return;
    clicks = Math.min(clicks + 1, clicksToComplete);
    heartWrap.animate([
      { transform: 'scale(1)' },
      { transform: 'scale(1.06)' },
      { transform: 'scale(1)' }
    ],{duration:260, easing:'ease-out'});
    updateVisuals();
  }

  heartWrap.addEventListener('click', addClick);
  window.addEventListener('keydown', (e)=>{ if(e.code === 'Space'){ e.preventDefault(); addClick(); } });
  closeBtn.addEventListener('click', ()=>{ modal.setAttribute('aria-hidden','true');});
  replayBtn.addEventListener('click', playMelody);

  updateVisuals();
})();