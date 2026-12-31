"use client";
import { useState } from "react";
import { VENTURES, tierOf } from "@/lib/portfolio";
import { MISSIONS } from "@/lib/missions";

const starts = [
  ["ecosystem","Explore the ecosystem",VENTURES.length+" companies, platforms and projects"],
  ["impact","See the impact map",MISSIONS.length+" missions across the portfolio"],
  ["proof","Check the evidence",VENTURES.filter(v=>tierOf(v)==="live-public").length+" live public experiences"]
];

export function Hero(){
  const [paused,pause]=useState(false);
  return <section id="top" className="canopy" data-testid="hero" data-paused={paused}>
    <div className="night" aria-hidden="true">
      {Array.from({length:60},(_,i)=><i key={i} style={{left:(40+i*37.2%59)+"%",top:(9+i*17.3%67)+"%",animationDelay:-i*.41+"s"}}/>)}
    </div>
    <div className="opening">
      <h1>Ideas take root.<br/><span>Companies grow.</span></h1>
      <p data-testid="hero-identity">Nirmata Holdings builds and backs companies in AI, health, agriculture and beyond. They share one rule: people stay in charge of consequential decisions.</p>
      <div className="heroLinks"><a href="#guide">Find your venture <b>→</b></a><a href="#ecosystem" data-testid="hero-cta-portfolio">Explore the ecosystem <b>→</b></a></div>
    </div>
    <div className="starts">
      <div className="startLabel">Start here<button onClick={()=>pause(!paused)} aria-label={paused?"Play motion":"Pause motion"}>{paused?"▶":"Ⅱ"}</button></div>
      <div className="directions">{starts.map(([id,title,desc],i)=><a key={id} href={"#"+id} data-testid={i===1?"hero-cta-atlas":i===2?"hero-cta-proof":undefined}>
        <strong>0{i+1}</strong><span>{title}<small>{desc}</small></span><b>↗</b>
      </a>)}</div>
    </div>
  </section>
}
