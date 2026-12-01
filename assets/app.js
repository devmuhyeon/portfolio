/* global jQuery, PORTFOLIO_DATA */
(function (jq) {
  'use strict';
  if (!jq || !window.PORTFOLIO_DATA || !window.PortfolioAssets) return;
  jq(function () {
    var data = jq.map(window.PORTFOLIO_DATA, function(r){return {id:r[0],parent:r[1],title:r[2],dialogue:r[3]||'',detail:r[4]||'',choice:r[5]||'',url:r[6]||'',keywords:r[7]||''};});
    var byId = Object.create(null), kids = Object.create(null), current = 'home', searching = false, composing = false, reduced = false, pendingFocus = null, introTimer, hasTurn = false, pendingPrompt = '';
    var rootIcons={home:'home',about:'about',career:'career',projects:'projects',skills:'skills',lab:'skills',contact:'contact',education:'choice-education',question:'choice-chat'};
    var choiceIcons={about:'choice-about',career:'choice-career',projects:'choice-projects',skills:'choice-skills',lab:'choice-skills',contact:'contact',education:'choice-education',question:'choice-chat'};
    var rootLabels={home:'처음으로',about:'소개',career:'경력',projects:'프로젝트',skills:'스킬',contact:'연락하기'};
    jq.each(data,function(_,n){byId[n.id]=n;(kids[n.parent]||(kids[n.parent]=[])).push(n.id);});
    function trail(id){var p=[];while(byId[id]){p.unshift(id);if(id==='home')break;id=byId[id].parent;}return p;}
    function hashFor(id){return '#/'+(trail(id).slice(1).join('/')||'home');}
    function route(){var h=location.hash;if(h==='#/classic')return 'classic';if(h.indexOf('#/')!==0)return h?'': 'home';var id=h.split('/').pop();return byId[id]&&h===hashFor(id)?id:'home';}
    function link(id,label){return jq('<a>').attr({href:hashFor(id),'data-node':id}).text(label||byId[id].title);}
    function asset(key){return window.PortfolioAssets[key]||'';}
    function initAssets(){jq.each(window.PortfolioAssets,function(key,path){if(key.indexOf('ui-')===0)jq('html').css('--asset-'+key,'url("'+new URL(path,document.baseURI).href+'")');});jq('[data-asset]').each(function(){jq(this).attr('src',asset(jq(this).attr('data-asset')));});}
    function icon(name){return jq('<img>').attr({src:asset('icons-'+name),alt:''});}
    function setStatus(t){jq('#status').text(t);}
    function focusHeading(){jq('#dialogue_title').trigger('focus');}
    function setPrompt(text){
      jq('#prompt_text').text(text||'');jq('#current_prompt').prop('hidden',!text);
    }
    // Keep completed exchanges as readable, non-interactive history, without cloning IDs.
    function archiveTurn(){
      if(!hasTurn)return;
      var item=jq('<li>').addClass('history_turn'), question=jq('#prompt_text').text();
      if(question)item.append(jq('<div>').addClass('conversation_prompt').append(jq('<span>').addClass('prompt_speaker').text('나'),jq('<p>').text(question)));
      var bubble=jq('<div>').addClass('speech_module history_speech');
      bubble.append(jq('<div>').addClass('name_module').text('김무현'));
      bubble.append(jq('<p>').addClass('history_title').text(jq('#dialogue_title').text()));
      var body=jq('<div>').addClass('history_dialogue');
      // Retain paragraph breaks and original text without duplicating active controls.
      if(jq('#dialogue p').length){jq('#dialogue p').each(function(){body.append(jq('<p>').text(jq(this).text()));});}
      else{body.text(jq('#dialogue').text());}
      bubble.append(body);
      if(!jq('#detail').prop('hidden'))bubble.append(jq('<p>').addClass('history_detail').text(jq('#detail').text()));
      jq('#extra a').each(function(){var label=jq(this).text(),href=jq(this).attr('href');if(/^https?:\/\//i.test(href||'')){bubble.append(jq('<p>').addClass('history_extra').append(jq('<a>').attr('href',href).text(label)));}else if(label){bubble.append(jq('<p>').addClass('history_extra').text(label));}});
      if(jq('#demo_value').text())bubble.append(jq('<p>').addClass('history_detail').text(jq('#demo_value').text()));
      item.append(bubble);jq('#conversation_history').append(item).prop('hidden',false);
    }
    function scrollLatest(){
      var area=jq('#dialogue_area')[0],start=jq('#current_prompt').prop('hidden')?jq('#dialogue_title').closest('.speech_module')[0]:jq('#current_prompt')[0];
      if(!area||!start)return;
      var top=area.scrollTop+start.getBoundingClientRect().top-area.getBoundingClientRect().top-12;
      area.scrollTop=Math.max(0,top);
    }
    function stopIntro(){clearTimeout(introTimer);jq('.game_shell').removeClass('intro');}
    function setMotion(value){reduced=value;jq('html').toggleClass('reduce',value);if(value)stopIntro();try{localStorage.setItem('portfolioReduce',value?'1':'0');}catch(e){}}
    function go(id,restore){pendingFocus=restore||null;var h=id==='classic'?'#/classic':hashFor(id);if(location.hash===h){render(id,true);}else{location.hash=h;}}
    function showChoice(id,label){label=label||byId[id].choice||byId[id].title;var kind=choiceIcons[id]||choiceIcons[trail(id)[1]]||'choice-chat';var a=link(id,label).addClass('choice').prepend(icon(kind));jq('#choices').append(jq('<li>').append(a));}
    function render(id,move){
      var old=current;stopIntro(false);
      if(id==='classic'){pendingPrompt='';current=id;jq('.game_shell').addClass('classic_mode');jq('#game').prop('hidden',true);jq('#classic').prop('hidden',false).scrollTop(0);jq('#nav_list a').removeAttr('aria-current');if(move)jq('#classic_title').trigger('focus');pendingFocus=null;return;}
      var n=byId[id]||byId.home;id=n.id;
      var prompt=hasTurn?(pendingPrompt||(id==='home'?'처음으로':n.choice||n.title)):'';
      archiveTurn();setPrompt(prompt);pendingPrompt='';searching=false;
      jq('#related').prop('hidden',true);jq('#results').empty();jq('#extra').empty();
      current=id;var p=trail(id);hasTurn=true;
      jq('.game_shell').removeClass('classic_mode');jq('#classic').prop('hidden',true);jq('#game').prop('hidden',false).toggleClass('home',id==='home');jq('#nav_list a').removeAttr('aria-current').filter(function(){return jq(this).attr('data-node')===(p[1]||'home');}).attr('aria-current','true');
      var title=jq('#dialogue_title').empty();
      if(id==='home'){title.text('첫 만남');}
      else{jq.each(p.slice(1),function(i,k){if(i)title.append(jq('<span>').addClass('title_separator').text(' / '));if(k===id)title.append(jq('<span>').addClass('title_current').text(byId[k].title));else title.append(link(k));});}
      jq('#dialogue').empty();jq.each(n.dialogue.split('\n\n'),function(_,part){jq('#dialogue').append(jq('<p>').text(part));});jq('#detail').text(n.detail).prop('hidden',!n.detail);
      if(n.url)jq('#extra').append(jq('<a>').attr('href',n.url).text(n.title+' 사이트 방문'));
      if(id==='resume')jq('#extra').append(jq('<a>').attr('href','#/classic').text('일반 이력서 열람'));
      if(id==='dpDemo')jq('#extra').append(jq('<label>').attr('for','demo_date').text('날짜 선택'),jq('<input>').attr({id:'demo_date',type:'date'}),jq('<p>').attr({id:'demo_value',role:'status'}));
      jq('#choices').empty();
      if(id==='home'){
        showChoice('about');showChoice('career');showChoice('projects');showChoice('skills');showChoice('education','학력 · 자격 · 수상 이력이 궁금해요.');
        jq('#choices').append(jq('<li>').append(jq('<button>').attr({type:'button',id:'ask_shortcut'}).addClass('choice').append(icon('choice-chat'),document.createTextNode('직접 질문하고 싶어요!'))));
      }else{jq.each(kids[id]||[],function(_,k){showChoice(k,byId[k].choice||byId[k].title);});if(id==='skills')showChoice('lab','직접 만든 기능을 보고 싶어요.');}
      jq('#choice_area').prop('hidden',!jq('#choices li').length);jq('#return_module,#back,#home_link').prop('hidden',id==='home');
      if(move){var restore=pendingFocus||(byId[old]&&byId[old].parent===id?old:null);var target=jq('#choices [data-node]').filter(function(){return jq(this).attr('data-node')===restore;});if(target.length){target.trigger('focus');setStatus(n.title+' 대화로 돌아왔습니다.');}else{focusHeading();scrollLatest();}}
      else{scrollLatest();}
      pendingFocus=null;
    }
    // Root choices intentionally use the original six-option layout.
    function initNav(){jq.each(['home','about','career','projects','skills','contact'],function(_,id){jq('#nav_list').append(jq('<li>').append(link(id,rootLabels[id]).addClass('nav_link').prepend(icon(rootIcons[id]))));});jq('#nav_list').append(jq('<li>').append(jq('<a>').attr('href','#/classic').addClass('nav_link').append(icon('classic'),document.createTextNode('일반모드'))));jq('#main_nav,#game_link').prop('hidden',false);}
    function classic(){var box=jq('#resume_other_work');box.empty();jq.each(['media','science','corporate','catalog','design'],function(_,id){var n=byId[id],item=jq('<article>').append(jq('<h3>').text(n.title),jq('<p>').text(n.dialogue));if(n.detail)item.append(jq('<p>').addClass('resume_meta').text(n.detail));box.append(item);});}
    jq(document).on('click','[data-resume-scroll]',function(e){var target=jq(jq(this).attr('href'));if(!target.length)return;e.preventDefault();target.trigger('focus');target[0].scrollIntoView({block:'start',behavior:'auto'});});
    function normalize(s){return String(s||'').toLowerCase().replace(/[^0-9a-z가-힣.]+/g,' ').trim();}
    function search(q){var query=normalize(q),compact=query.replace(/ /g,''),terms=query.split(' ').filter(function(t){return t.length>=2&&!/^(어떤|있나요|있습니까|알려주세요|무엇|무엇인가요|어떻게|해주세요|궁금해요|가능한가요|대해서|대한|경험이|있어요|하나요)$/.test(t);}),ranks=[];if(!query)return ranks;
      jq.each(data,function(_,n){if(n.id==='home')return;var score=0,title=normalize(n.title),keys=normalize(n.keywords),body=normalize(n.dialogue+' '+n.detail);jq.each(keys.split(' ').concat([title]),function(_,w){if(w.length>=2&&compact.indexOf(w.replace(/ /g,''))>=0)score+=w.length>=4?8:4;});jq.each(terms,function(_,w){var b=w.replace(/(에서는|인가요|인가|이란|은|는|이|가|을|를|의|도|에|요)$/,'');if(b.length<2)return;if(title.indexOf(b)>=0)score+=7;if(keys.indexOf(b)>=0)score+=4;if(body.indexOf(b)>=0)score+=2;});if(score>=4)ranks.push({n:n,s:score});});ranks.sort(function(a,b){return b.s-a.s;});return ranks.filter(function(r){return r.s>=Math.max(4,ranks[0].s*.35);}).slice(0,5);
    }
    function answer(q){var hits=search(q),top=hits[0]&&hits[0].n;archiveTurn();setPrompt(q);hasTurn=true;pendingPrompt='';searching=true;stopIntro(false);jq('#game').removeClass('home');jq('#dialogue_title').text('질문: '+q);jq('#dialogue').text(top?top.dialogue:'등록된 정보에서 정확한 답변을 찾지 못했습니다. 다른 검색어로 질문해 주세요.');jq('#detail').text(top?top.detail:'').prop('hidden',!top||!top.detail);jq('#extra').empty();jq('#choice_area').prop('hidden',true);jq('#related').prop('hidden',!hits.length);jq('#results').empty();jq.each(hits,function(_,r){jq('#results').append(jq('<li>').append(link(r.n.id).append(jq('<span>').text(r.n.dialogue))));});jq('#return_module,#back,#home_link').prop('hidden',false);setStatus(hits.length?hits.length+'개의 관련 정보가 검색되었습니다.':'검색 결과가 없습니다.');focusHeading();scrollLatest();}
    function back(){if(searching){pendingPrompt='이전 대화';render(current,false);jq('#question').trigger('focus');}else if(byId[current]&&byId[current].parent){pendingPrompt='이전 대화';go(byId[current].parent,current);}}
    initAssets();initNav();classic();var first=route()||'home';render(first,false);
    try{reduced=localStorage.getItem('portfolioReduce')==='1';}catch(e){}if(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches)reduced=true;setMotion(reduced);
    if(first==='home'&&!reduced){jq('.game_shell').addClass('intro');introTimer=setTimeout(function(){stopIntro();},1050);}
    jq(window).on('hashchange',function(){var id=route();if(id)render(id,true);});
    jq(document).on('click','a[href^="#/"]',function(e){if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.which>1)return;var h=jq(this).attr('href');if(h!=='#/classic'){pendingPrompt=jq(this).closest('#results').length?((byId[jq(this).attr('data-node')]||{}).title||jq.trim(jq(this).text())):jq.trim(jq(this).text());}else{pendingPrompt='';}if(h===location.hash){e.preventDefault();render(route()||'home',true);}});
    jq('#back').on('click',back);jq(document).on('click','#ask_shortcut',function(){jq('#question').trigger('focus');});
    jq('#choices').on('keydown','.choice',function(e){var buttons=jq('#choices .choice'),i=buttons.index(this),next;if(e.key==='ArrowDown')next=(i+1)%buttons.length;else if(e.key==='ArrowUp')next=(i+buttons.length-1)%buttons.length;else if(e.key==='Home')next=0;else if(e.key==='End')next=buttons.length-1;else if((e.key===' '||e.key==='Spacebar')&&this.tagName==='A'){e.preventDefault();this.click();return;}else return;e.preventDefault();buttons.eq(next).trigger('focus');});
    jq('#nav_list').on('keydown','a',function(e){var a=jq('#nav_list a'),i=a.index(this),next;if(e.key==='ArrowRight')next=(i+1)%a.length;else if(e.key==='ArrowLeft')next=(i+a.length-1)%a.length;else if(e.key==='Home')next=0;else if(e.key==='End')next=a.length-1;else if(e.key===' '||e.key==='Spacebar'){e.preventDefault();this.click();return;}else return;e.preventDefault();a.eq(next).trigger('focus');});
    jq(document).on('keydown',function(e){if(e.key==='Escape'&&!composing&&!jq(e.target).is('input,textarea,select,[contenteditable]')&&current!=='classic'&&(searching||current!=='home')){e.preventDefault();back();}});
    jq('#question').on('compositionstart',function(){composing=true;}).on('compositionend',function(){composing=false;}).on('keydown',function(e){if(e.key==='Enter'&&(composing||e.which===229||e.originalEvent&&e.originalEvent.isComposing))e.preventDefault();});
    jq('#ask').on('submit',function(e){e.preventDefault();if(composing)return;var q=jq.trim(jq('#question').val());if(q){jq('#question').val('');answer(q);}});
    jq('#extra').on('change','#demo_date',function(){jq('#demo_value').text(this.value?'선택 날짜: '+this.value:'');});
  });
})(window.jQuery);
