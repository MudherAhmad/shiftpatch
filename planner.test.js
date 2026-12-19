const test=require("node:test");
const assert=require("node:assert/strict");
const {bays,jobs,plan,draft,overlaps}=require("./planner");
const outage={bay:"lift",start:600,end:780};
test("protects the original schedule; fits only eligible bays and 15-minute slots",()=>{
 const before=JSON.stringify(jobs),p=plan(outage);
 assert.deepEqual(p.moves.map(m=>m.job.id),["SP-02","SP-03"]);
 assert.equal(p.kept.length,6);
 const all=[...p.kept,outage,...p.moves.map(m=>m.slot)];
 for(const [i,a] of all.entries())for(const b of all.slice(i+1))if(a.bay===b.bay) assert.equal(overlaps(a,b),false);
 for(const {job,slot} of p.moves){assert.ok(bays.find(b=>b.id===slot.bay).capabilities.includes(job.type));assert.equal(slot.end-slot.start,job.end-job.start);assert.ok(slot.start>=job.start);assert.equal(slot.start%15,0);}
 assert.equal(JSON.stringify(jobs),before);
});
test("flags full-day overflow; draft does not promise a slot",()=>{
 const p=plan({bay:"lift",start:480,end:1080}),m=p.moves.find(m=>m.job.id==="SP-04");
 assert.ok(m);assert.equal(m.slot,null);assert.match(draft(m),/don’t have a confirmed replacement/);
});
test("touching boundaries are not collisions",()=>assert.equal(overlaps({start:540,end:600},{start:600,end:615}),false));
test("invalid windows are rejected and empty windows produce no moves",()=>{
 assert.throws(()=>plan({bay:"lift",start:630,end:600}),RangeError);
 assert.equal(plan({bay:"lift",start:480,end:495}).moves.length,0);
});
test("delayed customer draft asks for confirmation rather than claiming a booking",()=>{
 assert.match(draft(plan(outage).moves[0]),/reply to confirm/);
});
test("every supported bay/window preserves job count, compatibility, duration and availability",()=>{
 for(const bay of bays)for(let start=480;start<1080;start+=15)for(let end=start+15;end<=1080;end+=15){
   const outage={bay:bay.id,start,end};
   const {kept,moves}=plan(outage);
   assert.equal(kept.length+moves.length,jobs.length);
   for(const j of kept)assert.ok(j.bay!==bay.id||!overlaps(j,outage));
   const slots=moves.filter(m=>m.slot);
   for(const {job,slot} of slots){
     assert.ok(bays.find(b=>b.id===slot.bay).capabilities.includes(job.type));
     assert.equal(slot.end-slot.start,job.end-job.start);
     assert.ok(slot.start>=job.start&&slot.end<=1080);
     assert.ok(slot.bay!==bay.id||!overlaps(slot,outage));
   }
   const occupied=[...kept,...slots.map(m=>m.slot)];
   for(const [i,a] of occupied.entries())for(const b of occupied.slice(i+1))if(a.bay===b.bay)assert.ok(!overlaps(a,b));
 }
});
test("featured outage keeps 4, moves 3 and leaves only SP-04 for follow-up",()=>{
 const p=plan({bay:"lift",start:480,end:1080});
 assert.equal(p.kept.length,4);
 assert.equal(p.moves.filter(m=>m.slot).length,3);
 assert.deepEqual(p.moves.filter(m=>!m.slot).map(m=>m.job.id),["SP-04"]);
 const partial=plan({bay:"lift",start:600,end:780});
 assert.ok(["SP-01","SP-04"].every(id=>partial.kept.some(j=>j.id===id)));
 const mid=plan({bay:"lift",start:555,end:630});
 assert.deepEqual(mid.moves.map(m=>m.job.id),["SP-01","SP-02"]);
 assert.ok(mid.moves.every(m=>m.slot&&m.slot.bay==="flex"));
});