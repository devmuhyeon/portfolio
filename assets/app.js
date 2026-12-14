/* global jQuery, PORTFOLIO_DATA */
(function (jq) {
  'use strict';
  if (!jq || !window.PORTFOLIO_DATA || !window.PortfolioAssets) return;
  jq(function () {
    var data = jq.map(window.PORTFOLIO_DATA, function(r){return {id:r[0],parent:r[1],title:r[2],dialogue:r[3]||'',detail:r[4]||'',choice:r[5]||'',url:r[6]||'',keywords:r[7]||''};});
    var byId = Object.create(null), kids = Object.create(null), current = 'home', searching = false, composing = false, reduced = false, pendingFocus = null, introTimer, hasTurn = false, pendingPrompt = '', started = false, lastGame = null;
    var visitedChoices=Object.create(null);
    var rootIcons={home:'home',about:'about',career:'career',projects:'projects',skills:'skills',contact:'contact',education:'choice-education',question:'choice-chat'};
    var rootLabels={home:'홈',about:'소개',career:'경력',projects:'프로젝트',skills:'스킬',contact:'연락하기'};
    jq.each(data,function(_,n){byId[n.id]=n;(kids[n.parent]||(kids[n.parent]=[])).push(n.id);});
    function trail(id){var p=[];while(byId[id]){p.unshift(id);if(id==='home')break;id=byId[id].parent;}return p;}
    function hashFor(id){return '#/'+(trail(id).slice(1).join('/')||'home');}
    function route(){var h=location.hash;if(h==='#/classic')return 'classic';if(h.indexOf('#/')!==0)return h?'': 'home';var id=h.split('/').pop(),legacy={work24:'place',jincheon:'public',media:'public',science:'public',access:'cert',review:'cert',ux:'ut',company:'corporate',catalog:'corporate',design:'corporate',markup:'skills',script:'skills',dpTypes:'datepicker',dpAccess:'datepicker',dpDemo:'datepicker',report:'automation',lab:'projects'};return byId[id]&&(h===hashFor(id)||h.indexOf('#/lab/')===0||h.indexOf('#/projects/')===0)?id:(legacy[id]||'home');}
    function link(id,label){return jq('<a>').attr({href:hashFor(id),'data-node':id}).text(label||byId[id].title);}
    function asset(key){return window.PortfolioAssets[key]||'';}
    function initAssets(){jq.each(window.PortfolioAssets,function(key,path){if(key.indexOf('ui-')===0)jq('html').css('--asset-'+key,'url("'+new URL(path,document.baseURI).href+'")');});jq('[data-asset]').each(function(){jq(this).attr('src',asset(jq(this).attr('data-asset')));});}
    function setStatus(t){jq('#status').text(t);}
    function focusHeading(){jq('#dialogue_title').trigger('focus');}
    function addContactLinks(){var list=jq('<ul>').addClass('contact_links');jq.each([{label:'이메일',href:'mailto:dev.muhyeon@gmail.com',value:'dev.muhyeon@gmail.com'},{label:'휴대폰',href:'tel:+821029893792',value:'010-2989-3792'}],function(_,entry){list.append(jq('<li>').append(jq('<span>').text(entry.label+' : '),jq('<a>').attr('href',entry.href).text(entry.value)));});jq('#extra').append(list);}
    function setTags(labels){var list=jq('#dialogue_tags').empty();jq.each(labels,function(_,label){list.append(jq('<li>').append(jq('<span>').attr('aria-hidden','true').text('#'),document.createTextNode(label)));});list.prop('hidden',!labels.length);}
    function topicLabels(id){return jq.map(trail(id).slice(1),function(k){return byId[k].title;});}
    function setPrompt(text){
      jq('#prompt_text').text(text||'');jq('#current_prompt').prop('hidden',!text);
    }
    // Keep completed exchanges as readable, non-interactive history, without cloning IDs.
    function archiveTurn(){
      if(!hasTurn)return;
      var item=jq('<li>').addClass('history_turn'), question=jq('#prompt_text').text();
      if(question)item.append(jq('<div>').addClass('conversation_prompt').append(jq('<span>').addClass('prompt_speaker').text('방문자'),jq('<p>').text(question)));
      var bubble=jq('<div>').addClass('speech_module history_speech');
      bubble.append(jq('<div>').addClass('name_module').text('김무현'));
      bubble.append(jq('<p>').addClass('sr_only').text(jq('#dialogue_title').text()));
      var body=jq('<div>').addClass('history_dialogue');
      // Retain paragraph breaks and original text without duplicating active controls.
      if(jq('#dialogue p').length){jq('#dialogue p').each(function(){body.append(jq('<p>').text(jq(this).text()));});}
      else{body.text(jq('#dialogue').text());}
      bubble.append(body);
      if(!jq('#detail').prop('hidden'))bubble.append(jq('<p>').addClass('history_detail').text(jq('#detail').text()));
      jq('#extra a').each(function(){var label=jq(this).text(),href=jq(this).attr('href');if(/^(https?:\/\/|mailto:|tel:)/i.test(href||'')){bubble.append(jq('<p>').addClass('history_extra').append(jq('<a>').attr('href',href).text(label)));}else if(label){bubble.append(jq('<p>').addClass('history_extra').text(label));}});

      if(!jq('#dialogue_tags').prop('hidden')&&jq('#dialogue_tags li').length){bubble.append(jq('#dialogue_tags').clone().removeAttr('id'));}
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
    function dialogueIcon(name){return jq('<svg xmlns="http://www.w3.org/2000/svg" class="portfolio_icon" aria-hidden="true" focusable="false" viewBox="0 0 24 24"><use href="#portfolio_icon_'+name+'"></use></svg>');}
    function showChoice(id,label){label=label||byId[id].choice||byId[id].title;var a=link(id,label).addClass('choice');if(visitedChoices[id])a.addClass('is_visited').attr('aria-label',label+' (이미 선택한 대화)');if(trail(id).length===2)a.prepend(dialogueIcon(id));jq('#choices').append(jq('<li>').append(a));}
    function appendHomeChoice(){
      var home=jq('<a>').attr({id:'home_link',href:hashFor('home')}).addClass('choice');
      home.append(dialogueIcon('restart'),document.createTextNode('처음으로'));
      jq('#choices').append(jq('<li>').append(home));
    }

    var presentationOpener=null,presentationScroll=0,projectOpener=null,projectListScroll=0;
    function addPresentationButton(id){
      if(!window.PORTFOLIO_PROJECTS||trail(id)[1]!=='projects')return;
      jq('#extra').append(jq('<button>').attr({type:'button','data-presentation-open':'','aria-controls':'presentation'}).addClass('presentation_open').append(dialogueIcon('projector'),document.createTextNode('프로젝트 살펴보기')));
    }
    function projectImage(project, className, decorative){
      var image=jq('<img>').attr({
        src:project.image,
        alt:decorative?'':project.imageAlt||'',
        loading:'lazy',
        decoding:'async'
      });
      if(project.imageType==='logo'){
        return jq('<span>').addClass(className+' project_logo_frame').append(image.addClass('project_logo'));
      }
      return image.attr({width:480,height:270}).addClass(className);
    }
    function projectFigure(project, imageClass, captionClass){
      var figure=jq('<figure>').append(projectImage(project,imageClass));
      if(project.imageCaption)figure.append(jq('<figcaption>').addClass(captionClass).text(project.imageCaption));
      return figure;
    }
    function projectWork(project){
      var list=jq('<ul>');
      jq.each(project.work,function(_,item){list.append(jq('<li>').text(item));});
      return list;
    }
    function projectLink(project){
      if(!project.url||!/^https?:\/\//i.test(project.url))return null;
      return jq('<a>').attr({
        href:project.url,
        target:'_blank',
        rel:'noopener'
      }).text(project.title+' 사이트 방문 (새 창)');
    }
    function renderBasicProjects(){
      var list=jq('#basic_projects');
      jq.each(window.PORTFOLIO_PROJECTS||[],function(_,project){
        var card=jq('<article>').addClass('basic_project');
        if(project.image)card.append(projectFigure(project,'basic_project_image','basic_image_caption'));
        var body=jq('<div>').addClass('basic_project_body').append(
          jq('<p>').addClass('basic_label').text(project.category),
          jq('<h3>').text(project.title),
          jq('<p>').text(project.text)
        );
        body.append(jq('<details>').addClass('basic_project_details').append(
          jq('<summary>').text(project.title+' 수행 내용'),
          projectWork(project),
          jq('<p>').addClass('basic_project_stack').text(project.stack)
        ));
        body.append(projectLink(project));
        list.append(jq('<li>').append(card.append(body)));
      });
    }

    function renderPresentation(){
      var list=jq('#presentation_projects').empty();
      jq('#presentation_title').text('주요 프로젝트');
      jq('#presentation_back,#presentation_detail').prop('hidden',true);
      jq('#presentation_detail').empty();jq('#presentation_list').prop('hidden',false);
      projectOpener=null;projectListScroll=0;
      jq.each(window.PORTFOLIO_PROJECTS||[],function(_,p){
        var card=jq('<article>').addClass('presentation_card');
        var button=jq('<button>').attr({type:'button','data-project-id':p.id,'aria-label':p.title+' 상세 보기','aria-controls':'presentation_detail'}).addClass('presentation_card_button');
        if(p.image)button.append(projectImage(p,'presentation_thumbnail',true));
        var body=jq('<span>').addClass('presentation_card_body');
        body.append(jq('<span>').addClass('presentation_category').text(p.category),jq('<span>').addClass('presentation_card_title').text(p.title),jq('<span>').addClass('presentation_description').text(p.text),jq('<span>').addClass('presentation_card_more').text('상세 보기'));
        list.append(jq('<li>').append(card.append(button.append(body))));
      });
    }
    function showProject(id,opener){
      var p=null;jq.each(window.PORTFOLIO_PROJECTS||[],function(_,entry){if(entry.id===id){p=entry;return false;}});
      if(!p)return;
      projectOpener=opener;projectListScroll=jq('#presentation_list').scrollTop();
      var detail=jq('#presentation_detail').empty(),article=jq('<article>').addClass('presentation_detail_body');
      article.append(jq('<p>').addClass('presentation_category').text(p.category));
      if(p.image)article.append(projectFigure(p,'presentation_detail_image','presentation_note'));
      article.append(
        jq('<h2>').text('프로젝트 개요'),
        jq('<p>').text(p.text),
        jq('<h2>').text('주요 업무 및 성과'),
        projectWork(p),
        jq('<p>').addClass('presentation_category').text(p.stack)
      );
      var linkToSite=projectLink(p);
      if(linkToSite)article.append(linkToSite.addClass('presentation_link'));
      detail.append(article);jq('#presentation_list').prop('hidden',true);detail.prop('hidden',false).scrollTop(0);
      jq('#presentation_title').text(p.title);jq('#presentation_back').prop('hidden',false);
      jq('#presentation_title').trigger('focus');
    }
    function backToProjects(){
      if(jq('#presentation_detail').prop('hidden'))return;
      jq('#presentation_title').text('주요 프로젝트');jq('#presentation_back,#presentation_detail').prop('hidden',true);
      jq('#presentation_list').prop('hidden',false).scrollTop(projectListScroll);
      if(projectOpener&&jq.contains(document,projectOpener))jq(projectOpener).trigger('focus');else jq('#presentation_title').trigger('focus');
      jq('#presentation_list').scrollTop(projectListScroll);projectOpener=null;
    }
    jq('#presentation_projects').on('click','[data-project-id]',function(){showProject(jq(this).attr('data-project-id'),this);});
    jq('#presentation_back').on('click',backToProjects);
    function openPresentation(opener){
      if(!jq('#presentation').prop('hidden'))return;
      presentationOpener=opener;presentationScroll=jq('#dialogue_area').scrollTop();
      stopIntro();renderPresentation();
      jq('#game').prop('hidden',true);jq('.game_shell').addClass('presentation_mode');
      jq('#presentation').prop('hidden',false);jq('.presentation_scroll').scrollTop(0);
      jq('#presentation_title').trigger('focus');
    }
    function closePresentation(restore){
      if(jq('#presentation').prop('hidden'))return;
      jq('#presentation').prop('hidden',true);jq('.game_shell').removeClass('presentation_mode');
      jq('#game').prop('hidden',false);
      if(restore){if(presentationOpener&&jq.contains(document,presentationOpener))jq(presentationOpener).trigger('focus');else focusHeading();jq('#dialogue_area').scrollTop(presentationScroll);}
      presentationOpener=null;
    }
    jq(document).on('click','[data-presentation-open]',function(){openPresentation(this);});
    jq('#presentation_close').on('click',function(){closePresentation(true);});
    function render(id,move){
      closePresentation(false);
      var old=current;stopIntro(false);
      if(id==='classic'){
        if(old!=='classic')lastGame={id:old,scroll:jq('#dialogue_area').scrollTop(),opener:document.activeElement};
        current='classic';pendingPrompt='';jq('.game_shell').addClass('classic_mode');jq('#game').prop('hidden',true);jq('#classic').prop('hidden',false).scrollTop(0);jq('#game_link').attr('href',hashFor(lastGame?lastGame.id:'home'));if(move)jq('#basic_title').trigger('focus');return;
      }
      if(old==='classic'){
        jq('.game_shell').removeClass('classic_mode');jq('#classic').prop('hidden',true);jq('#game').prop('hidden',false);
        var saved=lastGame;lastGame=null;
        if(saved&&id===saved.id){current=id;pendingPrompt='';pendingFocus=null;jq('#dialogue_area').scrollTop(saved.scroll);if(move){if(saved.opener&&jq.contains(document,saved.opener)&&jq(saved.opener).is(':visible'))jq(saved.opener).trigger('focus');else focusHeading();}jq('#dialogue_area').scrollTop(saved.scroll);return;}
      }
      if(id!=='home')started=true;
      var n=byId[id]||byId.home;id=n.id;
      var welcome=id==='home'&&!started;
      var prompt=hasTurn?(pendingPrompt||(id==='home'?'처음으로':n.choice||n.title)):'';
      if(!welcome)archiveTurn();setPrompt(welcome?'':prompt);pendingPrompt='';searching=false;
      jq('#related').prop('hidden',true);jq('#results').empty();jq('#extra').empty();
      current=id;var p=trail(id);hasTurn=!welcome;jq('#game').toggleClass('welcome',welcome);jq('#ask').prop('hidden',welcome);
      jq('#game').prop('hidden',false).toggleClass('home',id==='home');jq('#nav_list a').removeAttr('aria-current').filter(function(){return jq(this).attr('data-node')===(p[1]||'home');}).attr('aria-current','true');
      var labels=topicLabels(id);jq('#dialogue_title').text(labels.length?labels.join(' / '):'첫 만남');setTags(labels);
      jq('#dialogue').empty();jq.each((welcome?'안녕하세요.\n\n웹퍼블리셔 김무현입니다.\n\n제 포트폴리오는 대화형과 기본형, 두 가지 방식으로 구성되어 있습니다.\n\n원하시는 방식을 선택해 주세요. 열람 중에도 자유롭게 전환할 수 있습니다.':n.dialogue).split('\n\n'),function(_,part){jq('#dialogue').append(jq('<p>').text(part));});jq('#detail').text(n.detail).prop('hidden',!n.detail);
      if(id==='contact')addContactLinks();
      addPresentationButton(id);
      if(n.url)jq('#extra').append(jq('<a>').attr('href',n.url).text(n.title+' 사이트 방문'));

      jq('#choices').empty();
      if(welcome){
        jq('#choices').append(jq('<li>').append(jq('<button>').attr({type:'button',id:'start_dialogue'}).addClass('choice').append(dialogueIcon('chat'),document.createTextNode('대화형 포트폴리오 시작하기 (현재 방식)'))));
        jq('#choices').append(jq('<li>').append(jq('<a>').attr('href','#/classic').addClass('choice').append(dialogueIcon('classic'),document.createTextNode('기본형 포트폴리오로 전환하기'))));
      }else if(id==='home'){
        showChoice('about');showChoice('career');showChoice('projects');showChoice('skills');showChoice('contact');
        jq('#choices').append(jq('<li>').append(jq('<button>').attr({type:'button',id:'ask_shortcut'}).addClass('choice').append(dialogueIcon('chat'),document.createTextNode('직접 질문하고 싶어요!'))));
      }else{
        var options=(kids[id]&&kids[id].length)?kids[id]:(kids[n.parent]||[]);
        jq.each(options,function(_,k){if(k!==id)showChoice(k,byId[k].choice||byId[k].title);});
        appendHomeChoice();
      }
      jq('#choice_area').prop('hidden',!jq('#choices li').length);jq('#return_module,#back').prop('hidden',id==='home');
      if(move){var restore=pendingFocus||(id!=='home'&&byId[old]&&byId[old].parent===id?old:null);var target=jq('#choices [data-node]').filter(function(){return jq(this).attr('data-node')===restore;});if(target.length){target.trigger('focus');setStatus(n.title+' 대화로 돌아왔습니다.');}else{focusHeading();scrollLatest();}}
      else{scrollLatest();}
      pendingFocus=null;
    }
    // Root choices intentionally use the original six-option layout.
    function navIcon(name){return jq('<img>').attr({src:asset('icons-'+name),alt:''});}
    function initNav(){jq.each(['home','about','career','projects','skills','contact'],function(_,id){jq('#nav_list').append(jq('<li>').append(link(id,rootLabels[id]).addClass('nav_link').prepend(navIcon(rootIcons[id]))));});jq('#nav_list').append(jq('<li>').append(jq('<a>').attr('href','#/classic').addClass('nav_link').append(navIcon('classic'),document.createTextNode('기본형'))));jq('#main_nav').prop('hidden',false);}

    function normalize(s){return String(s||'').toLowerCase().replace(/[^0-9a-z가-힣.]+/g,' ').trim();}
    function search(q){var query=normalize(q),compact=query.replace(/ /g,''),terms=query.split(' ').filter(function(t){return t.length>=2&&!/^(어떤|있나요|있습니까|알려주세요|무엇|무엇인가요|어떻게|해주세요|궁금해요|가능한가요|대해서|대한|경험이|있어요|하나요)$/.test(t);}),ranks=[];if(!query)return ranks;
      jq.each(data,function(_,n){if(n.id==='home')return;var score=0,title=normalize(n.title),keys=normalize(n.keywords),body=normalize(n.dialogue+' '+n.detail+' '+n.choice);jq.each(keys.split(' ').concat([title]),function(_,w){if(w.length>=2&&compact.indexOf(w.replace(/ /g,''))>=0)score+=w.length>=4?8:4;});jq.each(terms,function(_,w){var b=w.replace(/(에서는|인가요|인가|이란|은|는|이|가|을|를|의|도|에|요)$/,'');if(b.length<2)return;if(title.indexOf(b)>=0)score+=7;if(keys.indexOf(b)>=0)score+=4;if(body.indexOf(b)>=0)score+=2;});if(score>=4)ranks.push({n:n,s:score});});ranks.sort(function(a,b){return b.s-a.s;});return ranks.filter(function(r){return r.s>=Math.max(4,ranks[0].s*.35);}).slice(0,5);
    }
    function answer(q){started=true;jq('#game').removeClass('welcome');jq('#ask').prop('hidden',false);var hits=search(q),top=hits[0]&&hits[0].n;archiveTurn();setPrompt(q);hasTurn=true;pendingPrompt='';searching=true;stopIntro(false);jq('#game').removeClass('home');jq('#dialogue_title').text('질문: '+q);setTags(top?topicLabels(top.id):['직접 질문']);jq('#dialogue').text(top?top.dialogue:'아쉽지만 해당 질문에 대해 준비된 답변이 없습니다.\n\n이 포트폴리오는 AI가 실시간으로 답변을 생성하는 방식이 아닌, 제가 직접 준비한 자료를 바탕으로 답변을 제공하는 방식으로 구성되어 있습니다.\n\n다른 질문을 해주시거나, 제공된 선택지를 통해 저에 대해 조금 더 알아보시는 건 어떨까요?');jq('#detail').text(top?top.detail:'').prop('hidden',!top||!top.detail);jq('#extra').empty();if(top&&top.id==='contact')addContactLinks();if(top)addPresentationButton(top.id);jq('#choices').empty();if(!top){jq.each(['about','career','projects','skills','contact'],function(_,id){showChoice(id);});}appendHomeChoice();jq('#choice_area').prop('hidden',false);jq('#related').prop('hidden',!hits.length);jq('#results').empty();jq.each(hits,function(_,r){jq('#results').append(jq('<li>').append(link(r.n.id).append(jq('<span>').text(r.n.dialogue))));});jq('#return_module,#back').prop('hidden',false);setStatus(hits.length?hits.length+'개의 관련 정보가 검색되었습니다.':'검색 결과가 없습니다.');focusHeading();scrollLatest();}
    function back(){if(searching){pendingPrompt='이전 대화';render(current,false);jq('#question').trigger('focus');}else if(byId[current]&&byId[current].parent){pendingPrompt='이전 대화';go(byId[current].parent,current);}}
    initAssets();initNav();renderBasicProjects();var first=route()||'home';if(first==='classic')render('home',false);render(first,false);
    try{reduced=localStorage.getItem('portfolioReduce')==='1';}catch(e){}if(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches)reduced=true;setMotion(reduced);
    if(first==='home'&&!reduced){jq('.game_shell').addClass('intro');introTimer=setTimeout(function(){stopIntro();},1050);}
    jq(window).on('hashchange',function(){var id=route();if(id)render(id,true);});
    jq(document).on('click','a[href^="#/"]',function(e){if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.which>1)return;var choiceId=jq(this).attr('data-node');if(jq(this).is('#choices .choice')&&choiceId&&byId[choiceId])visitedChoices[choiceId]=true;var h=jq(this).attr('href');if(h==='#/classic'||current==='classic'){pendingPrompt='';if(h===location.hash)e.preventDefault();return;}pendingPrompt=jq(this).closest('#results').length?((byId[jq(this).attr('data-node')]||{}).title||jq.trim(jq(this).text())):jq.trim(jq(this).text());if(h===location.hash){e.preventDefault();render(route()||'home',true);}});
    jq(document).on('click','#start_dialogue',function(){started=true;pendingPrompt='';render('home',true);});
    jq('.skip').on('click',function(e){
      e.preventDefault();
      jq('#main').trigger('focus');
    });
    jq(document).on('click','[data-basic-scroll]',function(e){var target=jq(jq(this).attr('href'));if(!target.length)return;e.preventDefault();target.trigger('focus');target[0].scrollIntoView({block:'start',behavior:'auto'});});
    jq('#back').on('click',back);jq(document).on('click','#ask_shortcut',function(){jq('#question').trigger('focus');});
    jq('#choices').on('keydown','.choice',function(e){var buttons=jq('#choices .choice'),i=buttons.index(this),next;if(e.key==='ArrowDown')next=(i+1)%buttons.length;else if(e.key==='ArrowUp')next=(i+buttons.length-1)%buttons.length;else if(e.key==='Home')next=0;else if(e.key==='End')next=buttons.length-1;else if((e.key===' '||e.key==='Spacebar')&&this.tagName==='A'){e.preventDefault();this.click();return;}else return;e.preventDefault();buttons.eq(next).trigger('focus');});
    jq('#nav_list').on('keydown','a',function(e){var a=jq('#nav_list a'),i=a.index(this),next;if(e.key==='ArrowRight')next=(i+1)%a.length;else if(e.key==='ArrowLeft')next=(i+a.length-1)%a.length;else if(e.key==='Home')next=0;else if(e.key==='End')next=a.length-1;else if(e.key===' '||e.key==='Spacebar'){e.preventDefault();this.click();return;}else return;e.preventDefault();a.eq(next).trigger('focus');});
    jq(document).on('keydown',function(e){if(e.key==='Escape'&&!jq('#presentation').prop('hidden')){e.preventDefault();if(!jq('#presentation_detail').prop('hidden'))backToProjects();else closePresentation(true);return;}if(e.key==='Escape'&&current!=='classic'&&!composing&&!jq(e.target).is('input,textarea,select,[contenteditable]')&&(searching||current!=='home')){e.preventDefault();back();}});
    jq('#question').on('compositionstart',function(){composing=true;}).on('compositionend',function(){composing=false;}).on('keydown',function(e){if(e.key==='Enter'&&(composing||e.which===229||e.originalEvent&&e.originalEvent.isComposing))e.preventDefault();});
    jq('#ask').on('submit',function(e){e.preventDefault();if(composing)return;var q=jq.trim(jq('#question').val());if(q){jq('#question').val('');answer(q);}});

  });
})(window.jQuery);
