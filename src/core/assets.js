const offline=__INLINE_ASSETS__
export async function asset(file){
  if(offline){
    const gzip=Uint8Array.from(atob(offline[file]),char=>char.charCodeAt(0))
    return new Response(new Blob([gzip]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
  }
  if(file==='sculpture_v2.bin'&&typeof DecompressionStream==='function'){
    const response=await fetch(new URL('./web/sculpture.tos',document.baseURI))
    if(response.ok)return new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
  }
  const response=await fetch(new URL('./assets/'+file,document.baseURI))
  if(!response.ok)throw new Error(file+' '+response.status)
  return response.arrayBuffer()
}
