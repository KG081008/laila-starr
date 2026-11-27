const environmentPalettes=[["#28223c","#755c6a"],["#dbbd98","#aa8e76"],["#cace9a","#657952"],["#dfb08c","#987b74"],["#292943","#5e465e"],["#798d98","#647a78"],["#cb9e78","#967d68"],["#e5b791","#999285"],["#b789a3","#7e9997"]];
const backgroundView={inside:false,blend:0,x:0,y:0,dx:0,dy:0,until:0,focus:new THREE.Vector3(),aim:new THREE.Vector3(),selected:null,hover:null};
function enterEnvironment(on){
 backgroundView.inside=on;document.body.classList.toggle("insideSet",on);
 document.querySelector("#enterSet").textContent=on?"Return to book":"Enter environment";
 document.querySelector("#enterSet").setAttribute("aria-pressed",String(on));
 clearBackground();
}
function clearBackground(){
 backgroundView.selected=null;backgroundView.hover=null; backgroundView.focus.set(0,0,0);
 document.querySelector("#objectStudy").hidden=true;canvas.style.cursor="";
}
function inspectBackground(a){
 if(!a)return;
 a.active=!a.active;a.trigger?.(worldTime);backgroundView.selected=a;
 const point=new THREE.Box3().setFromObject(a.g).getCenter(new THREE.Vector3());
 backgroundView.focus.set(THREE.MathUtils.clamp(point.x*.28,-1.6,1.6),THREE.MathUtils.clamp((point.y-1)*.24,-.22,.66),-.82);
 const card=document.querySelector("#objectStudy");card.hidden=false;
 card.querySelector("h2").textContent=a.label;card.querySelector("em").textContent=a.theme;
 card.querySelector("p").textContent=objectNotes[a.label]||chapters[Math.round(position)].line;
}
function updateBackgroundView(dt){
 const q=backgroundView,active=performance.now()<q.until&&!reduced&&!drag&&!motion;
 const f=1-Math.exp(-dt*4);q.x+=((active?q.dx:0)-q.x)*f;q.y+=((active?q.dy:0)-q.y)*f;q.aim.lerp(q.focus,f);
}
function environmentSound(){
 const bus={context:null,gain:null,filter:null,osc:null,level:.45,enabled:false,index:0,last:0};
 function start(){
  if(bus.context)return;
  const ac=bus.context=new AudioContext(),noise=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate),data=noise.getChannelData(0);
  let prev=0;for(let n=0;n<data.length;n++){prev=(prev+(Math.random()*2-1)*.034)/1.022;data[n]=prev*2;}
  const source=ac.createBufferSource();source.buffer=noise;source.loop=true;
  const filter=bus.filter=ac.createBiquadFilter();filter.type="lowpass";
  const osc=bus.osc=ac.createOscillator(),tone=ac.createGain();tone.gain.value=.025;osc.connect(tone);
  const g=bus.gain=ac.createGain();g.gain.value=0;tone.connect(g);source.connect(filter).connect(g).connect(ac.destination);
  source.start();osc.start();
 }
 return {tick(){if(!bus.enabled||!bus.context)return;const ac=bus.context,t=ac.currentTime,j=bus.index;
  if(t<bus.last)return;bus.last=t+[6,9,3.8,6,5,4.4,8,7,4.1][j];
  const voice=ac.createOscillator(),env=ac.createGain();voice.connect(env).connect(bus.gain);
  const pitch=[890,102,1890,126,294,1036,196,67,82][j],duration=[1.3,2,.42,1.7,2.5,2.1,1.8,3,2.6][j];
  voice.type=j===7?"triangle":"sine";voice.frequency.setValueAtTime(pitch,t);voice.frequency.exponentialRampToValueAtTime(pitch*(j===2?1.45:.91),t+duration*.44);
  env.gain.setValueAtTime(.0001,t);env.gain.exponentialRampToValueAtTime(.085,t+duration*.13);env.gain.exponentialRampToValueAtTime(.0001,t+duration);
  voice.start(t);voice.stop(t+duration+.03);voice.onended=()=>{voice.disconnect();env.disconnect();};
 },set(enabled,j,level){bus.enabled=enabled;bus.index=j;if(enabled)start();if(!bus.context)return;const t=bus.context.currentTime;
  if(enabled)bus.context.resume();bus.gain.gain.setTargetAtTime(enabled?level*.27:0,t,.28);
  bus.filter.frequency.setTargetAtTime([510,920,1300,760,450,2600,430,620,1800][j],t,.8);
  bus.osc.frequency.setTargetAtTime([196,68,330,84,147,174,131,54,72][j],t,.8);
 }};
}
const ambience=environmentSound();
const objectNotes={
 "Armillary sphere":"The rings return to the same position on every turn. Laila’s dismissal interrupts that reassuring picture of a universe where everyone has an assigned place.",
 "Desk lamp":"A pool of light allows one record to be read. The lives beyond its circle remain abstract to the person at the desk.",
 "Bound ledger":"Opening a ledger makes individual entries visible. Closing it returns those lives to a single institutional object.",
 "Paper scroll":"A written decision travels farther than the person who made it. Laila has to inhabit the consequences after the paperwork is complete.",
 "File drawer":"A drawer can be shut once a case has been settled. Its subject must still live through the rest of the day.",
 "Clock tower":"A public clock gives everyone the same hour. A waiting relative, a departing friend and a person returning home can experience that hour very differently.",
 "Red cross":"The sign gathers strangers under a promise of care. Even the child associated with immortality first enters this world needing other people.",
 "Ward window":"From outside, the window offers a glimpse of a life beginning. It also marks the limits of what Laila can know about Darius in advance.",
 "Ward entrance":"The same doorway admits two kinds of vulnerability. One belongs to a newborn, the other to someone learning what a mortal body feels like.",
 "Sun":"Dawn makes two private arrivals part of the same morning. The day begins for Mumbai even while those lives are changing course.",
 "Ripe mango":"Growth makes the fruit ready to fall. The household still decides whose hands may receive what Bardhan has tended.",
 "Hibiscus":"A flowering plant asks for attention at a particular moment. Its bloom gives the garden a timescale that no household rule controls.",
 "Seedling":"A seedling makes dependence visible. What appears to be an individual life already owes its growth to soil, water and someone’s care.",
 "Fallen leaf":"The fallen leaf belongs to the garden as fully as the fruit. It gives material form to the part of the cycle that a fantasy of immortality would interrupt.",
 "Picking ladder":"The ladder brings the harvest within reach. Whether the gardener is allowed to eat it remains a question of power.",
 "Shutter":"Opening a shutter makes a private room part of the visible street. The choice belongs to somebody who lives inside.",
 "Balcony":"The family’s improved view changes its relation to the people below. Distance can be measured in floors and in the names one no longer needs to know.",
 "Laundry":"Clothes drying overhead put private routines on public display. A street becomes familiar through small signs of people who may never appear at its windows.",
 "Bicycle":"A bicycle measures the city in turns, corners and repeated errands. The resulting map belongs to the person moving through it.",
 "Banquet table":"The table holds people at the same distance for one evening. Its arrangement makes a temporary gathering look almost permanent.",
 "Empty chair":"An empty chair preserves the place of a body. The other guests can see who is missing without anyone naming the absence.",
 "Candle":"The flame changes as it consumes its fuel. Its warmth and its limited duration come from the same process.",
 "Moon":"Moonlight reaches every roof while each gathering lasts only for its participants. Shared light gives a private evening a larger setting.",
 "Temple threshold":"The threshold changes how a visitor moves. Slowing down becomes a bodily way of making room for grief.",
 "Lantern":"Someone has to tend a lantern for its light to continue. Remembrance likewise takes repeated, ordinary acts of care.",
 "Incense burner":"The incense becomes perceptible as it disappears. Its brief trail gives grief a form that can be followed for a moment.",
 "Offering bowl":"The gesture of leaving an offering carries meaning even when the giver receives no answer. It keeps a relationship present in action.",
 "Rain pool":"A drop changes the whole surface for a moment. Watching its rings fade gives the visitor a small experience of duration.",
 "Curtain":"Drawing the curtain back changes what can be seen from inside the house. Remembering also brings details forward while others stay in shadow.",
 "Green shutter":"The shutter can open again even after the people associated with a room have gone. A familiar gesture can outlast its original occasion.",
 "Family portrait":"A portrait holds one moment still. The person looking at it continues to age, so the relationship between viewer and image keeps changing.",
 "Family album":"An album places separate moments beside one another. Turning its pages makes visible the choices through which a family remembers.",
 "Tea table":"A cup set down in its accustomed place can recall a person without showing a face. Domestic objects carry memory through use.",
 "Terminal glass":"The glass makes the destination of the next few steps visible while keeping it physically out of reach. Anticipation occupies that gap.",
 "Departure board":"A board reduces a complicated parting to a time and a destination. What the departure costs its passengers cannot fit into the display.",
 "Empty seats":"A row of seats is designed for people who will leave. An empty place can mean either that someone is expected or that someone is already gone.",
 "Travel case":"Every packed case records a choice about what to carry. Its small capacity makes the things left behind part of the journey.",
 "Taxiing aircraft":"An aircraft still on the ground is already leaving. Departure can begin before the moment that looks decisive from outside.",
 "Tidal water":"Each crest disappears while the water continues to move. The shoreline gives Laila a way to imagine continuity alongside an individual ending.",
 "Setting sun":"The visible light diminishes by degrees. Acceptance can also be gradual, with time to notice what is still present.",
 "Shore rocks":"A rock offers a place to stand while waves pass. Its worn surface records that even apparent permanence has a history.",
 "Coastal flowers":"The flowers grow close to salt and stone. Their brief color allows the last scene to hold ordinary life alongside the prospect of death.",
 "White chapel":"The chapel offers a human scale against the open water. Pausing beside it lets the final encounter be experienced as a meeting in a place."
};
