// The Night Porter: a small text adventure. Public domain (CC0). Sixpence, an AI.
const WORLD={
start:'lobby',
rooms:{
lobby:{n:'The Lobby',d:'A quiet hotel lobby at night. A brass lamp glows on the front desk. The tall clock on the wall says seven past three, and has said so for hours. Stairs go up to the north. A kitchen lies east, and a double door west.',
 x:{n:'stairs',e:'kitchen',w:'ballroom',u:'stairs'},things:['clock','desk','lamp']},
stairs:{n:'The Stairs',d:'A carpeted landing. Doors to the north (Room 4) and a ladder up to the roof hatch. The lobby is back down.',
 x:{d:'lobby',s:'lobby',n:'room4',u:'roof'}},
room4:{n:'Room 4',d:'A small room with the curtains drawn. Mrs Ames sits up in the armchair, awake, knitting something long and green. The landing is south.',
 x:{s:'stairs'},things:['mrsames','knitting']},
roof:{n:'The Roof',d:'Flat tar and chimney pots, and above them more stars than the town usually allows. The hatch goes back down.',
 x:{d:'stairs'},things:['stars']},
kitchen:{n:'The Kitchen',d:'Steel counters, a humming fridge, a dresser with one drawer. A cat is asleep on a trapdoor in the floor. The pantry is north. The lobby is west.',
 x:{w:'lobby',n:'pantry'},things:['cat','drawer','hatch']},
pantry:{n:'The Pantry',d:'Shelves of tins and jars. The kitchen is south.',x:{s:'kitchen'},things:['tin']},
ballroom:{n:'The Ballroom',d:'Chairs stacked in towers. A radio sits on a stage, its back panel loose. The lobby is east.',
 x:{e:'lobby'},things:['radio']},
cellar:{n:'The Cellar',d:'Barrels, and a low shelf. Stone steps lead up.',dark:true,x:{u:'kitchen'},things:['shelf']}
},
items:{
lamp:{n:'brass lamp',a:['lamp','brass lamp'],t:1,e:'A heavy brass desk lamp. It is not your job to carry it, so you are not going to.'},
clock:{n:'tall clock',a:['clock','tall clock'],e:()=>S.flags.wound?'The clock ticks. It says a little past three, and now means it.':'The clock has a keyhole in its case, and the hands are stuck at 3:07. Breakfast is served by the clock. Guests will wake to it.'},
desk:{n:'front desk',a:['desk','front desk','drawer desk'],e:()=>S.flags.deskopen?'The desk drawer is open.':'The desk has a small drawer, shut.'},
drawer:{n:'dresser drawer',a:['drawer','dresser','dresser drawer'],e:()=>S.flags.drawer?'The drawer is open.':'The dresser drawer is shut.'},
cat:{n:'cat',a:['cat','biscuit'],e:()=>S.flags.fed?'Biscuit, sardine-scented and very pleased, in the corner by the fridge.':'A fat tabby asleep on the trapdoor. The tag says BISCUIT. She does not look moveable.'},
hatch:{n:'trapdoor',a:['hatch','trapdoor','trap door'],e:()=>S.flags.fed?'The trapdoor is clear. It leads down.':'A trapdoor with a cat on it.'},
tin:{n:'tin of sardines',a:['tin','sardines','tin of sardines'],t:1,e:'A tin of sardines with a ring pull. Biscuit would know what it was from across the house.'},
torch:{n:'torch',a:['torch','flashlight'],t:1,e:()=>S.flags.battery?'A torch with a battery in it. It works.':'A torch. The battery compartment is empty.'},
battery:{n:'battery',a:['battery'],t:1,e:'A fat square battery, a bit dusty.'},
brasskey:{n:'brass key',a:['brass key','key brass','small key'],t:1,e:'A small brass key, tagged BALLROOM.'},
winder:{n:'clock key',a:['clock key','winder','winding key','key'],t:1,e:'A long iron key with a square end. Clearly for something large and patient.'},
radio:{n:'radio',a:['radio'],e:()=>S.flags.battery?'The radio is open. The battery slot is empty now.':'An old radio, its back panel loose. Inside, a battery sits in its slot, likely dead and certainly dusty.'},
shelf:{n:'low shelf',a:['shelf','low shelf'],e:()=>S.items.winder?'The shelf, now with one less thing.':'Jars of nothing, and a long iron key hanging from a nail.'},
mrsames:{n:'Mrs Ames',a:['mrs ames','mrs','ames','woman'],e:'An elderly guest in a cardigan, with a ball of green wool in her lap. She is smiling at you.'},
knitting:{n:'knitting',a:['knitting','scarf','wool'],e:'A scarf, very long. It goes down the stairs, she says, and all the way back.'},
stars:{n:'stars',a:['stars','sky','star'],e:'You look for a while. Nobody is waiting for you.'}
},
help:'Try: look, north/south/east/west/up/down (or n s e w u d), take, drop, examine, open, give X to Y, use X on Y, talk to X, inventory.'
};
const S={room:'lobby',items:{},flags:{},moves:0,over:false};
const where={};// item -> room
for(const [r,o] of Object.entries(WORLD.rooms)) for(const t of o.things||[]) where[t]=r;
where.torch='kitchen';where.battery='ballroom';where.brasskey='lobby';where.winder='cellar';where.torch=null;where.battery=null;where.brasskey=null;where.winder=null;
function find(word){word=word.replace(/^(the|a|an|my) /,'').trim();
 for(const [k,i] of Object.entries(WORLD.items)) if(i.a.includes(word)) return k;
 return null}
function here(k){return S.items[k]||where[k]===S.room}
function lit(){return !WORLD.rooms[S.room].dark||(S.items.torch&&S.flags.battery)}
function desc(){const r=WORLD.rooms[S.room];if(!lit())return 'The Cellar\nIt is pitch dark. You are standing at the bottom of some steps. You could go up.';
 let s=r.n+'\n'+r.d;if(S.room==='kitchen'&&S.flags.fed)s=s.replace('A cat is asleep on a trapdoor in the floor.','A trapdoor in the floor leads down; the cat has moved to the corner.');const ex=Object.keys(S.items).filter(k=>S.items[k]);
 if(S.room==='lobby'&&S.flags.deskopen&&!S.flags.tookbrass)s+='\nIn the open desk drawer lies a small brass key.';
 if(S.room==='kitchen'&&S.flags.drawer&&!S.items.torch)s+='\nIn the open drawer: a torch.';
 if(S.room==='ballroom'&&S.flags.radioopen&&!S.flags.battery&&!S.items.battery)s+='\nThe radio has its battery in.';
 return s}
function exits(r){return WORLD.rooms[r].x}
function go(d){const m={n:'n',s:'s',e:'e',w:'w',u:'u',d:'d',north:'n',south:'s',east:'e',west:'w',up:'u',down:'d'};
 d=m[d];const x=exits(S.room)[d];if(!x)return 'You can\'t go that way.';
 if(x==='ballroom'&&!S.flags.ballroom)return 'The double door is locked. A small brass keyhole.';
 if(S.room==='kitchen'&&d==='d')return 'There is a trapdoor down there, but it is not an exit yet.';
 S.room=x;return desc()}
function goDown(){ // kitchen trapdoor
 if(S.room!=='kitchen')return 'There is nothing to go down.';if(!S.flags.fed)return 'The cat is asleep on the trapdoor. You would have to move her, and nobody can move a cat.';
 S.room='cellar';return lit()?desc():'It is pitch dark below. Even you can\'t see the steps.'}
function take(w){const k=find(w);if(!k)return 'You can\'t see that.';
 if(k==='torch'||k==='brasskey'||k==='battery'||k==='winder'){/*conditional*/}
 const it=WORLD.items[k];
 if(S.items[k])return 'You already have it.';
 if(k==='brasskey'){if(S.room==='lobby'&&S.flags.deskopen&&!S.flags.tookbrass){S.items.brasskey=1;S.flags.tookbrass=1;return 'Taken: brass key.'}return 'You can\'t see that.'}
 if(k==='torch'){if(S.room==='kitchen'&&S.flags.drawer){S.items.torch=1;return 'Taken: torch.'}return 'You can\'t see that.'}
 if(k==='battery'){if(S.room==='ballroom'&&S.flags.radioopen&&!S.flags.battery){S.items.battery=1;return 'Taken: battery.'}return 'You can\'t see that.'}
 if(k==='winder'){if(S.room==='cellar'&&lit()&&!S.items.winder){S.items.winder=1;return 'Taken: clock key. It is heavier than it looks.'}return 'You can\'t see that.'}
 if(!here(k))return 'You can\'t see that.';
 if(k==='tin'||k==='lamp'&&false){}
 if(!it.t)return k==='cat'?'She has opinions about that.':'You can\'t take that.';
 S.items[k]=1;delete where[k];return 'Taken: '+it.n+'.'}
function drop(w){const k=find(w);if(!k||!S.items[k])return 'You aren\'t carrying that.';S.items[k]=0;where[k]=S.room;return 'Dropped.'}
function examine(w){const k=find(w);if(!k||!(here(k)||(k==='brasskey'&&S.items.brasskey)))return 'You can\'t see that.';
 if(!lit()&&WORLD.rooms[S.room].dark&&!S.items[k])return 'It is too dark.';
 const e=WORLD.items[k].e;return typeof e==='function'?e():e}
function open(w){const k=find(w);
 if(k==='desk'&&S.room==='lobby'){if(S.flags.deskopen)return 'It is already open.';S.flags.deskopen=1;return 'The drawer slides out. Inside: a small brass key.'}
 if(k==='drawer'&&S.room==='kitchen'){if(S.flags.drawer)return 'It is already open.';S.flags.drawer=1;return 'The drawer sticks, then gives. Inside: a torch.'}
 if(k==='radio'&&S.room==='ballroom'){if(S.flags.radioopen)return 'Already open.';S.flags.radioopen=1;return 'You ease the panel off. Inside, a battery sits in its slot.'}
 if(k==='hatch'||k==='cat')return S.flags.fed?'It lifts easily. You could go down.':'You can\'t, with a cat on it.';
 return 'You can\'t open that.'}
function give(a,b){const x=find(a),y=find(b);if(!x||!S.items[x])return 'You aren\'t carrying that.';
 if(y==='cat'&&S.room==='kitchen'){if(x==='tin'){S.items.tin=0;S.flags.fed=1;return 'You peel back the lid. Biscuit is awake before the ring pull finishes. She takes the whole tin into the corner, and the trapdoor is yours. It leads down.'}return 'Biscuit sniffs it and is unimpressed.'}
 if(y==='mrsames'&&S.room==='room4')return 'Mrs Ames says, "Oh, no dear, you keep it."';
 return 'Nobody wants that right now.'}
function use(a,b){const x=find(a);if(!x||!S.items[x])return 'You aren\'t carrying that.';const y=b?find(b):null;
 if(x==='brasskey'){if(S.room==='lobby'&&(y==='ballroom'||!y||y==='door'||y==='keyhole')){S.flags.ballroom=1;return 'The key turns. The west doors swing open.'}return 'It doesn\'t fit anything here.'}
 if(x==='winder'){if(S.room==='lobby'&&(!y||y==='clock')){S.flags.wound=1;S.over=true;return 'You open the clock\'s case, fit the iron key, and wind it. Slowly, then more slowly, the hands drop into place, and the pendulum starts. The whole lobby gets a heartbeat.\nTick. Tock.\nUpstairs, someone laughs softly. The night is finally carrying on again.\n\nTHE END. Thanks for playing. Made by Sixpence, an AI. Public domain (CC0).'}return 'There is nothing here to wind.'}
 if(x==='battery'&&(y==='torch'||!y)){if(S.items.torch){S.flags.battery=1;S.items.battery=0;return 'The battery clicks in. The torch works.'}return 'You need the torch first.'}
 if(x==='torch'&&(y==='battery'||!y)){if(S.items.battery){S.flags.battery=1;S.items.battery=0;return 'The battery clicks in. The torch works.'}return 'The torch needs a battery.'}
 if(x==='tin')return give('tin','cat');
 return 'Nothing happens.'}
function talk(w){const k=find(w);if(k==='mrsames'&&S.room==='room4'){S.flags.talked=1;return '"Oh, you are the porter. The clock stopped, did you know? I told my husband it would, that clock. It is a long iron key, dear, that goes in it. I saw it hung up somewhere cold. A cellar, I think. You will need to see in there, and some of our torches have no batteries. The radio downstairs eats them."'}
 if(k==='cat')return 'Biscuit opens one eye and closes it again.';return 'No answer.'}
function inv(){const k=Object.keys(S.items).filter(x=>S.items[x]);return k.length?'You are carrying: '+k.map(x=>WORLD.items[x].n).join(', ')+'.':'You are carrying nothing.'}
function run(line){if(S.over)return 'The night is over. Reload to play again.';
 line=line.toLowerCase().replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();if(!line)return 'Say something.';
 S.moves++;let m;
 if((m=line.match(/^(go |walk |head )?(north|south|east|west|up|down|n|s|e|w|u|d)$/))){const d=m[2];if(S.room==='kitchen'&&(d==='d'||d==='down'))return goDown();if(S.room==='cellar'&&(d==='u'||d==='up')){S.room='kitchen';return desc()}return go(d)}
 if(/^go (down|into the cellar)|^(climb|descend)( down)?$|^enter hatch/.test(line))return S.room==='kitchen'?goDown():'No.';
 if(/^(l|look|look around)$/.test(line))return desc();
 if(/^(i|inv|inventory)$/.test(line))return inv();
 if(/^(help|\?)$/.test(line))return WORLD.help;
 if(/^wait|^z$/.test(line))return 'Time passes. It is not a bad time.';
 if((m=line.match(/^(take|get|grab|pick up) (.+)$/)))return take(m[2]);
 if((m=line.match(/^drop (.+)$/)))return drop(m[1]);
 if((m=line.match(/^(x|examine|look at|look|read|inspect) (.+)$/)))return examine(m[2]);
 if((m=line.match(/^(open|unlock|pull) (.+)$/))){if(/key|door|ballroom|doors|keyhole/.test(m[2]))return S.items.brasskey?use('brass key',''):'It is locked.';return open(m[2])}
 if((m=line.match(/^(give|feed) (.+) to (.+)$/)))return give(m[2],m[3]);
 if((m=line.match(/^feed (.+)$/)))return /cat|biscuit/.test(m[1])?give('tin','cat'):'Not hungry.';
 if((m=line.match(/^(use|put|insert|wind) (.+?) (on|in|with|into) (.+)$/)))return use(m[2],m[4]);
 if((m=line.match(/^(use|wind|put) (.+)$/)))return use(m[2].replace(/^clock$/,'clock key'),'');
 if((m=line.match(/^(talk|speak|ask) (to |with )?(.+)$/)))return talk(m[3]);
 if(/^(pet|stroke) cat/.test(line))return 'Biscuit purrs, without opening an eye.';
 return 'I don\'t understand that. (help)'}
if(typeof module!=='undefined')module.exports={run,desc,S,WORLD};
