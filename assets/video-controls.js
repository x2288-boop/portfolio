(function(){
  'use strict';
  var STYLE_ID='video-ctrl-style';
  if(!document.getElementById(STYLE_ID)){
    var style=document.createElement('style');
    style.id=STYLE_ID;
    style.textContent=''
      /* 自定义底栏：与原生控件同排，但去掉三个点，倍速排在最前 */
      +'.vc-bar{position:absolute;left:0;right:0;bottom:0;z-index:30;display:flex;align-items:center;gap:14px;height:44px;padding:0 14px;background:linear-gradient(to top,rgba(8,7,6,.92),rgba(8,7,6,.55) 70%,transparent);color:#ece4d6;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:12px;opacity:1;transition:opacity .18s;pointer-events:auto}'
      +'.vc-bar:hover,.vc-bar.show{opacity:1;pointer-events:auto}'
      +'.vc-ctl{display:inline-flex;align-items:center;justify-content:center;border:0;background:transparent;color:#ece4d6;cursor:pointer;padding:5px;border-radius:5px;line-height:1;transition:color .15s,background .15s}'
      +'.vc-ctl:hover{color:#e8a13a;background:rgba(232,161,58,.14)}'
      +'.vc-ctl:focus{outline:none;box-shadow:0 0 0 2px rgba(232,161,58,.4)}'
      +'.vc-ctl svg{display:block;width:17px;height:17px;fill:currentColor}'
      +'.vc-play svg{width:18px;height:18px}'
      +'.vc-track{position:relative;flex:1;height:18px;display:flex;align-items:center;cursor:pointer;min-width:40px}'
      +'.vc-track .vc-rail{position:absolute;left:0;right:0;height:3px;background:rgba(236,228,214,.28);border-radius:3px}'
      +'.vc-track .vc-buf{position:absolute;left:0;height:3px;background:rgba(236,228,214,.4);border-radius:3px;width:0}'
      +'.vc-track .vc-fill{position:absolute;left:0;height:3px;background:#e8a13a;border-radius:3px;width:0}'
      +'.vc-track .vc-dot{position:absolute;left:0;width:11px;height:11px;border-radius:50%;background:#e8a13a;transform:translateX(-50%);opacity:0;transition:opacity .15s}'
      +'.vc-track:hover .vc-dot{opacity:1}'
      +'.vc-time{white-space:nowrap;letter-spacing:.02em;min-width:96px;text-align:center}'
      /* 倍速：底栏内按钮 + 向上弹出的竖排三档菜单 */
      +'.vc-rate-wrap{position:relative}'
      +'.vc-rate-btn{border:1px solid rgba(232,161,58,.55);background:rgba(16,14,11,.55);color:#ece4d6;border-radius:100px;padding:4px 11px;font:inherit;font-size:11.5px;letter-spacing:.03em;cursor:pointer;min-width:46px;transition:background .15s,color .15s,border-color .15s}'
      +'.vc-rate-btn:hover,.vc-rate-btn[aria-expanded="true"]{background:#e8a13a;color:#100e0b;border-color:#e8a13a}'
      +'.vc-rate-btn:focus{outline:none;box-shadow:0 0 0 2px rgba(232,161,58,.35)}'
      +'.vc-rate-menu{position:absolute;bottom:calc(100% + 10px);right:0;min-width:116px;background:rgba(16,14,11,.96);border:1px solid rgba(232,161,58,.45);border-radius:10px;padding:5px;box-shadow:0 16px 40px rgba(0,0,0,.55);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);display:none}'
      +'.vc-rate-menu.open{display:block;animation:vcIn .16s ease}'
      +'@keyframes vcIn{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}'
      +'.vc-rate-item{display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;border:0;background:transparent;color:#ece4d6;font:inherit;font-size:12.5px;letter-spacing:.04em;padding:8px 10px;border-radius:6px;cursor:pointer;white-space:nowrap;text-align:left}'
      +'.vc-rate-item:hover{background:rgba(232,161,58,.14)}'
      +'.vc-rate-item.active{background:#e8a13a;color:#100e0b;font-weight:700}'
      +'.vc-rate-item .vc-sub{font-size:10.5px;opacity:.6}'
      +'.vc-rate-item.active .vc-sub{opacity:.85}'
      +'.video-loading{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);z-index:25;background:rgba(16,14,11,.72);border:1px solid rgba(232,161,58,.4);color:#ece4d6;padding:7px 16px;border-radius:100px;font-size:12.5px;letter-spacing:.06em;pointer-events:none;opacity:0;transition:opacity .2s;backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px)}.video-loading.show{opacity:1}'
      +'@media(max-width:560px){.vc-bar{gap:9px;padding:0 9px;height:40px}.vc-time{min-width:80px;font-size:11px}}';
    document.head.appendChild(style);
  }

  var ICON={
    play:'<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>',
    pause:'<svg viewBox="0 0 24 24"><path d="M6 5h4v14H6zm8 0h4v14h-4z"/></svg>',
    volume:'<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 5V4L8 9H4zm12.5 3c0-1.77-1.02-3.29-2.5-4.03v8.06c1.48-.74 2.5-2.26 2.5-4.03zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77S18.01 4.14 14 3.23z"/></svg>',
    muted:'<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 5V4L8 9H4zm12.5 3c0-1.77-1.02-3.29-2.5-4.03v8.06c1.48-.74 2.5-2.26 2.5-4.03zM3.27 3.86L2 5.13 6.87 10H4v6h4l5 5v-5.17l4.87 4.87 1.27-1.27L3.27 3.86z"/></svg>',
    full:'<svg viewBox="0 0 24 24"><path d="M7 14H5v5h5v-2H7v-3zm-2-4h2V7h3V5H5v5zm12 7h-3v2h5v-5h-2v3zM14 5v2h3v3h2V5h-5z"/></svg>'
  };
  var RATES=[
    {v:1,   label:'1x',   sub:'正常'},
    {v:1.5, label:'1.5x', sub:''},
    {v:2,   label:'2x',   sub:''}
  ];
  function isCur(a,b){return Math.abs(a-b)<0.01;}
  function fmt(t){
    if(!isFinite(t)||t<0)t=0;
    var m=Math.floor(t/60),s=Math.floor(t%60);
    return (m<10?'0':'')+m+':'+(s<10?'0':'')+s;
  }

  function attach(v){
    if(!v||v.dataset.ctrlReady)return v;
    v.dataset.ctrlReady='1';
    // 去掉原生控件（含三个点菜单），改用自定义底栏
    v.removeAttribute('controls');
    v.setAttribute('controlsList','nodownload');
    var wrap=v.closest('.frame')||v.parentElement;
    if(!wrap)return v;
    if(getComputedStyle(wrap).position==='static')wrap.style.position='relative';

    var bar=document.createElement('div');
    bar.className='vc-bar';
    bar.innerHTML=''
      +'<button type="button" class="vc-ctl vc-play" aria-label="播放/暂停">'+ICON.play+'</button>'
      +'<div class="vc-track"><span class="vc-rail"></span><span class="vc-buf"></span><span class="vc-fill"></span><span class="vc-dot"></span></div>'
      +'<span class="vc-time"><span class="vc-cur">00:00</span> / <span class="vc-dur">00:00</span></span>'
      +'<button type="button" class="vc-ctl vc-vol" aria-label="静音">'+ICON.volume+'</button>'
      +'<button type="button" class="vc-ctl vc-full" aria-label="全屏">'+ICON.full+'</button>'
      +'<div class="vc-rate-wrap"><button type="button" class="vc-rate-btn" aria-label="播放速度" aria-haspopup="true" aria-expanded="false">1x</button><div class="vc-rate-menu" role="menu"></div></div>';
    wrap.appendChild(bar);

    var playBtn=bar.querySelector('.vc-play');
    var volBtn=bar.querySelector('.vc-vol');
    var fullBtn=bar.querySelector('.vc-full');
    var track=bar.querySelector('.vc-track');
    var buf=bar.querySelector('.vc-buf');
    var fill=bar.querySelector('.vc-fill');
    var dot=bar.querySelector('.vc-dot');
    var curEl=bar.querySelector('.vc-cur');
    var durEl=bar.querySelector('.vc-dur');
    var rateBtn=bar.querySelector('.vc-rate-btn');
    var menu=bar.querySelector('.vc-rate-menu');

    /* ---------- 倍速菜单 ---------- */
    var items=[];
    RATES.forEach(function(r){
      var it=document.createElement('button');
      it.className='vc-rate-item';it.type='button';it.setAttribute('role','menuitem');
      it.innerHTML='<span>'+r.label+'</span>'+(r.sub?'<span class="vc-sub">'+r.sub+'</span>':'');
      it.addEventListener('click',function(e){
        e.stopPropagation();
        v.playbackRate=r.v;
        closeMenu();syncRate();
      });
      menu.appendChild(it);items.push(it);
    });
    function syncRate(){
      var cur=v.playbackRate||1;
      var m=RATES.filter(function(r){return isCur(r.v,cur);})[0];
      rateBtn.textContent=m?m.label:(Math.round(cur*10)/10+'x');
      items.forEach(function(it,i){it.classList.toggle('active',isCur(RATES[i].v,cur));});
    }
    function openMenu(){menu.classList.add('open');rateBtn.setAttribute('aria-expanded','true');syncRate();showBar();}
    function closeMenu(){menu.classList.remove('open');rateBtn.setAttribute('aria-expanded','false');}
    rateBtn.addEventListener('click',function(e){
      e.stopPropagation();
      if(menu.classList.contains('open'))closeMenu();else openMenu();
    });
    document.addEventListener('click',function(e){if(!bar.contains(e.target))closeMenu();});
    v.addEventListener('ratechange',syncRate);

    /* ---------- 播放 / 暂停 ---------- */
    function syncPlay(){playBtn.innerHTML=v.paused?ICON.play:ICON.pause;}
    function togglePlay(){
      if(v.paused||v.ended){var p=v.play();if(p&&p.catch)p.catch(function(){});}
      else v.pause();
      showBar();
    }
    playBtn.addEventListener('click',function(e){e.stopPropagation();togglePlay();});
    v.addEventListener('click',togglePlay);
    v.addEventListener('play',syncPlay);
    v.addEventListener('pause',syncPlay);
    v.addEventListener('ended',syncPlay);

    /* ---------- 进度 / 时间 ---------- */
    function syncTime(){
      var d=v.duration;
      curEl.textContent=fmt(v.currentTime);
      durEl.textContent=(isFinite(d)&&d>0)?fmt(d):'00:00';
      var pct=(isFinite(d)&&d>0)?(v.currentTime/d*100):0;
      fill.style.width=pct+'%';dot.style.left=pct+'%';
      if(v.buffered&&v.buffered.length&&d>0){
        buf.style.width=(v.buffered.end(v.buffered.length-1)/d*100)+'%';
      }
    }
    function seekTo(clientX){
      var d=v.duration;if(!isFinite(d)||d<=0)return;
      var r=track.getBoundingClientRect();
      var p=(clientX-r.left)/r.width;p=Math.max(0,Math.min(1,p));
      v.currentTime=p*d;syncTime();
    }
    var dragging=false;
    track.addEventListener('pointerdown',function(e){
      e.stopPropagation();dragging=true;
      try{track.setPointerCapture(e.pointerId);}catch(_){}
      seekTo(e.clientX);
    });
    track.addEventListener('pointermove',function(e){if(dragging)seekTo(e.clientX);});
    track.addEventListener('pointerup',function(e){dragging=false;try{track.releasePointerCapture(e.pointerId);}catch(_){}});
    track.addEventListener('pointercancel',function(){dragging=false;});
    v.addEventListener('timeupdate',syncTime);
    v.addEventListener('loadedmetadata',syncTime);
    v.addEventListener('durationchange',syncTime);
    v.addEventListener('progress',syncTime);

    /* ---------- 音量 ---------- */
    function syncVol(){volBtn.innerHTML=(v.muted||v.volume===0)?ICON.muted:ICON.volume;}
    volBtn.addEventListener('click',function(e){e.stopPropagation();v.muted=!v.muted;syncVol();});
    v.addEventListener('volumechange',syncVol);

    /* ---------- 全屏 ---------- */
    fullBtn.addEventListener('click',function(e){
      e.stopPropagation();
      var target=wrap;
      if(document.fullscreenElement){if(document.exitFullscreen)document.exitFullscreen();return;}
      if(target.requestFullscreen){var p=target.requestFullscreen();if(p&&p.catch)p.catch(function(){});}
      else if(v.webkitEnterFullscreen){v.webkitEnterFullscreen();}
    });

    /* ---------- 底栏常驻可见，倍速按钮始终可点 ---------- */
    function showBar(){bar.classList.add('show');}
    wrap.addEventListener('mousemove',showBar);
    wrap.addEventListener('touchstart',showBar,{passive:true});
    v.addEventListener('play',showBar);
    showBar();

    /* ---------- 缓冲提示 ---------- */
    var tip=document.createElement('div');
    tip.className='video-loading';tip.textContent='缓冲中…';
    wrap.appendChild(tip);
    v.addEventListener('waiting',function(){tip.classList.add('show');});
    v.addEventListener('stalled',function(){tip.classList.add('show');});
    v.addEventListener('playing',function(){tip.classList.remove('show');});
    v.addEventListener('canplay',function(){tip.classList.remove('show');});
    v.addEventListener('pause',function(){tip.classList.remove('show');});

    /* ---------- 滚动进入视口才预取 ---------- */
    if('IntersectionObserver' in window&&v.preload==='none'){
      var io=new IntersectionObserver(function(entries,obs){
        entries.forEach(function(en){
          if(!en.isIntersecting)return;
          var t=en.target;
          if(t.dataset.warmed!=='1'){
            t.dataset.warmed='1';t.preload='metadata';
            try{t.load();}catch(e){}
          }
          obs.unobserve(t);
        });
      },{rootMargin:'300px 0px'});
      io.observe(v);
    }

    syncRate();syncPlay();syncTime();syncVol();
    return v;
  }

  function initAll(){document.querySelectorAll('video').forEach(attach);}
  // 供动态创建的 video（如首页弹窗）调用
  window.__initVideoRate=function(){initAll();};
  if(document.readyState==='loading'){
    document.addEventListener('DOMContentLoaded',initAll);
  }else{
    initAll();
  }
})();
