import "./globals.css";
import Link from "next/link";
import {HeartHandshake} from "lucide-react";
export const metadata={title:"Student Wellness Companion"};
export default function Root({children}:{children:React.ReactNode}){
  return(<html lang="en"><head><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@400;600;700&display=swap"/></head><body>
    <nav className="flex flex-wrap gap-4 bg-ink p-4 text-white">
      {["dashboard","journal","analytics","planner"].map(p=><Link key={p} href={"/"+p} className="capitalize">{p}</Link>)}
      <Link href="/support" className="ml-auto flex gap-1 text-sun"><HeartHandshake size={20}/>Get support</Link>
    </nav>
    <main className="mx-auto max-w-3xl space-y-4 p-4">{children}</main>
    <footer className="p-4 text-center text-sm">AI suggestions are not medical advice. In an emergency call 112.</footer>
  </body></html>);
}
