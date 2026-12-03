/* Las pruebas obligatorias (parte de motor). Uso: node test/mandatory.js */
require('../src/engine.js');const E=Evo,assert=require('assert');
let fail=0;const test=(name,fn)=>{try{console.log('OK   ',name,'—',fn()||'')}catch(e){fail++;console.log('FALLA',name,'—',e.message)}};
const clone=o=>JSON.parse(JSON.stringify(o));
const canon=g=>JSON.stringify({n:[...g.nodes].sort((a,b)=>a.id-b.id),c:[...g.conns].sort((a,b)=>a.id-b.id)});
const allValid=w=>w.organisms.forEach(o=>assert.deepStrictEqual(E.validateGenome(o.genome),[]));
const run=(w,n)=>{for(let i=0;i<n&&w.organisms.length;i++)E.step(w);return w};

test('1. Nacen con red válida',()=>{const w=E.createWorld(11);allValid(w);assert(w.organisms.every(o=>o.genome.conns.length>0));return `${w.organisms.length} fundadores válidos, ${new Set(w.organisms.map(o=>canon(o.genome))).size} redes distintas`});
test('2. Las redes producen acciones',()=>{const w=run(E.createWorld(11),1);const outs=w.organisms.map(o=>JSON.stringify(o.outputs));assert(w.organisms.every(o=>o.outputs.every(Number.isFinite)));assert(new Set(outs).size>50);
 const o=w.organisms[0];o.genome.conns=[{id:999999,f:16,t:E.NI+E.OUT.mx,w:3,by:0}];E.compile(o);const x=new Array(E.NI).fill(0);x[16]=1;const a=E.think(o,x)[E.OUT.mx];x[16]=-1;const b=E.think(o,x)[E.OUT.mx];assert(a>0.9&&b<-0.9);return `${new Set(outs).size} patrones de salida distintos; entrada ±1 → salida ${a.toFixed(3)} / ${b.toFixed(3)}`});
test('2b. Memoria recurrente',()=>{const w=E.createWorld(1,{initial:1});const o=w.organisms[0],h=E.NI+E.OUT.mx;o.genome.conns=[{id:1,f:0,t:h,w:3,by:0},{id:2,f:h,t:h,w:3,by:0}];E.compile(o);const x=new Array(E.NI).fill(0);x[0]=1;E.think(o,x);x[0]=0;let v;for(let i=0;i<20;i++)v=E.think(o,x)[0];assert(v>0.9);return `20 pasos sin entrada, salida ${v.toFixed(3)}`});
function mutTest(type,measure,sign){const w=E.createWorld(3,{initial:1}),g=w.organisms[0].genome;if(type!=='addNeuron')for(let i=0;i<3;i++)E.mutateOne(w,g,'addNeuron',7);const a=measure(g);const m=E.mutateOne(w,g,type,7);assert(m,'no mutó '+type);assert(sign(measure(g)-a),type);assert.deepStrictEqual(E.validateGenome(g),[]);return `${type}: ${a} → ${measure(g)}`}
const nc=g=>g.conns.length,nn=g=>E.hiddenCount(g);
test('3. Crear y eliminar conexiones',()=>[mutTest('addConn',nc,d=>d===1),mutTest('delConn',nc,d=>d===-1),mutTest('dupConn',nc,d=>d===1)].join('; '));
test('4. Añadir y eliminar neuronas',()=>[mutTest('addNeuron',nn,d=>d===1),mutTest('delNeuron',nn,d=>d===-1),mutTest('dupNeuron',nn,d=>d===1)].join('; '));
test('4b. Estrés: 20.000 mutaciones sin redes inválidas',()=>{const w=E.createWorld(4,{initial:1,mut:{scale:5}});let g=w.organisms[0].genome,b={speed:.5,efficiency:1,tolerance:.5},mh=0,mc=0;for(let i=0;i<20000;i++){E.mutate(w,g,b,i+2);const e=E.validateGenome(g);assert(!e.length,i+': '+e[0]);mh=Math.max(mh,nn(g));mc=Math.max(mc,nc(g))}return `máximos alcanzados: ${mh} neuronas, ${mc} conexiones`});
test('5. Herencia',()=>{const w=E.createWorld(5,{mut:{scale:0}});const p=w.organisms[0];p.learned={[p.genome.conns[0].id]:2};const c=E.reproduce(w,p);assert.strictEqual(canon(c.genome),canon(p.genome));assert.notStrictEqual(c.genome,p.genome);assert.deepStrictEqual(c.learned,{});assert.strictEqual(w.genealogy[c.id].p,p.id);c.genome.conns[0].w=4.9;assert.notStrictEqual(p.genome.conns[0].w,4.9);
 w.config.mut.scale=1;const kids=[];for(let i=0;i<100;i++){p.energy=100;kids.push(canon(E.reproduce(w,p).genome))}assert(new Set(kids).size>50);return `copia exacta e independiente sin mutación; aprendizaje no heredado; ${new Set(kids).size}/100 hermanos distintos con mutación`});
test('5b. El ajuste aprendido actúa sin tocar el genoma',()=>{const w=E.createWorld(1,{initial:1});const o=w.organisms[0];o.genome.conns=[{id:1,f:0,t:E.NI,w:0,by:0}];const x=new Array(E.NI).fill(0);x[0]=1;E.compile(o);assert.strictEqual(E.think(o,x)[0],0);o.learned={1:2};E.compile(o);assert(E.think(o,x)[0]>.9);assert.strictEqual(o.genome.conns[0].w,0);return 'el ajuste actúa vía o.learned sin tocar el genoma'});
let long;
const P=process.env.PART,LONG=P!=='A',L7=P!=='A'&&P!=='C',L8=P!=='A'&&P!=='B';
if(LONG)test('6. Los cambios se registran y reconstruyen el cerebro',()=>{long=run(E.createWorld(2026),30000);assert(long.organisms.length);let muts=0;const types=new Set();for(const o of long.organisms){assert.strictEqual(canon(E.genomeAt(long,o.id)),canon(o.genome),'organismo '+o.id);for(const r of E.lineage(long,o.id))for(const m of r.muts){muts++;types.add(m.type)}}return `${long.organisms.length}/${long.organisms.length} cerebros vivos reconstruidos exactamente desde el fundador; tipos: ${[...types].join(',')}`});
if(L7)test('7. Guardar/cargar conserva cerebros e historial',()=>{const s=E.serialize(long),b=E.load(s);assert.strictEqual(E.serialize(b),s);const a=E.load(s);run(a,2000);run(b,2000);assert.strictEqual(E.serialize(a),E.serialize(b));const live=E.load(s);run(long,2000);assert.strictEqual(E.serialize(long),E.serialize(a),'el original y la copia divergen');return `${(s.length/1024|0)} KB; original y partida cargada idénticos tras 2.000 pasos más`});
test('7b. Misma semilla, mismo resultado',()=>{assert.strictEqual(E.serialize(run(E.createWorld(77),3000)),E.serialize(run(E.createWorld(77),3000)));return '3.000 pasos idénticos'});
test('7c. Migración desde 0.2.4',()=>{const old={version:'0.2.4',age:500,maxGen:3,nextId:9,resources:[{x:1,y:2,z:3,type:'food'}],organisms:[{id:1,x:50,y:50,z:50,energy:80,gen:3,age:10,speed:.7,efficiency:1.1,tolerance:.4,color:'hsl(170 85% 68%)',health:90,brain:[0,0,0,0,0]}]};const w=E.load(JSON.stringify(old));allValid(w);assert.strictEqual(w.organisms[0].gen,3);assert.strictEqual(w.age,500);run(w,200);return 'cuerpo, generación y edad conservados; red nueva'});
test('7d. Rechaza archivos dañados',()=>{const s=JSON.parse(E.serialize(E.createWorld(1)));const bad=[d=>d.organisms[0].genome.conns[0].t=9999,d=>d.organisms[0].energy='x',d=>d.version='9',d=>delete d.genealogy[d.organisms[0].id],d=>d.organisms[0].state.pop()];for(const f of bad){const d=clone(s);f(d);assert.throws(()=>E.load(JSON.stringify(d)))}assert.throws(()=>E.load('no json'));return `${bad.length+1} casos rechazados`});
test('7e. Rechaza archivos manipulados (hallazgos de la revisión)',()=>{const base=E.createWorld(8);run(base,1500);const s=E.serialize(base);const X='<img src=x onerror=alert(1)>';
 const first=d=>d.organisms[0],child=d=>Object.values(d.genealogy).find(r=>r.p);
 const bad=[d=>first(d).genome.conns[0].by=X,d=>first(d).genome.conns[0].id=X,d=>first(d).genome.nodes[0].id=X,d=>Object.values(d.genealogy)[0].died=X,d=>d.events=[null],d=>d.stats=[{t:0,pop:1}],d=>delete first(d).inputs,
  d=>child(d).muts=[null],d=>child(d).muts=[{type:'a',text:'a',ops:[['-c',{id:123456}]]}],d=>delete Object.values(d.genealogy).find(r=>!r.p).body0,d=>{const r=child(d);r.id=r.id+1},d=>first(d).genome.nodes[30].act='length',d=>d.nextConn=1,d=>d.nextNode=0];
 bad.forEach((f,i)=>{const d=JSON.parse(s);f(d);assert.throws(()=>E.load(JSON.stringify(d)),undefined,'caso '+i+' aceptado')});
 const d=JSON.parse(s);first(d).net={};run(E.load(JSON.stringify(d)),5);return bad.length+' manipulaciones rechazadas'});
test('7f. Límite de población menor que la inicial se conserva al cargar',()=>{const w=E.createWorld(9);w.config.maxPop=50;const b=E.load(E.serialize(w));assert.strictEqual(b.config.maxPop,50);run(w,1500);run(b,1500);assert.strictEqual(E.serialize(w),E.serialize(b));return 'idéntico tras 1.500 pasos'});
if(L8)test('8. Muchas generaciones',()=>{run(long,28000);assert(long.organisms.length);allValid(long);assert(long.organisms.every(o=>[o.x,o.y,o.z,o.energy,...o.state].every(Number.isFinite)));return `t=${long.age}, generación ${long.maxGen}, población ${long.organisms.length}, ${long.births} nacimientos, ${Object.keys(long.genealogy).length} registros de genealogía, guardado ${(E.serialize(long).length/1024|0)} KB`});
if(process.env.PART!=='B')test('9. Aprendizaje en vida: la recompensa escribe ajustes',()=>{const w=E.createWorld(6,{initial:1});const o=w.organisms[0];o.plasticity=0.5;
 o.genome.conns=[{id:1,f:0,t:E.NI,w:0,by:0}];o.genome.nodes[E.NI].b=1;w.config.learn.scale=0.1;E.compile(o);
 const x=new Array(E.NI).fill(0);x[0]=1;const g0=canon(o.genome);
 E.think(o,x);const v0=E.think(o,x)[0];
 for(let i=0;i<60;i++){E.think(o,x);E.learn(w,o,1)}
 const v1=E.think(o,x)[0];
 assert(Object.keys(o.learned).length>0,'ningún ajuste escrito');
 assert(v1>v0+0.2,`no aprendió: ${v0} → ${v1}`);
 assert.strictEqual(canon(o.genome),g0,'el genoma cambió');
 return `salida ${v0.toFixed(3)} → ${v1.toFixed(3)} con recompensa, genoma intacto, ${Object.keys(o.learned).length} ajuste(s)`});
if(process.env.PART!=='B')test('9b. El olvido devuelve el peso al valor genético',()=>{const w=E.createWorld(6,{initial:1});const o=w.organisms[0];o.plasticity=0.5;
 o.genome.conns=[{id:1,f:0,t:E.NI,w:0,by:0}];o.genome.nodes[E.NI].b=1;w.config.learn.scale=0.1;w.config.learn.decay=0.05;E.compile(o);
 const x=new Array(E.NI).fill(0);x[0]=1;
 for(let i=0;i<60;i++){E.think(o,x);E.learn(w,o,1)}
 const a=o.learned[1];
 for(let i=0;i<60;i++){E.think(o,x);E.learn(w,o,0)}
 assert(o.learned[1]===undefined||Math.abs(o.learned[1])<Math.abs(a)*0.2,'no decae');
 return `ajuste ${a.toFixed(3)} → ${(o.learned[1]||0).toFixed(3)} sin recompensa`});
if(process.env.PART!=='B')test('9c. La plasticidad es un rasgo heredable y mutable',()=>{const w=E.createWorld(7,{mut:{scale:0}});const p=w.organisms[0];
 const c=E.reproduce(w,p);assert.strictEqual(c.plasticity,p.plasticity);assert.deepStrictEqual(c.learned,{});
 w.config.mut.scale=1;let diff=0;for(let i=0;i<200;i++){p.energy=100;const k=E.reproduce(w,p);if(k.plasticity!==p.plasticity)diff++}
 assert(diff>2,'la plasticidad nunca muta');
 return `herencia exacta sin mutación; ${diff}/200 hijos con plasticidad mutada`});
if(process.env.PART!=='B')test('9d. Carga partidas de la 0.3 asignando plasticidad',()=>{const s=JSON.parse(E.serialize(E.createWorld(12)));s.version='0.3';
 for(const o of s.organisms)delete o.plasticity;
 for(const k in s.genealogy)delete s.genealogy[k].body0.plasticity;
 const w=E.load(JSON.stringify(s));assert(w.organisms.every(o=>Number.isFinite(o.plasticity)));
 run(w,500);allValid(w);
 return `${w.organisms.length} vivos tras 500 pasos, plasticidad asignada`});
if(process.env.PART!=='B')test('10. El tamaño es heredable, muta y amplía el alcance',()=>{const w=E.createWorld(25,{initial:1,mut:{scale:0}});const p=w.organisms[0];
 const c=E.reproduce(w,p);assert.strictEqual(c.size,p.size);
 w.config.mut.scale=1;let diff=0;for(let i=0;i<400;i++){p.energy=110;const k=E.reproduce(w,p);if(k.size!==p.size)diff++}
 assert(diff>0,'el tamaño nunca muta');
 const w2=E.createWorld(22,{initial:1});const o=w2.organisms[0];o.x=50;o.y=50;o.z=50;o.vx=o.vy=o.vz=0;o.speed=0.4;o.size=1;
 w2.resources=[];E.addResource(w2,'food',{x:54.3,y:50,z:50});E.step(w2);assert.strictEqual(o.eaten,0,'alcanzó sin tamaño');
 o.x=50;o.vx=o.vy=o.vz=0;o.size=1.8;E.step(w2);assert.strictEqual(o.eaten,1,'no alcanzó con tamaño 1.8');
 return `herencia exacta, ${diff}/400 mutados; alcance: tamaño 1 no llega a 4,3 y tamaño 1,8 sí`});
if(process.env.PART!=='B')test('10b. Tolerancia alta convierte el veneno en comida',()=>{const w=E.createWorld(23,{initial:1});const o=w.organisms[0];
 o.x=50;o.y=50;o.z=50;o.vx=o.vy=o.vz=0;o.tolerance=0.9;o.energy=50;o.health=100;
 w.resources=[];E.addResource(w,'toxin',{x:51,y:50,z:50});E.step(w);
 assert.strictEqual(o.eaten,1,'no se comió el veneno');assert(o.energy>50,'no nutrió');assert.strictEqual(o.health,100,'dañó pese a tolerancia');
 const h0=o.health;o.tolerance=0.1;E.addResource(w,'toxin',{x:51,y:50,z:50});E.step(w);
 assert(o.health<h0,'no dañó con tolerancia baja');
 return `tolerancia 0,9: veneno comido (+energía, salud intacta); tolerancia 0,1: daño como antes`});
if(process.env.PART!=='B')test('10c. Carga partidas de la 0.4 asignando tamaño',()=>{const s=JSON.parse(E.serialize(E.createWorld(24)));s.version='0.4';
 for(const o of s.organisms)delete o.size;
 for(const k in s.genealogy)delete s.genealogy[k].body0.size;
 const w=E.load(JSON.stringify(s));assert(w.organisms.every(o=>o.size===1));run(w,500);allValid(w);
 return `${w.organisms.length} vivos tras 500 pasos, tamaño 1 asignado`});
console.log(fail?fail+' fallos':'Todo correcto');
