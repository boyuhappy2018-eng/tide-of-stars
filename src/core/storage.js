const prefix='tide2:'
export function load(key,fallback=null){
 try{return JSON.parse(localStorage.getItem(prefix+key))??fallback}catch{return fallback}
}
export function save(key,data){
 try{localStorage.setItem(prefix+key,JSON.stringify(data));return true}catch{return false}
}
