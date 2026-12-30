let audioCtx=null, muted=false;
function initAudio() {
  try {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
  } catch { audioCtx = null; }
}
function tone(f1, f2, dur, type, vol) {
  if (muted || !audioCtx) return;
  try {
    const t = audioCtx.currentTime;
    const o = audioCtx.createOscillator(), g = audioCtx.createGain();
    o.type = type; o.frequency.setValueAtTime(f1, t);
    o.frequency.exponentialRampToValueAtTime(Math.max(22, f2), t + dur);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    o.connect(g); g.connect(audioCtx.destination); o.start(t); o.stop(t + dur);
  } catch {}
}
function noise(dur, vol, cutoff = 1800) {
  if (muted || !audioCtx) return;
  try {
    const len = Math.floor(audioCtx.sampleRate * dur);
    const buf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const s = audioCtx.createBufferSource(); s.buffer = buf;
    const f = audioCtx.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = cutoff;
    const g = audioCtx.createGain(); g.gain.value = vol;
    s.connect(f); f.connect(g); g.connect(audioCtx.destination); s.start();
  } catch {}
}
const sfx = {
  slash: k => { noise(0.08, 0.07, 1700 + k * 450); tone(300 + k * 85, 85, 0.1, "triangle", 0.045); },
  hit: h => tone(h ? 115 : 175, 40, h ? 0.14 : 0.08, "sawtooth", h ? 0.085 : 0.055),
  clang: () => { tone(1280, 740, 0.12, "square", 0.055); noise(0.05, 0.05, 3200); },
  dash: () => { noise(0.15, 0.1, 1000); tone(280, 80, 0.15, "sine", 0.05); },
  whirl: () => { noise(0.28, 0.11, 2200); tone(240, 560, 0.25, "triangle", 0.06); },
  breaker: () => { tone(165, 44, 0.62, "sawtooth", 0.12); tone(420, 120, 0.46, "triangle", 0.07); noise(0.42, 0.14, 1300); },
  deflect: () => { tone(1680, 1180, 0.16, "triangle", 0.075); },
  pickup: () => tone(580, 960, 0.11, "sine", 0.05),
  bow: () => tone(420, 160, 0.09, "triangle", 0.04),
};

// Separate air displacement, contact transient, low thump, and a brief steel tail.
function sweepNoise(from,to,d,peak,vol,q=1){
 if(muted||!audioCtx)return
 let c=audioCtx,t=c.currentTime
 if(!sweepNoise.buf){
  const buf=c.createBuffer(1,c.sampleRate,c.sampleRate),a=buf.getChannelData(0)
  for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1
  sweepNoise.buf=buf
 }
 let src=c.createBufferSource(),filter=c.createBiquadFilter(),g=c.createGain()
 src.buffer=sweepNoise.buf;filter.type='bandpass';filter.Q.value=q
 filter.frequency.setValueAtTime(from,t);filter.frequency.exponentialRampToValueAtTime(to,t+d)
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+peak);g.gain.exponentialRampToValueAtTime(.0001,t+d)
 src.connect(filter);filter.connect(g);g.connect(c.destination);src.start(t,Math.random()*.55,d)
}
function swingSound(form){
 const hard=form==='finish'||form==='burst'
 sweepNoise(form==='return'?3100:2150,hard?180:390,hard?.23:.17,hard?.096:.073,.185,.76)
}
function impactSound(hard){
 sweepNoise(5500,820,.108,.004,.21,.67)
 sweepNoise(930,170,.156,.009,.28,1.15)
 tone(hard?152:199,hard?46:74,hard?.179:.103,'sine',hard?.172:.104)
 tone(hard?1527:1907,hard?1310:1700,.121,'sine',.027)
}
