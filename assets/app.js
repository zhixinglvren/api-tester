/* ===== AI 工具箱 · 共享脚本 ===== */
(function(){
  'use strict';

  /* 移动端抽屉导航 */
  function setupDrawer(){
    var btn=document.querySelector('[data-menu]');
    var side=document.querySelector('.sidebar');
    var scrim=document.querySelector('.scrim');
    if(!btn||!side) return;
    function close(){side.classList.remove('open');scrim.classList.remove('show');}
    btn.addEventListener('click',function(){
      side.classList.toggle('open');
      scrim.classList.toggle('show',side.classList.contains('open'));
    });
    scrim.addEventListener('click',close);
    side.addEventListener('click',function(e){
      if(e.target.closest('.menu')) close();
    });
  }

  /* Toast */
  var toastEl=null,timer=null;
  function toast(msg){
    if(!toastEl){toastEl=document.createElement('div');toastEl.className='toast';document.body.appendChild(toastEl);}
    toastEl.textContent=msg;toastEl.classList.add('show');
    clearTimeout(timer);timer=setTimeout(function(){toastEl.classList.remove('show');},1600);
  }

  /* 复制：优先 clipboard，失败降级 execCommand */
  function copyText(text){
    if(navigator.clipboard&&window.isSecureContext){
      return navigator.clipboard.writeText(text).then(function(){toast('已复制到剪贴板 ✓');});
    }
    return new Promise(function(res){
      var ta=document.createElement('textarea');
      ta.value=text;ta.style.position='fixed';ta.style.opacity='0';
      document.body.appendChild(ta);ta.select();
      try{document.execCommand('copy');toast('已复制到剪贴板 ✓');}
      catch(e){toast('复制失败，请手动选择');}
      document.body.removeChild(ta);res();
    });
  }

  /* 行级 LCS diff（原生，无依赖） */
  function diffLines(a,b){
    var A=a.split('\n'),B=b.split('\n');
    var n=A.length,m=B.length;
    var dp=[];for(var i=0;i<=n;i++){dp[i]=new Array(m+1).fill(0);}
    for(i=n-1;i>=0;i--){for(var j=m-1;j>=0;j--){
      dp[i][j]=A[i]===B[j]?dp[i+1][j+1]+1:Math.max(dp[i+1][j],dp[i][j+1]);
    }}
    var res=[],i=0,j=0;
    while(i<n&&j<m){
      if(A[i]===B[j]){res.push({t:'eq',l:A[i]});i++;j++;}
      else if(dp[i+1][j]>=dp[i][j+1]){res.push({t:'del',l:A[i]});i++;}
      else{res.push({t:'add',l:B[j]});j++;}
    }
    while(i<n){res.push({t:'del',l:A[i++]});}
    while(j<m){res.push({t:'add',l:B[j++]});}
    return res;
  }

  /* 渲染 diff：桌面双栏，移动端自动堆叠（CSS 已处理列布局） */
  function renderDiff(rows,leftEl,rightEl){
    var ln=0,rn=0,adds=0,dels=0;
    var L='',R='';
    rows.forEach(function(r){
      if(r.t==='eq'){ln++;rn++;
        L+='<div class="dl eq"><span class="ln">'+ln+'</span>'+esc(r.l)+'</div>';
        R+='<div class="dl eq"><span class="ln">'+rn+'</span>'+esc(r.l)+'</div>';
      }else if(r.t==='del'){ln++;dels++;
        L+='<div class="dl del"><span class="ln">'+ln+'</span>'+esc(r.l)+'</div>';
      }else{rn++;adds++;
        R+='<div class="dl add"><span class="ln">'+rn+'</span>'+esc(r.l)+'</div>';
      }
    });
    leftEl.innerHTML=L;rightEl.innerHTML=R;
    return {adds:adds,dels:dels};
  }

  function esc(s){return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');}

  /* 通用：复制按钮绑定（针对 .out 或指定元素） */
  function bindCopy(btnSel,getTarget){
    var b=document.querySelector(btnSel);
    if(!b)return;
    b.addEventListener('click',function(){
      var el=getTarget();var txt=el&&el.value!=null?el.value:(el?el.textContent:'');
      if(!txt||!txt.trim()){toast('没有可复制的内容');return;}
      copyText(txt);
    });
  }

  /* 侧边栏滚动位置记忆：避免每次跳转页面侧栏都被重置到最前 */
  function setupSidebarScroll(){
    var side=document.querySelector('.sidebar');
    if(!side) return;
    var KEY='tb:sidebarScroll';
    try{
      var saved=localStorage.getItem(KEY);
      if(saved!==null) side.scrollTop=parseInt(saved,10)||0;
    }catch(e){}
    window.addEventListener('beforeunload',function(){
      try{localStorage.setItem(KEY,String(side.scrollTop));}catch(e){}
    });
  }

  /* 侧边栏可折叠：点击品牌区的 ‹ 收起，点击悬浮 ☰ 展开；记忆偏好 */
  function setupNavCollapse(){
    var KEY='tb:navCollapsed';
    function setCollapsed(v){
      document.body.classList.toggle('nav-collapsed',v);
      try{localStorage.setItem(KEY,v?'1':'0');}catch(e){}
    }
    try{ if(localStorage.getItem(KEY)==='1') document.body.classList.add('nav-collapsed'); }catch(e){}
    document.addEventListener('click',function(e){
      if(e.target.closest('.nav-collapse')){ setCollapsed(true); }
      else if(e.target.closest('.nav-reveal')){ setCollapsed(false); }
    });
  }

  document.addEventListener('DOMContentLoaded',function(){
    setupDrawer();
    setupSidebarScroll();
    setupNavCollapse();
  });

  /* 暴露给各工具页 */
  window.TB={toast:toast,copyText:copyText,diffLines:diffLines,renderDiff:renderDiff,esc:esc,bindCopy:bindCopy};
})();
