"use client";
import Link from "next/link";
import {useCallback,useEffect,useState} from "react";

export type Entry={id:string;title:string;body:string;mood:number;stress:number;entry_date:string;distress:boolean;
  ai:null|{summary:string;patterns:string[];suggestions:string[];breathing:string;needsSupport:boolean}};
export const MOODS=["Very low","Low","Okay","Good","Great"];

export async function api(url:string,init?:RequestInit){
  const r=await fetch(url,init);const j=await r.json().catch(()=>({}));
  if(!r.ok)throw new Error(j.error||"Something went wrong. Try again.");
  return j;
}
export function useEntries(){
  const [data,setData]=useState<{name:string;email:string;entries:Entry[]}>();
  const [error,setError]=useState("");
  const load=useCallback(()=>api("/api/journal").then(setData).catch(e=>setError(e.message)),[]);
  useEffect(()=>{load()},[load]);
  return{data,error,load};
}
export const SupportBanner=()=>(
  <div role="alert" className="card border-2 border-sun">
    <p>It sounds like things may be really heavy right now. You deserve support from a person.</p>
    <p className="mt-2">In immediate danger, call <a className="font-bold underline" href="tel:112">112</a>. To talk to someone, call Tele-MANAS on <a className="font-bold underline" href="tel:14416">14416</a>. <Link className="underline" href="/support">See all support options</Link></p>
  </div>);
export const List=({items}:{items:string[]})=><ul className="list-disc pl-5">{items.map((s,i)=><li key={i}>{s}</li>)}</ul>;
