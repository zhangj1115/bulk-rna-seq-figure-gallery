// Deterministic illustrations only. These marks don't represent paper data.
(() => {
  const n=v=>+v.toFixed(1);
  const repeat=(count,draw)=>Array.from({length:count},(_,i)=>draw(i)).join('');
  const dot=(x,y,r,fill,a=1)=>`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${fill}" opacity="${n(a)}"/>`;
  const rect=(x,y,w,h,fill)=>`<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${fill}"/>`;
  const path=(d,stroke='currentColor',width=1,attr='')=>`<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${width}" ${attr}/>`;
  const label=(x,y,t,size=10)=>`<text x="${x}" y="${y}" fill="currentColor" text-anchor="middle" font-family="Arial,sans-serif" font-size="${size}">${t}</text>`;
  const rng=seed=>()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const coral='#dc644d', teal='#158a81', blue='#5382b4';
  function bulk(){
    const r=rng(591);
    const dots=repeat(730,i=>{
      const x=(r()-.5)*2;
      const v=x*Math.abs(x);
      const h=Math.min(1,Math.pow((Math.abs(v)*.62+.4*r())*(.25+.83*r()),1.55));
      return dot(143+v*91,173-h*134,.72+r()*1.6,h<.175||Math.abs(v)<.25?'#91a9a8':v<0?teal:coral,.45+.53*r());
    });
    const palette=['#20546c','#247b89','#52acac','#9cd3c9','#d4e9db','#fcf1d9','#fbd6af','#f8ac87','#e97960','#ca5145','#942f41'];
    const cells=repeat(19,y=>repeat(16,x=>{
      const effect=(x<8?-1:1)*(y<9?-1:1)*(1+r()*2.9);
      const idx=Math.round(5+effect+(r()-.5)*5.1);
      return rect(310+x*10.2,52+y*7.12,9.9,6.88,palette[Math.min(10,Math.max(0,idx))]);
    }));
    function tree(y,k,w){
      if(k===1)return '';
      const mid=i=>52+(i-.5)*7.12;
      const top=mid(y+k/4), bot=mid(y+3*k/4),left=307-w;
      return path(`M${307-w*.5} ${top}H${left}V${bot}H${307-w*.5}`,'currentColor',.85)+
        (k===2?path(`M${left} ${top}H308M${left} ${bot}H308`,'currentColor',.85):tree(y,k/2,w*.5)+tree(y+k/2,k/2,w*.5));
    }
    return `<g opacity=".86">${path('M50 34V176H238','currentColor',1.15)}
      ${path('M120 37V176M166 37V176M50 150H238','currentColor',.85,'stroke-dasharray="3 3" opacity=".6"')}</g>
      ${dots}${label(144,200,'log₂ fold change',11)}
      <g transform="translate(28 106) rotate(-90)">${label(0,0,'−log₁₀ (FDR)',11)}</g>
      ${repeat(5,i=>path(`M${59+i*42} 176v4`)+label(59+i*42,190,i*2-4,9))}
      ${repeat(5,i=>path(`M46 ${176-i*34}h4`))}
      ${path('M78 55l-10 -12h-9M215 57l11 -12h10','currentColor',.9)}
      ${dot(78,55,3.4,teal)}${dot(215,57,3.4,coral)}
      ${rect(310,40,80.5,7,teal)}${rect(392,40,80.5,7,coral)}
      ${label(350,34,'Control',10)}${label(432,34,'Treatment',10)}
      ${cells}${tree(0,8,22)}${tree(8,8,18)}${path('M285 80.5H275V137.4H289M275 109H267V176H300M308 169.5H300V181H304M308 177H304V184H308','currentColor',.9)}
      ${repeat(11,i=>rect(482,52+i*5,6,5.2,palette[10-i]))}
      ${label(496,58,2,8)}${label(496,82,0,8)}${label(496,107,'−2',8)}`;
  }
  const colors=['#7560af','#9d87ca','#389e9a','#87c5b9','#f3b777','#dc7180','#718bc3'];
  // A continuous outline sampled on a hexagonal grid, with spatially coherent domains.
  function tissue(){
    const r=rng(531);
    let marks='';
    for(let j=-24;j<25;j++) for(let i=-33;i<=33;i++){
      const x=(i+(j%2)/2)*4.8,y=j*4.16,a=Math.atan2(y/85,x/133);
      const edge=1+.052*Math.sin(5*a)+.074*Math.cos(3*a)+.056*Math.cos(7*a)+.021*Math.sin(14*a)+.034*r();
      const d=Math.hypot(x/133,(y+x*.13)/88);
      if(d>edge||Math.hypot((x-29)/20,(y+17)/13)<1+.08*Math.cos(x/2))continue;
      const z=Math.sin(.026*x+.032*y)+.77*Math.cos(y*.069-.02*x)+.22*Math.sin(x*.084-y*.03)+.32*r();
      let c=z<-.88?0:z<-.36?1:z<.12?6:z<.5?5:z<.77?4:z<1.5?3:2;
      if(r()<.055)c=Math.floor(r()*7);
      marks+=dot(x,y,1.5+.82*r(),colors[c],.65+.35*r());
    }
    return marks;
  }
  function magnify(){
    const r=rng(61);
    let area='';
    for(let y=-80;y<85;y+=13)for(let x=-80;x<85;x+=15){
      const px=x+(r()-.5)*6,py=y+(r()-.5)*5;
      const z=px*.66+py+Math.sin(px*.06)*20;
      const i=z>22?(x>25?3:2):z>4?4:z>-16?5:z>-36?1:0;
      const c=colors[i];
      area+=`<g transform="translate(${n(px)} ${n(py)}) rotate(${n(r()*130)})">
        <ellipse rx="${n(6+r()*2)}" ry="${n(4.5+r()*1.7)}" fill="${c}" fill-opacity=".52" stroke="${c}" stroke-width=".9"/>
        ${dot(.6,-.6,2+r(),c)}${dot(-3.4,1,.75,c)}</g>`;
    }
    return area;
  }
  const dash='stroke-dasharray="4 4"';
  function spatial(){
    return `<defs><clipPath id="magnifier"><circle cx="399" cy="109" r="71"/></clipPath></defs>
      <g transform="translate(171 108) scale(.92)">${tissue()}</g>
      ${path('M258 72L373 40M255 114L353 166','currentColor',1.2,dash)}
      <circle cx="243" cy="91" r="23" fill="none" stroke="white" stroke-width="4"/>
      <circle cx="243" cy="91" r="23" fill="none" stroke="currentColor" stroke-width="1.5"/>
      ${dot(399,109,74,'#fff')}${dot(399,109,71,'#f6f0fc')}
      <g clip-path="url(#magnifier)"><g transform="translate(399 109)">${magnify()}</g></g>
      <circle cx="399" cy="109" r="74" fill="none" stroke="currentColor" stroke-opacity=".65" stroke-width="1.2"/>
      ${path('M42 183v5h41v-5','currentColor',1.6)}`;
  }
  // A–C use the same section and boundary; only the displayed evidence changes.
  let sectionId=0;
  function section(name){
    const clip=name+"-clip-"+(++sectionId);
    const r=rng(243);
    const outline='M12 69Q7 60 25 48Q25 30 47 30T80 18Q103 6 132 12T157 23Q184 25 176 45Q202 60 180 73T145 87Q138 104 111 102Q93 122 67 113T34 99Q6 99 12 69Z';
    const profile=y=>103+17*Math.sin(y*.091)+9*Math.cos(y*.14);
    const border='M'+repeat(65,i=>n(profile(i*2))+' '+i*2+' ');
    const stain=name==='histology', region=name==='edges';
    let field=rect(0,0,200,124,stain?'#f8c9d9':region?'#a2d8cf':'#e1eee9');
    field+='<path d="'+border+'L0 128V0Z" fill="'+(stain?'#d998bf':region?'#9785ce':'#dcdbea')+'"/>';
    if(region)field+=path(border,'#ed7965',14)+path(border,'white',1,dash);
    if(!region)field+=repeat(1250,()=>{
      const x=r()*200,y=r()*124,d=x-profile(y);
      if(stain)return dot(x,y,.45+r()*.94,d<0?'#6f377d':'#b7578a',.2+.5*r());
      return dot(x,y,.5+r()*.63,'#738979',.36);
    });
    if(stain)field+=repeat(18,()=>{
      const x=r()*200,y=r()*124;
      return `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(3+r()*5)}" ry="${n(1+r()*2)}" transform="rotate(${n(170*r())} ${n(x)} ${n(y)})" fill="#fff1ed" stroke="#ab568f" stroke-width="1.6" opacity=".73"/>`;
    });
    if(name==='cells')field+=path(border,'#816996',1,dash)+repeat(138,i=>{
      const y=11+95*r(),x=i<90?profile(y)+22*(r()-.5):r()*200;
      return dot(x,y,1.35+r()*.84,'#bb3066',.85);
    });
    return `<defs><clipPath id="${clip}"><path d="${outline}"/></clipPath></defs><g clip-path="url(#${clip})">${field}</g>`;
  }
  function art(name){
    if(name==='bulk')return bulk();
    if(name==='spatial')return spatial();
    if(['histology','edges','cells'].includes(name))return section(name);
    const axes=path('M35 15V100H179')+label(65,12,'cells / mm²',10)+
      repeat(3,i=>label(23,103-40*i,40*i,9)+path('M31 '+(100-40*i)+'h4'));
    if(name==='regions'){
      return axes+
        rect(57,83,32,17,teal)+rect(127,49,32,51,coral)+label(73,78,17,11)+label(143,44,51,11)+
        label(73,116,'Core',11)+label(143,116,'Edge',11);
    }
    if(name==='paired'){
      return axes+repeat(6,i=>{
        const a=[83,75,58,66,50,91][i],b=[49,34,42,70,17,25][i];
        return path('M65 '+a+'L147 '+b,'#acb0c6',1.6)+dot(65,a,3.3,teal)+dot(147,b,3.3,coral);
      })+label(65,116,'Core',11)+label(147,116,'Edge',11);
    }
    if(name==='stain'){
      const r=rng(99);
      return rect(22,7,156,108,'#20213d')+repeat(170,()=>{
        const x=27+r()*146,y=12+r()*98;
        const c=Math.abs(x-100-26*Math.sin(y*.062))<15?(r()>.48?'#ff7286':'#6ce9c5'):'#7784ee';
        return dot(x,y,2+r()*3,c,.4)+dot(x,y,1+r()*1.8,c);
      })+rect(142,106,29,2,'white');
    }
    return '';
  }
  // Other spatial teaching plates use the same region in successive panels.
  function illustration(name){
    const r=rng(372);
    const axes=path('M25 14V103H187','#566579',1.2);
    if(name==='overlap')return repeat(5,j=>repeat(5,i=>rect(50+i*21,9+j*21,19,19,
      i===j?teal:Math.abs(i-j)===1?(r()>.55?'#72b9af':'#a7d8cf'):'#e6f2f0')));
    if(name==='pies')return repeat(5,j=>repeat(8,i=>{
      const x=22+i*22+j%2*9,y=20+j*22,t=1+i*.55+r();
      return dot(x,y,9,teal)+'<path d="M'+x+' '+y+'v-9A9 9 0 '+Number(t>Math.PI)+' 1 '+n(x+9*Math.sin(t))+' '+n(y-9*Math.cos(t))+'Z" fill="'+coral+'"/>';
    }));
    if(name==='effect')return path('M102 9V108','#788da4',1,dash)+repeat(5,i=>{
      const y=20+19*i,x=[147,128,111,70,87][i],w=[23,18,34,20,28][i],c=x-w>102?teal:x+w<102?coral:blue;
      return label(21,y+3,'ABCDE'[i])+path('M'+(x-w)+' '+y+'h'+w*2,c,2)+dot(x,y,4,c);
    })+label(102,120,'0');
    if(name==='scatter')return axes+path('M30 95L180 21',teal,2)+repeat(64,()=>{
      const t=r();return dot(32+t*146,86-58*t+30*(r()-.5),2+r(),blue,.7);
    });
    if(name==='profile')return axes+repeat(6,i=>{
      const x=40+i*26,h=[72,65,43,29,22,25][i];
      return rect(x-9,103-h,18,h,'#a8d9d2')+repeat(5,()=>dot(x+r()*12-6,103-h+26*(r()-.5),2.4,teal));
    });
    if(name==='ligands')return repeat(2,k=>label(59+86*k,18,k?'Receptor':'Ligand')+
      repeat(4,j=>repeat(4,i=>dot(29+20*i+86*k,36+j*22,i===j?8:2+5*r(),k?teal:coral,i===j?1:.25+.46*r()))));
    if(name==='coexpression')return repeat(9,j=>repeat(15,i=>{
      const d=i-7+Math.sin(j)+r()*3-1.5;
      return dot(16+12*i+j%2*6,17+12*j,5,Math.abs(d)<1?'#8758b3':d<0?teal:coral,.35+.65*r());
    }));
    if(name==='design')return repeat(2,k=>label(61+82*k,20,k?'B':'A')+
      repeat(4,j=>rect(24+k*82,28+j*22,74,19,'#eff3f8')+
      repeat(j===3&&k?1:3,i=>dot(40+k*82+i*21,37+j*22,5,k?coral:teal))));
    if(name==='groups')return axes+repeat(4,i=>{
      const x=48+38*i,y=[69,44,63,55][i],c=i%2?coral:teal;
      return path('M'+x+' '+(y-22)+'v44',c,2)+rect(x-11,y-12,22,24,i%2?'#fad7cc':'#b8e4df')+
        path('M'+(x-11)+' '+y+'h22',c,2)+repeat(10,()=>dot(x+15*(r()-.5),y+42*(r()-.5),2.2,c,.85));
    });
    if(name==='interaction')return axes+repeat(2,i=>{
      const a=i?82:70,b=i?62:23,c=i?teal:coral;
      return path('M54 '+a+'L159 '+b,c,2.5)+dot(54,a,5,c)+dot(159,b,5,c);
    })+label(54,117,'A')+label(159,117,'B');
    if(name==='stack')return repeat(6,i=>{
      const x=29+i*26,h=14+8*i,g=18+r()*15;
      return rect(x,18,19,h,coral)+rect(x,18+h,19,g,blue)+rect(x,18+h+g,19,92-h-g,teal);
    });
    if(name==='timeline')return path('M21 70H183','#adbac8',2)+repeat(4,i=>{
      const x=27+50*i;
      return dot(x,70,6,colors[i])+label(x,96,'T'+i)+repeat(3,j=>dot(x+11*j-11,43,4,colors[i]));
    });
    if(name==='series')return repeat(3,k=>label(39+k*63,112,'T'+k)+repeat(10,j=>repeat(7,i=>{
      const d=Math.hypot(i-3,j-4.5);
      return dot(15+63*k+i*8,20+j*8,3.5,d<1.4+k?coral:d<2.4+k?'#efb888':'#aed7da');
    })));
    if(name==='timecurve')return axes+[[80,40,59,76],[87,68,46,26],[40,52,69,72]].map((ys,i)=>{
      const c=[coral,teal,blue][i];
      return path('M'+ys.map((y,j)=>(37+46*j)+' '+y).join('L'),c,2)+ys.map((y,j)=>dot(37+j*46,y,4,c)).join('');
    }).join('');
    if(name==='branch')return repeat(3,k=>repeat(55,()=>{
      const t=r(),x=k?93+83*t:22+71*t,y=65+(k===0?0:k===1?-41:41)*t;
      return dot(x,y+22*(r()-.5),2.6,[blue,coral,teal][k],.7);
    }))+path('M22 65H93L176 24M93 65L176 106','#43536b',1.6);
    if(name==='clusters')return [[47,43],[98,29],[89,89],[151,62]].map(([x,y],i)=>repeat(65,()=>{
      const t=6.28*r(),d=Math.sqrt(r());
      return dot(x+30*d*Math.cos(t),y+19*d*Math.sin(t),2.6,[coral,blue,teal,colors[0]][i],.75);
    })).join('');
    if(name==='layers'||name==='marker'){
      return repeat(16,j=>repeat(30,i=>{
        const x=16+5.5*i,y=11+5.5*j+11*Math.sin(x*.038)+x*.062;
        const val=Math.abs(j-7)+r()*3;
        const c=name==='layers'?['#795ca9','#e7a579','#499d8e','#81b7dd'][Math.floor(j/4)]:val<3?'#b02f70':val<5?'#e6869d':val<7?'#f2c0b3':'#d9dbed';
        return dot(x,y,2.5,c,.6+r()*.4);
      }));
    }
    if(name==='distanceMatrix'||name==='regionMatrix'){
      const byDistance=name==='distanceMatrix';
      const scale=['#e5ecf3','#a6d6d1','#53b0a5','#198a81','#305884'];
      return repeat(4,y=>label(18,28+21*y,(byDistance?'C':'G')+(y+1))+
        repeat(14,x=>{
          const value=byDistance?[1-x/14,x/14,.35,Math.exp(-Math.pow((x-6)/3,2))][y]:Math.abs(y*3.5+1-x)<2?.86:.12;
          return rect(31+x*10.8,15+21*y,10,19,scale[Math.min(4,Math.floor(value*4+r()))]);
        }))+label(103,113,byDistance?'Distance':'Regions');
    }
    if(name==='matrix'){
      return repeat(4,y=>repeat(14,x=>rect(31+x*10.8,15+21*y,10,19,x<4?[teal,'#b0d9d8','#e7ebef','#b9dddf'][y]:
        x<8?['#f4e5d0','#b73761','#e38993','#f6ba9e'][y]:['#7196c9','#c4d4e7','#eda997','#eed4bd'][y])))+
        repeat(4,y=>label(19,28+21*y,'L'+(y+1)))+label(103,113,'Marker genes');
    }
    if(name==='layersCheck')return repeat(2,i=>'<g transform="translate('+(-1+96*i)+' 26) scale(.52)">'+illustration('marker')+'</g>'+label(49+i*96,103,'Slice '+(i+1)));
    if(name==='pseudotime'){
      const scale=['#305884','#4f95b0','#69c3b3','#f3cd7e','#dd7959'];
      return repeat(10,j=>repeat(24,i=>dot(20+7*i,17+7*j+9*Math.sin(i/5),3.2,scale[Math.floor((i+r())/5)])))+
        label(103,114,'Pseudotime');
    }
    if(name==='vessel'||name==='gradient'){
      const color=['#28366a','#4561a2','#4eabb0','#c3db82','#ffc55c','#de6845'];
      return repeat(16,j=>repeat(28,i=>{
        const x=21+i*5.8,y=11+j*6,d=Math.hypot(x-100,y-56);
        if(d<10||d>52+8*Math.sin(x*.062)*Math.cos(y*.058))return '';
        return dot(x,y,2.7,name==='vessel'?['#c9daec','#91bbd7','#668fc5'][Math.floor((d-10)/17)]:color[Math.max(0,Math.min(5,Math.floor(6.3-d*.11+r())))]);
      }))+dot(100,56,7,'#9d5464')+label(100,119,name==='vessel'?'Distance bands':'Relative expression',9);
    }
    if(name==='distance'||name==='repeat'){
      const line=(i,j)=>86-66*Math.exp(-i/13)+j*4;
      return axes+(name==='distance'?repeat(140,()=>{
        const i=r()*40;
        return dot(29+i*3.8,line(i,0)+23*(r()-.5),1.8,teal,.5);
      }):'')+repeat(name==='distance'?1:4,j=>path('M'+repeat(41,i=>(29+i*3.8)+' '+n(line(i,j)+2*Math.sin(i/(3+j)))+' '),[coral,teal,blue,colors[1]][j],2.3))+label(103,118,'Distance',10);
    }
    if(name==='map'||name==='adjacent'){
      let points='',lines='';
      const locations=Array.from({length:95},(_,i)=>[14+173*r(),9+105*r(),i%3]);
      for(const [x,y,c] of locations){
        if(name==='adjacent')for(const [u,v,k] of locations)if(u>x&&c!==k&&Math.hypot(u-x,v-y)<19)lines+=path('M'+x+' '+y+'L'+u+' '+v,'#9daac3',1.1);
        points+=dot(x,y,3.2,[blue,coral,teal][c]);
      }
      return lines+points;
    }
    if(name==='null')return axes+repeat(21,i=>{
      const h=68*Math.exp(-((i-8)**2)/23);
      return rect(27+i*7.3,103-h,6.6,h,'#91b4db');
    })+path('M160 24V103',coral,2.5)+label(155,18,'Observed',10)+label(96,117,'Shuffled labels',10);
    if(name==='robust')return axes+repeat(4,i=>rect(34+40*i,27+i*14,24,76-i*14,[teal,teal,blue,blue][i]))+label(101,118,'Neighbourhood radius');
    return art(name);
  }
  window.spatialSketch=name=>`<svg viewBox="0 0 204 130" aria-hidden="true" color="#43536b"><rect width="204" height="130" fill="white"/>${illustration(name)}</svg>`;
  // Compute the locator boxes from the same grid used for the read-only SVG.
  window.spatialPlate=panels=>{
    const width=444,height=panels.length/2*160;
    const boxes=[];
    const body=panels.map(([name,title],i)=>{
      const x=i%2*222,y=Math.floor(i/2)*160;
      boxes.push([100*x/width,100*y/height,50,16000/height]);
      return `<g transform="translate(${x} ${y})">
        <text x="10" y="20" font-size="18" font-weight="700">${'ABCDEF'[i]}</text>
        <text x="34" y="19" font-size="13" font-weight="600">${title}</text>
        <g transform="translate(9 26)">${illustration(name)}</g></g>`;
    }).join('');
    const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" font-family="Arial,sans-serif" fill="#252c43" color="#43536b"><rect width="100%" height="100%" fill="white"/>${body}</svg>`;
    return {width,height,boxes,src:URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'}))};
  };
  for(const svg of document.querySelectorAll('svg[data-art]'))svg.innerHTML=art(svg.dataset.art);
})();
