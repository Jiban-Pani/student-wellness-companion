"use client";
import {useState} from "react";
import {ResponsiveContainer,LineChart,Line,BarChart,Bar,XAxis,YAxis,Tooltip} from "recharts";
import {useEntries,MOODS} from "@/components/ui";

export default function Analytics(){
  const {data,error}=useEntries();const [days,setDays]=useState(7);
  if(!data)return <p>{error||"Loading trends"}</p>;
  const since=new Date(Date.now()-(days-1)*864e5).toLocaleDateString("en-CA");
  const rows=data.entries.filter(e=>e.entry_date>=since);
  const dates=[...new Set(rows.map(e=>e.entry_date))].sort();
  const points=dates.map(d=>{const a=rows.filter(e=>e.entry_date===d);const m=(k:"mood"|"stress")=>+(a.reduce((s,e)=>s+e[k],0)/a.length).toFixed(1);
    return{date:d.slice(5),mood:m("mood"),stress:m("stress"),entries:a.length}});
  const dist=MOODS.map((m,i)=>({date:m,count:rows.filter(e=>e.mood===i+1).length}));
  const chart=(title:string,key:string,d:object[],bar:boolean,max?:number)=>{const C=bar?BarChart:LineChart;return(
    <div className="card"><h2>{title}</h2><ResponsiveContainer width="100%" height={220}>
      <C data={d}><XAxis dataKey="date"/><YAxis width={30} allowDecimals={false} domain={[0,max??"auto"]}/><Tooltip/>
        {bar?<Bar dataKey={key} fill="#0f766e"/>:<Line dataKey={key} stroke="#1d2b4f" strokeWidth={3}/>}</C>
    </ResponsiveContainer></div>)};
  return(<>
    <h1>Your trends</h1>
    <div className="flex gap-2">{[[7,"Week"],[30,"Month"]].map(([n,t])=><button key={n} className="btn" disabled={days===n} onClick={()=>setDays(+n)}>{t}</button>)}</div>
    {dates.length<2?<p className="card">Write on at least two different days in this period to see trends.</p>:<>
      <p className="card">Average stress: {(rows.reduce((s,e)=>s+e.stress,0)/rows.length).toFixed(1)}/10</p>
      {chart("Mood",'mood',points,false,5)}{chart("Stress","stress",points,false,10)}{chart("Mood distribution","count",dist,true)}{chart("Journal activity","entries",points,true)}</>}
  </>);
}
