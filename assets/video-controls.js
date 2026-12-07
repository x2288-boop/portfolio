(function(){
  'use strict';
  var STYLE_ID='video-rate-style';
  if(!document.getElementById(STYLE_ID)){
    var style=document.createElement('style');
    style.id=STYLE_ID;
    style.textContent=''
      +'.vr-box{position:absolute;top:12px;right:12px;z-index:30;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}'
      +'.vr-btn{display:inline-flex;align-items:center;gap:7px;background:rgba(16,14,11,.78);border:1px solid rgba(232,161,58,.55);color:#ece4d6;padding:5px 11px;border-radius:100px;font-size:12px;letter-spacing:.04em;cursor:pointer;backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);transition:background .15s,color .15s,border-color .15s}'
      +'.vr-btn:hover,.vr-btn[aria-expanded="true"]{background:#e8a13a;color:#100e0b;border-color:#e8a13a}'
      +'.vr-btn:focus{outline:none;box-shadow:0 0 0 2px rgba(232,161,58,.35)}'
      +'.vr-btn .vr-caret{font-size:9px;opacity:.75;transition:transform .18s}'
      +'.vr-btn[aria-expanded="true"] .vr-caret{transform:rotate(180deg)}'
      +'.vr-menu{position:absolute;top:calc(100% + 6px);right:0;min-width:112px;background:rgba(16,14,11,.95);border:1px solid rgba(232,161,58,.45);border-radius:10px;padding:5px;box-shadow:0 16px 40px rgba(0,0,0,.5);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);display:none}'
      +'.vr-menu.open{display:block;animation:vrIn .16s ease}'
      +'@keyframes vrIn{from{opacity:0;transform:translateY(-4px)}to{opacity:1;transform:none}}'
      +'.vr-item{display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;border:0;background:transparent;color:#ece4d6;font:inherit;font-size:12.5px;letter-spacing:.04em;padding:8px 10px;border-radius:6px;cursor:pointer;white-space:nowrap;text-align:left}'
      +'.vr-item:hover{background:rgba(232,161,58,.14)}'
      +'.vr-item.active{background:#e8a13a;color:#100e0b;font-weight:700}'
      +'.vr-item .vr-sub{font-size:10.5px;opacity:.6}'
      +'.vr-item.active .vr-sub{opacity:.85}'
      +'.video-loading{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);z-index:11;background:rgba(16,14,11,.72);border:1px solid rgba(232,161,58,.4);color:#ece4d6;padding:7px 16px;border-radius:100px;font-size:12.5px;letter-spacing:.06em;pointer-events:none;opacity:0;transition:opacity .2s;backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px)}.video-loading.show{opacity:1}';
    document.head.appendChild(style);
  }

  var RATES=[
    {v:1,   label:'1x',   sub:'正常'},
    {v:1.5, label:'1.5x', sub:''},
    {v:2,   label:'2x',   sub:''}
  ];
  function isCur(a,b){return Math.abs(a-b)<0.01;}

  function attach(v){
    if(!v||v.dataset.rateReady)return v;
    v.dataset.rateReady='1';
    v.setAttribute('controlsList','nodownload');
    var wrap=v.closest('.frame')||v.parentElement;
    if(!wrap)return v;
    if(getComputedStyle(wrap).position==='static')wrap.style.position='relative';

    var box=document.createElement('div');
    box.className='vr-box';
    var btn=document.createElement('button');
    btn.className='vr-btn';
    btn.type='button';
    btn.setAttribute('aria-label','播放速度');
    btn.setAttribute('aria-haspopup','true');
    btn.setAttribute('aria-expanded','false');
    btn.innerHTML='<span class="vr-val">1x</span><span class="vr-caret">▼</span>';

    var menu=document.createElement('div');
    menu.className='vr-menu';
    menu.setAttribute('role','menu');
    var items=[];
    RATES.forEach(function(r){
      var it=document.createElement('button');
      it.className='vr-item';
      it.type='button';
      it.setAttribute('role','menuitem');
      it.innerHTML='<span>'+r.label+'</span>'+(r.sub?'<span class="vr-sub">'+r.sub+'</span>':'');
      it.addEventListener('click',function(e){
        e.stopPropagation();
        v.playbackRate=r.v;
        closeMenu();
        sync();
      });
      menu.appendChild(it);
      items.push(it);
    });

    function sync(){
      var cur=v.playbackRate||1;
      var matched=RATES.filter(function(r){return isCur(r.v,cur);})[0];
      btn.querySelector('.vr-val').textContent=matched?matched.label:(Math.round(cur*10)/10+'x');
      items.forEach(function(it,i){it.classList.toggle('active',isCur(RATES[i].v,cur));});
    }
    function openMenu(){menu.classList.add('open');btn.setAttribute('aria-expanded','true');sync();}
    function closeMenu(){menu.classList.remove('open');btn.setAttribute('aria-expanded','false');}
    btn.addEventListener('click',function(e){
      e.stopPropagation();
      if(menu.classList.contains('open'))closeMenu();else openMenu();
    });
    box.appendChild(btn);
    box.appendChild(menu);
    wrap.appendChild(box);
    document.addEventListener('click',function(e){if(!box.contains(e.target))closeMenu();});
    v.addEventListener('ratechange',sync);
    v.addEventListener('loadedmetadata',sync);
    sync();

    // 缓冲提示：让等待可见，避免「点了没反应」的错觉
    var tip=document.createElement('div');
    tip.className='video-loading';
    tip.textContent='缓冲中…';
    wrap.appendChild(tip);
    v.addEventListener('waiting',function(){tip.classList.add('show');});
    v.addEventListener('stalled',function(){tip.classList.add('show');});
    v.addEventListener('playing',function(){tip.classList.remove('show');});
    v.addEventListener('canplay',function(){tip.classList.remove('show');});
    v.addEventListener('pause',function(){tip.classList.remove('show');});

    // 滚动进入视口时才预取视频头部，页面打开 0 视频流量
    if('IntersectionObserver' in window&&v.preload==='none'){
      var io=new IntersectionObserver(function(entries,obs){
        entries.forEach(function(en){
          if(!en.isIntersecting)return;
          var t=en.target;
          if(t.dataset.warmed!=='1'){
            t.dataset.warmed='1';
            t.preload='metadata';
            try{t.load();}catch(e){}
          }
          obs.unobserve(t);
        });
      },{rootMargin:'300px 0px'});
      io.observe(v);
    }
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
