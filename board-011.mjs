import {route} from "./path.mjs";
const ID="kob-board-game", get=k=>game.settings.get(ID,k);
const jobs=new Map(), visuals=new Map();
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
function stop(){for(const job of jobs.values()) job.cancel=true;}
Hooks.on("canvasTearDown",()=>{stop();for(const cancel of [...visuals.values()]) cancel();});
Hooks.once("init",()=>{
 function setting(key,name,type,value,extra={}){
  game.settings.register(ID,key,{name,scope:"world",config:true,type,default:value,...extra});
 }
 setting("mode","Trajectoire",String,"4",{choices:{off:"Foundry classique","4":"Plateau · 4 directions","8":"Plateau · 8 directions"}});
 setting("duration","Durée cible d’un pas (ms)",Number,220,{range:{min:100,max:600,step:20}});
 setting("delay","Pause entre les cases (ms)",Number,100,{range:{min:0,max:500,step:10}});
 setting("hop","Agrandissement au sommet du bond (%)",Number,8,{range:{min:0,max:20,step:1}});
 setting("rotate","Orienter le pion dans le sens du déplacement",Boolean,true);
 setting("drag","Appliquer au glisser-déposer individuel",Boolean,true);
 setting("keys","Appliquer aux déplacements au clavier",Boolean,true);
 setting("debug","Diagnostic dans la console F12",Boolean,true);
 game.keybindings.register(ID,"go",{name:"Aller à la case sous la souris ou interrompre le trajet",editable:[{key:"KeyB",modifiers:["Shift"]}],onDown:()=>{
   if(jobs.size){stop();return true;}
   if(!canvas?.ready || get("mode")==="off")return false;
   const [t]=canvas.tokens.controlled;
   if(!t || canvas.tokens.controlled.length!==1 || !eligible(canvas.scene,t.document)){
     ui.notifications.warn("Sélectionne un seul pion 1 × 1 sur une grille carrée.");return true;
   }
   const pos=canvas.mousePosition??canvas.app.renderer.events.pointer.getLocalPosition(canvas.stage);
   const s=canvas.grid.size,x=Math.floor(pos.x/s)*s,y=Math.floor(pos.y/s)*s;
   if(!canvas.dimensions.sceneRect.contains(x+s/2,y+s/2))return true;
   schedule(t.document,[{x,y}],"Maj+B");
   return true;
 }});
});
function report(err){console.error(ID,err);ui.notifications.warn("Plateau · "+err.message);}
function eligible(scene,d){
 return canvas.ready && scene===canvas.scene && scene.grid.type===CONST.GRID_TYPES.SQUARE &&
   d?.width===1 && d.height===1 && d.isOwner && d.object && !d.locked && !game.combat?.started;
}
function blocked(t,x,y,size){
 const pt=(a,b)=>({x:a+size/2,y:b+size/2});
 const o=t.document,from=pt(o.x,o.y),to=pt(x,y);
 const hits=(origin,target)=>t.checkCollision(target,{origin,type:"move",mode:"any"});
 if(hits(from,to))return true;
 if(o.x!==x && o.y!==y){
   for(const mid of [pt(x,o.y),pt(o.x,y)])if(hits(from,mid)||hits(mid,to))return true;
 }
 return false;
}
function trace(...args){if(get("debug"))console.info("KoB Board 0.1.1 |",...args);}
Hooks.once("ready",()=>trace("actif",get("mode"),"souris",get("drag"),"clavier",get("keys")));
function schedule(d,points,source){
 const scene=canvas.scene, size=canvas.grid.size;
 const path=route(d,points,size,get("mode"));
 if(!path?.length){trace(source,"trajet hors grille ou vide");return;}
 if(jobs.has(d)){trace(source,"pas en cours");return false;}
 const job={cancel:false,x:d.x,y:d.y,z:d.elevation};
 jobs.set(d,job);
 trace(source,path.length,"pas",path.map(p=>[p.x,p.y]));
 // Let the rejected native request unwind before starting a new API movement.
 setTimeout(()=>run(scene,d,path,size,job,source).catch(report).finally(()=>jobs.delete(d)),0);
 return false;
}
Hooks.on("preMoveToken",(d,m,op)=>{
 try{
   if(op?.kobBoardStep || m.method==="api" || get("mode")==="off")return;
   const source=m.method;
   trace("demande",source);
   if(!(source==="dragging"&&get("drag") || source==="keyboard"&&get("keys")))return;
   if(!eligible(canvas.scene,d)||canvas.tokens.controlled.length>1 || (game.paused&&!game.user.isGM)){
     trace("hors périmètre : sélection, droits, grille, pause ou combat");return;
   }
   const end=m.destination;
   if(!end || !Number.isFinite(end.x)||!Number.isFinite(end.y))return;
   const pts=[...(m.pending?.waypoints??[]),end];
   if(pts.some(p=>p.teleport || p.action==="teleport" || ["width","height","elevation","depth","level"].some(k=>p[k]!=null && p[k]!==d[k]))) {
     trace("déplacement spécial laissé à Foundry");return;
   }
   const path=pts.filter((p,i)=>i===pts.length-1 || p.explicit || p.checkpoint)
     .map(({x,y})=>({x,y}));
   return schedule(d,path,source);
 }catch(e){report(e);}
});
async function run(scene,d,path,size,job,source){
 for(let i=0;i<path.length;i++){
   if(job.cancel || !eligible(scene,d) || scene.tokens.get(d.id)!==d ||
      job.x!==d.x || job.y!==d.y || job.z!==d.elevation ||
      (game.paused&&!game.user.isGM) || get("mode")==="off")return;
   const p=path[i];
   if(blocked(d.object,p.x,p.y,size)){ui.notifications.info("Plateau · Passage bloqué.");return;}
   const duration=get("duration");
   const speed=1000*Math.hypot(p.x-d.x,p.y-d.y)/size/duration;
   const ok=await d.move([{...p,explicit:true}],{method:"api",kobBoardStep:true,
     autoRotate:get("rotate"),showRuler:false,animate:true,pan:false,
     animation:{duration,movementSpeed:speed},split:i===0});
   if(!ok){trace("pas refusé",i+1);return;}
   await d.object?.movementAnimationPromise;
   job.x=p.x;job.y=p.y;
   if(d.x!==p.x||d.y!==p.y){trace("position modifiée, arrêt");return;}
   if(i+1<path.length || source==="keyboard")await wait(get("delay"));
 }
}
// A visual scale pulse only. Never write scale to the token document.
Hooks.on("moveToken",(doc,m,op)=>{
 if((!op?.kobBoardStep && !jobs.has(doc)) || !doc.object?.mesh || !get("hop"))return;
 const mesh=doc.object.mesh, height=get("hop")/100;
 visuals.get(mesh)?.();
 let frame,base,last,ended=false;
 function restore(){
   if(!mesh.destroyed && last && mesh.scale.x===last.x && mesh.scale.y===last.y) mesh.scale.set(base.x,base.y);
   last=null;
 }
 function end(){if(ended)return;ended=true;cancelAnimationFrame(frame);restore();visuals.delete(mesh);}
 visuals.set(mesh,end);
 const start=performance.now(),duration=m?.animation?.duration||get("duration");
 function tick(now){
   if(ended)return;
   if(mesh.destroyed || now>=start+duration){end();return;}
   restore();
   base={x:mesh.scale.x,y:mesh.scale.y};
   const f=1+height*Math.sin(Math.PI*Math.max(0,now-start)/duration);
   last={x:base.x*f,y:base.y*f};
   mesh.scale.set(last.x,last.y);
   frame=requestAnimationFrame(tick);
 }
 frame=requestAnimationFrame(tick);
 m?.animation?.ended?.then?.(end,end);
});
