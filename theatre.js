// Printed wings rise from separate hinges, leaving the spine free to move.
function paperTheatre(j,unit){
 const accents=[];
 const palettes=[['#ceb4a5','#f4dab4'],['#9fbeaf','#e3b39c'],['#cf993c','#9ca84d'],['#dba995','#8ba7a2'],['#edb762','#d59398'],['#a9c6c2','#92aeb6'],['#d0b993','#c98976'],['#e6c38b','#8aa8a4'],['#e2c6a3','#d8a194']];
 const points=[[4.2,-2.1],[-4.2,-1.5],[.35,-.65],[-3.7,-1.7],[1.98,.05],[4.55,-1.7],[-3.7,-.6],[4.85,-1.15],[2.8,-1.85]][j];
 const root=unit(...points);
 for(let k=0;k<7;k++){
  const color=palettes[j][k%2];let p;
  if(j===5)p=beam(root,0,0,0,-.065,-.20,0,.021,color);
  else if(j===8)p=form(root,0,0,0,[[-.19,.05],[-.07,.09],[0,.035],[.1,.11],[.22,.08],[0,-.015]],color,.012);
  else if(j===2||j===3)p=form(root,0,0,0,[[-.12,0],[-.05,.07],[.12,.10],[.075,.015],[0,-.03]],color,.013);
  else p=stone(root,0,0,0,j===4?.043:.031,color);
  accents.push(p);
 }
 return function animate(time){for(let k=0;k<accents.length;k++){
  const a=accents[k],phase=k*.137,timeScale=j===5?.42:j===8?.083:.12;
  const u=(time*timeScale+phase)%1;
  a.position.set((u-.5)*(j===8?4.8:2.1)+Math.sin(u*6.283+k)*.23, j===8?2.10+.32*Math.sin(u*3+k):.65+(1-u)*(j===2?2:1.55), Math.sin(k*2.7)*.32);
  a.rotation.z=(j===8?.12:.42)*Math.sin(time*1.18+k);a.scale.setScalar(Math.min(1,u*11,(1-u)*11));
 }};
}
