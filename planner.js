(function(root){
"use strict";
const OPEN=480,CLOSE=1080,STEP=15;
const bays=[
 {id:"lift",label:"Bay A · Lift",capabilities:["lift","general"]},
 {id:"bench",label:"Bay B · Service",capabilities:["general"]},
 {id:"flex",label:"Bay C · Flex lift",capabilities:["lift","general"]}
];
const jobs=[
 {id:"SP-01",label:"Brake inspection",bay:"lift",start:540,end:600,type:"lift"},
 {id:"SP-02",label:"Undercarriage check",bay:"lift",start:600,end:675,type:"lift"},
 {id:"SP-03",label:"Battery & fluids",bay:"lift",start:690,end:735,type:"general"},
 {id:"SP-04",label:"Suspension diagnostics",bay:"lift",start:960,end:1050,type:"lift"},
 {id:"SP-05",label:"Oil service",bay:"bench",start:600,end:690,type:"general"},
 {id:"SP-06",label:"Seasonal check",bay:"bench",start:810,end:870,type:"general"},
 {id:"SP-07",label:"Wheel alignment",bay:"flex",start:615,end:705,type:"lift"},
 {id:"SP-08",label:"Lift calibration",bay:"flex",start:915,end:1080,type:"lift"}
];
const overlaps=(a,b)=>a.start<b.end&&b.start<a.end;
const time=n=>String(Math.floor(n/60)).padStart(2,"0")+":"+String(n%60).padStart(2,"0");
const label=id=>bays.find(b=>b.id===id).label;
function plan(outage, source=jobs){
 if(!outage||!bays.some(b=>b.id===outage.bay)||!Number.isInteger(outage.start)||!Number.isInteger(outage.end)||outage.start<OPEN||outage.end>CLOSE||outage.start>=outage.end||outage.start%STEP||outage.end%STEP) throw new RangeError("Choose a valid 15-minute window within 08:00–18:00.");
 const affected=source.filter(j=>j.bay===outage.bay&&overlaps(j,outage)).sort((a,b)=>a.start-b.start||a.id.localeCompare(b.id));
 const hit=new Set(affected.map(j=>j.id));
 const kept=source.filter(j=>!hit.has(j.id));
 const busy=[...kept,outage], moves=[];
 for(const job of affected){
   const duration=job.end-job.start; let slot=null;
   for(let start=job.start;start+duration<=CLOSE&&!slot;start+=STEP){
     for(const bay of bays){
       if(!bay.capabilities.includes(job.type)) continue;
       const candidate={id:job.id,bay:bay.id,start,end:start+duration};
       if(!busy.some(block=>block.bay===candidate.bay&&overlaps(block,candidate))){
         slot=candidate;busy.push(slot);break;
       }
     }
   }
   moves.push({job,slot});
 }
 return {kept,moves};
}
function draft({job,slot}){
 if(!slot) return "Hi, we need to reschedule your "+job.label.toLowerCase()+" ("+job.id+") due to workshop downtime. We don’t have a confirmed replacement time yet. Please reply so we can arrange a new slot. Sorry for the inconvenience.";
 if(slot.start===job.start) return "Hi, your "+job.label.toLowerCase()+" ("+job.id+") is still scheduled for "+time(job.start)+". We’ve changed the workshop bay internally. No action is needed.";
 return "Hi, due to workshop downtime, can we move your "+job.label.toLowerCase()+" ("+job.id+") from "+time(job.start)+" to "+time(slot.start)+" today? Please reply to confirm before coming in. Sorry for the inconvenience.";
}
const api={bays,jobs,overlaps,time,label,plan,draft};
if(typeof module!=="undefined") module.exports=api; else root.ShiftPatch=api;
})(typeof globalThis!=="undefined"?globalThis:this);