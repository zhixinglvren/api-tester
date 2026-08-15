/* ===== 实用工具箱 · 共享导航（单一数据源，所有页面复用） ===== */
(function(){
  'use strict';

  // 折叠偏好必须在首帧渲染前恢复，否则会出现「先展开、再折叠」的闪烁跳变
  try{
    if(localStorage.getItem('tb:navCollapsed')==='1'){
      document.body.classList.add('nav-collapsed');
    }
  }catch(e){}

  // 分类（顺序即展示顺序；key 同时用作首页标题英文后缀 cat-en）
  var CATS = [
    { key:'dev',     name:'开发工具',       color:'#2e9e4f' },
    { key:'convert', name:'格式转换',       color:'#2f6fb0' },
    { key:'text',    name:'文本处理',       color:'#17a398' },
    { key:'util',    name:'统计与单位换算', color:'#4b7bec' },
    { key:'media',   name:'图像 / 时间',    color:'#b5448f' }
  ];

  // 各配色类对应的磁贴底色（与 CSS 保持一致）
  var CLS_COLOR = {
    'c-dev':'#2e9e4f', 'c-conv':'#2f6fb0', 'c-text':'#17a398',
    'c-util':'#4b7bec', 'c-img':'#b5448f', 'c-time':'#7a5cd0'
  };

  // 工具清单：侧边栏与首页磁贴都由它生成，新增 / 改名 / 调序只需改这里
  var TOOLS = [
    { href:'api-tester.html',   name:'API Tester',   icon:'⌁',  cls:'c-dev',  cat:'dev',     desc:'发送 HTTP 请求，调试与分享接口。', en:'api-tester',     keys:'api tester 接口调试 http 请求' },
    { href:'json.html',         name:'JSON 格式化',   icon:'{ }',cls:'c-dev',  cat:'dev',     desc:'JSON 格式化、压缩与转义互转，可折叠树视图。', en:'json', keys:'json 格式化 压缩 校验 美化 树' },
    { href:'sql-format.html',   name:'SQL 格式化',    icon:'DB', cls:'c-dev',  cat:'dev',     desc:'SQL 美化与压缩。', en:'sql-format', keys:'sql 格式化 美化 压缩 查询' },
    { href:'timestamp.html',    name:'时间戳转换',    icon:'🕒', cls:'c-dev',  cat:'dev',     desc:'时间戳与日期互转。', en:'timestamp', keys:'timestamp 时间戳 时间 转换 日期' },
    { href:'uuid.html',         name:'UUID 生成',     icon:'#',  cls:'c-dev',  cat:'dev',     desc:'批量生成唯一 ID。', en:'uuid', keys:'uuid 生成 id 唯一 标识' },
    { href:'cron.html',         name:'Cron 解析',     icon:'⏱', cls:'c-dev',  cat:'dev',     desc:'解析 cron 表达式为人类可读。', en:'cron', keys:'cron 解析 定时 计划 表达式' },
    { href:'base64.html',       name:'Base64 编解码', icon:'B64',cls:'c-conv', cat:'convert', desc:'文本与 Base64 互转。', en:'base64', keys:'base64 编码 解码 编解码' },
    { href:'url.html',          name:'URL 编解码',    icon:'🔗', cls:'c-conv', cat:'convert', desc:'编码解码网址与参数。', en:'url', keys:'url 编码 解码 网址 参数' },
    { href:'image-base64.html', name:'图片转 Base64', icon:'🖼', cls:'c-conv', cat:'convert', desc:'本地图片转 DataURL。', en:'image-base64', keys:'image 图片 转 base64 dataurl' },
    { href:'markdown.html',     name:'Markdown 预览', icon:'¶',  cls:'c-conv', cat:'convert', desc:'MD 实时渲染预览。', en:'markdown', keys:'markdown md 预览 渲染' },
    { href:'string-diff.html',  name:'文本对比',      icon:'⇄', cls:'c-text', cat:'text',    desc:'两段文本差异对比。', en:'string-diff', keys:'string diff 文本 对比 差异' },
    { href:'regex.html',        name:'正则匹配',      icon:'.*', cls:'c-text', cat:'text',    desc:'实时高亮匹配并支持替换。', en:'regex', keys:'regex 正则 匹配 测试 替换 表达式' },
    { href:'password.html',     name:'密码生成',      icon:'🔑', cls:'c-text', cat:'text',    desc:'安全随机密码。', en:'password', keys:'password 密码 生成 安全 随机' },
    { href:'translate.html',    name:'中英文翻译',    icon:'译', cls:'c-text', cat:'text',    desc:'中英文互译，需联网。', en:'translate', keys:'翻译 中英文 中英 英中 translate' },
    { href:'calculator.html',   name:'计算器',        icon:'＝', cls:'c-util',  cat:'util',    desc:'四则运算与括号百分比。', en:'calculator', keys:'计算器 计算 数学 四则运算' },
    { href:'number-stats.html', name:'数字统计',      icon:'∑',  cls:'c-util',  cat:'util',    desc:'数字频次与求和统计。', en:'number-stats', keys:'数字 统计 计数 求和 奇偶' },
    { href:'unit.html',         name:'存储单位换算',  icon:'⚖', cls:'c-util',  cat:'util',    desc:'bit/B/KB/MB/GB 互转。', en:'unit', keys:'存储 单位 换算 字节 比特 kb mb gb' },
    { href:'base-convert.html', name:'进制转换',      icon:'2⇄', cls:'c-util',  cat:'util',    desc:'2~36 进制大数互转。', en:'base-convert', keys:'进制 转换 二进制 八进制 十六进制 2 8 16' },
    { href:'token.html',        name:'Token 计算',    icon:'𝐓', cls:'c-util',  cat:'util',    desc:'估算 LLM Token 数量。', en:'token', keys:'token 计算 大模型 字数 上下文' },
    { href:'mermaid.html',      name:'Mermaid 绘图',  icon:'◈',  cls:'c-img',  cat:'media',   desc:'文本语法画流程图。', en:'mermaid', keys:'mermaid 流程图 时序图 绘图 图表' },
    { href:'qrcode.html',       name:'二维码生成',    icon:'▦',  cls:'c-img',  cat:'media',   desc:'文本 / 链接生成二维码。', en:'qrcode', keys:'qrcode 二维码 生成' },
    { href:'color.html',        name:'颜色拾取',      icon:'🎨', cls:'c-img',  cat:'media',   desc:'HEX / RGB 转换调色。', en:'color', keys:'color 颜色 拾取 hex rgb 取色' },
  ];

  function currentHref(){
    var p = (location.pathname || '').split('/').pop() || '';
    if(p === '' || p === 'index.html') return 'index.html';
    return p;
  }

  function buildSidebar(){
    var side = document.getElementById('sidebar');
    if(!side) return;
    var cur = currentHref();
    var html = '';
    html += '<div class="side-header">';
    html += '<div class="brand"><a href="index.html">实用工具箱🤩</a><button class="nav-collapse" aria-label="隐藏侧边栏" title="隐藏侧边栏">‹</button></div>';
    html += '<div class="tag">用AI创造属于自己的小工具</div>';
    html += '<a class="menu c-all' + (cur === 'index.html' ? ' active' : '') + '" href="index.html"><i>▤</i>全部工具</a>';
    html += '</div>';
    CATS.forEach(function(c){
      html += '<div class="nav-title">' + c.name + '</div>';
      TOOLS.filter(function(t){ return t.cat === c.key; }).forEach(function(t){
        var act = (t.href === cur) ? ' active' : '';
        html += '<a class="menu ' + t.cls + act + '" href="' + t.href + '"><i>' + t.icon + '</i>' + t.name + '</a>';
      });
    });
    html += '<div class="side-foot">© 2026 知行旅人 · 纯前端 · 离线可用</div>';
    side.innerHTML = html;
    side.classList.add('ready');

    // 首帧前恢复侧栏上次滚动位置：切换页面时保持位置、不"滑到顶部"，且无跳变（设置 scrollTop 不强制 reflow）
    try{
      var savedScroll = parseInt(localStorage.getItem('tb:sidebarScroll'), 10) || 0;
      if(savedScroll > 0) side.scrollTop = savedScroll;
    }catch(e){}
  }

  function buildTiles(){
    var box = document.getElementById('tiles');
    if(!box) return;
    var html = '';
    CATS.forEach(function(c){
      var items = TOOLS.filter(function(t){ return t.cat === c.key; });
      if(!items.length) return;
      html += '<section class="cat-block" data-cat>';
      html += '<h2><span class="dot" style="width:10px;height:10px;border-radius:3px;background:' + c.color + ';display:inline-block"></span>' + c.name + ' <span class="cat-en">' + c.key + '</span></h2>';
      html += '<div class="grid">';
      items.forEach(function(t){
        html += '<a class="tile" href="' + t.href + '" data-k="' + t.keys + '"><span class="ic ' + t.cls + '" style="background:' + CLS_COLOR[t.cls] + '">' + t.icon + '</span><div class="t-name">' + t.name + '</div><div class="t-desc">' + t.desc + '</div><div class="t-en">' + t.en + '</div></a>';
      });
      html += '</div></section>';
    });
    box.innerHTML = html;
  }

  // 脚本置于 body 末尾，此时 #sidebar / #tiles 均已存在，同步渲染即可
  buildSidebar();
  buildTiles();
})();
