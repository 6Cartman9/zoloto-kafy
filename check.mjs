import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('./dist/',import.meta.url)))
const list=JSON.parse(fs.readFileSync('catalog.js','utf8').replace(/^window\.products=/,''))
if(!list.length||new Set(list.map(p=>p.id)).size!==list.length)throw Error('Пустой каталог или повторы')
const files=['index.html','style.css','app.js','cover.png','LogoZK.png']
for(const p of list){
 if(!p.external&&!p.video&&!p.photos.length)throw Error('Нет изображения '+p.id)
 files.push(...[...p.photos,p.video,...p.extra].filter(Boolean))
}
for(const file of files)if(!fs.statSync(file).size)throw Error(file)
console.log(list.length+' карточек, проверено файлов: '+files.length)
