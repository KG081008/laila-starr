// Each assembly has a fixed base and a movable part in the same local coordinates.
const miniatureActions = ["Turn the archive carousel","Roll the ward trolley","Draw water from the well","Raise the laundry line","Turn the lantern wheel","Ring the temple bell","Open the keepsake chest","Send the baggage cart","Launch the fishing boat"];
function miniature(j,unit){
 const floor=["#9a6e58","#789891","#877955","#996f60","#8a6269","#86756b","#a87e63","#889990","#778b81"][j];
 const body=["#a06d69","#a4bbb0","#ac8f61","#bf8270","#925d68","#b88a69","#b99878","#96aba4","#8e9d8d"][j];
 const dark="#435b58", brass="#dbad61", light="#ecd8aa", roof="#9b5748";
 function place(x,z,angle,build){
  const base=unit(x,z),g=grp(base);g.rotation.y=angle;build(g);batch(g);return base;
 }
 function plinth(g,w,d){
  box(g,0,.09,0,w,.18,d,floor);
  box(g,0,.19,0,w-.12,.05,d-.12,light);
 }
 function pier(g,x,z,h){
  box(g,x,.3,z,.36,.24,.36,light);
  box(g,x,h/2+.24,z,.23,h,.23,body);
  box(g,x,h+.21,z,.37,.14,.37,light);
 }
 function bay(g,w,d,h){
  plinth(g,w+.4,d+.35);
  for(const x of [-w/2,w/2])for(const z of [-d/2,d/2])pier(g,x,z,h);
  box(g,0,h+.32,0,w+.65,.22,d+.53,body);
  box(g,0,h+.49,0,w+.48,.13,d+.42,light);
 }
 function shelf(g,x){
  for(let y of [.48,1.05,1.58]){
   box(g,x,y,-.4,.99,.08,.58,wood);
   for(let n=0;n<5;n++)box(g,x-.36+n*.17,y+.21,-.4,.13,.34+.07*Math.sin(n),.39,[terr,pine,gold,plum][n%4]);
  }
 }
 function rowhouse(g,w,h){
  plinth(g,w+.35,1.57);box(g,0,h/2+.2,0,w,h,1.3,body);
  for(let y=.78;y<h+.15;y+=.78){
   for(let x=-w/2+.37;x<w/2;x+=.72){
    box(g,x,y,.661,.43,.47,.045,dark);box(g,x,y,.699,.04,.49,.04,light);
   }
   box(g,0,y-.29,.83,w+.17,.12,.54,light);
   beam(g,-w/2,y+.03,1.06,w/2,y+.03,1.06,.045,roof);
   for(let x=-w/2;x<=w/2;x+=.34)beam(g,x,y-.22,1.06,x,y+.03,1.06,.035,roof);
   for(let z of [-.35,.3])box(g,w/2+.015,y,z,.055,.47,.37,dark);
  }
  box(g,0,h+.28,0,w+.27,.15,1.53,light);
 }
 function planter(g,x,z){
  cone(g,x,.46,z,.34,.63,roof,8,.46);
  for(let k=0;k<8;k++){let a=k*2.4;let leaf=stone(g,x+.27*Math.cos(a),.94+.18*Math.sin(k),z+.27*Math.sin(a),.35,[pine,sage,dark][k%3]);leaf.rotation.y=a;leaf.rotation.z=Math.cos(a)*.48;}
 }
 const sets=[
  g=>{bay(g,2.8,1.5,1.92);shelf(g,-.69);shelf(g,.69);},
  g=>{bay(g,2.9,1.5,1.95);for(let x of [-.8,.78]){box(g,x,.67,.03,.83,.19,1.35,light);box(g,x,.81,-.43,.66,.16,.3,body);for(let z of [-.47,.5])box(g,x,.41,z,.67,.42,.09,dark);}},
  g=>{plinth(g,2.55,1.55);for(let x of [-.93,.93])for(let z of [-.51,.51])pier(g,x,z,1.42);
  for(let k=0;k<7;k++)box(g,-1.08+k*.36,1.76,0,.12,.14,1.72,wood);for(let k=0;k<9;k++){let a=k*2.4;stone(g,Math.cos(a)*1.09,1.96+.19*Math.sin(k),Math.sin(a)*.8,.49,[pine,sage,dark][k%3]);}planter(g,-.8,.35);planter(g,.68,-.39);},
  g=>rowhouse(g,2.7,2.48),
  g=>{bay(g,2.75,1.62,1.72);box(g,0,.76,.18,2.52,.2,.75,wood);for(let n=0;n<11;n++){let a=n*2.4;cone(g,Math.sin(a)*1.02,.99+Math.floor(n/6)*.12,.17+Math.cos(a)*.29,.13,.32,[gold,terr,plum][n%3],8,.16);}},
  g=>{plinth(g,2.85,2.15);for(let n=0;n<4;n++)box(g,0,.33+.17*n,0,2.6-.34*n,.19,1.92-.22*n,body);for(let x of [-.65,.65])pier(g,x,0,1.44);for(let n=0;n<4;n++)cone(g,0,1.95+n*.22,0,1.55-.3*n,.28,roof,4,1.17-.28*n).rotation.y=Math.PI/4;},
  g=>{plinth(g,2.8,1.95);box(g,0,1,-.87,2.7,1.6,.15,body);box(g,-1.29,1,0,.15,1.6,1.85,body);shelf(g,-.53);box(g,.7,.63,.35,.83,.13,.8,wood);planter(g,.62,-.4);},
  g=>{bay(g,3.05,1.65,2.05);for(const z of [-.54,.54]){box(g,0,.65,z,2.55,.12,.38,wood);for(let x of [-.96,.96])box(g,x,.43,z,.13,.34,.28,dark);}box(g,0,1.78,-.45,1.65,.46,.16,dark);for(let k=0;k<6;k++)box(g,-.61+k*.24,1.8,-.35,.13,.08,.05,brass);},
  g=>{for(let k=0;k<9;k++)box(g,-1.28+k*.32,.59,0,.3,.12,1.48,wood);for(let x of [-1.26,0,1.26])for(let z of [-.6,.6])cone(g,x,.48,z,.095,.97,dark,7,.1);for(let x of [-.75,.12])box(g,x,.98,-.12,.61,.62,.6,body);}
 ];
 place(-3.85,-2.58,.29,sets[j]);
 // A second building or planting extends the setting around the right-hand edge.
 place(5.25,-2.78,-.52,g=>{
  if(j===2){
   for(let k=0;k<3;k++){
    const x=(k-1)*.74,z=(k%2)*.62,h=1.4+k*.28;
    beam(g,x,.05,z,x-.1,h,z,.16,wood);
    for(let n=0;n<7;n++){
     let a=n*2.4,bx=x+Math.cos(a)*.49,bz=z+Math.sin(a)*.44;
     beam(g,x-.1,h-.42,z,bx,h+.21,bz,.07,wood);
     let crown=stone(g,bx,h+.28+Math.sin(n)*.15,bz,.55,[pine,sage,"#698653"][n%3]);crown.rotation.y=a;
     if(n%2===0)stone(g,bx,h+.02,bz+.22,.15,gold);
    }
   }
  }else if(j===8){
   for(let k=0;k<7;k++){let a=k*2.39;stone(g,.82*Math.cos(a),.3+.24*Math.sin(k),.66*Math.sin(a),.75,floor);}
   for(let x of [-.7,.7]){beam(g,x,.19,0,x+.15,1.75,0,.17,wood);for(let n=0;n<6;n++){let a=n*1.05;beam(g,x+.15,1.74,0,x+.15+Math.cos(a)*.85,1.39,Math.sin(a)*.7,.12,pine);}}
  }else if(j===3||j===1){rowhouse(g,1.65,j===3?2.85:1.71);}
  else{bay(g,1.75,1.21,1.51);if(j===0||j===6)shelf(g,0);else planter(g,.16,-.13);}
 });
 const propBase=unit(j===2?.64:-3.05,j===2?2.32:.38),fixed=grp(propBase),moving=grp(propBase);
 propBase.userData.mechanism=true;
 function wheel(g,x,y,z,r){
  const hoop=mesh(g,new T.TorusGeometry(r,.07,6,20),brass,x,y,z);
  for(let k=0;k<4;k++){let a=k*Math.PI/4;beam(g,x-r*Math.cos(a),y-r*Math.sin(a),z,x+r*Math.cos(a),y+r*Math.sin(a),z,.07,wood);}
  return hoop;
 }
 if(j===0||j===4){
  cone(fixed,0,.47,0,.52,.92,wood,8,.26);moving.position.y=.93;
  for(let n=0;n<6;n++){let a=n*Math.PI/3,x=Math.cos(a)*.78,z=Math.sin(a)*.78;beam(moving,0,.66,0,x,.66,z,.07,brass);box(moving,x,.33,z,.38,.49,.33,j===0?body:[gold,terr,pink][n%3]);}
  cone(moving,0,.76,0,.33,.24,brass,8);
 }else if(j===1||j===7){
  for(let x of [-.56,.56])for(let z of [-.35,.35])stone(moving,x,.16,z,.17,dark);
  box(moving,0,.37,0,1.48,.18,.91,wood);
  for(let k=0;k<4;k++)box(moving,(k%2-.5)*.64,.63+Math.floor(k/2)*.35,0,.61,.34,.68,[body,terr,plum,light][k]);
  beam(moving,-.68,.43,0,-1,.99,0,.09,dark);
 }else if(j===2){
  for(let row=0;row<3;row++)for(let n=0;n<10;n++){let a=(n+row*.5)*Math.PI/5;let brick=box(fixed,.58*Math.sin(a),.14+row*.23,.58*Math.cos(a),.39,.23,.25,[body,light,floor][(n+row)%3]);brick.rotation.y=a;}
  for(let x of [-.76,.76])box(fixed,x,.98,0,.12,1.92,.13,wood);
  beam(fixed,-.85,1.83,0,.85,1.83,0,.13,wood);wheel(fixed,.74,1.53,.09,.32);
  cone(moving,0,.44,0,.21,.37,dark,10,.28);beam(moving,0,.62,0,0,1.88,0,.036,wood);
 }else if(j===3){
  for(let x of [-1.17,1.17])box(fixed,x,1.06,0,.11,2.1,.11,wood);
  beam(moving,-1.16,1.17,0,1.16,1.17,0,.046,dark);
  for(let k=0;k<4;k++){let cloth=box(moving,-.81+k*.53,.86,0,.44,.59,.05,[light,pink,body,sage][k]);cloth.rotation.y=.15*Math.sin(k);}
 }else if(j===5){
  for(let x of [-.76,.76])pier(fixed,x,0,1.83);
  beam(fixed,-.94,2.12,0,.94,2.12,0,.17,wood);moving.position.y=2.03;
  beam(moving,0,0,0,0,-.36,0,.07,dark);cone(moving,0,-.59,0,.4,.54,brass,12,.16);stone(moving,0,-.89,0,.12,wood);
 }else if(j===6){
  box(fixed,0,.46,0,1.54,.84,.95,wood);box(fixed,0,.91,0,1.31,.04,.76,dark);moving.position.set(0,.94,-.49);
  box(moving,0,.08,.49,1.63,.18,.99,body);for(let x of [-.54,.54])box(moving,x,.19,.49,.1,.045,.98,brass);
 }else{
  for(let k=0;k<5;k++){let x=(k-2)*.33;box(moving,x,.34,0,.35,.29,.72-.12*Math.abs(k-2),roof);}
  beam(moving,0,.38,0,0,1.89,0,.087,wood);
  form(moving,0,.72,0,[[.04,0],[.71,.04],[.06,1.04]],light,.045);
 }
 batch(fixed);batch(moving);
 let t=0,goal=0;
 return {root:propBase,activate(){goal=1-goal;},update(dt,time){
  t+=(goal-t)*(1-Math.exp(-dt*3.6));
  if(j===0||j===4)moving.rotation.y=t*Math.PI*1.8;
  if(j===1||j===7)moving.position.x=t*1.45;
  if(j===2||j===3)moving.position.y=t*(j===2?.72:.82);
  if(j===5)moving.rotation.z=Math.sin(t*Math.PI*4)*.5;
  if(j===6)moving.rotation.x=-t*1.25;
  if(j===8){moving.position.x=t*1.48;moving.rotation.z=.045*Math.sin(time*1.5);}
 }};
}
