const next={
 COVER:{pause:'PAUSED',start:'VOYAGE',free:'SANCTUARY',film:'PROLOGUE'},
 VOYAGE:{switch:'SANCTUARY',finish:'SANCTUARY',photo:'PHOTO',pause:'PAUSED',home:'COVER'},
 SANCTUARY:{switch:'VOYAGE',photo:'PHOTO',pause:'PAUSED',home:'COVER'},
 PHOTO:{photo:'back',back:'back',home:'COVER'},
 PROLOGUE:{pause:'PAUSED',home:'COVER',finish:'COVER'},
 PAUSED:{pause:'back',back:'back',home:'COVER'}
}
export function stateMachine(){
 let mode='COVER',before=mode
 return {
   get mode(){return mode},
   get previous(){return before},
   get flying(){return mode==='VOYAGE'||mode==='SANCTUARY'},
   send(action){
     const dest=next[mode][action]
     if(!dest)return false
     if(dest==='PAUSED'||dest==='PHOTO')before=mode
     mode=dest==='back'?before:dest
     return true
   }
 }
}
