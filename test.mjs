import assert from "node:assert/strict";
import {route} from "./path.mjs";
for (const mode of ["4","8"]) for(let x=-16;x<=16;x++) for(let y=-16;y<=16;y++){
  let prev={x:0,y:0};
  const steps=route(prev,[{x:x*100,y:y*100}],100,mode);
  const distance=(a,b)=>mode==="4"?Math.abs(a)+Math.abs(b):Math.max(Math.abs(a),Math.abs(b));
  assert.equal(steps.length,distance(x,y));
  for (const step of steps){
    assert.equal(distance(step.x-prev.x,step.y-prev.y),100);
    prev=step;
  }
  assert.equal(prev.x,x*100);
  assert.equal(prev.y,y*100);
}
