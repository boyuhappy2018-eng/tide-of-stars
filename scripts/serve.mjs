import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {extname,resolve,sep} from 'node:path'
import {pathToFileURL} from 'node:url'
export function serve(port=0, root='dist'){
  const base=resolve(root)
  const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript','.m4a':'audio/mp4'}
  const server=createServer(async(req,res)=>{
    try{
      let path=new URL(req.url,'http://localhost').pathname
      if(path==='/')path='/index.html'
      const file=resolve(base,'.'+path)
      if(!file.startsWith(base+sep))throw Error()
      const bytes=await readFile(file)
      res.writeHead(200,{'Content-Type':mime[extname(file)]||'application/octet-stream','Content-Length':bytes.length})
      res.end(bytes)
    }catch{res.writeHead(404);res.end()}
  })
  return new Promise(resolve=>server.listen(port,'127.0.0.1',()=>resolve(server)))
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  await serve(8467);console.log('http://127.0.0.1:8467/')
}
