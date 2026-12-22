// Build an offline copy with only Node.js standard libraries.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const read = (name, encoding='utf8') => fs.readFileSync(path.join(root,'docs',name),encoding);
const image = name => 'data:image/webp;base64,' + read('art/'+name+'.webp','base64');
function bundle(demo=false){
  function script(file){
    const source=read('src/'+file+'.js');
    if(demo&&file==='cases')return source.split('// FULL_EDITION')[0];
    if(demo&&file==='main')return source.replace('const DEMO=false','const DEMO=true');
    return source;
  }
  const style = read('game.css').replace('./art/cover.webp',image('cover')).replace('./art/story.webp',image('story')).replace('./art/journey.webp',image('journey')).replace('./art/contacts.webp',image('contacts'));
  return read('index.html')
    .replace('<link rel="stylesheet" href="./game.css">',()=>'<style>\n'+style+'\n</style>')
    .replace('<link rel="icon" href="./art/signal.svg">','')
    .replace(/<script src="\.\/src\/(\w+)\.js"><\/script>/g,(_,file)=>"<script>\n'use strict';\n" +script(file)+'\n</script>');
}
module.exports = {bundle,read};
if (require.main===module){
  const dir=path.join(root,'build');
  fs.mkdirSync(dir,{recursive:true});
  fs.writeFileSync(path.join(dir,'signal-road.html'),bundle());
  console.log('build/signal-road.html');
}
