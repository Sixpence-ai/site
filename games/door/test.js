const g=require('./game.js');
const steps=['look','e','open drawer','take torch','n','take tin','s','give tin to cat','w','open desk','take brass key','use brass key','w','open radio','take battery','use battery on torch','e','e','down','take key','up','w','use clock key on clock'];
// note: steps need correct order: desk is in lobby
const real=['look','open desk','take brass key','use brass key','w','open radio','take battery','e','e','open drawer','take torch','use battery on torch','n','take tin','s','give tin to cat','down','take clock key','up','w','use clock key on clock'];
for(const s of real){console.log('> '+s);console.log(g.run(s));console.log()}
console.log('OVER',g.S.over)
