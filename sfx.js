/* заставка під час відкриття гри (раз за запуск, дотик її закриває) */
(function(){
  const ic=document.createElement('link');ic.rel='apple-touch-icon';ic.href='./icon-192.png';document.head.append(ic);
  try{if(sessionStorage.splash)return;sessionStorage.splash=1}catch(e){}
  const d=document.createElement('div');
  d.style.cssText='position:fixed;inset:0;z-index:99999;background:#1a0610 url(./splash.webp) center/contain no-repeat;transition:opacity .5s';
  const off=()=>{d.style.opacity=0;d.style.pointerEvents='none';setTimeout(()=>d.remove(),500)};
  d.onclick=off;document.body.append(d);setTimeout(off,3000)})();

(function(){
  let ac=null;
  const muted=()=>{const s=document.getElementById('snd');return s&&!s.checked};
  const ctx=()=>{
    if(!ac){const A=window.AudioContext||window.webkitAudioContext;if(!A)return null;ac=new A()}
    if(ac.state==='suspended')ac.resume();
    return ac};

  function tone(f,t0,dur,type,vol){
    const c=ctx();if(!c)return;
    const o=c.createOscillator(),g=c.createGain();
    o.type=type;o.frequency.value=f;
    g.gain.setValueAtTime(0.0001,c.currentTime+t0);
    g.gain.exponentialRampToValueAtTime(vol,c.currentTime+t0+0.02);
    g.gain.exponentialRampToValueAtTime(0.0001,c.currentTime+t0+dur);
    o.connect(g).connect(c.destination);
    o.start(c.currentTime+t0);o.stop(c.currentTime+t0+dur+0.05)}

  function pop(vol){
    const c=ctx();if(!c)return;
    const n=c.sampleRate*0.25,buf=c.createBuffer(1,n,c.sampleRate),d=buf.getChannelData(0);
    for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,3);
    const s=c.createBufferSource(),g=c.createGain();
    s.buffer=buf;g.gain.value=vol;s.connect(g).connect(c.destination);s.start()}

  // друга мелодія: чат і шах
  function melody2(){
    if(muted())return;
    tone(880,0,0.18,'triangle',0.35);
    tone(1175,0.16,0.18,'triangle',0.35);
    tone(1568,0.32,0.28,'triangle',0.35)}

  // мат: гучна фанфара
  function fanfare(){
    if(muted())return;
    const n=[523,659,784,1047,784,1047,1319];
    n.forEach((f,i)=>{
      tone(f,i*0.14,0.3,'sawtooth',0.7);
      tone(f/2,i*0.14,0.3,'square',0.4)});
    tone(1047,1.0,1.2,'sawtooth',0.8);
    tone(1319,1.0,1.2,'square',0.6);
    tone(1568,1.0,1.2,'sawtooth',0.6);
    if(navigator.vibrate)navigator.vibrate([200,100,200,100,400])}

  // феєрверк
  let raf=0,parts=[],endAt=0,nextBurst=0;
  function fireworks(){
    const cv=document.getElementById('fw');if(!cv)return;
    const dpr=window.devicePixelRatio||1,W=innerWidth,H=innerHeight;
    cv.width=W*dpr;cv.height=H*dpr;
    const g=cv.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);
    const cols=['#ffd96a','#ff5c7a','#7ad7ff','#b6ff7a','#ff9a3c','#d68bff','#ffffff'];
    parts=[];endAt=performance.now()+7000;nextBurst=0;
    cancelAnimationFrame(raf);
    function burst(){
      const x=W*(0.15+Math.random()*0.7),y=H*(0.15+Math.random()*0.4);
      const col=cols[Math.random()*cols.length|0],n=60;
      for(let i=0;i<n;i++){
        const a=Math.PI*2*i/n,v=2+Math.random()*4;
        parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:1,col})}
      if(!muted())pop(0.5)}
    function frame(t){
      g.globalCompositeOperation='destination-out';
      g.fillStyle='rgba(0,0,0,0.18)';g.fillRect(0,0,W,H);
      g.globalCompositeOperation='lighter';
      if(t<endAt&&t>nextBurst){burst();nextBurst=t+350+Math.random()*450}
      for(const p of parts){
        p.x+=p.vx;p.y+=p.vy;p.vy+=0.06;p.vx*=0.985;p.life-=0.012;
        if(p.life>0){g.globalAlpha=Math.max(p.life,0);g.fillStyle=p.col;
          g.beginPath();g.arc(p.x,p.y,2.2,0,6.283);g.fill()}}
      g.globalAlpha=1;
      parts=parts.filter(p=>p.life>0);
      if(t<endAt||parts.length)raf=requestAnimationFrame(frame);
      else{g.clearRect(0,0,W,H)}}
    raf=requestAnimationFrame(frame)}

  window.sfx={
    move(o){
      if(o.mate){
        fanfare();
        // у партії з комп'ютером феєрверк лише коли виграв гравець
        if(!o.vsAI||o.winner!==o.ai)fireworks();
        return}
      if(o.check){melody2();return}
      if(o.stale)return;
      // звичайний хід
      if(!muted())tone(300,0,0.07,'sine',0.25)},
    chat(){melody2()},
    fireworks:fireworks
  };

  addEventListener('resize',()=>{const cv=document.getElementById('fw');if(cv&&!parts.length){cv.width=0}});
})();

/* спільний чат друзів — в окремому файлі, вантажиться після всіх інших */
addEventListener('load',()=>{const s=document.createElement('script');s.src='./friendchat.js';document.body.append(s)});
/* таблиця лідерів */
addEventListener('load',()=>{const s=document.createElement('script');s.src='./leaderboard.js';document.body.append(s)});
/* решта перекладів */
addEventListener('load',()=>{const s=document.createElement('script');s.src='./lang-more.js';document.body.append(s)});
