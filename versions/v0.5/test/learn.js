/* ¿Aporta el aprendizaje en vida? Mismo cerebro, mismos cuerpos y mundos idénticos:
   solo cambia si el aprendizaje está activo (learn.scale) o apagado.
   Uso: node test/learn.js <semillaInicio> <semillaFin>  (una fila por semilla) */
require('../src/engine.js');const E=Evo;const copy=o=>JSON.parse(JSON.stringify(o));
const SEASON=+(process.env.SEASON||0);
function assay(pool,seed,learnOn){
 const w=E.createWorld(seed,{initial:60,foodCap:300,foodRate:0.8,toxins:20,season:SEASON});
 if(!learnOn)w.config.learn.scale=0;
 w.organisms.forEach((o,i)=>{const src=pool[i%pool.length];o.genome=copy(src.genome);o.plasticity=src.plasticity;
  o.state=new Array(o.genome.nodes.length).fill(0);o.learned={};delete o.net;
  o.speed=0.8;o.efficiency=1;o.tolerance=0.5;o.energy=85;o.cooldown=1e9;o.maxAge=1e9});
 const all=[...w.organisms];let life=0;
 for(let t=0;t<1500;t++){E.step(w);life+=w.organisms.length}
 return{food:all.reduce((a,o)=>a+o.eaten,0)/all.length,life:life/all.length,alive:w.organisms.length/all.length};
}
const a=+process.argv[2]||1,b=+process.argv[3]||a;
for(let seed=a;seed<=b;seed++){
 const evo=E.createWorld(seed,{season:SEASON});for(let i=0;i<20000&&evo.organisms.length;i++)E.step(evo);
 if(!evo.organisms.length){console.log(JSON.stringify({semilla:seed,extinguida:true}));continue}
 const pool=evo.organisms.slice(0,60).map(o=>({genome:o.genome,plasticity:o.plasticity}));
 const rnd=E.createWorld(seed+5000,{initial:60}).organisms.map(o=>({genome:o.genome,plasticity:o.plasticity}));
 const plastMedia=pool.reduce((s,p)=>s+p.plasticity,0)/pool.length;
 const avg=(g,on)=>{const r=[901,902,903].map(s=>assay(g,s,on));return k=>r.reduce((a,x)=>a+x[k],0)/3};
 const E1=avg(pool,true),E0=avg(pool,false),A1=avg(rnd,true),A0=avg(rnd,false);
 console.log(JSON.stringify({semilla:seed,gen:evo.maxGen,plasticidad:+plastMedia.toFixed(3),
  evol_con:+E1('food').toFixed(2),evol_sin:+E0('food').toFixed(2),azar_con:+A1('food').toFixed(2),azar_sin:+A0('food').toFixed(2),
  vida_evol_con:Math.round(E1('life')),vida_evol_sin:Math.round(E0('life')),vida_azar_con:Math.round(A1('life')),vida_azar_sin:Math.round(A0('life')),
  vivos_evol_con:+E1('alive').toFixed(2),vivos_evol_sin:+E0('alive').toFixed(2),vivos_azar_con:+A1('alive').toFixed(2),vivos_azar_sin:+A0('alive').toFixed(2)}));
}
