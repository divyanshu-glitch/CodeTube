'use strict';
// Keep the official player unobstructed. YouTube controls available speeds,
// quality, captions, ads, fullscreen and all transport controls.
window.startLesson = function startLesson(video, resume, report) {
  const host = document.getElementById('player');
  if (!host || !video.embed) return;
  let player, timer, last=0, playing=false, failed=false;
  const timeout = setTimeout(()=>failure(),18000);
  function failure(code){
    if(failed)return;
    failed=true;
    clearTimeout(timeout);
    clearInterval(timer);
    host.replaceChildren();
    const message=document.createElement('p');
    message.textContent=code===153?'YouTube requires an HTTP origin and referrer. Try Live Server.':
      code===100?'This video has become private or unavailable.':
      [101,150].includes(code)?'The creator has disabled embedded playback.':
      'YouTube playback is unavailable here. Try opening the video on YouTube.';
    const link=document.createElement('a');
    link.className='btn primary';
    link.href=video.link;
    link.target='_blank';
    link.rel='noopener';
    link.textContent='Watch on YouTube';
    host.append(message,link);
  }
  function tick(ended=false){
    if(!player?.getCurrentTime||failed)return;
    const now=performance.now();
    const elapsed=playing&&last?Math.min(8,(now-last)/1000):0;
    last=now;
    report(Math.floor(player.getCurrentTime()||0),elapsed,ended);
  }
  function mount(){
    if(failed)return;
    try{
      player=new window.YT.Player('ytFrame',{
        width:'100%',height:'100%',videoId:video.id,
        playerVars:{origin:location.origin,playsinline:1,controls:1,fs:1,start:resume},
        events:{
          onReady:e=>{
            clearTimeout(timeout);
            e.target.getIframe().title=video.title;
          },
          onStateChange:e=>{
            const wasPlaying=playing;
            if(wasPlaying)tick(e.data===0);
            playing=e.data===1;
            clearInterval(timer);
            if(playing){
              last=performance.now();
              if(!wasPlaying)tick();
              timer=setInterval(tick,5000);
            }
          },
          onError:e=>failure(e.data)
        }
      });
    }catch{failure()}
  }
  window.addEventListener('pagehide',()=>{if(playing)tick()});
  document.addEventListener('visibilitychange',()=>{if(playing)tick()});
  if(window.YT?.Player)mount();
  else{
    window.onYouTubeIframeAPIReady=mount;
    const script=document.createElement('script');
    script.src='https://www.youtube.com/iframe_api';
    script.onerror=()=>failure();
    document.head.append(script);
  }
};
