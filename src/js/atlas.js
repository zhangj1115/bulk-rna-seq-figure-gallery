// Original schematic. A and B paint the exact same synthetic locations.
// A small colour mask gives the tissue curved layers without external assets.
(() => {
  const canvas=document.getElementById('sectionArt');
  const ctx=canvas.getContext('2d');
  const w=690,h=325;
  const mask=document.createElement('canvas');
  mask.width=w;mask.height=h;
  const m=mask.getContext('2d',{willReadFrequently:true});
  const palette=['','#184f7d','#0d91a0','#5ebfb8','#304c98','#5e79c1','#95bfc7',
    '#faad52','#ec634c','#cb3a63','#8153a5','#077976','#84c8ae','#f79677','#6dabc9','#543b8c','#f6ce82'];
  function region(index,path){
    m.fillStyle='rgb('+index+',0,0)';
    m.fill(new Path2D(path));
  }
  for(const side of [-1,1]){
    m.save();
    m.translate(w/2,2);
    m.scale(side,1);
    region(3,'M4 103 C7 70 -5 45 28 33 C100 2 176 0 235 32 C290 61 325 132 303 194 C296 219 267 275 231 278 C211 279 204 268 190 269 Q151 284 109 274 C67 265 71 323 28 304 Q8 302 2 284 Z');
    region(2,'M7 103 Q4 52 32 41 C95 9 171 5 227 36 C284 67 315 131 298 189 Q270 270 237 269 L204 243 Q239 96 7 103');
    region(11,'M17 101 Q10 64 50 44 C102 18 178 18 224 47 C279 82 297 123 286 169 Q277 217 244 247 L216 224 Q229 110 17 101');
    region(14,'M23 109 Q18 71 58 51 C112 26 175 27 218 55 C272 87 289 128 275 176 L240 223 Q213 94 23 109');
    region(4,'M28 103 Q33 59 77 48 C165 25 244 69 264 132 C273 162 261 184 245 205 Q231 96 28 103');
    region(5,'M41 97 Q53 64 95 54 C177 40 253 88 253 155 L238 213 Q223 100 41 97');
    region(6,'M4 107 C26 127 30 79 93 68 Q208 49 243 155 C253 208 242 216 238 221 Q216 101 70 110 L1 133');
    region(15,'M2 111 C23 135 45 82 102 77 Q209 66 233 162 L211 180 Q196 111 70 112 L2 132');
    region(7,'M2 124 Q36 124 72 99 Q165 62 209 143 L217 214 Q140 137 47 132 L4 148');
    region(0,'M1 128 Q29 137 78 102 Q118 85 157 102 Q117 96 91 109 Q36 146 2 139');
    region(10,'M4 147 Q33 150 81 117 C119 92 164 98 190 127 Q224 162 227 204 Q218 236 192 236 Q113 178 5 226');
    region(13,'M62 145 Q139 76 187 132 Q210 162 211 203 L195 205 Q177 109 62 158');
    region(9,'M85 135 Q167 79 199 174 Q169 107 108 142 Q76 164 86 184 Q69 156 85 135');
    region(16,'M116 145 Q164 118 183 176 Q160 139 126 155 Q106 167 135 183 Q92 172 116 145');
    region(8,'M3 171 Q6 152 41 148 Q76 143 83 183 Q113 162 161 189 Q201 221 145 251 Q102 262 83 242 Q8 262 5 224Z');
    region(7,'M18 186 Q33 150 65 176 Q76 204 103 200 Q135 186 159 212 Q142 266 73 223 Q17 250 18 186');
    region(12,'M156 235 Q207 182 223 232 Q219 270 173 259 Q139 254 156 235');
    region(1,'M205 242 Q254 197 256 160 Q267 209 228 260 Q208 265 205 242');
    region(4,'M232 259 Q274 228 278 187 Q290 224 251 259 Q233 270 232 259');
    region(2,'M9 250 Q50 241 91 267 Q61 268 57 293 Q12 309 9 250');
    region(11,'M20 259 Q54 248 73 271 Q33 270 50 297 Q18 293 20 259');
    region(0,'M2 190 Q18 209 1 273 L-1 273 Z');
    m.restore();
  }
  const pixels=m.getImageData(0,0,w,h).data;
  let seed=463824;
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const noise=()=>random()+random()+random()-1.5;
  const expression=['#c0cce1','#a2bcd6','#729eca','#527eb7','#6560ae','#9346a0','#c53c83','#ed5264','#fb8b49','#ffbc38'];
  const dots=[];
  for(let y=0;y<h;y+=1.92){
    for(let x=0;x<w;x+=2.06){
      const u=x+noise()*1.55, v=y+noise()*1.65;
      const a=Math.floor(u+2*Math.cos(v*.139)+1.7*Math.sin(v*.23+u*.12)+noise()*2.4);
      const b=Math.floor(v+1.8*Math.sin(u*.21)+2.5*Math.cos(v*.12+u*.07)+noise()*2.4);
      const k=pixels[(b*w+a)*4];
      if(!k||!palette[k]||random()<.036)continue;
      const strength=.48+.2*Math.sin(.05*u+.065*v)+.25*noise();
      const signal=Math.max(0,Math.min(9,Math.floor(([2,4,9,13,15].includes(k)?6.8:1.15)+strength*1.8+noise()*2.1)));
      const jitter=random()<.032?24:1;
      dots.push([u+jitter*noise(),v+jitter*noise(),.72+random()*.84,palette[k],expression[signal],Math.min(1,.57+.32*random()+.15*strength)]);
    }
  }
  function draw(mode){
    const genes=mode==='expression';
    ctx.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);
    ctx.clearRect(0,0,w,h);
    for(const [x,y,r,regionColor,activityColor,opacity] of dots){
      ctx.beginPath();
      ctx.fillStyle=genes?activityColor:regionColor;
      ctx.globalAlpha=opacity;
      ctx.arc(x,y,r,0,Math.PI*2);
      ctx.fill();
    }
    canvas.setAttribute('aria-label',genes?'模拟标志表达，灰蓝到橙黄表示由低到高':'模拟组织分区，颜色区分不同区域');
    for(const button of document.querySelectorAll('[data-map]'))button.setAttribute('aria-pressed',String(button.dataset.map===mode));
  }
  for(const button of document.querySelectorAll('[data-map]'))button.onclick=()=>draw(button.dataset.map);
  draw('regions');

  const previews={layers:['layers','marker','matrix','layersCheck'],margin:['histology','edges','cells','regions','paired','stain']};
  for(const proof of document.querySelectorAll('[data-proof]')){
    proof.innerHTML=previews[proof.dataset.proof].map(kind=>window.spatialSketch(kind)).join('');
  }
})();
