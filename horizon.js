// Two panoramic canvases dissolve during a turn. Paths are inked at display resolution.
const vistaPalettes=[
 ["#322f47","#846c75","#c69775","#6b5965","#483d53"],
 ["#846f78","#e6ad83","#e9c297","#aa817a","#6c6269"],
 ["#65827c","#d0ba82","#ebd3a3","#a59d74","#596f60"],
 ["#877583","#d3a487","#edcfa5","#ae8984","#6b6572"],
 ["#22213c","#655272","#c18483","#6d5d77","#423b58"],
 ["#526671","#94a2a1","#c2ada0","#849494","#4c6267"],
 ["#866f72","#c79f80","#ead0a1","#ae928a","#73616a"],
 ["#887390","#e5a68a","#f6cb9a","#aba0a6","#746e80"],
 ["#716486","#da9a91","#f5c39a","#ae8c99","#645f77"]
];
function inkPanorama(canvas,index){
 const ratio=Math.min(devicePixelRatio||1,2.25),width=Math.min(6144,Math.ceil(innerWidth*1.12*ratio)),height=Math.ceil(innerHeight*.58*ratio);
 canvas.width=width;canvas.height=height;
 const c=canvas.getContext("2d"),p=vistaPalettes[index],h=480,w=width/height*h;
 c.scale(height/h,height/h);
 let seed=876662+index*1357;
 const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const grad=c.createLinearGradient(0,0,0,h);grad.addColorStop(0,p[0]);grad.addColorStop(.68,p[1]);grad.addColorStop(1,p[2]);c.fillStyle=grad;c.fillRect(0,0,w,h);
 function rect(x,y,a,b,col){c.fillStyle=col;c.fillRect(x,y,a,b);}
 function line(x,y,X,Y,col,weight=1){c.strokeStyle=col;c.lineWidth=weight;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke();}
 function ellipse(x,y,rx,ry,col){c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill();}
 function poly(pts,col){c.fillStyle=col;c.beginPath();pts.forEach(([x,y],k)=>k?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill();}
 const night=index===0||index===4;
 if(night){for(let k=0;k<w/3;k++){let x=rnd()*w,y=rnd()*235;ellipse(x,y,.45+rnd(),.7,"#ecd8ab");} }
 if([0,2,3,6].includes(index)){let x=w*(index===8?.73:.66),y=index===8?205:128;ellipse(x,y,night?21:31,night?21:31,night?"#ebcf9f":"#edc194");if(index===4)ellipse(x+8,y-7,19,19,p[0]);}
 for(let i=0;i<44;i++){const x=rnd()*w,y=75+rnd()*185,a=28+rnd()*127;c.globalAlpha=.085+rnd()*.09;
  c.fillStyle=p[2];c.beginPath();c.moveTo(x-a,y);c.bezierCurveTo(x-a*.4,y-11,x-a*.1,y-8,x,y-15);c.bezierCurveTo(x+a*.28,y-21,x+a*.6,y-4,x+a,y+1);c.closePath();c.fill();}
 c.globalAlpha=1;
 function hills(y,amp,color){let pts=[[0,h],[0,y]];for(let x=0;x<w+12;x+=12)pts.push([x,y-amp*(.5+.27*Math.sin(x*.011+index)+.17*Math.sin(x*.029)+.1*rnd())]);pts.push([w,h]);poly(pts,color);}
 hills(293,51,p[3]);
 function opening(x,y,a,b,wall,arched){rect(x,y,a,b,wall);if(arched)ellipse(x+a/2,y,a/2,a/2,wall);}
 function roof(x,y,a,col,kind){
  if(kind===0){rect(x+a*.27,y-11,a*.46,12,col);ellipse(x+a*.5,y-11,a*.235,a*.23,col);line(x+a*.5,y-11-a*.24,x+a*.5,y-17-a*.26,col,1.1);}
  if(kind===1){poly([[x+a*.25,y],[x+a*.5,y-a*.57],[x+a*.75,y]],col);line(x+a*.5,y-a*.55,x+a*.5,y-a*.73,col);}
  if(kind===2){rect(x+a*.25,y-11,a*.5,11,col);rect(x+a*.33,y-17,a*.34,12,col);}
 }
 function block(x,base,a,b,col,detail,kind){
  let y=base-b;rect(x,y,a,b,col);poly([[x+a,y],[x+a+7,y+4],[x+a+7,base],[x+a,base]],detail?p[3]:col);
  rect(x-1,y-2,a+2,3,col);roof(x,y-2,a,col,kind);
  if(!detail)return;
  let n=Math.max(2,Math.floor(a/11)),floors=Math.max(1,Math.floor(b/17));
  for(let r=0;r<floors;r++){let yy=y+7+r*(b-5)/floors;line(x,yy-4,x+a,yy-4,p[2],.8);
   for(let k=0;k<n;k++){let xx=x+(k+.22)*a/n,ww=a/n*.52;opening(xx,yy+2,ww,6.8,night&&rnd()>.33?"#d0ac82":p[4],kind===0);
    line(xx+ww*.51,yy+2,xx+ww*.51,yy+8,p[3],.67);}
  }
  for(let k=0;k<a*.27;k++){let xx=x+rnd()*a,yy=y+rnd()*b;line(xx,yy,xx+1.8+rnd()*2,yy,p[4],.42);}
 }
 function palm(x,y,s,col){c.save();c.translate(x,y);c.scale(s,s);poly([[-2,0],[2,0],[7,-48],[5,-72],[2,-71],[3,-48]],col);
  for(let n=0;n<11;n++){let a=n*.58-2.95,dx=36*Math.sin(a),dy=-17*Math.cos(a);c.strokeStyle=col;c.lineWidth=1.2;c.beginPath();c.moveTo(4,-70);c.quadraticCurveTo(4+dx*.48,-87+dy,4+dx,-60+dy);c.stroke();
   for(let t=.12;t<1;t+=.11){let px=4+dx*t,py=-70+dy*t-27*t*(1-t)+9*t*t;poly([[px,py],[px+dx*.13,py+5+t*5],[px+dx*.045,py+1]],col);}}
  c.restore();}
 if(index!==8){
  for(let i=-1,x=-20;x<w+30;i++){let a=10+rnd()*22,b=16+rnd()*33;block(x,294+rnd()*5,a,b,p[3],false,i%7===0?1:3);x+=a+1;}
  for(let x=-28,n=0;x<w+50;n++){let a=22+rnd()*45,b=24+rnd()*52+(index===3?15:0);const kind=n%9===2?0:n%13===4?1:n%5===2?2:3;block(x,349+rnd()*10,a,b,night?p[4]:[p[1],p[3],"#c29c84"][n%3],true,kind);x+=a+2+rnd()*9;}
 }
 // Distant civic masonry and timber-fronted neighbourhoods sit above the nearer roofline.
 if([1,3,4,5,7].includes(index)){
  for(let n=0;n<4;n++){
   const x=w*(.06+n*.298),y=night?202:212+(n%2)*12,ww=25+n%2*6,col=night?"#51485f":p[3];
   rect(x-ww*.79,y+47,ww*2.52,61,col);
   for(let k=0;k<5;k++){let xx=x-ww*.67+k*ww*.46;opening(xx,y+57,ww*.26,18,p[4],true);line(xx-1,y+55,xx-1,y+79,p[2],.7);}
   rect(x,y+9,ww,45,col);rect(x-2,y+25,ww+4,3,p[2]);rect(x-2,y+43,ww+4,2,p[2]);
   if(n%2===0){ellipse(x+ww*.5,y+9,ww*.59,ww*.64,col);rect(x-2,y+8,ww+4,3,col);line(x+ww*.5,y-ww*.3,x+ww*.5,y-ww*.62,p[4],1.2);}
   else{poly([[x-3,y+9],[x+ww*.5,y-19],[x+ww+3,y+9]],col);ellipse(x+ww*.5,y+17,4,4,p[2]);line(x+ww*.5,y+17,x+ww*.5+2,y+15,p[4],.9);}
   for(let k=0;k<3;k++)opening(x+3+k*ww*.29,y+33,ww*.16,7,p[4],true);
  }
 }
 if(index===0){for(let x=-15;x<w+80;x+=122){c.strokeStyle=p[4];c.lineWidth=9;c.beginPath();c.moveTo(x,384);c.lineTo(x,261);c.bezierCurveTo(x+2,226,x+43,220,x+61,198);c.bezierCurveTo(x+82,221,x+119,226,x+122,261);c.stroke();rect(x-7,264,14,132,p[4]);}}
 if(index===2||index===6){for(let x=-22;x<w+32;x+=21+rnd()*25){let y=355+rnd()*12;rect(x,y-25,4,33,p[4]);for(let k=0;k<13;k++)ellipse(x+(rnd()-.5)*38,y-26-rnd()*21,5+rnd()*7,4+rnd()*6,[p[4],p[3],"#798268"][k%3]);}}
 if(index===5){for(let k=0;k<w*.43;k++){let x=rnd()*w,y=70+rnd()*287;line(x,y,x-4,y+12,"#b0c1be",.7);}}
 if(index===7){for(let x=0;x<w;x+=135){rect(x,281,4,83,p[4]);line(x,282,x+135,282,p[4],2);}rect(0,350,w,13,p[3]);for(let x=0;x<w;x+=41)rect(x,356,15,1,p[2]);}
 if(index===8){hills(292,46,p[4]);rect(0,290,w,93,"#92a39f");for(let k=0;k<w*2.2;k++){let x=rnd()*w,y=291+rnd()*90;line(x,y,x+3+rnd()*19,y,p[k%3+1],.7);}
  for(let side of [0,1]){let x=side?w*.89:0;poly([[x,280],[x+w*.065,253],[x+w*.15,284],[x+w*.18,296],[x,303]],p[4]);palm(x+w*.06,282,.62,p[4]);}}
 if([1,2,3,4,6].includes(index))for(let x=38;x<w;x+=108+rnd()*137)palm(x,359,.49+rnd()*.31,p[4]);
 for(let k=0;k<w*11;k++){let x=rnd()*w,y=rnd()*374;c.fillStyle=k%2?"#fff6db17":"#47394a12";c.fillRect(x,y,.55+rnd(),.55);}
 const bottom=c.createLinearGradient(0,340,0,h);bottom.addColorStop(0,"#27483f00");bottom.addColorStop(1,index===8?"#1d3437":"#27483f");c.fillStyle=bottom;c.fillRect(0,340,w,h-340);
 const vignette=c.createLinearGradient(0,0,w,0);vignette.addColorStop(0,"#142d32a6");vignette.addColorStop(.38,"#172f322b");vignette.addColorStop(.82,"#20333100");vignette.addColorStop(1,"#23353145");c.fillStyle=vignette;c.fillRect(0,0,w,h);
}
const vistaLayers=Array.from(document.querySelectorAll("#vista canvas"));
function updateVista(pos){
 const lo=Math.floor(pos),hi=Math.ceil(pos);
 for(const i of new Set([lo,hi])){
  const cv=vistaLayers[i%2],key=[i,innerWidth,innerHeight,devicePixelRatio].join("/");
  if(cv.dataset.key!==key){inkPanorama(cv,i);cv.dataset.key=key;}
  cv.style.zIndex=i===hi?"1":"0";cv.style.opacity=i===hi&&lo!==hi?String(pos-lo):"1";
 }
 if(lo===hi)vistaLayers[1-lo%2].style.opacity="0";
 document.querySelector("#vista").style.transform="translateX("+(-rot*1.85-backgroundView.x*.35)+"%)";
}
