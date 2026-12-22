import contacts from "@/data/support.json";
export default function Support(){
  return(<>
    <h1>You don’t have to handle this alone</h1>
    <p>If you are in immediate danger, call 112 or go to the nearest hospital. Stay near someone you trust.</p>
    {contacts.map(c=><div key={c.name} className="card"><h2>{c.name}</h2><p>{c.note}</p>
      <p className="my-3 flex flex-wrap gap-2">{c.phone.map(p=><a key={p} className="btn" href={"tel:"+p}>Call {p}</a>)}</p>
      <a className="text-sm underline" href={c.source} target="_blank" rel="noreferrer">Source</a></div>)}
    <p>These numbers are for India. Your college may have its own counsellor; add them in data/support.json.</p>
  </>);
}
