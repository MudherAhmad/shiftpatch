"use strict";
const {bays,jobs,time,label,plan,draft}=ShiftPatch;
const $=id=>document.getElementById(id);
function el(tag,txt){const node=document.createElement(tag);if(txt!==undefined) node.textContent=txt;return node;}
const readTime=input=>{const [h,m]=input.value.split(":").map(Number);return h*60+m;};
for(const b of bays){const option=el("option",b.label);option.value=b.id;$("bay").append(option);}
const range=j=>time(j.start)+"–"+time(j.end);
function timeline(title,entries){
 const block=el("div");block.className="timeline";
 const ticks=el("div");ticks.className="ticks";
 for(const n of [480,600,720,840,960,1080])ticks.append(el("span",time(n)));
 block.append(el("h3",title),ticks);
 for(const bay of bays){
  const lane=el("div"), track=el("div");
  lane.className="lane";track.className="track";
  lane.append(el("span","Bay "+bay.id.replace("lift","A").replace("bench","B").replace("flex","C")),track);
  for(const entry of entries.filter(x=>x.bay===bay.id)){
   const tile=el("span",entry.closed?"OUT":entry.id.split("-")[1]);
   tile.tabIndex=0;
   tile.className="slot"+(entry.closed?" closed":entry.moved?" moved":"");
   tile.style.left=((entry.start-480)/6)+"%";
   tile.style.width=((entry.end-entry.start)/6)+"%";
   tile.title=(entry.closed?"Bay closed":entry.label)+" · "+label(entry.bay)+" · "+range(entry);
   tile.setAttribute("aria-label",tile.title);
   track.append(tile);
  }
  block.append(lane);
 }
 return block;
}
function render(){
 $("error").textContent="";
 try{
  const outage={bay:$("bay").value,start:readTime($("start")),end:readTime($("end"))};
  const result=plan(outage);
  const moved=result.moves.filter(m=>m.slot).length, overflow=result.moves.length-moved;
  $("summary").replaceChildren();
  for(const [name,value] of [["Unchanged",result.kept.length],["Reassigned",moved],["Needs follow-up",overflow]]){
   const stat=el("div");if(name==="Needs follow-up"&&value)stat.className="warning";stat.append(el("strong",value),el("span",name));$("summary").append(stat);
  }
  $("schedule").replaceChildren(timeline("Before · existing bookings",jobs),timeline("After · proposed plan",[...result.kept,...result.moves.filter(m=>m.slot).map(m=>({...m.slot,moved:true,label:m.job.label})),{...outage,closed:true}]));
  $("plan").replaceChildren();
  if(!result.moves.length)$("plan").append(el("p","No bookings overlap this closure."));
  for(const change of result.moves){
   const {job,slot}=change, item=el("article");item.className="job";
   const h=el("h3"),id=el("span",job.id);id.className="job-id";h.append(id,el("span",job.label));item.append(h);
   const route=el("div"),before=el("div"),after=el("div");route.className="route";
   before.append(el("strong","Before"),el("span",range(job)+" · "+label(job.bay)));
   after.append(el("strong",slot?"Proposed":"Follow-up"),el("span",slot?range(slot)+" · "+label(slot.bay):"No compatible "+(job.end-job.start)+" min slot after "+time(job.start)+(job.type==="lift"?" (lift required).":".")));
   if(!slot)after.className="hold";
   route.append(before,after); item.append(route);
   const details=el("details"), body=el("textarea");body.readOnly=true;body.value=draft(change);body.setAttribute("aria-label","Customer draft for "+job.id);
   const button=el("button","Copy draft"),feedback=el("span");button.type="button";button.className="secondary";feedback.className="note";feedback.setAttribute("role","status");
   button.addEventListener("click",async()=>{try{if(!navigator.clipboard)throw Error();await navigator.clipboard.writeText(body.value);feedback.textContent="Copied. Nothing sent.";}catch{body.focus();body.select();feedback.textContent="Draft selected. Use your device’s Copy command."; }});
   details.append(el("summary","Customer draft · not sent"),body,button,feedback);item.append(details);$("plan").append(item);
  }
 }catch(err){
  $("summary").replaceChildren();$("plan").replaceChildren();$("schedule").replaceChildren();$("error").textContent=err.message;
 }
}
$("form").addEventListener("input",()=>{
 $("error").textContent="";
 $("plan").replaceChildren(el("p","Scenario changed. Build the recovery plan to see updated moves."));
 $("summary").replaceChildren();
 $("schedule").replaceChildren(timeline("Before · existing bookings",jobs));
});
$("form").addEventListener("submit",e=>{e.preventDefault();render();});
$("overflow").addEventListener("click",()=>{$("bay").value="lift";$("start").value="10:00";$("end").value="13:00";render();});
render();