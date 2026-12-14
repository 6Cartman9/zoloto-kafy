import {product} from './product.mjs'
import fs from 'node:fs'
import {execFile} from 'node:child_process'
import {promisify} from 'node:util'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('./dist/',import.meta.url)))
const exec=promisify(execFile), db='catalog.js', prefix='window.products='
const old=fs.existsSync(db)?JSON.parse(fs.readFileSync(db,'utf8').slice(prefix.length)):[]
const rows=new Map(old.map(p=>[p.id,p]))
async function get(url,...args){
 return (await exec(process.platform==='win32'?'curl.exe':'curl',['-fsSL','--proto','=https','--max-time','45','--retry','1',...args,url],{maxBuffer:3000000})).stdout
}
fs.mkdirSync('media',{recursive:true})
async function media(url,path){
 if(fs.existsSync(path))return path
 if(!url||!/^https:\/\/cdn[\w-]*\.(?:telesco\.pe|telegram\.org)\//.test(url))return
 try{
 await get(url.replaceAll('&amp;','&'),'-o',path+'.part')
 const head=fs.readFileSync(path+'.part').subarray(0,12)
 if(head[0]!==255&&!head.includes('ftyp'))throw Error()
 fs.renameSync(path+'.part',path)
 return path
 }catch{fs.rmSync(path+'.part',{force:true}); console.warn('Пропуск',path)}
}
let before='',count=0
for(let page=0;page<20;page++){
 const html=await get('https://t.me/s/ZolotoKafiFeo'+before)
 const posts=html.split('data-post="ZolotoKafiFeo/').slice(1)
 if(!posts.length){if(!page)throw Error('Канал недоступен');break}
 let queue=posts.reverse()
 const min=parseInt(queue.at(-1))
 async function worker(){
 while(queue.length){
 const p=queue.shift(),id=parseInt(p)
 const desc=p.match(/<div class="tgme_widget_message_text[^>]*>(.*?)<\/div>/s)?.[1].replace(/<br\s*\/?>/g,'\n').replace(/<[^>]*>/g,'').replace(/&nbsp;/g,' ').replace(/&amp;/g,'&').replace(/&#(\d+);/g,(_,n)=>String.fromCodePoint(+n)).trim()
 if(!desc||!Number.isInteger(id))continue
 const base='media/'+id
 const urls=[...p.matchAll(/<a[^>]*tgme_widget_message_photo_wrap[^>]*background-image:\s*url\('([^']+)'\)/g)].map(m=>m[1])
 const photos=(await Promise.all(urls.map((url,i)=>media(url,base+'-'+(i+1)+'.jpg')))).filter(Boolean)
 const sources=[...new Set([...p.matchAll(/<video src="([^"]+)/g)].map(m=>m[1]))]
 const videos=(await Promise.all(sources.map((url,i)=>media(url,base+(i?'-v'+i:'')+'.mp4')))).filter(Boolean)
 if(rows.has(id)&&(photos.length<rows.get(id).photos.length||(!videos.length&&rows.get(id).video))){count++;continue}
 const item=product({id,desc,photos,videos,date:p.match(/datetime="([^"]+)/)?.[1]?.slice(0,10)})
 if(!item)continue
 rows.set(id,item)
 console.log(id,photos.length,videos.length);count++
 }}
 await Promise.all(Array.from({length:4},worker))
 if(count){
 fs.writeFileSync(db+'.tmp',prefix+JSON.stringify([...rows.values()].sort((a,b)=>b.id-a.id)))
 fs.renameSync(db+'.tmp',db)
 }
 if(!min||old.some(p=>p.id>=min)||(!old.length&&page>=1))break
 before='?before='+min
}
if(!count)throw Error('Нет доступных изделий. Предыдущий каталог сохранён.')
console.log('Всего изделий:',rows.size)
