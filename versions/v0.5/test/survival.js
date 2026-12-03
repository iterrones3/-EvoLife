require('../src/engine.js');
for(const initial of [10,40,80,120]){let ext=0;for(let s=200;s<220;s++){const w=Evo.createWorld(s,{initial});for(let i=0;i<8000&&w.organisms.length;i++)Evo.step(w);if(!w.organisms.length)ext++}console.log(`fundadores ${initial}: ${ext}/20 extinciones en 8.000 pasos`)}
