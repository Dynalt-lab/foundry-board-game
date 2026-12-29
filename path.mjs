// Merge the crossings of the two axes. A corner tie prioritizes the longer axis.
export function route(doc,points,size,mode) {
 const result=[];
 let {x,y}=doc;
 if (!(size>0) || x%size || y%size) return null;
 for(const p of points){
   if(!p || (p.action && p.action!=="walk") || p.teleport || p.resize ||
      ["width","height","elevation","depth","level"].some(k=>p[k]!=null && p[k]!==doc[k])) return null;
   const dx=((p.x??x)-x)/size, dy=((p.y??y)-y)/size;
   if(!Number.isInteger(dx)||!Number.isInteger(dy)) return null;
   const a=Math.abs(dx),b=Math.abs(dy),n=Math.max(a,b);
   if(n>128) throw Error("Trajet limité à 128 pas.");
   let i=0,j=0;
   while(i<a || j<b){
     let u,v;
     if(mode==="8"){
       const k=Math.max(i,j)+1;
       u=Math.round(k*a/n)-i; v=Math.round(k*b/n)-j;
     }else{
       const d=(2*i+1)*b-(2*j+1)*a;
       u=Number(d<0 || (d===0 && a>=b)); v=1-u;
     }
     i+=u;j+=v;x+=u*Math.sign(dx)*size;y+=v*Math.sign(dy)*size;
     result.push({x,y,snapped:true,explicit:i===a && j===b});
     if(result.length>128) throw Error("Trajet limité à 128 pas.");
   }
 }
 return result;
}
