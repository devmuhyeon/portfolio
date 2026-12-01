/* global jQuery */
(function (jq) {
  "use strict";
  if (!jq) return;
  jq(function () {
    var records, byId = Object.create(null), children = Object.create(null), current = "home", searching = false, previous = null, composing = false, reduce = false;
    var status = jq("#status");
    function readSetting(key) { try { return localStorage.getItem(key); } catch(e) { return null; } }
    function saveSetting(key,value) { try { localStorage.setItem(key,value); } catch(e) {} }
    function pathFor(id) { var path = []; while(byId[id] && id !== "home"){path.unshift(id); id=byId[id].parent;} return "#/"+(path.join("/") || "home"); }
    function link(id,label) { return jq("<a>").attr("href",pathFor(id)).attr("data-node",id).text(label || byId[id].title); }
    function route() { var h=location.hash; if(h==="#/classic")return "classic"; if(h && h.indexOf("#/")!==0)return null; var bits=h.slice(2).split("/");var id=bits[bits.length-1]||"home";return byId[id] && (h===pathFor(id)||!h)?id:"home"; }
    function ancestry(id){var out=[]; while(byId[id]){out.unshift(id);if(id==="home")break;id=byId[id].parent;}return out;}
    function focusHeading(){jq("#dialogue_title").trigger("focus");}
    function setMotion(v){reduce=v;jq("html").toggleClass("reduced",v);jq("#motion").attr("aria-pressed",String(v));if(v)stopIntro();}
    function stopIntro(){var wasFocused=jq("#skip_intro").is(":focus");jq("#scene").removeClass("intro");jq("#skip_intro").prop("hidden",true);if(wasFocused)focusHeading();}
    function render(id, moveFocus){
      searching=false;jq("#search_results").prop("hidden",true);jq("#choices_wrap").prop("hidden",false);
      if(id==="classic"){jq("#game").prop("hidden",true);jq("#classic").prop("hidden",false);jq("#mode").attr("href","#/home").text("대화형 모드");if(moveFocus)jq("#classic_title").trigger("focus");current=id;return;}
      var old=current, n=byId[id], trail=ancestry(id);current=id;
      jq("#game").prop("hidden",false);jq("#classic").prop("hidden",true);jq("#mode").attr("href","#/classic").text("일반 모드");
      jq("#navigation a").removeClass("active").removeAttr("aria-current").filter(function(){return jq(this).attr("data-node")===(trail[1]||"home");}).addClass("active").attr("aria-current","true");
      jq("#crumb").empty();jq.each(trail,function(i,k){var li=jq("<li>");if(i===trail.length-1)li.attr("aria-current","page").text(byId[k].title);else li.append(link(k));jq("#crumb").append(li);});
      jq("#dialogue_title").text(id==="home"?"첫 만남":n.title);jq("#dialogue").text(n.dialogue);jq("#detail").text(n.detail||"").prop("hidden",!n.detail);jq("#scene_name").text(trail[1]?byId[trail[1]].title:"ENTRANCE");
      jq("#extra").empty();if(n.url)jq("#extra").append(jq("<a>").attr("href",n.url).text(n.title+" 사이트 방문"));
      if(id==="resume")jq("#extra").append(jq("<a>").attr("href","#/classic").text("일반 이력서 열람"));
      if(id==="dpDemo"){var demo=jq("<div>").addClass("demo").append(jq("<label>").attr("for","demo_date").text("날짜 선택"),jq("<input>").attr({id:"demo_date",type:"date"}),jq("<p>").attr({id:"demo_value",role:"status"}).text("날짜를 선택해 주세요."));jq("#extra").append(demo);}
      var list=children[id]||[];jq("#choices").empty();jq("#choices_wrap").prop("hidden",!list.length);
      jq.each(list,function(i,k){var a=link(k,byId[k].choice||byId[k].title);a.prepend(jq("<span>").addClass("num").attr("aria-hidden","true").text(String(i+1).padStart(2,"0")));jq("#choices").append(jq("<li>").append(a));});
      jq("#back").prop("hidden",id==="home");
      if(moveFocus){var returnLink=byId[old] && byId[old].parent===id ? jq("#choices a").filter(function(){return jq(this).attr("data-node")===old;}) : jq();if(returnLink.length){status.text(n.title+" 대화로 돌아왔습니다.");returnLink.trigger("focus");}else focusHeading();}
    }
    function classic(){var root=jq("#classic_content").empty();jq.each(children.home,function(i,id){var sec=jq("<article>").append(jq("<h2>").text(byId[id].title));function add(k,level){var n=byId[k], box=jq("<div>").addClass("record");if(level)box.append(jq(level===1?"<h3>":"<h4>").text(n.title));box.append(jq("<p>").text(n.dialogue));if(n.detail)box.append(jq("<p>").text(n.detail));if(n.url)box.append(jq("<a>").attr("href",n.url).text(n.title+" 사이트 방문"));if(level)box.append(jq("<p>").append(link(k,"대화형 상세 보기: "+n.title)));sec.append(box);jq.each(children[k]||[],function(j,c){add(c,level+1);});}add(id,0);root.append(sec);});}
    function normalize(s){return String(s||"").toLowerCase().replace(/[^0-9a-z가-힣.]+/g," ").trim();}
    function search(q){
      var query=normalize(q), compact=query.replace(/ /g,""); if(!query)return [];
      var terms=query.split(" ").filter(function(t){return t.length>=2&&!/^(어떤|있나요|있습니까|알려주세요|무엇|무엇인가요|어떻게|해주세요|궁금해요|가능한가요|해주세요|대해서|대한|경험이|있어요|하나요)$/.test(t);});
      var ranked=[];jq.each(records,function(i,n){if(n.id==="home"||n.parent==="home")return;var score=0;var title=normalize(n.title), keys=normalize(n.keywords), body=normalize(n.dialogue+" "+n.detail);var aliases=keys.split(" ").concat([title,title.replace(/ /g,"")]);jq.each(aliases,function(j,a){if(a.length>=2&&compact.indexOf(a.replace(/ /g,""))>=0)score+=a.length>=4?8:4;});jq.each(terms,function(j,t){var base=t.replace(/(에서는|인가요|인가|이란|은|는|이|가|을|를|의|도|에|요)$/,"");if(base.length<2)return;if(title.indexOf(base)>=0)score+=7;if(keys.indexOf(base)>=0)score+=4;if(body.indexOf(base)>=0)score+=2;});if(score>=4)ranked.push({n:n,score:score});});ranked.sort(function(a,b){return b.score-a.score;});return ranked.filter(function(r){return r.score>=Math.max(4,ranked[0].score*.35);}).slice(0,5);
    }
    function answer(q){var hits=search(q);searching=true;jq("#choices_wrap").prop("hidden",true);jq("#search_results").prop("hidden",!hits.length);jq("#result_list").empty();jq("#dialogue_title").text("질문: "+q);jq("#dialogue").text(hits.length?hits[0].n.dialogue:"등록된 정보에서 정확한 답변을 찾지 못했습니다. 다른 검색어로 질문하거나 대화 선택지를 확인해 주세요.");jq("#detail").text(hits.length?hits[0].n.detail:"").prop("hidden",!hits.length||!hits[0].n.detail);jq("#extra").empty();jq.each(hits,function(i,r){var a=link(r.n.id);a.append(jq("<p>").text(r.n.dialogue));jq("#result_list").append(jq("<li>").append(a));});jq("#back").prop("hidden",false).text("← 이전 대화");status.text(hits.length?hits.length+"개의 관련 정보가 검색되었습니다.":"검색 결과가 없습니다.");focusHeading();}
    jq.getJSON("data/portfolio.json").done(function(data){
      records=data;jq.each(records,function(i,n){byId[n.id]=n;(children[n.parent]||(children[n.parent]=[])).push(n.id);});
      var navIcons={home:"⌂",about:"♙",career:"▣",projects:"▤",skills:"</>",lab:"⚙",contact:"✉"};jq.each(["home"].concat(children.home),function(i,id){var a=link(id);a.prepend(jq("<span>").addClass("nav_icon").attr("aria-hidden","true").text(navIcons[id]||"◆"));jq("#navigation").append(jq("<li>").append(a));});classic();jq("#load_notice").prop("hidden",true);jq(".header_actions,.main_nav").prop("hidden",false);
      setMotion(readSetting("portfolioReduced")==="1" || (readSetting("portfolioReduced")===null&&window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches));
      var initial=route()||"home";render(initial,false);
      if(initial==="home"&&!reduce&&!(window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches)){jq("#scene").addClass("intro");jq("#skip_intro").prop("hidden",false);jq("#avatar").on("animationend",stopIntro);}else stopIntro();
      jq(window).on("hashchange",function(){var next=route();if(next){stopIntro();render(next,true);}});
      jq(document).on("click",'a[href^="#/"]',function(e){if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.which>1)return;var href=jq(this).attr("href");if(location.hash===href){e.preventDefault();stopIntro();render(route()||"home",true);}});
      jq("#back").on("click",function(){if(searching){render(current,false);jq("#question").trigger("focus");}else if(byId[current]&&byId[current].parent){location.hash=pathFor(byId[current].parent);}});
      jq("#motion").on("click",function(){setMotion(!reduce);saveSetting("portfolioReduced",reduce?"1":"0");});
      jq("#skip_intro").on("click",function(){stopIntro();focusHeading();});
      jq("#question").on("compositionstart",function(){composing=true;}).on("compositionend",function(){composing=false;}).on("keydown",function(e){if(e.key==="Enter"&&(composing||e.originalEvent&&e.originalEvent.isComposing||e.which===229))e.preventDefault();});
      jq("#question_form").on("submit",function(e){e.preventDefault();if(composing)return;var q=jq.trim(jq("#question").val());if(q){stopIntro();answer(q);}});
      jq("#extra").on("change","#demo_date",function(){jq("#demo_value").text(this.value?"선택 날짜: "+this.value:"날짜를 선택해 주세요.");});
    }).fail(function(){jq("#load_notice").text("대화 데이터를 불러오지 못했습니다. 아래 기본 경력을 확인해 주세요.");});
  });
})(window.jQuery);
