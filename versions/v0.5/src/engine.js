/* EvoLife 0.3 — motor (sin DOM). Se puede probar fuera del navegador. */
(function(global){
'use strict';
const VERSION='0.5';
const SENSORS=['comida X','comida Y','comida Z','comida cerca','peligro X','peligro Y','peligro Z','peligro cerca',
 'dual X','dual Y','dual Z','dual cerca','otro X','otro Y','otro Z','otro cerca','energía','salud',
 'pared X','pared Y','pared Z','densidad comida','densidad organismos'];
const OUTPUTS=['mover X','mover Y','mover Z','ir a comida','ir a peligro','ir a dual','ir a otro','comer','descansar','reproducirse'];
const NI=SENSORS.length,NO=OUTPUTS.length,HIDDEN_BASE=100;
const OUT={mx:0,my:1,mz:2,food:3,danger:4,dual:5,other:6,eat:7,rest:8,repro:9};
const ACTS=['tanh','sigmoide','relu','seno'];
const LIMITS={maxHidden:24,maxConns:120,maxWeight:5,vision:25,contact:2.5,maxResources:700,events:150,history:400};
const DEFAULTS={initial:120,maxPop:250,foodCap:300,foodRate:0.8,toxins:20,season:0,
 mut:{scale:1,weight:0.12,addConn:0.20,delConn:0.12,addNeuron:0.06,delNeuron:0.04,dupNeuron:0.02,dupConn:0.05,param:0.10,body:0.15},
 cost:{base:0.05,move:0.06,neuron:0.0015,conn:0.0003,learn:0.02},
 learn:{scale:0.02,decay:0.001,max:2}};
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const copy=o=>JSON.parse(JSON.stringify(o));

/* ---------- azar reproducible (mulberry32) ---------- */
function rnd(w){let t=w.rng=(w.rng+0x6D2B79F5)|0;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296}
const rand=(w,a,b)=>a+rnd(w)*(b-a);
const gauss=w=>Math.sqrt(-2*Math.log(1-rnd(w)))*Math.cos(2*Math.PI*rnd(w));
const pick=(w,a)=>a[Math.floor(rnd(w)*a.length)];

/* ---------- genoma ----------
   nodes: {id,k:'i'|'h'|'o',b sesgo,tau inercia,act,by}   conns: {id,f,t,w,by}
   by = id del organismo donde surgió (0 = fundador). */
function baseNodes(){
 const n=[];
 for(let i=0;i<NI;i++)n.push({id:i,k:'i',b:0,tau:0,act:0,by:0});
 for(let i=0;i<NO;i++){const b=i===OUT.eat||i===OUT.repro?1:i===OUT.rest?-1.5:0;n.push({id:NI+i,k:'o',b,tau:0,act:0,by:0})}
 return n;
}
const hasConn=(g,f,t)=>g.conns.some(c=>c.f===f&&c.t===t);
function newConn(w,g,f,t,weight,by){return{id:w.nextConn++,f,t,w:clamp(weight,-LIMITS.maxWeight,LIMITS.maxWeight),by}}
function founderGenome(w){
 const g={nodes:baseNodes(),conns:[]};
 for(let tries=0;g.conns.length<14&&tries<80;tries++){
  const f=Math.floor(rnd(w)*NI),t=NI+Math.floor(rnd(w)*NO);
  if(!hasConn(g,f,t))g.conns.push(newConn(w,g,f,t,gauss(w)*1.5,0));
 }
 return g;
}
function validateGenome(g){
 const errors=[],ids=new Map(),pairs=new Set(),cids=new Set();
 for(const n of g.nodes){
  if(![n.id,n.by,n.act].every(Number.isInteger))errors.push('identificador de neurona no entero');
  if(ids.has(n.id))errors.push('neurona duplicada '+n.id);ids.set(n.id,n);
  if(!['i','h','o'].includes(n.k))errors.push('tipo inválido');
  if(![n.b,n.tau].every(Number.isFinite)||n.tau<0||n.tau>0.95||!ACTS[n.act])errors.push('parámetros inválidos en '+n.id);
 }
 for(let i=0;i<NI;i++)if(ids.get(i)?.k!=='i')errors.push('falta sensor '+i);
 for(let i=0;i<NO;i++)if(ids.get(NI+i)?.k!=='o')errors.push('falta salida '+i);
 for(const c of g.conns){
  if(![c.id,c.f,c.t,c.by].every(Number.isInteger))errors.push('identificador de conexión no entero');
  if(!ids.has(c.f)||!ids.has(c.t))errors.push('conexión colgante '+c.id);
  else if(ids.get(c.t).k==='i')errors.push('conexión hacia un sensor '+c.id);
  if(!Number.isFinite(c.w)||Math.abs(c.w)>LIMITS.maxWeight)errors.push('peso inválido '+c.id);
  const key=c.f+'>'+c.t;if(pairs.has(key))errors.push('conexión repetida '+key);pairs.add(key);
  if(cids.has(c.id))errors.push('id de conexión repetido '+c.id);cids.add(c.id);
 }
 if(g.nodes.filter(n=>n.k==='h').length>LIMITS.maxHidden)errors.push('demasiadas neuronas');
 if(g.conns.length>LIMITS.maxConns)errors.push('demasiadas conexiones');
 return errors;
}

/* ---------- operaciones elementales: permiten reconstruir cualquier antepasado ---------- */
function applyOp(g,body,op){
 const k=op[0];
 const find=(list,id)=>{const i=list.findIndex(x=>x.id===id);if(i<0)throw Error('Operación sobre un elemento inexistente');return i};
 if(k==='+c')g.conns.push({...op[1]});
 else if(k==='-c')g.conns.splice(find(g.conns,op[1].id),1);
 else if(k==='+n')g.nodes.push({...op[1]});
 else if(k==='-n')g.nodes.splice(find(g.nodes,op[1].id),1);
 else if(k==='w')g.conns[find(g.conns,op[1])].w=op[3];
 else if(k==='p'){if(!['b','tau','act'].includes(op[2]))throw Error('Parámetro desconocido');g.nodes[find(g.nodes,op[1])][op[2]]=op[4]}
 else if(k==='b'){if(body)body[op[1]]=op[3]}
 else throw Error('Operación desconocida');
}

/* ---------- mutaciones ---------- */
const nodeName=(g,id)=>id<NI?SENSORS[id]:id<NI+NO?OUTPUTS[id-NI]:'N'+id;
const MUT={
 weight(w,g,by,p){
  const ops=[];
  for(const c of g.conns)if(rnd(w)<p){
   const v=clamp(rnd(w)<0.08?gauss(w)*1.5:c.w+gauss(w)*0.35,-LIMITS.maxWeight,LIMITS.maxWeight);
   ops.push(['w',c.id,c.w,v]);
  }
  return ops.length?{type:'weight',text:`${ops.length} peso(s) modificado(s)`,ops}:null;
 },
 addConn(w,g,by){
  if(g.conns.length>=LIMITS.maxConns)return null;
  const from=g.nodes,to=g.nodes.filter(n=>n.k!=='i');
  for(let i=0;i<20;i++){
   const f=pick(w,from).id,t=pick(w,to).id;
   if(!hasConn(g,f,t))return{type:'addConn',text:`conexión nueva ${nodeName(g,f)} → ${nodeName(g,t)}`,ops:[['+c',newConn(w,g,f,t,gauss(w),by)]]};
  }
  return null;
 },
 delConn(w,g){
  if(!g.conns.length)return null;const c=pick(w,g.conns);
  return{type:'delConn',text:`conexión eliminada ${nodeName(g,c.f)} → ${nodeName(g,c.t)}`,ops:[['-c',{...c}]]};
 },
 addNeuron(w,g,by){
  if(g.nodes.length-NI-NO>=LIMITS.maxHidden||!g.conns.length||g.conns.length>=LIMITS.maxConns)return null;
  const c=pick(w,g.conns),n={id:w.nextNode++,k:'h',b:0,tau:0,act:0,by};
  return{type:'addNeuron',text:`neurona N${n.id} intercalada en ${nodeName(g,c.f)} → ${nodeName(g,c.t)}`,
   ops:[['-c',{...c}],['+n',n],['+c',newConn(w,g,c.f,n.id,1.5,by)],['+c',newConn(w,g,n.id,c.t,c.w,by)]]};
 },
 delNeuron(w,g){
  const h=g.nodes.filter(n=>n.k==='h');if(!h.length)return null;const n=pick(w,h);
  const ops=g.conns.filter(c=>c.f===n.id||c.t===n.id).map(c=>['-c',{...c}]);ops.push(['-n',{...n}]);
  return{type:'delNeuron',text:`neurona N${n.id} eliminada (${ops.length-1} conexiones)`,ops};
 },
 dupNeuron(w,g,by){
  const h=g.nodes.filter(n=>n.k==='h');if(!h.length||h.length>=LIMITS.maxHidden)return null;
  const src=pick(w,h),touch=g.conns.filter(c=>c.f===src.id||c.t===src.id);
  // una autoconexión se copia una vez; las salientes se reparten a medias para no duplicar la señal
  const out=touch.filter(c=>c.f===src.id&&c.t!==src.id);
  if(g.conns.length+touch.length>LIMITS.maxConns)return null;
  const n={...src,id:w.nextNode++,by},ops=[['+n',n]];
  for(const c of touch){
   if(c.f===src.id&&c.t===src.id)ops.push(['+c',newConn(w,g,n.id,n.id,c.w,by)]);
   else if(c.t===src.id)ops.push(['+c',newConn(w,g,c.f,n.id,c.w,by)]);
  }
  for(const c of out){ops.push(['w',c.id,c.w,c.w/2]);ops.push(['+c',newConn(w,g,n.id,c.t,c.w/2,by)])}
  return{type:'dupNeuron',text:`neurona N${src.id} duplicada como N${n.id}`,ops};
 },
 dupConn(w,g,by){
  if(!g.conns.length||g.conns.length>=LIMITS.maxConns)return null;
  const c=pick(w,g.conns),targets=g.nodes.filter(n=>n.k!=='i'&&!hasConn(g,c.f,n.id));if(!targets.length)return null;
  const t=pick(w,targets).id;
  return{type:'dupConn',text:`conexión de ${nodeName(g,c.f)} copiada hacia ${nodeName(g,t)}`,ops:[['+c',newConn(w,g,c.f,t,c.w,by)]]};
 },
 param(w,g){
  const n=pick(w,g.nodes.filter(n=>n.k!=='i'));
  const key=n.k==='h'?pick(w,['b','tau','act']):pick(w,['b','tau']);
  const v=key==='b'?clamp(n.b+gauss(w)*0.4,-4,4):key==='tau'?clamp(n.tau+gauss(w)*0.2,0,0.95):(n.act+1+Math.floor(rnd(w)*(ACTS.length-1)))%ACTS.length;
  if(v===n[key])return null;
  const label={b:'sesgo',tau:'inercia',act:'activación'}[key];
  return{type:'param',text:`${label} de ${nodeName(g,n.id)}: ${key==='act'?ACTS[v]:v.toFixed(2)}`,ops:[['p',n.id,key,n[key],v]]};
 }
};
const BODY={speed:[0.25,1.75,0.1],efficiency:[0.5,1.5,0.1],tolerance:[0,1,0.12],plasticity:[0,0.5,0.03],size:[0.6,1.8,0.08]};
function mutateBody(w,body){
 const key=pick(w,Object.keys(BODY)),[lo,hi,s]=BODY[key],v=clamp(body[key]+gauss(w)*s,lo,hi);
 return{type:'body',text:`rasgo ${({speed:'velocidad',efficiency:'eficiencia',tolerance:'tolerancia',plasticity:'plasticidad',size:'tamaño'})[key]}: ${v.toFixed(2)}`,ops:[['b',key,body[key],v]]};
}
/* Aplica una mutación concreta (también usado por las pruebas). */
function mutateOne(w,genome,type,by,p){
 const m=MUT[type](w,genome,by,p===undefined?w.config.mut.weight:p);
 if(m)for(const op of m.ops)applyOp(genome,null,op);
 return m;
}
function mutate(w,genome,body,by){
 const P=w.config.mut,s=P.scale,out=[];
 const wm=mutateOne(w,genome,'weight',by,Math.min(1,P.weight*s));if(wm)out.push(wm);
 for(const t of ['delNeuron','delConn','addConn','addNeuron','dupNeuron','dupConn','param'])
  if(rnd(w)<P[t]*s){const m=mutateOne(w,genome,t,by);if(m)out.push(m)}
 if(rnd(w)<P.body*s){const m=mutateBody(w,body);for(const op of m.ops)applyOp(genome,body,op);out.push(m)}
 return out;
}

/* ---------- red neuronal recurrente ----------
   Actualización síncrona: cada neurona lee el estado del paso anterior (los sensores, el actual).
   learned = ajustes de peso adquiridos en vida {idConexión:delta}; no se heredan. */
function compile(o){
 const g=o.genome,index=new Map();g.nodes.forEach((n,i)=>index.set(n.id,i));
 // solo se evalúan las neuronas desde las que existe camino a alguna salida
 const useful=new Set(g.nodes.filter(n=>n.k==='o').map(n=>n.id));
 for(let grew=true;grew;){grew=false;for(const c of g.conns)if(useful.has(c.t)&&!useful.has(c.f)){useful.add(c.f);grew=true}}
 const active=[],incoming=[];
 for(const n of g.nodes)if(n.k!=='i'&&useful.has(n.id)){
  active.push(index.get(n.id));
  incoming.push(g.conns.filter(c=>c.t===n.id).map(c=>[index.get(c.f),c.w+(o.learned[c.id]||0),c.id,c.w]));
 }
 Object.defineProperty(o,'net',{configurable:true,writable:true,enumerable:false,value:{
  active,incoming,next:new Float64Array(active.length),
  pre:new Float64Array(g.nodes.length),post:new Float64Array(active.length),
  outIndex:OUTPUTS.map((_,i)=>index.get(NI+i)),inIndex:SENSORS.map((_,i)=>index.get(i))}});
}
function activate(x,act){
 return act===0?Math.tanh(x):act===1?1/(1+Math.exp(-x)):act===2?clamp(x,0,1):Math.sin(x);
}
function think(o,inputs){
 if(!o.net)compile(o);
 const net=o.net,S=o.state,nodes=o.genome.nodes;
 for(let i=0;i<NI;i++)S[net.inIndex[i]]=inputs[i];
 if(o.plasticity>0)net.pre.set(S);
 for(let a=0;a<net.active.length;a++){
  const j=net.active[a],n=nodes[j],inc=net.incoming[a];let sum=n.b;
  for(let k=0;k<inc.length;k++)sum+=S[inc[k][0]]*inc[k][1];
  net.next[a]=n.tau*S[j]+(1-n.tau)*activate(sum,n.act);
 }
 for(let a=0;a<net.active.length;a++){S[net.active[a]]=net.next[a];if(o.plasticity>0)net.post[a]=net.next[a]}
 return net.outIndex.map(i=>S[i]);
}
/* Aprendizaje en vida: regla hebbiana de tres factores (pre · post · modulador).
   El modulador es la recompensa del paso (cambio de energía y salud). El ritmo lo fija
   el gen de plasticidad; el ajuste decae hacia el peso genético y tiene tope. No se hereda. */
function learn(w,o,reward){
 const p=o.plasticity;if(!p||!o.net)return;
 const L=w.config.learn,lr=p*L.scale,dec=1-L.decay,net=o.net;
 for(let a=0;a<net.active.length;a++){
  const post=net.post[a],inc=net.incoming[a];
  for(let k=0;k<inc.length;k++){
   const e=inc[k],oldL=o.learned[e[2]]||0,base=e[3];
   const nl=clamp(oldL*dec+lr*reward*net.pre[e[0]]*post,-L.max,L.max);
   if(Math.abs(nl)<1e-6){delete o.learned[e[2]];e[1]=base}
   else{o.learned[e[2]]=nl;e[1]=base+nl}
  }
 }
}

/* ---------- mundo ---------- */
function mergeConfig(c){
 c=c||{};const out=copy(DEFAULTS);
 const num=(v,d,lo,hi)=>Number.isFinite(+v)&&v!==null&&v!==''?clamp(+v,lo,hi):d;
 out.initial=Math.round(num(c.initial,out.initial,1,200));
 out.maxPop=Math.round(num(c.maxPop,out.maxPop,10,300));
 out.foodCap=num(c.foodCap,out.foodCap,0,450);
 out.foodRate=num(c.foodRate,out.foodRate,0,5);
 out.toxins=num(c.toxins,out.toxins,0,100);
 out.season=Math.round(num(c.season,out.season,0,20000));
 for(const k in out.mut)out.mut[k]=num(c.mut?.[k],out.mut[k],0,k==='scale'?5:1);
 for(const k in out.cost)out.cost[k]=num(c.cost?.[k],out.cost[k],0,1);
 for(const k in out.learn)out.learn[k]=num(c.learn?.[k],out.learn[k],0,k==='max'?10:1);
 return out;
}
function emptyWorld(seed,config){
 return{version:VERSION,seed:seed>>>0,rng:seed>>>0,config:mergeConfig(config),age:0,maxGen:0,nextId:1,nextConn:1,nextNode:HIDDEN_BASE,
  nextRes:1,births:0,deaths:0,organisms:[],resources:[],genealogy:{},events:[],stats:[],statEvery:50};
}
function log(w,text,kind){w.events.push({t:w.age,text,kind:kind||'info'});if(w.events.length>LIMITS.events)w.events.shift()}
function addResource(w,type,at){
 if(w.resources.length>=LIMITS.maxResources)return;
 const p=at||{x:rand(w,4,96),y:rand(w,4,96),z:rand(w,4,96)};
 w.resources.push({id:w.nextRes++,x:p.x,y:p.y,z:p.z,type,life:Math.round(rand(w,600,1400))});
}
function makeOrganism(w,id,genome,body,gen,pos,energy,parent){
 return{id,parent,gen,x:pos.x,y:pos.y,z:pos.z,vx:0,vy:0,vz:0,energy,health:100,age:0,cooldown:60,
  speed:body.speed,efficiency:body.efficiency,tolerance:body.tolerance,plasticity:body.plasticity,size:body.size,hue:body.hue,
  maxAge:Math.round(rand(w,2200,3000)),genome,state:new Array(genome.nodes.length).fill(0),learned:{},
  eaten:0,children:0,resting:false,inputs:new Array(NI).fill(0),outputs:new Array(NO).fill(0)};
}
const bodyOf=o=>({speed:o.speed,efficiency:o.efficiency,tolerance:o.tolerance,plasticity:o.plasticity,size:o.size,hue:o.hue});
const hiddenCount=g=>g.nodes.length-NI-NO;
function addFounder(w,pos,body){
 const id=w.nextId++,genome=founderGenome(w);
 body=body||{speed:rand(w,0.45,0.85),efficiency:rand(w,0.75,1.25),tolerance:rand(w,0.2,0.8),plasticity:rand(w,0.05,0.25),size:rand(w,0.9,1.1),hue:Math.floor(rand(w,0,360))};
 const o=makeOrganism(w,id,genome,body,0,pos||{x:rand(w,8,92),y:rand(w,8,92),z:rand(w,8,92)},85,0);
 o.cooldown=0;w.organisms.push(o);
 w.genealogy[id]={id,p:0,root:id,gen:0,born:w.age,died:null,cause:null,muts:[],h:0,c:genome.conns.length,g0:copy(genome),body0:copy(body)};
 return o;
}
function createWorld(seed,config){
 const w=emptyWorld(seed,config),C=w.config;
 C.maxPop=Math.max(C.maxPop,C.initial);
 for(let i=0;i<C.initial;i++){
  const o=addFounder(w);
  for(let k=0;k<3;k++)addResource(w,'food',{x:clamp(o.x+rand(w,-6,6),3,97),y:clamp(o.y+rand(w,-6,6),3,97),z:clamp(o.z+rand(w,-6,6),3,97)});
 }
 for(let i=0;i<C.foodCap*0.7;i++)addResource(w,'food');
 for(let i=0;i<Math.round(C.toxins*0.6);i++)addResource(w,'toxin');
 for(let i=0;i<14;i++)addResource(w,'neutral');
 for(let i=0;i<14;i++)addResource(w,'dual');
 log(w,`Comienza el universo (semilla ${w.seed}) con ${C.initial} fundadores de cerebro aleatorio.`);
 sample(w);
 return w;
}

/* ---------- sensores ---------- */
function sense(w,o){
 const V=LIMITS.vision,V2=V*V,s=o.inputs;s.fill(0);
 let food=null,toxin=null,dual=null,other=null,fd=V2,td=V2,dd=V2,od=V2,nf=0,no=0;
 for(const r of w.resources){
  if(r.life<=0||r.type==='neutral')continue;
  const x=r.x-o.x,y=r.y-o.y,z=r.z-o.z,d=x*x+y*y+z*z;if(d>=V2)continue;
  if(r.type==='food'){nf++;if(d<fd){fd=d;food=r}}else if(r.type==='toxin'){if(d<td){td=d;toxin=r}}else if(d<dd){dd=d;dual=r}
 }
 for(const q of w.organisms){
  if(q===o)continue;const x=q.x-o.x,y=q.y-o.y,z=q.z-o.z,d=x*x+y*y+z*z;
  if(d<V2){no++;if(d<od){od=d;other=q}}
 }
 const target=(t,d2,i)=>{if(!t)return;const d=Math.sqrt(d2),k=1/Math.max(d,1e-6);
  s[i]=(t.x-o.x)*k;s[i+1]=(t.y-o.y)*k;s[i+2]=(t.z-o.z)*k;s[i+3]=1-d/V};
 target(food,fd,0);target(toxin,td,4);target(dual,dd,8);target(other,od,12);
 s[16]=o.energy/120;s[17]=o.health/100;
 const wall=v=>v<12?-(1-(v-2)/10):v>88?1-(98-v)/10:0;
 s[18]=wall(o.x);s[19]=wall(o.y);s[20]=wall(o.z);
 s[21]=Math.min(1,nf/10);s[22]=Math.min(1,no/10);
 return s;
}

/* ---------- un paso ---------- */
function act(w,o){
 const e0=o.energy,h0=o.health;
 const s=sense(w,o),out=think(o,s);o.outputs=out;
 o.resting=out[OUT.rest]>0.5;
 let tx=out[0],ty=out[1],tz=out[2];
 for(const [k,i] of [[OUT.food,0],[OUT.danger,4],[OUT.dual,8],[OUT.other,12]]){tx+=out[k]*s[i];ty+=out[k]*s[i+1];tz+=out[k]*s[i+2]}
 let effort=0;
 if(o.resting){o.vx*=0.7;o.vy*=0.7;o.vz*=0.7}
 else{
  const len=Math.hypot(tx,ty,tz),k=len>1?1/len:1;
  o.vx=o.vx*0.8+(tx*k*0.16+rand(w,-0.025,0.025))*o.speed;
  o.vy=o.vy*0.8+(ty*k*0.16+rand(w,-0.025,0.025))*o.speed;
  o.vz=o.vz*0.8+(tz*k*0.16+rand(w,-0.025,0.025))*o.speed;
  effort=Math.min(1,len);
 }
 o.x+=o.vx;o.y+=o.vy;o.z+=o.vz;
 for(const [p,v] of [['x','vx'],['y','vy'],['z','vz']])if(o[p]<2||o[p]>98){o[p]=clamp(o[p],2,98);o[v]*=-0.65}
 const C=w.config.cost;
 o.energy-=C.base*(o.resting?0.5:1)*o.size*o.size+C.move*effort*o.speed*o.speed*1.6*o.size+C.neuron*hiddenCount(o.genome)+C.conn*o.genome.conns.length
   +0.012*(o.efficiency-0.5)+0.008*o.tolerance+C.learn*o.plasticity;
 const reach=LIMITS.contact*o.size,reach2=reach*reach;
 if(out[OUT.eat]>0)for(const r of w.resources){
  if(r.life<=0)continue;
  const x=r.x-o.x,y=r.y-o.y,z=r.z-o.z;if(x*x+y*y+z*z>=reach2)continue;
  // con estaciones, la estación adversa invierte los papeles: el alimento daña y el dual nutre mucho
  const bad=w.config.season&&Math.floor(w.age/w.config.season)%2===1;
  if(r.type==='food'){
   if(bad){o.energy+=1}
   else{o.energy+=22*o.efficiency;o.eaten++}
   r.life=0}
  else if(r.type==='dual'){
   if(bad){o.energy+=24;o.eaten++}
   else{o.energy+=o.tolerance*18-(1-o.tolerance)*10;o.health-=(1-o.tolerance)*18}
   r.life=0}
  else if(r.type==='neutral'){o.energy-=1;r.life=0}
 }
 // las toxinas dañan por contacto... salvo que la tolerancia sea alta y el organismo decida comérselas:
 // es la vía de escape del nicho compartido: un recurso que para los demás es veneno
 for(const r of w.resources){
  if(r.life<=0||r.type!=='toxin')continue;
  const x=r.x-o.x,y=r.y-o.y,z=r.z-o.z;
  if(x*x+y*y+z*z<reach2){
   if(o.tolerance>=0.75&&out[OUT.eat]>0){o.energy+=14*o.tolerance;o.eaten++}
   else{o.energy-=8+14*(1-o.tolerance);o.health-=14+24*(1-o.tolerance)}
   r.life=0}
 }
 o.energy=Math.min(o.energy,120*o.size);
 if(o.energy>40&&o.health<100)o.health=Math.min(100,o.health+0.02);
 if(o.plasticity>0)learn(w,o,clamp((o.energy-e0)/22+(o.health-h0)/40,-1.5,1.5));
}
function reproduce(w,parent){
 const id=w.nextId++,genome=copy(parent.genome),body=bodyOf(parent);
 const muts=mutate(w,genome,body,id);
 body.hue=(parent.hue+(muts.some(m=>m.type!=='weight'&&m.type!=='body')?Math.round(rand(w,-12,12)):0)+360)%360;
 const near=v=>clamp(v+rand(w,-2,2),2,98);
 const child=makeOrganism(w,id,genome,body,parent.gen+1,{x:near(parent.x),y:near(parent.y),z:near(parent.z)},45*parent.size,parent.id);
 parent.energy-=52*parent.size;parent.cooldown=110;parent.children++;
 const pr=w.genealogy[parent.id];
 w.genealogy[id]={id,p:parent.id,root:pr.root,gen:child.gen,born:w.age,died:null,cause:null,muts,
  h:hiddenCount(genome),c:genome.conns.length,hue:body.hue};
 w.births++;w.maxGen=Math.max(w.maxGen,child.gen);
 for(const m of muts)if(['addNeuron','delNeuron','dupNeuron'].includes(m.type))log(w,`#${id} (gen ${child.gen}): ${m.text}`,'mut');
 return child;
}
function step(w){
 if(!w.organisms.length)return;
 w.age++;const C=w.config;
 let food=0,tox=0,dual=0,neutral=0;
 for(const r of w.resources){r.life--;if(r.life>0){if(r.type==='food')food++;else if(r.type==='toxin')tox++;else if(r.type==='dual')dual++;else neutral++}}
 for(let i=Math.floor(C.foodRate+rnd(w));i>0&&food<C.foodCap;i--,food++)addResource(w,'food');
 if(tox<Math.round(C.toxins*1.2)&&rnd(w)<C.toxins/400)addResource(w,'toxin');
 if(dual<16&&rnd(w)<0.02)addResource(w,'dual');
 if(neutral<14&&rnd(w)<0.02)addResource(w,'neutral');
 // orden rotatorio para que nadie coma siempre primero
 const n=w.organisms.length;
 for(let i=0;i<n;i++){const o=w.organisms[(i+w.age)%n];o.age++;if(o.cooldown>0)o.cooldown--;act(w,o)}
 w.resources=w.resources.filter(r=>r.life>0);
 const alive=[];
 for(const o of w.organisms){
  const cause=o.energy<=0?'hambre':o.health<=0?'daño':o.age>=o.maxAge?'vejez':null;
  if(cause){const g=w.genealogy[o.id];g.died=w.age;g.cause=cause;w.deaths++}else alive.push(o);
 }
 w.organisms=alive;
 const born=[];
 for(const o of alive)if(o.outputs[OUT.repro]>0&&o.energy>=80*o.size&&o.age>=80&&o.cooldown===0&&alive.length+born.length<C.maxPop)born.push(reproduce(w,o));
 w.organisms.push(...born);
 if(!w.organisms.length)log(w,'La población se ha extinguido.','end');
 if(w.age%w.statEvery===0)sample(w);
 if(w.age%500===0)prune(w);
}
function sample(w){
 const n=w.organisms.length||1;let h=0,c=0;
 for(const o of w.organisms){h+=hiddenCount(o.genome);c+=o.genome.conns.length}
 w.stats.push({t:w.age,pop:w.organisms.length,h:h/n,c:c/n});
 if(w.stats.length>LIMITS.history){w.stats=w.stats.filter((_,i)=>i%2===0);w.statEvery*=2}
}
/* Conserva solo los vivos y sus antepasados: la memoria no crece con las ramas extintas. */
function prune(w){
 if(!w.organisms.length)return;
 const keep=new Set();
 for(const o of w.organisms)for(let id=o.id;id&&!keep.has(id);id=w.genealogy[id].p)keep.add(id);
 for(const id in w.genealogy)if(!keep.has(+id))delete w.genealogy[id];
}

/* ---------- genealogía ---------- */
function lineage(w,id){const out=[];for(let r=w.genealogy[id];r;r=w.genealogy[r.p])out.push(r);return out.reverse()}
function genomeAt(w,id){
 const chain=lineage(w,id);if(!chain.length||!chain[0].g0)return null;
 const g=copy(chain[0].g0),body=copy(chain[0].body0);
 for(let i=1;i<chain.length;i++)for(const m of chain[i].muts)for(const op of m.ops)applyOp(g,body,op);
 return g;
}
function diffGenomes(a,b){
 const ac=new Map(a.conns.map(c=>[c.id,c])),bc=new Map(b.conns.map(c=>[c.id,c]));
 const an=new Map(a.nodes.map(n=>[n.id,n])),bn=new Map(b.nodes.map(n=>[n.id,n]));
 return{
  addedConns:b.conns.filter(c=>!ac.has(c.id)),removedConns:a.conns.filter(c=>!bc.has(c.id)),
  changedWeights:b.conns.filter(c=>ac.has(c.id)&&ac.get(c.id).w!==c.w).map(c=>({...c,old:ac.get(c.id).w})),
  addedNodes:b.nodes.filter(n=>!an.has(n.id)),removedNodes:a.nodes.filter(n=>!bn.has(n.id)),
  changedNodes:b.nodes.filter(n=>{const p=an.get(n.id);return p&&(p.b!==n.b||p.tau!==n.tau||p.act!==n.act)}).map(n=>({...n,old:an.get(n.id)}))
 };
}

/* ---------- guardado, carga y migración ---------- */
function serialize(w){return JSON.stringify(w)}
const fin=(v,name)=>{if(typeof v!=='number'||!Number.isFinite(v))throw Error('Valor no numérico: '+name);return v};
function load(text){
 const d=typeof text==='string'?JSON.parse(text):copy(text);
 if(!d||!Array.isArray(d.organisms)||!Array.isArray(d.resources))throw Error('Formato no reconocido');
 if(/^0\.2(\.\d+)?$/.test(d.version))return migrate(d);
 if(d.version==='0.3'||d.version==='0.4'){ // versiones anteriores sin plasticidad (0.3) o sin tamaño (0.3/0.4)
  for(const o of d.organisms)if(o){
   if(!Number.isFinite(o.plasticity))o.plasticity=0.15;
   if(!Number.isFinite(o.size))o.size=1}
  if(d.genealogy)for(const k in d.genealogy){const r=d.genealogy[k];if(r&&r.body0){
   if(!Number.isFinite(r.body0.plasticity))r.body0.plasticity=0.15;
   if(!Number.isFinite(r.body0.size))r.body0.size=1}}
 }else if(d.version!==VERSION)throw Error('Versión no compatible: '+String(d.version).slice(0,20));
 for(const k of ['seed','rng','age','maxGen','nextId','nextConn','nextNode','nextRes','births','deaths','statEvery'])fin(d[k],k);
 d.config=mergeConfig(d.config);
 if(!d.genealogy||typeof d.genealogy!=='object'||!Array.isArray(d.events)||!Array.isArray(d.stats))throw Error('Faltan datos de historial');
 if(d.organisms.length>300||d.resources.length>LIMITS.maxResources||d.events.length>LIMITS.events||d.stats.length>LIMITS.history)throw Error('Se superan los límites técnicos');
 for(const e of d.events){if(!e||typeof e.text!=='string'||typeof e.kind!=='string')throw Error('Diario dañado');fin(e.t,'diario')}
 for(const s of d.stats){if(!s)throw Error('Estadísticas dañadas');for(const k of ['t','pop','h','c'])fin(s[k],'estadísticas')}
 // identificadores más altos usados, para que las mutaciones futuras no los repitan
 let maxC=0,maxN=HIDDEN_BASE-1,maxId=0;
 const seen=g=>{for(const c of g.conns)maxC=Math.max(maxC,c.id);for(const n of g.nodes)maxN=Math.max(maxN,n.id)};
 const keys=Object.keys(d.genealogy);
 for(const key of keys){
  const r=d.genealogy[key];if(!r)throw Error('Genealogía dañada');
  for(const k of ['id','p','root','gen','born','h','c'])fin(r[k],'genealogía.'+k);
  if(r.died!==null)fin(r.died,'genealogía.died');
  if(r.cause!==null&&typeof r.cause!=='string')throw Error('Genealogía dañada');
  if(!Number.isInteger(r.id)||String(r.id)!==key||r.id<1||r.p<0||r.p>=r.id||!Array.isArray(r.muts)||(r.p&&!d.genealogy[r.p]))throw Error('Genealogía incoherente');
  maxId=Math.max(maxId,r.id);
 }
 // se repite toda la historia (los padres siempre tienen id menor) y se valida cada cerebro
 const genomes=new Map();
 for(const id of keys.map(Number).sort((x,y)=>x-y)){
  const r=d.genealogy[id];let g;
  if(!r.p){
   if(!r.g0||validateGenome(r.g0).length||!r.body0||!Object.keys(BODY).every(k=>Number.isFinite(r.body0[k])))throw Error('Cerebro fundador inválido');
   g=copy(r.g0);
  }else{
   g=copy(genomes.get(r.p));
   for(const m of r.muts){
    if(!m||typeof m.text!=='string'||typeof m.type!=='string'||!Array.isArray(m.ops))throw Error('Mutación dañada');
    for(const op of m.ops){applyOp(g,null,op);seen(g)}
   }
   if(validateGenome(g).length)throw Error('La historia del organismo #'+id+' produce un cerebro inválido');
  }
  seen(g);genomes.set(id,g);
 }
 const finList=(a,n)=>Array.isArray(a)&&a.length===n&&a.every(Number.isFinite);
 const ids=new Set();
 for(const o of d.organisms){
  if(!o)throw Error('Organismo dañado');
  for(const k of ['id','parent','gen','x','y','z','vx','vy','vz','energy','health','age','cooldown','speed','efficiency','tolerance','plasticity','size','hue','maxAge','eaten','children'])fin(o[k],k);
  const e=validateGenome(o.genome);if(e.length)throw Error(`Cerebro inválido en #${o.id}: ${e[0]}`);
  if(!finList(o.state,o.genome.nodes.length)||!finList(o.inputs,NI)||!finList(o.outputs,NO))throw Error('Estado neuronal inválido');
  if(!d.genealogy[o.id]||ids.has(o.id))throw Error('Organismo sin genealogía o repetido');ids.add(o.id);
  o.learned=o.learned||{};
  if(typeof o.learned!=='object'||!Object.values(o.learned).every(Number.isFinite))throw Error('Aprendizaje dañado');
  delete o.net;seen(o.genome);
 }
 for(const r of d.resources){if(!r)throw Error('Recurso dañado');for(const k of ['id','x','y','z','life'])fin(r[k],k);if(!['food','toxin','neutral','dual'].includes(r.type))throw Error('Recurso desconocido')}
 if(d.nextConn<=maxC||d.nextNode<=maxN||d.nextId<=maxId||d.resources.some(r=>r.id>=d.nextRes)||d.statEvery<1)throw Error('Contadores incoherentes');
 return d;
}
/* 0.2.x no tenía redes: se conservan cuerpo, posición y energía y se crea una red aleatoria. */
function migrate(d){
 const w=emptyWorld(Math.floor(fin(d.age,'age'))+1,{initial:Math.max(1,d.organisms.length)});
 w.age=d.age;
 const n=(v,def,lo,hi)=>Number.isFinite(v)?clamp(v,lo,hi):def;
 for(const old of d.organisms.slice(0,300)){
  const hue=/hsl\((\d+)/.exec(String(old.color));
  const o=addFounder(w,{x:n(old.x,50,2,98),y:n(old.y,50,2,98),z:n(old.z,50,2,98)},
   {speed:n(old.speed,0.65,0.25,1.25),efficiency:n(old.efficiency,1,0.5,1.5),tolerance:n(old.tolerance,0.5,0,1),plasticity:n(old.plasticity,0.15,0,0.5),size:n(old.size,1,0.6,1.8),hue:hue?+hue[1]%360:180});
  o.energy=n(old.energy,85,1,120);o.health=n(old.health,100,1,100);o.age=n(old.age,0,0,2000);
  o.gen=w.genealogy[o.id].gen=n(old.gen,0,0,1e9);w.maxGen=Math.max(w.maxGen,o.gen);
 }
 for(const r of d.resources.slice(0,LIMITS.maxResources))
  if(['food','toxin','neutral','dual'].includes(r.type))addResource(w,r.type,{x:n(r.x,50,0,100),y:n(r.y,50,0,100),z:n(r.z,50,0,100)});
 log(w,`Partida ${d.version} migrada: cuerpos conservados, cerebros nuevos aleatorios.`);
 sample(w);
 return w;
}

global.Evo={VERSION,SENSORS,OUTPUTS,NI,NO,OUT,ACTS,LIMITS,DEFAULTS,createWorld,step,think,compile,sense,learn,mutate,mutateOne,reproduce,
 founderGenome,validateGenome,applyOp,lineage,genomeAt,diffGenomes,serialize,load,prune,hiddenCount,mergeConfig,addResource,emptyWorld,addFounder,rnd};
})(typeof window!=='undefined'?window:globalThis);
