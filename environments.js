// Small sets, in book coordinates. Every wall, balcony, book and frond has depth.
let printedSurface;
function applyPrintedSurface(m){
 if(!printedSurface){
  const tile=new T.TextureLoader().load(INK_GRAIN);tile.wrapS=tile.wrapT=T.RepeatWrapping;tile.colorSpace=T.SRGBColorSpace;
  printedSurface=paper.clone();printedSurface.map=tile;printedSurface.roughness=.94;
 }
 const geo=m.geometry,uv=[],p=geo.attributes.position,n=geo.attributes.normal;
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i),ax=Math.abs(n.getX(i)),ay=Math.abs(n.getY(i)),az=Math.abs(n.getZ(i));
  uv.push((ax>az&&ax>ay?z:x)*.95,(ay>ax&&ay>az?z:y)*.95);
 }
 geo.setAttribute("uv",new T.Float32BufferAttribute(uv,2));m.material=printedSurface;
}
function buildEnvironment(j,unit){
 const roots=[], targets=[], loops=[], meshes=[], owned=new Set();
 const ochre="#db9e55", limestone="#eed8a4", brass="#e8b758", indigo="#3b364e", jade="#34716a", vermilion="#be5040", rose="#d27779", teal="#57888a", teak="#784336", moss="#618046";
 let seed=5881+j*271;
 const rnd=()=>((seed=seed*16807%2147483647)-1)/2147483646;
 const swatches=new Map();
 function painted(g,key,x,y,z,w,h,d){
  if(!swatches.has(key)){
   const tex=new T.TextureLoader().load(SURFACE_SWATCHES[key]);tex.colorSpace=T.SRGBColorSpace;
   const m=new T.MeshStandardMaterial({map:tex,roughness:1});swatches.set(key,m);owned.add(tex);owned.add(m);
  }
  const m=mesh(g,cube,swatches.get(key),x,y,z);m.scale.set(w,h,d);return m;
 }
 function set(x,z,fn){
  const hinge=unit(x,z); roots.push(hinge);
  const model=grp(hinge);fn(model);finish(model);return model;
 }
 function finish(g){const m=batch(g);if(m){applyPrintedSurface(m);meshes.push(m);owned.add(m.geometry);m.userData.blockPrint=true;}return g;}
 function live(g,x,y,z,draw){const part=grp(g,x,y,z);draw(part);finish(part);return part;}
 function object(g,label,theme,effect){
  const key={label,theme,g,effect,active:false,value:0};g.userData.environmentKey=key;targets.push(key);
  return key;
 }
 function ell(g,x,y,z,rx,ry,rz,c){
  const m=mesh(g,new T.SphereGeometry(1,12,8),c,x,y,z);m.scale.set(rx,ry,rz);return m;
 }
 function rod(g,x,y,z,X,Y,Z,r,c){
  const a=new T.Vector3(x,y,z),b=new T.Vector3(X,Y,Z),m=cone(g,(x+X)/2,(y+Y)/2,(z+Z)/2,r,a.distanceTo(b),c,8,r*.85);
  m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),b.sub(a).normalize());return m;
 }
 function hoop(g,x,y,z,r,c,tube=.035){return mesh(g,new T.TorusGeometry(r,tube,6,24),c,x,y,z);}
 function molding(g,x,y,z,w,d,c){box(g,x,y,z,w,.075,d,c);box(g,x,y+.06,z,w-.065,.045,d-.055,limestone);}
 function column(g,x,z,h,c){cone(g,x,h*.5,z,.135,h,c,12,.108);for(const y of [.07,.21,h-.15,h-.045])cone(g,x,y,z,.18,.085,brass,12,.19);}
 function archway(g,x,z,w,h,c){
  const r=w*.5,spring=h-r,th=.16,p=[];
  for(let n=0;n<=24;n++){let a=n*Math.PI/24;p.push([(r+th)*Math.cos(a),spring+(r+th)*Math.sin(a)]);}
  for(let n=24;n>=0;n--){let a=n*Math.PI/24,rr=r-.045*Math.pow(Math.sin(n*Math.PI/4),2);p.push([rr*Math.cos(a),spring+rr*Math.sin(a)]);}
  form(g,x,0,z,p,c,.32);
  column(g,x-r-.075,z+.14,spring,c);column(g,x+r+.075,z+.14,spring,c);
  for(let n=1;n<12;n++){let a=n*Math.PI/12;ell(g,x+(r+.08)*Math.cos(a),spring+(r+.08)*Math.sin(a),z+.33,.048,.055,.025,brass);}
 }
 function leaf(g,x,y,z,len,w,angle,tilt,c){
  const l=form(g,x,y,z,[[0,0],[w*.52,len*.23],[w,len*.53],[w*.56,len*.79],[0,len],[-w*.62,len*.71],[-w*.84,len*.38]],c,.018);
  l.rotation.order="YXZ";l.rotation.y=angle;l.rotation.x=tilt;
  return l;
 }
 function bush(g,x,y,z,h,bloom=false){
  for(let n=0;n<10;n++){let a=n*2.4;leaf(g,x,y,z,h*(.67+.5*rnd()),h*.14,a,.51+rnd()*.74,[jade,moss,"#93a665"][n%3]);}
  if(bloom)for(let n=0;n<6;n++){let a=n*2.4;const xx=x+Math.cos(a)*h*.29,zz=z+Math.sin(a)*h*.28;
   for(let k=0;k<5;k++)ell(g,xx+.065*Math.cos(k*1.26),y+h*.68+.065*Math.sin(k*1.26),zz,.065,.07,.038,rose);
   ell(g,xx,y+h*.68,zz+.04,.036,.039,.035,brass);}
 }
 function palm(g,x,z,h){
  rod(g,x,0,z,x+.17,h*.55,z,.13,teak);rod(g,x+.17,h*.55,z,x+.1,h,z+.05,.11,teak);
  for(let n=0;n<10;n++){let a=n*2.4;const f=grp(g,x+.1,h,z+.05);f.rotation.y=a;
   rod(f,0,0,0,.53,.17,0,.033,moss);rod(f,.53,.17,0,1.12,-.13,0,.026,moss);
   for(let k=0;k<6;k++)for(let sign of [-1,1]){let u=k/6;leaf(f,.13+u*.91,.14*Math.sin(u*Math.PI),0,.31+.22*(1-u),.065,sign*1.57,1.91+.26*u,[moss,jade,"#78965e"][k%3]);}
  }
 }
 function sash(g,x,y,z,w,h,c){
  box(g,x,y,z,w+.12,h+.12,.12,limestone);box(g,x,y,z+.08,w,h,.075,c);
  if(j===1||j===3||j===4||j===6)painted(g,["", "ward","","shutter","nightWindow","","libraryGlass"][j],x,y,z+.109,w*.91,h*.92,.036);
  box(g,x,y,z+.13,.04,h,.055,teak);box(g,x,y,z+.13,w,.04,.055,teak);
 }
 function shelves(g,x,z,w,h){
  for(let n=0;n<4;n++){let y=.19+n*h/4;box(g,x,y,z,w,.085,.51,teak);
   for(let k=0;k<9;k++){let hh=h*(.12+rnd()*.085),xx=x-w*.43+k*w*.106;
    box(g,xx,y+hh*.5+.04,z,w*.083,hh,.35,[jade,ochre,indigo,vermilion,rose][k%5]).rotation.z=(rnd()-.5)*.1;
    box(g,xx,y+.14,z+.18,w*.062,.035,.02,brass);}}
  for(let sign of [-1,1])box(g,x+sign*w*.5,h*.5,z,.11,h,.56,teak);
  molding(g,x,h+.03,z,w+.21,.69,teak);painted(g,"fret",x,h+.08,z+.35,w*.98,.13,.065);
 }
 function building(g,x,z,w,d,h,c,lit=false){
  const b=grp(g,x,0,z);box(b,0,h/2,0,w,h,d,c);molding(b,0,h+.04,0,w+.15,d+.16,teak);
  const rows=Math.max(1,Math.floor(h/.75)),cols=Math.max(2,Math.floor(w/.52));
  for(let row=0;row<rows;row++)for(let n=0;n<cols;n++)sash(b,(n+.5)*w/cols-w/2,(row+.55)*h/rows,d/2+.01,w/cols*.52,h/rows*.48,lit&&rnd()>.32?brass:indigo);
  for(let row=0;row<rows;row++)box(b,w/2+.015,(row+.55)*h/rows,0,.035,.32,d*.52,indigo);
  return b;
 }
 function city(g,night=false){for(let n=0;n<8;n++){let w=1.08+rnd()*.52;building(g,-6.2+n*1.71,-.26-rnd()*.5,w,.63+rnd()*.39,.9+rnd()*1.17,[rose,"#bf9277","#8b8792","#b4a483"][n%4],night);}}
 function chair(g,x,z,c){box(g,x,.48,z,.49,.09,.47,c);box(g,x,.78,z-.2,.49,.57,.09,c);for(let a of [-.18,.18])for(let b of [-.16,.16])rod(g,x+a,.06,z+b,x+a,.48,z+b,.035,teak);}
 function tiled(g,w,d,c){box(g,0,.03,0,w,.065,d,c);for(let x=-w/2+.29;x<w/2;x+=.58)for(let z=-d/2+.29;z<d/2;z+=.58){let a=box(g,x,.074,z,.17,.015,.17,ochre);a.rotation.y=Math.PI/4;}}
 function dial(g,x,y,z,r){ell(g,x,y,z,r,r,.095,limestone);hoop(g,x,y,z+.09,r,brass);for(let n=0;n<12;n++){let a=n*Math.PI/6;ell(g,x+r*.84*Math.sin(a),y+r*.84*Math.cos(a),z+.101,.021,.028,.015,teak);}beam(g,x,y,z+.12,x+r*.46,y+r*.24,z+.12,.042,teak);beam(g,x,y,z+.13,x,y+r*.66,z+.13,.035,teak);}
 function light(g,x,y,z,color,power){let l=new T.PointLight(color,power,5,1.7);l.position.set(x,y,z);g.add(l);return l;}
 function volume(g,x,y,z,w,h,d,c){return live(g,x,y,z,p=>box(p,0,0,0,w,h,d,c));}
 function interactive(g,label,theme,x,y,z,draw,animate){let m=live(g,x,y,z,draw);return object(m,label,theme,(v,t)=>animate?.(m,v,t));}
 function swing(m,v){m.rotation.y=-v*1.15;}
 function sun(g,x,y,z,c,moon=false){
  const m=live(g,x,y,z,p=>ell(p,0,0,0,.49,.49,.43,c));const k=object(m,moon?"Moon":"Sun",moon?"Borrowed light · a shared evening":"A horizon that keeps time",(v,t)=>{m.position.y=y+.07*Math.sin(t*.1)-(moon?.1:.64)*v;});return k;
 }
 function water(g,w,d,sea){
  const geom=new T.PlaneGeometry(w,d,sea?32:14,sea?10:6);geom.rotateX(-Math.PI/2);
  const material=new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.3,metalness:.18,side:T.DoubleSide});
  const xyz=geom.attributes.position,colors=[],tint=new T.Color(),near=new T.Color(sea?"#80b9a8":"#91acaa"),far=new T.Color(sea?"#447c88":"#516d72");
  for(let k=0;k<xyz.count;k++){let u=xyz.getZ(k)/d+.5;tint.copy(far).lerp(near,Math.max(0,Math.min(1,u+.095*Math.sin(xyz.getX(k)*3.4+u*7))));colors.push(tint.r,tint.g,tint.b);}
  geom.setAttribute("color",new T.Float32BufferAttribute(colors,3));
  const m=mesh(g,geom,material,0,.11,0);m.userData.dynamicWater=true;owned.add(geom);const pos=geom.attributes.position;
  const reflect=reflectedSurface(material,m,owned);if(reflect)loops.push(reflect);
  let ripple=-10;const contact=new T.Vector3();const k=object(m,sea?"Tidal water":"Rain pool",sea?"A wave passes and the sea continues":"One touch leaves widening circles",null);k.trigger=t=>{ripple=t;if(k.hit)contact.copy(m.worldToLocal(k.hit.clone()));};
  loops.push(t=>{for(let n=0;n<pos.count;n++){let x=pos.getX(n),z=pos.getZ(n),r=Math.hypot(x-contact.x,z-contact.z),age=t-ripple;
   pos.setY(n,(sea?.063:.014)*Math.sin(x*2+z*3+t*1.6)+.095*Math.exp(-((r-age*1.9)**2)*4)*Math.exp(-Math.max(age,0)*.9));}
   pos.needsUpdate=true;geom.computeVertexNormals();});
  return m;
 }
 // Independent scenery assemblies. Side aisles and courtyards have exposed interiors.
 if(j===0){
  set(0,-3.84,g=>{
   for(let x of [-2.06,2.06]){archway(g,x,-.44,2.31,2.86,vermilion);arch(g,x,.07,-.5,2.13,2.72,ochre);painted(g,"libraryGlass",x,1.03,-.42,1.89,1.81,.085);painted(g,"stars",x,2.27,-.43,1.48,.54,.065);
    for(let k=-2;k<=2;k++)rod(g,x+k*.34,.12,-.39,x+k*.34,2.18,-.39,.03,brass);}
   const vault=live(g,0,2.64,-.75,p=>{for(let n=0;n<36;n++){let a=n*2.4;ell(p,Math.cos(a)*(1+n*.094),Math.sin(a)*.46,Math.sin(a)*(1+n*.028),.034,.034,.032,brass);}});
   loops.push(t=>vault.rotation.y=t*.035);
   interactive(g,"Armillary sphere","The heavens measured",.08,1.22,.45,p=>{column(p,0,0,.39,teak);for(let k=0;k<3;k++){let m=hoop(p,0,.74,0,.53,brass);m.rotation.y=k*.96;m.rotation.z=k*.47;}ell(p,0,.74,0,.15,.15,.15,teal);},(m,v,t)=>m.rotation.y=t*.22+v);
   interactive(g,"Desk lamp","The light by which a life is read",3.16,.14,1,p=>{column(p,0,0,.61,brass);cone(p,0,.77,0,.35,.27,ochre,16,.11);light(p,0,.73,.18,0xffbf65,2);});
  });
  for(let side of [-1,1])set(side*5.32,-2.73,g=>{g.rotation.y=side*-.35;shelves(g,0,-.32,2.52,2.43);archway(g,0,.56,2.46,2.65,rose);});
  set(-1.18,-2.42,g=>{
   const leafBook=grp(g,-.45,.08,0);box(leafBook,.22,.06,0,.45,.12,.7,limestone);const cover=live(leafBook,0,.15,0,p=>box(p,.22,0,0,.46,.055,.72,jade));
   object(leafBook,"Bound ledger","A life indexed by the office",(v)=>{leafBook.position.z=v*.48;cover.rotation.z=v*2.5;});
   interactive(g,"Paper scroll","An order can outlive its author",.66,.19,.02,p=>{box(p,0,0,0,.58,.04,.52,limestone);for(let x of [-.32,.32])cone(p,x,0,0,.09,.64,ochre,12,.09).rotation.x=Math.PI/2;},(m,v)=>m.scale.x=1+v);
   interactive(g,"File drawer","A person reduced to a file",-.06,.38,-.71,p=>{box(p,0,0,0,.78,.54,.68,teak);painted(p,"drawer",0,0,.365,.74,.49,.075);box(p,0,0,.42,.24,.08,.05,brass);},(m,v)=>m.position.z=-.71+v*.68);
  });
 }else if(j===1||j===3||j===4){
  const night=j===4;set(0,-4,g=>city(g,night));
  set(4.93,-3.41,g=>{building(g,0,0,.98,.85,2.52,night?indigo:ochre,night);cone(g,0,2.86,0,.73,.52,vermilion,4);
   interactive(g,"Clock tower","Time measured in public",0,2.05,.52,p=>dial(p,0,0,0,.32));});
  if(j===1){
   set(-.38,-3.42,g=>{for(let side of [-1,1])building(g,side*1.31,-.14,1.32,1.03,1.9,"#b5ae8c");building(g,0,0,1.39,1.28,2.91,"#cfb899");
    painted(g,"ward",0,1.8,.68,.72,.98,.09);for(let x of [-.45,0,.45])box(g,x,2.36,.69,.086,1.28,.16,limestone);
    interactive(g,"Red cross","Care in a vulnerable body",0,2.51,.81,p=>{box(p,0,0,0,.65,.17,.12,vermilion);box(p,0,0,.01,.17,.65,.13,vermilion);});
    interactive(g,"Ward window","Birth observed from outside",1.22,1.21,.47,p=>sash(p,0,0,0,.66,.49,jade),swing);
    interactive(g,"Ward entrance","Two lives cross a threshold",0,0,.89,p=>archway(p,0,0,1.11,1.44,teal));sun(g,-2.23,2.77,-.81,brass);
   });set(-5.83,-3,g=>{palm(g,0,0,2.67);bush(g,0,.02,.61,.7,true);});
  }else if(j===3){
   for(let side of [-1,1])set(side*3.32,-2.98,g=>{g.rotation.y=side*-.21;const b=building(g,0,0,1.82,1.25,2.42,side<0?"#c58c71":"#c99886");
    cone(b,.41,2.78,-.15,.36,.57,indigo,12,.36);rod(b,-.84,0,.71,-.84,2.49,.71,.047,teal);
    interactive(g,"Shutter","Privacy above the street",-.37,1.62,.72,p=>{box(p,.26,0,0,.51,.59,.06,jade);for(let k=0;k<5;k++)box(p,.26,-.22+k*.1,.042,.44,.032,.026,limestone);},swing);
    interactive(g,"Balcony","Neighbours within earshot",0,.82,.81,p=>{box(p,0,0,0,1.6,.1,.55,limestone);for(let k=0;k<9;k++)box(p,-.72+k*.18,.2,.25,.04,.39,.04,teak);beam(p,-.8,.4,.25,.8,.4,.25,.06,teak);});
    interactive(g,"Laundry","Lives made visible",0,1.59,1.05,p=>{for(let k=0;k<4;k++)painted(p,"cloth",-.6+k*.39,0,0,.29,.42,.042);},(m,v,t)=>m.rotation.x=.08*Math.sin(t)+v*.2);
   });
   set(-.65,-3,g=>{interactive(g,"Bicycle","The street at human speed",0,.33,.5,p=>{for(let x of [-.44,.44])hoop(p,x,0,0,.31,indigo);for(let x of [-.44,.44])beam(p,x,0,0,0,.39,0,.055,jade);beam(p,.44,0,0,.31,.55,0,.054,teak);});});
  }else{
   set(-1.9,-2.95,g=>{tiled(g,4.5,1.78,rose);for(let k=0;k<12;k++)column(g,-2.08+k*.38,-.75,.56,ochre);
    interactive(g,"Banquet table","A shared interval",0,.59,0,p=>{painted(p,"banquet",0,0,0,2.13,.19,.84);for(let x of [-.82,.82])box(p,x,-.28,0,.12,.58,.47,teak);for(let k=0;k<4;k++){cone(p,-.76+k*.5,.1,0,.18,.04,limestone,12,.2);ell(p,-.7+k*.5,.21,-.24,.072,.115,.072,teal);}});
    interactive(g,"Empty chair","The shape of an absence",1.55,0,.32,p=>chair(p,0,0,teak));
    interactive(g,"Candle","A finite flame",-.7,.76,.12,p=>{cone(p,0,.16,0,.078,.32,limestone,10,.08);ell(p,0,.41,0,.09,.16,.09,brass);light(p,0,.44,0,0xffb457,1.4);},(m,v,t)=>m.scale.y=(1-.93*v)*(1+.034*Math.sin(t*7)));
    for(let n=0;n<19;n++){let x=-2.22+n*.25,y=1.78+.25*x*x;rod(g,x,y,0,x+.25,1.78+.25*(x+.25)**2,0,.019,teak);ell(g,x,y-.08,0,.066,.095,.066,brass);}
    sun(g,3.42,3.13,-1,limestone,true);
   });
  }
 }else if(j===2){
  for(let side of [-1,1])set(side*4.3,-3.46,g=>{
   rod(g,0,0,0,.12,1.44,0,.31,teak);
   for(let k=0;k<8;k++){let a=k*2.4,r=.76+rnd()*.6,xx=Math.cos(a)*r,zz=Math.sin(a)*r,h=1.84+rnd()*.76;
    rod(g,.12,1.02,0,xx,h,zz,.12,teak);
    const b=live(g,xx,h,zz,p=>{for(let n=0;n<14;n++){let a=n*2.4;leaf(p,.35*Math.cos(a),.1*Math.sin(a),.35*Math.sin(a),.64+rnd()*.3,.15,a,1.58+rnd(),[moss,jade,"#a5ac5f","#55835f"][n%4]);}});
    loops.push(t=>b.rotation.z=.045*Math.sin(t*.84+k));
    if(k%2===0)interactive(g,"Ripe mango","Ripeness has a season",xx,h-.16,zz+.18,p=>ell(p,0,0,0,.14,.23,.14,ochre),(m,v,t)=>{let phase=(t+k*19)%43;m.position.y=(h-.16)*(1-Math.max(v,phase>40?Math.min(1,(phase-40)*1.9):0))+.13;});
   }
  });
  set(0,-3.82,g=>{for(let k=-4;k<=4;k++){painted(g,"lattice",k*.86,.53,-.25,.73,.91,.16);archway(g,k*.86,-.24,.65,1.07,vermilion);molding(g,k*.86,1.35,-.12,.88,.46,rose);}
   interactive(g,"Hibiscus","Flowering and passing",-.86,.02,1.31,p=>bush(p,0,0,0,.89,true),(m,v)=>m.scale.set(1+v*.4,1+v*.23,1+v*.4));
   interactive(g,"Seedling","A life still dependent",.71,.02,1.4,p=>bush(p,0,0,0,.54));
   interactive(g,"Fallen leaf","Decay returns to the soil",1.64,.14,1.31,p=>leaf(p,0,0,0,.71,.17,.68,1.5,ochre));
   interactive(g,"Picking ladder","Who can reach the harvest?",-2.11,0,.72,p=>{for(let x of [-.24,.24])rod(p,x,0,.4,x,1.93,-.12,.064,teak);for(let k=0;k<7;k++)beam(p,-.24,.19+k*.25,.35-k*.065,.24,.19+k*.25,.35-k*.065,.055,ochre);});
   const bug=live(g,0,1,0,p=>{ell(p,-.09,0,0,.11,.08,.036,brass);ell(p,.09,0,0,.11,.08,.036,vermilion);});loops.push(t=>bug.position.set(Math.cos(t*.57)*1.6,1+.28*Math.sin(t),.6+.56*Math.sin(t*.57)));
  });
 }else if(j===5){
  set(0,-3.72,g=>{for(let x of [-2.52,0,2.52]){
   const hall=grp(g,x,0,-.19);for(let a of [-.92,.92])for(let b of [-.42,.5])column(hall,a,b,1.54,vermilion);
   box(hall,0,.85,-.57,1.99,1.67,.13,teak);sash(hall,0,.88,-.44,.95,.88,ochre);painted(hall,"altar",0,.87,-.25,.89,.89,.11);
   for(let tier=0;tier<2;tier++){let y=1.55+tier*.56,w=1.31-tier*.26;for(let k=-10;k<=10;k++){
    let xx=k*w/10,edge=Math.pow(Math.abs(k)/10,3)*.21;rod(hall,xx,y+edge,.84,xx,y+.53,-.05,.086,jade);rod(hall,xx,y+.53,-.05,xx,y+edge,-.81,.086,teal);}
    for(let n=0;n<3;n++){let e= n-1,roofPanel=painted(hall,"templeTile",e*w*.63,y+.28+.12*Math.abs(e),.39,w*.64,.1,.97);roofPanel.rotation.x=.54;roofPanel.rotation.z=e*.12;}
    rod(hall,-w,y+.55,-.05,w,y+.55,-.05,.085,brass);}
   }
   interactive(g,"Temple threshold","Entering a place of mourning",0,0,.62,p=>archway(p,0,0,1.38,1.63,teak));
   interactive(g,"Lantern","Care for the living and the dead",1.05,1.38,.8,p=>{ell(p,0,0,0,.23,.3,.23,vermilion);for(let y of [-.23,.23])cone(p,0,y,0,.16,.07,brass,12,.16);rod(p,0,-.23,0,0,-.45,0,.025,ochre);light(p,0,0,.19,0xff963f,1.8);},(m,v,t)=>{m.rotation.z=.08*Math.sin(t);m.scale.setScalar(1+.28*v);});
   interactive(g,"Incense burner","Memory takes a physical form",-.83,.12,1.13,p=>{cone(p,0,.22,0,.22,.33,brass,12,.46);for(let k=0;k<5;k++)rod(p,.08*k-.16,.39,0,.11*k-.22,.89,0,.019,teak);});
   const smoke=live(g,-.83,.8,1.13,p=>{for(let k=0;k<7;k++)ell(p,.055*Math.sin(k),k*.11,0,.062+k*.009,.09,.05,"#b9afa6");});loops.push(t=>{smoke.scale.y=.55+.62*(targets.find(k=>k.label==="Incense burner").value)+.13*Math.sin(t);smoke.rotation.z=.1*Math.sin(t*.6);});
   interactive(g,"Offering bowl","A gesture of remembrance",1.78,.16,.95,p=>cone(p,0,.11,0,.2,.22,ochre,14,.38));
  });
  set(-3.98,-2.62,g=>water(g,2.15,1.13,false));
 }else if(j===6){
  set(.04,-3.23,g=>{tiled(g,7.6,2.17,"#bb8471");box(g,0,1.43,-1.02,7.5,2.84,.23,"#c79072");box(g,-3.71,1.36,-.03,.19,2.69,2.06,ochre);molding(g,0,2.86,-.62,7.65,1.04,teak);
   archway(g,-2.52,-.32,1.52,2.38,vermilion);shelves(g,2.74,-.61,1.55,2.45);
   interactive(g,"Curtain","What a house holds back",-2.94,.13,-.15,p=>{for(let k=0;k<6;k++)painted(p,"curtain",k*.103,1.01,.04*Math.cos(k),.124,2.02,.073).rotation.y=.15*Math.sin(k);},(m,v,t)=>{m.scale.x=1-.76*v;m.rotation.z=.014*Math.sin(t);});
   interactive(g,"Green shutter","The boundary of home",-.64,1.65,-.71,p=>{sash(p,.42,0,0,.84,.91,jade);},swing);
   interactive(g,"Family portrait","The work of remembering",1.28,1.78,-.74,p=>{sash(p,0,0,0,.52,.63,ochre);painted(p,"photo",0,0,.16,.52,.63,.06);},(m,v)=>m.position.z=-.74+v*.86);
   interactive(g,"Family album","An order chosen afterward",.23,.64,.52,p=>box(p,.26,0,0,.53,.065,.47,vermilion),(m,v)=>m.rotation.z=v*2.55);
   interactive(g,"Tea table","Everyday intimacy",.29,0,.49,p=>{box(p,0,.56,0,1.07,.12,.68,teak);for(let x of [-.39,.39])column(p,x,0,.52,teak);cone(p,-.23,.73,0,.083,.17,limestone,12,.12);});
   box(g,-.88,.4,-.13,1.78,.45,.63,jade);painted(g,"sofa",-.88,.81,-.41,1.78,.54,.16);painted(g,"carpet",-.89,.10,.54,2.03,.04,.72);bush(g,3.45,.09,.54,.82);
  });
 }else if(j===7){
  set(0,-3.7,g=>{
   for(let x of [-5.8,-3.9,-2,0,2,3.9,5.8]){column(g,x,-.13,1.54,teal);for(let s of [-1,1]){const v=[];for(let k=0;k<=10;k++){let u=k/10;v.push([s*u*.96,1.51+.88*Math.sin(u*1.5)]);}for(let k=10;k>=0;k--){let u=k/10;v.push([s*u*.96,1.66+.88*Math.sin(u*1.5)]);}form(g,x,0,-.49,v,ochre,.74);}}
   for(let k=0;k<13;k++){let x=-5.95+k;box(g,x,1.21,-.68,.053,2.41,.08,teal);}beam(g,-6,1.28,-.68,6,1.28,-.68,.055,teal);
   interactive(g,"Terminal glass","Seeing a place before leaving it",-.52,1.76,-.72,p=>{sash(p,0,0,0,.79,.61,"#94b7b4");});
   interactive(g,"Departure board","The future on a timetable",1.71,1.74,.37,p=>{box(p,0,0,0,1.49,.59,.16,indigo);for(let n=0;n<8;n++)for(let r=0;r<2;r++)box(p,-.6+n*.17,.13-r*.23,.1,.1,.033,.023,brass);},(m,v,t)=>m.rotation.y=.06*Math.sin(t*.74)+.23*v);
   interactive(g,"Empty seats","The place of someone gone",-2.88,.02,.43,p=>{for(let n=0;n<3;n++)chair(p,(n-1)*.63,0,jade);});
   interactive(g,"Travel case","What can be carried",.08,.27,.7,p=>{box(p,0,0,0,.74,.48,.36,teak);hoop(p,0,.28,0,.11,brass);},(m,v)=>m.rotation.x=-v*.95);
   interactive(g,"Taxiing aircraft","An irreversible departure",3.93,1.14,-1.19,p=>{ell(p,0,0,0,.73,.12,.13,limestone);form(p,.32,0,0,[[0,0],[.23,.32],[.33,0]],teal,.06);box(p,0,0,0,.25,.06,1.15,limestone);},(m,v,t)=>m.position.x=3.1+.9*Math.sin(t*.13)+v*.42);
   cone(g,5.85,1.04,-1.13,.21,2.08,teal,12,.27);cone(g,5.85,2.23,-1.13,.41,.36,indigo,8,.51);sun(g,-4.83,2.45,-1.2,ochre);
  });
 }else{
  set(0,-3.6,g=>{water(g,14.3,3.52,true);
   for(let k=0;k<13;k++){let h=.43+rnd()*.6;ell(g,-6.7+k*1.09,h*.13,-1.08-rnd()*.5,1.04,h,.62,["#8f8896","#ba8b92","#a39e99"][k%3]);}
   const dusk=sun(g,2.46,2.24,-1.47,ochre);dusk.label="Setting sun";dusk.theme="Acceptance at the horizon";
   interactive(g,"Shore rocks","Continuity through change",3.89,.14,.67,p=>{for(let k=0;k<6;k++){const r=ell(p,.58*Math.sin(k*2.4),.2,.36*Math.cos(k*2.4),.46,.24+rnd()*.28,.32,["#977e79","#8f7a86"][k%2]);r.rotation.z=.18*Math.sin(k);}});
   interactive(g,"Coastal flowers","Life beside loss",-2.78,.14,.88,p=>bush(p,0,0,0,.8,true));
   interactive(g,"White chapel","A place to make peace",-4.46,.11,0,p=>{building(p,0,0,1.63,.94,1.27,limestone);form(p,0,1.26,-.57,[[-.99,0],[0,.61],[.99,0]],vermilion,1.14);building(p,-.7,.13,.61,.72,1.92,limestone);cone(p,-.7,2.12,.13,.5,.53,vermilion,4);rod(p,-.7,2.31,.13,-.7,2.74,.13,.04,teak);beam(p,-.84,2.6,.13,-.56,2.6,.13,.05,teak);});
   palm(g,-5.86,.26,2.42);
  });
 }
 // Small cast ornaments and patterned surfaces repeat the motifs of each illustration.
 if(j===0||j===6)set(0,-3.92,g=>{
  for(let side of [-1,1])for(let k=0;k<7;k++){
   let x=side*(1.2+k*.74);molding(g,x,2.72,-.03,.76,.49,teak);
   for(let n=0;n<5;n++){let a=n*1.256;ell(g,x+.085*Math.cos(a),2.72+.085*Math.sin(a),.24,.055,.055,.029,brass);}
  }
  if(j===0)for(let x of [-2.06,2.06])for(let r=0;r<2;r++){
   let radius=.46+r*.22;hoop(g,x,1.57,-.25,radius,brass,.025);
   for(let n=0;n<8;n++){let a=n*Math.PI/4;rod(g,x,1.57,-.24,x+radius*Math.cos(a),1.57+radius*Math.sin(a),-.24,.018,limestone);}
  }
 });
 if(j===1||j===3)set(-1.95,-3.12,g=>{
  for(let n=0;n<5;n++){rod(g,-.89+n*.4,0,.02,-.89+n*.4,.52,.02,.026,teak);}
  beam(g,-.98,.49,.02,.94,.49,.02,.045,teak);
  for(let n=0;n<3;n++){cone(g,n*.54-.56,.19,.33,.18,.36,vermilion,12,.26);bush(g,n*.54-.56,.34,.33,.51,true);}
 });
 if(j===4)set(2.52,-3.28,g=>{
  const stars=live(g,0,2.7,0,p=>{for(let k=0;k<38;k++)ell(p,(rnd()-.5)*6,rnd()*.66,-.76,.022,.027,.022,limestone);});loops.push(t=>stars.rotation.y=.035*Math.sin(t*.16));
  for(let k=0;k<3;k++){cone(g,k*.52,.22,0,.22,.44,teak,12,.29);bush(g,k*.52,.44,0,.75,true);}
 });
 if(j===5)set(0,-4.06,g=>{
  for(let k=0;k<9;k++){let c=ell(g,(k-4)*1.53,.2,-1.1-rnd()*.42,1.25,.68+rnd()*.82,.79,k%2?"#7c908e":"#98a5a1");c.rotation.z=.18*Math.sin(k);}
 });
 if(j===7)set(.03,-3.66,g=>{
  for(let k=0;k<4;k++)painted(g,"terminalTile",-4.1+k*1.15,.34,.53,1.13,.58,.37);
  for(let n=0;n<11;n++)box(g,-4.6+n*.9,.045,-1.15,.52,.025,.056,limestone);
  const display=grp(g,1.71,1.74,.65);
  const cv=document.createElement("canvas");cv.width=256;cv.height=64;const ctx=cv.getContext("2d");
  const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;
  const face=mesh(display,new T.BoxGeometry(1.33,.43,.035),new T.MeshBasicMaterial({map:tex}),0,0,0);
  face.userData.environmentKey=targets.find(k=>k.label==="Departure board");
  let previous=-1;loops.push(t=>{let n=Math.floor(t/5)%3;if(n===previous)return;previous=n;
   ctx.fillStyle="#303437";ctx.fillRect(0,0,256,64);ctx.fillStyle="#e7bd75";ctx.font="bold 18px monospace";ctx.fillText(["GATE 03  BOARDING","GATE 04  WAITING","GATE 05  DEPARTED"][n],9,29);ctx.font="14px monospace";ctx.fillText("MUMBAI   DEPARTURES",9,52);tex.needsUpdate=true;});
  owned.add(tex);owned.add(face.material);
 });
 if(j===8)set(0,-3.37,g=>{
  const foam=live(g,0,.17,0,p=>{for(let k=0;k<21;k++){let x=(rnd()-.5)*10,z=rnd()*1.19;rod(p,x,0,z,x+.13+rnd()*.3,0,z+.045,.019,limestone);}});
  loops.push(t=>{foam.position.z=.19*Math.sin(t*1.29);foam.position.y=.17+.043*Math.cos(t*.94);});
 });
 // Ambient motion is built in depth, so its silhouettes cross the scenery as the reader moves.
 set(.05,-3.49,g=>{
  if(j===5){
   const drops=live(g,0,0,0,p=>{for(let n=0;n<80;n++){let x=(rnd()-.5)*12,z=(rnd()-.5)*2.2,y=rnd()*3.1;rod(p,x,y,z,x-.035,y+.13,z,.009,"#a9bec0");}});
   loops.push(t=>{drops.position.y=.16-(t*1.6)%.78;drops.position.x=.1*Math.sin(t*.55);});
   const rings=[];for(let k=0;k<4;k++){const r=hoop(g,-4.5+k*.43,.17,.88+(k%2)*.22,.13,"#adccc4",.012);r.rotation.x=Math.PI/2;rings.push(r);}
   loops.push(t=>rings.forEach((m,k)=>m.scale.setScalar(.05+((t*.68+k*.27)%1)*1.5)));
  }else if(j===1||j===3||j===8||j===7){
   const birds=live(g,0,2.74,-.44,p=>{for(let k=0;k<3;k++){let x=.48*k;rod(p,x,0,0,x+.12,.095,0,.021,indigo);rod(p,x+.12,.095,0,x+.24,.01,0,.018,indigo);}});
   loops.push(t=>{birds.position.x=4.75*Math.sin(t*.115);birds.position.y=2.85+.17*Math.sin(t*.61);});
   if(j===8||j===7){const cloud=live(g,0,2.72,-1.39,p=>{for(let k=0;k<5;k++)ell(p,k*.23,Math.sin(k*1.4)*.08,0,.34,.16,.21,"#e7c6ae");});loops.push(t=>cloud.position.x=-1.5+Math.sin(t*.08)*1.6);}
  }else{
   const motes=live(g,0,1.41,.23,p=>{for(let k=0;k<20;k++)ell(p,(rnd()-.5)*8,rnd()*1.41,(rnd()-.5)*1.45,.026,.031,.02,brass);});
   loops.push(t=>{motes.position.y=1.3+.21*Math.sin(t*.55);motes.rotation.y=.11*Math.sin(t*.31);});
  }
 });
 // This apron extends the rear set toward the viewer when looking inside it.
 const apron=set(0,-3.38,g=>{
  const interior=[0,6,7].includes(j),base=["#91705a","#ab9f86","#87945b","#ac8d74","#977581","#728785","#a9856e","#9aaba7","#ac977c"][j];
  const pavement=grp(g);box(pavement,0,-.13,j===8?3.35:1.56,19,.22,j===8?3.45:8.8,base);
  if(interior||j===4||j===5){
   for(let r=0;r<8;r++)for(let n=-9;n<=9;n++){let x=n*.9+(r%2)*.45,z=.9+r*.68;box(pavement,x,.002,z,.887,.018,.668,[base,base,base,"#ae9980"][(Math.abs(n)+r)%4]);if(j===6||j===0){let gem=box(pavement,x,.018,z,.19,.014,.19,ochre);gem.rotation.y=.785;}}
  }else if(j!==8){
   for(let n=0;n<16;n++){let z=.3+n*.43,x=Math.sin(n*.27)*.63;box(pavement,x,.018,z,1.38,.05,.39,j===2?"#c4b490":"#bcae96").rotation.y=.1*Math.sin(n);}
  }
  finish(pavement);pavement.traverse(o=>{if(o.isMesh)o.userData.groundTile=true;});
  if(j===0||j===6){
   for(let side of [-1,1]){
    box(g,side*6.5,1.36,1.7,.33,2.74,7.48,j===0?"#744d53":"#c29674");
    for(let n=0;n<3;n++){let a=grp(g,side*6.05,0,n*1.95);a.rotation.y=-side*1.57;shelves(a,0,0,1.65,2.18);}
    archway(g,side*4.68,1.72,2.06,2.9,j===0?vermilion:ochre);
   }
  }else if(j===2||j===8){
   for(let side of [-1,1])for(let n=0;n<4;n++){let x=side*(3.78+rnd()*2.1),z=.74+n*1.33;bush(g,x,0,z,.69+rnd()*.62,true);if(n===2)palm(g,side*5.69,z,2.73);}
  }else if(j===1||j===3){
   for(let side of [-1,1])for(let k=0;k<3;k++){
    building(g,side*(6.52+k*.73),1.42+k*1.68,1.68,1.12,2+k*.41,j===1?"#abaf99":"#c3947a");
    if(j===1&&k===1)palm(g,side*4.6,1.77,2.3);
   }
  }else if(j===4){
   for(let side of [-1,1])for(let n=0;n<4;n++){const x=side*(2.22+n*.89),z=1.35+(n%2)*1.45;chair(g,x,z,teak);cone(g,x,z*.0+.65,z+.56,.42,.078,rose,16,.42);column(g,x,z+.56,.61,teak);}
  }else if(j===5){
   for(let n=0;n<5;n++){let x=-3+n*1.52;column(g,x,2.14,2.1,vermilion);ell(g,x+.2,1.88,2.14,.2,.29,.18,vermilion);}
  }else if(j===7){
   for(let side of [-1,1])for(let row=0;row<3;row++)for(let k=0;k<4;k++)chair(g,side*(1.55+.68*k),1.55+row*1.06,jade);
  }
 });apron.visible=false;
 if(j===7 && renderer.isWebGLRenderer){
  const tile=new T.MeshStandardMaterial({color:"#9eafaa",roughness:.31,metalness:.09});
  const lobby=mesh(apron,new T.BoxGeometry(9.9,.025,4),tile,0,.062,2.11);
  owned.add(tile);const reflect=reflectedSurface(tile,lobby,owned);
  if(reflect)loops.push(t=>{if(backgroundView.inside)reflect(t);});
 }
 const tint=new T.PointLight([0xffc582,0xffcb88,0xffdc98,0xffd8b4,0xffb267,0xffa573,0xffd198,0xffc382,0xffa77e][j],3,11,1.7);
 roots[0].add(tint);tint.position.set(1.2,3.3,1.7);
 return {roots,targets,meshes,update(dt,t){
  apron.visible=backgroundView.inside;
  tint.intensity=3+.55*Math.sin(t*.68);tint.position.x=1.2+.36*Math.sin(t*.29);
  for(const a of targets){a.value+=((a.active?1:0)-a.value)*(1-Math.exp(-dt*4.8));a.effect?.(a.value,t);
   const glow=backgroundView.hover===a?1.045:1;
   if(!a.effect && !a.g.userData.dynamicWater){let s=a.g.scale.x+(glow-a.g.scale.x)*(1-Math.exp(-dt*10));a.g.scale.setScalar(s);}}
  for(const fn of loops)fn(t);
 },dispose(units){for(const g of roots){g.traverse(o=>{if(o.isMesh && o.geometry!==cube)owned.add(o.geometry);if(o.userData.dynamicWater)o.material.dispose();});g.removeFromParent();const n=units.indexOf(g);if(n>=0)units.splice(n,1);}owned.forEach(g=>g.dispose());}};
}
// A small planar reflection pass shares the live scene and the viewing camera.
function reflectedSurface(material,meshObject,resources){
 if(!renderer.isWebGLRenderer)return null;
 const target=new T.WebGLRenderTarget(256,128,{depthBuffer:true});
 resources.add(target);const eye=new T.PerspectiveCamera(),matrix=new T.Matrix4();
 const bias=new T.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1);
 material.onBeforeCompile=shader=>{
  shader.uniforms.waterMirror={value:target.texture};shader.uniforms.mirrorProjection={value:matrix};
  shader.vertexShader='uniform mat4 mirrorProjection; varying vec4 waterUV;\n'+shader.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nwaterUV=mirrorProjection*modelMatrix*vec4(transformed,1.);');
  shader.fragmentShader='uniform sampler2D waterMirror; varying vec4 waterUV;\n'+shader.fragmentShader.replace('#include <opaque_fragment>','vec2 reflectedUV=clamp(waterUV.xy/max(.001,waterUV.w),0.,1.); outgoingLight=mix(outgoingLight,texture2D(waterMirror,reflectedUV).rgb,.23);\n#include <opaque_fragment>');
 };
 let last=-1;
 return function reflect(time){
  if(time-last<.14 || !meshObject.visible)return;last=time;
  const h=meshObject.getWorldPosition(new T.Vector3()).y;
  eye.copy(cam);eye.position.y=2*h-cam.position.y;
  const dir=cam.getWorldDirection(new T.Vector3());dir.y*=-1;
  eye.up.set(0,-1,0);eye.lookAt(eye.position.clone().add(dir));eye.updateMatrixWorld();
  matrix.copy(bias).multiply(eye.projectionMatrix).multiply(eye.matrixWorldInverse);
  const old=renderer.getRenderTarget(),shadows=renderer.shadowMap.autoUpdate;meshObject.visible=false;
  try{renderer.shadowMap.autoUpdate=false;renderer.setRenderTarget(target);renderer.render(scene,eye);}
  finally{renderer.setRenderTarget(old);renderer.shadowMap.autoUpdate=shadows;meshObject.visible=true;}
 };
}
