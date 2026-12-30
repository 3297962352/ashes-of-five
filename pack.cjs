// Offline edition: inline all scripts including the bundled Three.js and the ground texture.
const fs=require('node:fs'),path=require('node:path')
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8')
const html=read('index.html').replace(/<script src="([^"]+)"><\/script>/g,(_,file)=>'<script>\n'+read(file)+'\n</script>').replace('<link rel="stylesheet" href="snow.css">',()=>'<style>'+read('snow.css')+'</style>')
fs.writeFileSync(path.join(__dirname,'雪锁雄关-双击试玩.html'),html+'\n<!--\n'+read('vendor/THREE-LICENSE.txt')+'\nHelmets adapted from Seahill Troops (See Hiong, Seahill Studio), CC0 1.0. https://seehiong.itch.io/seahill-troops\n-->\n')
