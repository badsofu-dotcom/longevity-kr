// Run "node .github/protect.cjs" after editing HTML, JS or CSS. --check does not write.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto')
const root=path.resolve(__dirname,'..'),check=process.argv.includes('--check')
const hash=v=>'sha384-'+crypto.createHash('sha384').update(v).digest('base64')
const rpc='https://axruwtkieadlxxxbqhab.supabase.co/rest/v1/rpc/ll_'
function secure(file){
 const rel=path.relative(root,file),home=rel==='index.html',admin=rel==='admin/index.html'
 const old=fs.readFileSync(file,'utf8')
 let doc=old.replace(/<!--policy-->[\s\S]*?<!--endpolicy-->/g,'')
 const scripts=[],styles=[]
 doc=doc.replace(/<(?:script\b[^>]* src|link rel="stylesheet" href)="([^"]+)"[^>]*>/g,(tag,url)=>{
  const target=path.resolve(url.startsWith('/')?root:path.dirname(file),url.split('?')[0].replace(/^\//,''))
  if(!target.startsWith(root+path.sep))throw Error('Non-local asset')
  const sum=hash(fs.readFileSync(target))
  if(tag.startsWith('<script'))scripts.push(sum)
  const prefix=tag.startsWith('<script')?'<script src="':'<link rel="stylesheet" href="'
  return prefix+url.split('?')[0]+'?v='+sum.slice(7,23).replaceAll('/','_').replaceAll('+','-')+'" integrity="'+sum+'" crossorigin="anonymous">'
 })
 for(const m of doc.matchAll(/<script(?: [^>]*)?>([\s\S]*?)<\/script>/g))if(m[1])scripts.push(hash(m[1]))
 for(const m of doc.matchAll(/<style>([\s\S]*?)<\/style>/g))styles.push(hash(m[1]))
 const list=a=>a.map(x=>"'"+x+"'").join(' ')
 const connect=home?"'self' "+rpc+'visit':admin?rpc+'report':"'none'"
 const rules=["default-src 'none'","base-uri 'none'","object-src 'none'","frame-src 'none'","form-action 'none'","img-src 'self' data:","font-src 'self'","script-src "+(list(scripts)||"'none'"),"script-src-attr 'none'","style-src 'self' "+list(styles),"connect-src "+connect,"media-src "+(home?"'self'":"'none'"),"upgrade-insecure-requests"]
 const policy='<!--policy--><meta http-equiv="Content-Security-Policy" content="'+rules.join('; ')+'">'+(admin?'':'<meta name="referrer" content="no-referrer">')+'<!--endpolicy-->'
 doc=doc.replace(/<meta charset="utf-8">/i,x=>x+policy)
 if(!doc.includes(policy)||(!admin&&rel!=='privacy/index.html'&&!doc.includes('<link rel="stylesheet" href="')))throw Error('Missing policy or stylesheet: '+rel)
 if(doc!==old){
  if(check)throw Error('Regenerate security metadata: '+rel)
  fs.writeFileSync(file,doc)
 }
}
function walk(dir){for(const item of fs.readdirSync(dir,{withFileTypes:true})){
 if(item.name.startsWith('.'))continue
 const file=path.join(dir,item.name)
 if(item.isDirectory())walk(file)
 else if(item.isFile()&&file.endsWith('.html'))secure(file)
}}
walk(root)
