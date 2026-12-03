/* Experimento comparativo. ¿Los cerebros que han evolucionado consiguen más alimento que cerebros aleatorios?
   Mundos de prueba idénticos, sin reproducción ni mutación, cuerpos iguales: solo cambia el cerebro. */
require('../src/engine.js');const E=Evo;const copy=o=>JSON.parse(JSON.stringify(o));
function assay(genomes,seed){
 const w=E.createWorld(seed,{initial:60,foodCap:300,foodRate:0.8,toxins:20});
 w.organisms.forEach((o,i)=>{o.genome=copy(genomes[i%genomes.length]);o.state=new Array(o.genome.nodes.length).fill(0);delete o.net;Object.defineProperty(o,'net',{value:null,writable:true,configurable:true});
  o.speed=0.8;o.efficiency=1;o.tolerance=0.5;o.energy=85;o.cooldown=1e9;o.maxAge=1e9});
 const all=[...w.organisms];let life=0;
 for(let t=0;t<1500;t++){E.step(w);life+=w.organisms.length}
 return{food:all.reduce((a,o)=>a+o.eaten,0)/all.length,life:life/all.length,alive:w.organisms.length/all.length};
}
const rows=[];
for(let seed=1;seed<=8;seed++){
 const evo=E.createWorld(seed);for(let i=0;i<30000&&evo.organisms.length;i++)E.step(evo);
 if(!evo.organisms.length){console.log('semilla',seed,'extinguida; excluida');continue}
 const rnd=E.createWorld(seed+5000,{initial:60}).organisms.map(o=>o.genome);
 const pool=evo.organisms.slice(0,60).map(o=>o.genome);
 const avg=g=>{const r=[901,902,903].map(s=>assay(g,s));return k=>r.reduce((a,x)=>a+x[k],0)/3};
 const A=avg(rnd),B=avg(pool);
 rows.push({semilla:seed,gen:evo.maxGen,comida_azar:+A('food').toFixed(2),comida_evol:+B('food').toFixed(2),vida_azar:Math.round(A('life')),vida_evol:Math.round(B('life')),vivos_azar:+A('alive').toFixed(2),vivos_evol:+B('alive').toFixed(2)});
 console.log(JSON.stringify(rows.at(-1)));
}
const m=k=>(rows.reduce((a,r)=>a+r[k],0)/rows.length).toFixed(2);
console.log('MEDIA',['comida_azar','comida_evol','vida_azar','vida_evol','vivos_azar','vivos_evol'].map(k=>k+'='+m(k)).join(' '));
console.log('semillas donde el evolucionado come más:',rows.filter(r=>r.comida_evol>r.comida_azar).length+'/'+rows.length);
