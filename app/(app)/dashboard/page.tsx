"use client";
import Link from "next/link";
import {useEntries,MOODS,SupportBanner,List} from "@/components/ui";

export default function Dashboard(){
  const {data,error}=useEntries();
  if(!data)return <p>{error||"Loading your dashboard"}</p>;
  const all=data.entries;const today=new Date().toLocaleDateString("en-CA");
  const now=all.find(e=>e.entry_date===today);
  const since=new Date(Date.now()-6*864e5).toLocaleDateString("en-CA");
  const week=all.filter(e=>e.entry_date>=since);
  const avg=(k:"mood"|"stress")=>week.length?(week.reduce((s,e)=>s+e[k],0)/week.length).toFixed(1):"-";
  const tip=all.find(e=>e.ai)?.ai;
  async function out(){await fetch("/api/auth/logout",{method:"POST"});location.href="/login"}
  return(<>
    <h1>Welcome, {data.name}</h1>
    <p>{data.email} <button className="underline" onClick={out}>Sign out</button></p>
    {week.some(e=>e.distress||e.ai?.needsSupport)&&<SupportBanner/>}
    <div className="card"><h2>Today</h2><p>{now?`Mood: ${MOODS[now.mood-1]}. Stress: ${now.stress}/10.`:"No check-in yet today."}</p>
      <p>Last 7 days: {week.length} entries, average mood {avg("mood")}/5, stress {avg("stress")}/10.</p></div>
    <div className="grid grid-cols-2 gap-3">{[["journal","Write in journal"],["analytics","See trends"],["planner","Plan study time"],["support","Find support"]].map(([h,t])=><Link key={h} href={"/"+h} className="btn text-center">{t}</Link>)}</div>
    <div className="card"><h2>Recent entries</h2>{all.length?<List items={all.slice(0,5).map(e=>`${e.entry_date}: ${e.title}`)}/>:<p>Your entries will appear here.</p>}</div>
    <div className="card"><h2>Latest suggestions</h2>{tip?<List items={tip.suggestions}/>:<p>Analyze a journal entry to get suggestions.</p>}</div>
  </>);
}
