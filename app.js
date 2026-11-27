const $ = (s) => document.querySelector(s),
  num = (n) => String(n + 1).padStart(2, "0");
let parseHash = () => chapters.findIndex((c) => "#" + c.hash === location.hash);
let current = Math.max(0, parseHash()),
  position = current,
  motion = null,
  drag = null,
  audio = null,
  sounds = false,
  last = performance.now(),
  shown = -1;
function rustle() {
  if (!sounds) return;
  audio ??= new AudioContext();
  audio.resume();
  let len = (audio.sampleRate * 0.22) | 0,
    b = audio.createBuffer(1, len, audio.sampleRate),
    d = b.getChannelData(0);
  for (let i = 0; i < len; i++)
    d[i] = (Math.random() * 2 - 1) * Math.sin((i / len) * Math.PI) ** 2 * 0.15 * (+$("#mix").value/76);
  let src = audio.createBufferSource(),
    f = audio.createBiquadFilter();
  src.buffer = b;
  f.type = "bandpass";
  f.frequency.value = 1900;
  src.connect(f).connect(audio.destination);
  src.start();
}
function update(i) {
  shown = i;stopExchange();scenicButtons(i);clearBackground();$("#envList").replaceChildren();$("#quiet").hidden=i!==8;document.body.classList.remove("quietShore");$("#quiet").textContent="Hide text";ambience.set(sounds,i,+$("#mix").value/100);
  $("#operate").textContent=miniatureActions[i];
  let c = chapters[i];
  $("#chapter").textContent =
    "SPREAD " + num(i) + " / 09   ·   SOURCE CHAPTER 0" + c.issue;
  $("h1").textContent = c.title;
  $("#region").textContent = c.region;
  $("#hint").textContent = c.hint;
  $("#line").textContent = c.line;
  $("#count").textContent = num(i) + " / 09";
  $("#prev").disabled = i === 0;
  $("#next").disabled=false;$("#next").setAttribute("aria-label",i===chapters.length-1?"Open endnotes":"Next chapter");$("#endnotes").hidden=i!==chapters.length-1;renderMarkers(i);
  Array.from($("#dots").children).forEach((d, j) =>
    d.classList.toggle("active", j === i),
  );
}
function go(i, push = true) {
  i = T.MathUtils.clamp(Math.round(i), 0, chapters.length - 1);
  if (position === i) {
    motion = null;
    current = i;
    if (push && location.hash !== "#" + chapters[i].hash)
      history.pushState(null, "", "#" + chapters[i].hash);
    return;
  }
  motion = {
    from: position,
    to: i,
    time: 0,
    duration: reduced ? 0.05 : Math.min(2.8,.23+.62*Math.pow(Math.abs(i-position),.68)),
    push,
  };
  rustle();
}
function turnStep(d) {
  if(d>0 && current===chapters.length-1 && !motion){endnotes();return}
  go((motion ? motion.to : current) + d);
}
function prop(i, velocity = 6) {
  let s = spreads[i];
  s.target = 1 - s.target;
  s.phase = 0;
  s.spin = velocity;
  rustle();
}
function openDia(id) {
  document.querySelectorAll("dialog[open]").forEach((d) => d.close());
  $(id).showModal();
}
const music=new Audio("assets/after-the-last-page.mp3");music.loop=true;music.volume=.76;
$("#music").onclick=async()=>{if(music.paused){try{await music.play()}catch{return}}else music.pause();$("#music").setAttribute("aria-pressed",String(!music.paused));$("#music span").textContent=music.paused?"Music off":"Music on"};
function endnotes(){openDia("#study");$("#topic").value="9";studyPage(9)}
$("#sourceLink").onclick=$("#endnotes").onclick=endnotes;
let drawerTimer;
function choose(i,k){
 if(k<3){reader(i,k);return}
 const s=spreads[i];s.drawerIndex=k-3;clearTimeout(drawerTimer);
 // Give the paper drawer time to travel before displaying its file.
 drawerTimer=setTimeout(()=>{if(!motion&&Math.round(position)===i)reader(i,k)},reduced?0:440);
}
function reader(i=Math.round(position),k=0){
 const c=chapters[i],r=k>=3?reviews[k-3]:null, extra=k>0&&!r?margins[i][k-1]:null;
 $("#rNum").textContent=r?"RECEPTION FILE 0"+(k-2):"CLOSE READING  /  SOURCE CHAPTER 0"+c.issue;
 $("#rTitle").textContent=r?r.author:extra?extra[0]:c.object;
 $("#rReg").textContent=r?r.label:extra?extra[1]:c.lens;
 $("#rStory").textContent=r?r.outlet+" · "+r.scope:extra?"An interpretive paper prop from this adaptation.":c.line;
 $("#cardKind").textContent=r?"REVIEW IN PARAPHRASE":"OBJECT STUDY";
 $("#rNote").textContent=r?r.text:extra?extra[2]:c.note;
 $("#sourceLink").hidden=!r;const choices=$("#cardChoices");choices.replaceChildren();
 const list=r?reviews.map(x=>x.author):[c.object,...margins[i].map(x=>x[0])];
 list.forEach((name,n)=>{let key=r?n+3:n;if(key===k)return;let b=document.createElement("button");b.className="pin";b.textContent=name;b.onclick=()=>{if(r)spreads[0].drawerIndex=n;reader(i,key)};choices.append(b)});
 if(!r&&k===0)prop(i);if(!$("#reader").open)openDia("#reader");
}
$("#reader").addEventListener("close",()=>{const s=loadedSpreads.get(0);if(s)s.drawerIndex=-1});
function renderMarkers(i){const layer=$("#markers");layer.replaceChildren();spreads[i].entries.forEach((e,k)=>{let b=document.createElement("button");b.className="object-pin"+(k>=3?" file-pin":"");b.textContent=k>=3?String(k-2):"+";b.title=b.ariaLabel=k>=3?"Pull drawer: "+reviews[k-3].author:"Read about "+(k===0?chapters[i].object:margins[i][k-1][0]);b.onclick=()=>choose(i,k);layer.append(b)})}
$("#playLines").onclick=()=>{if(backgroundView.inside)enterEnvironment(false);clearBackground();showLine(Math.round(position),0)};
$("#continueLine").onclick=()=>showLine(exchangePage,exchangeLine+1);$("#closeLine").onclick=stopExchange;
$("#read").onclick=$("#hint").onclick=()=>reader();
$("#write").onclick = () => {
  openDia("#study");
  $("#topic").value = "5";
  studyPage(5);
  $("#field-authorEssay").focus();
};
$("#prev").onclick = () => turnStep(-1);
$("#next").onclick = () => turnStep(1);
$("#enterSet").onclick=()=>enterEnvironment(!backgroundView.inside);
$("#envList").onchange=e=>{if(e.target.value!=="")inspectBackground(spreads[Math.round(position)].environment.targets[+e.target.value]);e.target.value=""};
let previousMix=76;
$("#muteAll").onclick=()=>{const v=$("#mix");if(+v.value){previousMix=+v.value;v.value=0;}else{v.value=previousMix||76;}v.dispatchEvent(new Event("input"));};
$("#mix").oninput=e=>{let v=+e.target.value/100;music.volume=v;$("#muteAll").textContent=v?"Mute all":"Unmute";ambience.set(sounds,Math.round(position),v)};
$("#dismissObject").onclick=clearBackground;
$("#relatedReading").onclick=()=>reader(Math.round(position));
$("#quiet").onclick=()=>{let q=document.body.classList.toggle("quietShore");$("#quiet").textContent=q?"Show text":"Hide text";clearBackground()};
function explore(on){
  if(!on)enterEnvironment(false);
  clearBackground();document.body.classList.remove("quietShore");
  exploring=on;
  $("#orbit").setAttribute("aria-pressed",String(on));
  $("#orbit").textContent=on?"Return to reading":"Explore in 3D";
  $("#orbitTools").hidden=!on;document.body.classList.toggle("exploring",on);
  document.querySelector(".controls .eyebrow").textContent=on?"USE ARROWS TO TURN":"DRAG THE PAGE TO TURN";
  view=on?-.35:0;elevation=on?.55:.47;magnification=on?1.09:1;
}
$("#orbit").onclick=()=>explore(!exploring);
function zoomBy(f){magnification=T.MathUtils.clamp(magnification*f,.82,1.75)}
$("#near").onclick=()=>zoomBy(1.15);$("#far").onclick=()=>zoomBy(1/1.15);
$("#operate").onclick=()=>spreads[Math.round(position)].model.activate();
canvas.addEventListener("wheel",e=>{if(exploring){e.preventDefault();zoomBy(Math.exp(-T.MathUtils.clamp(e.deltaY,-120,120)*.0025));}},{passive:false});
$("#reset").onclick = () => {
  explore(false);
  view = 0;
  go(current, false);
};
$("#sound").onclick = () => {
  sounds = !sounds;
  $("#sound").setAttribute("aria-pressed", sounds);
  $("#sound span").textContent = sounds ? "Sound on" : "Sound off";
  if (sounds) rustle();ambience.set(sounds,Math.round(position),+$("#mix").value/100);
};
$("#map").onclick = () => openDia("#atlas");
for (let b of document.querySelectorAll(".close"))
  b.onclick = () => b.closest("dialog").close();
for (let d of document.querySelectorAll("dialog"))
  d.addEventListener("click", (e) => {
    if (e.target === d) {
      let r = d.getBoundingClientRect();
      if (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      )
        d.close();
    }
  });
$("#exhibit").onclick = $("#mapEx").onclick = () => {
  openDia("#study");
  studyPage(+$("#topic").value);
};
topics.forEach((t, i) => $("#topic").add(new Option(t, i)));
$("#topic").onchange = (e) => studyPage(+e.target.value);
chapters.forEach((c, i) => {
  let dot = document.createElement("i");
  $("#dots").append(dot);
  let b = document.createElement("button");
  b.className = "pin";
  b.innerHTML = "<strong>" + num(i) + "</strong>" + c.title;
  b.onclick = () => {
    $("#atlas").close();
    go(i);
  };
  $("#pins").append(b);
  let [x, y] = [
    [65, 145],
    [110, 130],
    [145, 110],
    [183, 125],
    [221, 99],
    [261, 88],
    [307, 98],
    [355, 72],
    [410, 64],
  ][i];
  let s = document.createElementNS("http://www.w3.org/2000/svg", "g");
  s.setAttribute("class", "svgpin");
  s.setAttribute("transform", "translate(" + x + " " + y + ")");
  s.innerHTML =
    '<circle r="13" fill="#774739" stroke="#faebc4" stroke-width="2"/><text y="5" text-anchor="middle" fill="white" font-family="Georgia">' +
    (i + 1) +
    "</text>";
  s.onclick = b.onclick;
  $("#island").append(s);
});
let slider = $("#slider");
slider.oninput = () => {
  motion = null;
  position = +slider.value;
};
slider.onchange = () => go(Math.round(position));
slider.onkeydown = (e) => {
  if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
    e.preventDefault();
    e.stopPropagation();
    turnStep(e.key === "ArrowLeft" ? -1 : 1);
  }
};
canvas.onpointerdown = (e) => {
  if (drag) return;
  let i = Math.round(position);
  let target = pick(e.clientX, e.clientY, i);
  if (motion) return;
  drag = {
    target,
    i,
    id: e.pointerId,
    x: e.clientX,
    y: e.clientY,
    orig: position,yaw:view,pitch:elevation,
    last: e.clientX,
    moved: false,
  };
  canvas.setPointerCapture(e.pointerId);
};
canvas.onpointermove = (e) => {
  if(!drag && e.pointerType!=="touch" && !motion){
    const v=backgroundView;v.dx=(e.clientX/innerWidth-.5)*1.45;v.dy=(.5-e.clientY/innerHeight)*.58;v.until=performance.now()+420;
    if(!v.last||performance.now()-v.last>75){v.last=performance.now();let h=pick(e.clientX,e.clientY,Math.round(position));v.hover=typeof h==="object"?h:null;canvas.style.cursor=v.hover?"pointer":"";}
    return;
  }
  if (!drag || drag.id !== e.pointerId) return;
  let d = drag,
    dx = e.clientX - d.x;
  d.moved ||= Math.abs(dx) + Math.abs(e.clientY - d.y) > 6;
  if(exploring && d.moved){
    view=T.MathUtils.clamp(d.yaw+dx/innerWidth*3.4,-1.23,1.23);
    elevation=T.MathUtils.clamp(d.pitch+(e.clientY-d.y)/innerHeight*1.6,.32,1.24);return;
  }
  if(typeof d.target==="object"){if(!d.moved)return;d.target=dx<0?"right":"left";}
  if(d.target==="mechanism")return;
  if(typeof d.target==="number"&&d.target<3&&Math.abs(dx)>12&&Math.abs(dx)>Math.abs(e.clientY-d.y)*1.25)d.target=dx<0?"right":"left";
  if (d.target === "table")
    view = T.MathUtils.clamp((dx / innerWidth) * 1.55, -0.44, 0.44);
  else if (typeof d.target === "string") {
    let dir = d.target === "right" ? 1 : -1;
    position = T.MathUtils.clamp(
      d.orig + dir * T.MathUtils.clamp((-dx * dir) / (innerWidth * 0.42), 0, 1),
      0,
      chapters.length - 1,
    );
  }
  if(typeof d.target==="number"&&d.target>=3&&d.moved)spreads[d.i].drawerIndex=d.target-3;
  d.last = e.clientX;
};
function release(e) {
  if (!drag || drag.id !== e.pointerId) return;
  let d = drag;
  drag = null;
  if(typeof d.target==="object"&&!d.moved&&e.type!=="pointercancel")inspectBackground(d.target);
  else if(d.target==="mechanism"&&!d.moved && e.type!=="pointercancel")spreads[d.i].model.activate();
  else if(exploring){if(typeof d.target==="number"&&!d.moved&&e.type!=="pointercancel")choose(d.i,d.target);}
  else if (d.target === "table") view = 0;
  else if(typeof d.target==="number" && (!d.moved||d.target>=3) && e.type!=="pointercancel")choose(d.i,d.target);
  else if (typeof d.target === "string")
    go(e.type === "pointercancel" ? d.orig : Math.round(position));
}
canvas.onpointerup = canvas.onpointercancel = release;
addEventListener("keydown", (e) => {
  if ($("dialog[open]") || e.target === slider) return;
  if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
    e.preventDefault();
    turnStep(e.key === "ArrowLeft" ? -1 : 1);
  }
});
function navigate() {
  let i = parseHash();
  go(i < 0 ? 0 : i, false);
}
addEventListener("popstate", navigate);
if (parseHash() < 0)
  history.replaceState(null, "", "#" + chapters[current].hash);
function frame(now) {
  let dt = Math.min(0.16, (now - last) / 1000);
  last = now;
  if (motion) {
    let m = motion;
    m.time += (now - (m.lastTime ?? now)) / 1000;
    m.lastTime = now;
    let t = Math.min(1, m.time / m.duration);
    position = m.from + (m.to - m.from) * t * t * (3 - 2 * t);
    if (t >= 1) {
      position = current = m.to;
      if (m.push && location.hash !== "#" + chapters[current].hash)
        history.pushState(null, "", "#" + chapters[current].hash);
      motion = null;
    }
  }
  let i = Math.round(position);
  if (shown !== i) update(i);
  slider.value = position;
  updateVista(position);drawWorld(position, dt);
  $("#scenicNotes").hidden=!!(motion||drag||$("dialog[open]")||document.body.classList.contains("quietShore"));
  if(exchangeLine>=0&&(motion||drag||backgroundView.inside))stopExchange();
ambience.tick();
  const list=$("#envList");
  if(!list.options.length && spreads[i].environment){
   list.add(new Option("Choose an object…",""));
   spreads[i].environment.targets.forEach((a,k)=>{if(!Array.from(list.options).some(o=>o.text===a.label))list.add(new Option(a.label,String(k)));});
  }
  const layer=$("#markers");layer.hidden=Boolean(backgroundView.inside||motion||drag||Math.abs(position-i)>.004);
  if(!layer.hidden)spreads[i].entries.forEach(({g,y},k)=>{let p=g.localToWorld(new T.Vector3(k>=3?-1.22:0,y,k>=3?.41:.36)).project(cam);let b=layer.children[k];b.style.left=(1+p.x)*50+"%";b.style.top=(1-p.y)*50+"%"});
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
$("#search").oninput = (e) => {
  let q = e.target.value.trim().toLowerCase(),
    r = $("#results");
  r.replaceChildren();
  if (!q) return;
  function result(label, open) {
    let b = document.createElement("button");
    b.className = "pin";
    b.textContent = label;
    b.onclick = open;
    r.append(b);
  }
  chapters.forEach((c, i) => {
    if (
      [c.title, c.region, c.story, c.note].join(" ").toLowerCase().includes(q)
    )
      result(c.title, () => {
        $("#study").close();
        go(i);
      });
  });
  topics.forEach((label, i) => {
    let corpus = label + (i === 6 ? passages.join(" ") : "");
    if (corpus.toLowerCase().includes(q))
      result(label, () => {
        $("#topic").value = i;
        studyPage(i);
        r.replaceChildren();
        $("#search").value = "";
      });
  });
  if (!r.children.length) r.textContent = "No matching entries.";
};
