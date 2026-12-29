// Original diagrams for the template browser. Symbols illustrate layouts only.
function panelSketch(kind,design){
 const teal='#18897f',blue='#477db7',coral='#dc7058',gold='#e5ac53',soft='#b3c4cb',ink='#526575',pale='#e5ecec';
 const cols=[teal,coral,blue,gold];
 const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
 const line=(x1,y1,x2,y2,c=ink,w=1,d='')=>'<path d="M'+x1+' '+y1+'L'+x2+' '+y2+'" stroke="'+c+'" stroke-width="'+w+'" stroke-dasharray="'+d+'"/>';
 const path=(d,c,w=1.6,fill='none')=>'<path d="'+d+'" stroke="'+c+'" stroke-width="'+w+'" fill="'+fill+'" stroke-linejoin="round" stroke-linecap="round"/>';
 const dot=(x,y,c,r=2.1,opacity=1)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" opacity="'+opacity+'"/>';
 const rect=(x,y,w,h,c,r=0)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'"/>';
 const axis=path('M9 6V55H97',ink,1.05);
 const arrow=(x,y,u,v)=>line(x,y,u,v,ink,1.2)+path('M'+(u-4)+' '+(v-3)+'l4 3 -4 3',ink,1.2);
 let seed=239;
 const rand=()=>{seed=seed*16807%2147483647;return seed/2147483647};
 const round=x=>Math.round(x*10)/10;
 const heatColors=['#326a9d','#689fc1','#9cc3d6','#d4e5eb','#f4f1e9','#f5d8c8','#eeaf92','#df7d64','#ba4b44'];
 const index=z=>Math.min(8,Math.max(0,Math.round(z)));
 const volcano=(flip=false)=>axis+line(9,37,96,37,soft,1,'2,2')+line(53,8,53,55,pale)+repeat(96,i=>{
  const dx=(rand()+rand()-1)*43,dy=Math.abs(dx)*(0.2+rand()*(flip?0.72:1.14))+rand()*6;
  return dot(round(53+dx),round(53-dy),dy<16?soft:dx<0?blue:coral,dy<16?1.25:1.6,.9)
 });
 const miniature=(x,y,s,g)=>'<g transform="translate('+x+' '+y+') scale('+s+')">'+g+'</g>';
 const samples=(x,y,c)=>repeat(6,i=>dot(x+6*(i%3),y+6*Math.floor(i/3),c,2.35));
 // A two-group sketch uses the same A/B colours throughout, including the
 // exported draft. Axis titles give orientation without invented measurements.
 function twoGroups(){
  const text=(x,y,s,c=ink,size=4.3,turn=false)=>`<text x="${x}" y="${y}" fill="${c}" text-anchor="middle" font-size="${size}" font-family="Arial, sans-serif"${turn?' transform="rotate(-90 '+x+' '+y+')"':''}>${s}</text>`;
  const axes=(x,y)=>path('M13 4V49H97',ink,.65)+text(55,58,x)+text(6,27,y,ink,4.4,true);
  const group=i=>i?'Group B':'Group A';
  const palette=[teal,coral];
  switch(kind){
   case 'design':
    return repeat(2,i=>{
     const y=10+i*31,c=palette[i];
     return text(16,y-2,group(i),c,5)+repeat(6,j=>dot(10+6*(j%3),y+4+6*Math.floor(j/3),c,2.25))
    })+path('M29 17H42V48H29M42 32H56M53 29L56 32L53 35',ink,.9)
     +text(77,10,'Bulk RNA-seq',ink,5)+repeat(2,j=>repeat(6,i=>rect(60+j*18+i*3,15,2.6,3,palette[j])))
     +repeat(9,j=>repeat(12,i=>rect(60+i*3,19+j*3,2.75,2.75,heatColors[index(4+(i<6?1:-1)*(j<5?2:-2)+3*rand()-1.5)])))+text(78,54,'Expression',ink);
   case 'pca':
    return axes('PC1','PC2')+repeat(2,i=>{
     const x=i?74:36,y=i?17:35,c=palette[i];
     return `<ellipse cx="${x}" cy="${y}" rx="17" ry="10" transform="rotate(-24 ${x} ${y})" stroke="${c}" stroke-width=".5" fill="${c}" fill-opacity=".1"/>`
      +repeat(6,j=>dot(x+[-11,-6,0,3,9,7][j],y+[3,7,-4,0,-1,-8][j],c,1.9,.9))
      +dot(20,8+i*6,c,1.6)+text(33,9.5+i*6,group(i))
    });
   case 'volcano':
    return axes('log₂ fold change','−log₁₀ FDR')+line(13,32,97,32,soft,.6,'1.5 1.5')+repeat(2,i=>line(43+24*i,5,43+24*i,49,soft,.6,'1.5 1.5'))
     +repeat(420,()=>{
      const dx=(rand()+rand()-1)*40,dy=Math.max(0,Math.min(42,Math.abs(dx)*(.31+rand()*.91)+rand()*7-1.5));
      const sig=Math.abs(dx)>12&&dy>15;
      return dot(round(55+dx),round(47-dy),sig?(dx<0?blue:coral):soft,sig ? .76 : .62,.77)
     })+text(28,6,'Down',blue)+text(83,6,'Up',coral);
   case 'gsea':{
    const hits=Array.from({length:52},(_,j)=>Math.floor(180*(j/52)**1.65+rand()*2));
    const positions=new Set(hits);
    let y=32,d='M13 32';
    for(let i=0;i<180;i++){
     y+=.41-(positions.has(i)?73.8/positions.size:0);
     d+='L'+round(13+(i+1)*84/180)+' '+round(y);
    }
    return path('M13 3V35H97',ink,.6)+line(13,32,97,32,soft,.6,'2 1.5')+text(7,20,'Running ES',ink,4.3,true)+path(d,teal,1.15)
     +hits.map(i=>{const x=round(13+i*84/180);return line(x,37,x,44,ink,.53)}).join('')
     +repeat(28,i=>rect(13+3*i,45,3.05,4,heatColors[8-Math.round(8*i/27)]))+text(55,57,'Ranked genes');
   }
   case 'heat':
    return repeat(2,i=>text(36+30*i,5,group(i),palette[i])+rect(21+30*i,7,29.6,2.8,palette[i]))
     +path('M20 14H15V23H20M20 30H15V36H20M15 18H11V33H15M20 42H15V52H20M11 25H7V47H15',ink,.55)
     +repeat(20,j=>repeat(12,i=>rect(21+5*i,11+j*2.3,4.9,2.25,heatColors[index(4+(i<6?1:-1)*(j<8?2.3:j<12?.7:-2.3)+4*rand()-2)])))
     +repeat(9,i=>rect(85,14+3.2*i,3.2,3.25,heatColors[8-i]))+text(90,10,'Z-score',ink,3.8)+text(93,17,'+',ink,5)+text(93,30,'0')+text(93,43,'−',ink,5);
   case 'points':
    return axes('','Expression')+repeat(2,i=>{
     const x=35+40*i,y=36-i*17,c=palette[i];
     return rect(x-9,y-6,18,12,c,1).replace('/>',' fill-opacity=".15"/>')+line(x-9,y,x+9,y,c,1.2)
      +line(x,y-11,x,y-6,c,.7)+line(x,y+6,x,y+11,c,.7)+line(x-4,y-11,x+4,y-11,c,.7)+line(x-4,y+11,x+4,y+11,c,.7)
      +repeat(6,j=>dot(x+[0,-3,3,5,-6,0][j],y+[-11,-6,-3,3,6,11][j],c,1.7))+text(x,57,group(i),c,4.7)
    });
  }
 }

 function chart(){
  switch(kind){
  case 'design': return samples(10,13,teal)+samples(10,40,coral)+path('M29 16H44V43H29 M44 30H58',ink,1.3)+arrow(56,30,66,30)+repeat(5,i=>rect(71,12+i*8,[20,14,24,16,21][i],5,cols[i%4],1));
  case 'trio': case 'multi':return samples(11,19,teal)+samples(46,19,coral)+samples(81,19,blue)+arrow(28,22,39,22)+(kind==='trio'?arrow(63,22,74,22):path('M17 31V43H87V31',ink,1.2))+repeat(3,i=>rect(7+i*35,kind==='trio'?38:48,20,3,cols[i],1.5));
  case 'factor':return rect(18,2,32,4,soft,1)+rect(59,2,32,4,coral,1)+repeat(4,i=>rect(18+i%2*41,10+25*Math.floor(i/2),32,21,pale,3)+samples(28+i%2*41,17+Math.floor(i/2)*25,cols[i]))+rect(10,10,4,21,blue,1)+rect(10,35,4,21,gold,1);
  case 'pca':return axis+repeat(2,i=>{
   const x=i?73:33,y=i?19:39,c=i?coral:teal;
   return '<ellipse cx="'+x+'" cy="'+y+'" rx="19" ry="11" transform="rotate(-22 '+x+' '+y+')" fill="'+c+'" opacity=".12"/>'+repeat(11,()=>{let z=rand()-.5;return dot(round(x+z*27),round(y-z*9+rand()*13-6),c,2.1,.9)})
  });
  case 'volcano':return volcano();
  case 'volcano2':return volcano(true);
  case 'double':return miniature(0,13,.48,volcano())+miniature(51,13,.48,volcano(true));
  case 'enrich':return repeat(7,i=>rect(6,6+i*7.4,14+i%3*4,3,soft,1)+rect(32,5+i*7.4,[58,49,36,27,51,42,22][i],5.1,i<4?coral:blue,1))+line(29,3,29,57,ink);
  case 'gsea':return line(9,35,96,35,soft,1,'3,2')+path('M9 34L13 26 16 27 19 16 21 18 25 8 28 12 32 9 33 13 37 12 43 19 47 17 56 26 63 29 65 27 76 35 87 39 96 35',teal,2)+repeat(31,i=>line(round(10+86*(i/31)**1.7),44,round(10+86*(i/31)**1.7),51,ink,1.1))+rect(9,53,42,3,coral)+rect(51,53,45,3,blue);
  case 'heat':case 'modules':return repeat(12,i=>rect(12+6.2*i,4,5.9,4,cols[Math.floor(i/4)]))+repeat(10,j=>repeat(12,i=>rect(12+6.2*i,10+4.6*j,5.95,4.4,heatColors[index(4+2.9*Math.cos(Math.floor(i/4)*2.3+Math.floor(j/3)*2.4)+rand()*3-1.5)])))+(kind==='modules'?repeat(3,i=>rect(5,10+15.4*i,4,14,cols[i])):repeat(9,i=>rect(90,10+4*i,4,4,heatColors[8-i])));
  case 'corr':return repeat(5,j=>repeat(7,i=>rect(10+12*i,5+10.5*j,11,9.5,heatColors[index(i===j?7:i+j===5?1:rand()*5+2)],.7)+(i===j?dot(15.5+i*12,9.7+j*10.5,'#fff',1.15):'')));
  case 'rank':return line(7,31,96,31,ink)+repeat(17,i=>{let v=24-i*3;return rect(10+5*i,31-Math.max(v,0),4.1,Math.abs(v),v>0?coral:blue,.5)});
  case 'venn':return dot(38,31,teal,22,.4)+dot(65,31,coral,22,.4)+[38,65].map((x,i)=>'<circle cx="'+x+'" cy="31" r="22" fill="none" stroke="'+cols[i]+'"/>').join('')+repeat(3,i=>dot(29+22.5*i,31,ink,1.8));
  case 'points':return axis+repeat(3,i=>{const y=[35,17,28][i],x=25+i*27;return rect(x-9,y-8,18,16,cols[i],1).replace('/>',' opacity=".18"/>')+line(x-10,y,x+10,y,cols[i],2)+repeat(8,()=>dot(round(x+rand()*15-7),round(y+rand()*21-10),cols[i],1.9))});
  case 'compare':return repeat(2,k=>miniature(2+48*k,5,.82,line(8,55,53,55)+repeat(3,i=>{const v=[22,46,35,20,40,28][i+3*k];return rect(11+i*14,55-v,10,v,cols[i],1)+line(16+i*14,49-v,16+i*14,61-v)+line(13+i*14,49-v,19+i*14,49-v)})));
  case 'stain':return repeat(2,i=>rect(4+48*i,8,45,44,'#23354b',2)+repeat(28,()=>dot(round(7+i*48+rand()*39),round(11+rand()*37),rand()<.3+i*.24?'#e88b6d':'#54c4aa',round(rand()*1.6+1.2),.88))+rect(31+48*i,48,14,1.4,'#fff'));
  case 'tissue':return path('M8 16Q20 1 45 10T88 12Q102 21 89 40T34 51Q7 49 8 16Z','#b7cfcb',1.2,'#edf5f3')+repeat(36,()=>dot(round(17+rand()*64),round(17+rand()*26),cols[Math.floor(rand()*4)],round(rand()*1.6+1.3),.9))+path('M50 8H80V46H50Z',ink,1.5);
  case 'upset':return repeat(6,i=>rect(15+13*i,26-[22,18,15,12,10,7][i],8,[22,18,15,12,10,7][i],i===1?coral:teal,1)+repeat(3,j=>dot(19+13*i,33+j*9,soft,2.1))+line(19+13*i,33+(i%2)*9,19+13*i,33+(i<4?2:i%2)*9,i===1?coral:ink,2.6));
  case 'forest':return line(50,3,50,57,soft,1,'2,2')+repeat(5,i=>{const x=[33,40,55,68,74][i];return line(x-16,10+i*10,x+16,10+i*10,ink,1.6)+rect(x-3,7+i*10,6,6,i<2?blue:coral,1)});
  case 'scatter':case 'scatterRev':{
   const reverse=kind==='scatterRev';
   return (reverse?line(6,31,97,31,soft)+line(51,3,51,57,soft):axis)+line(12,reverse?12:51,92,reverse?51:10,ink,1.4,'4,2')+repeat(44,()=>{let x=rand()*78+12,y=(reverse?x*.46+7:56-x*.48)+(rand()+rand()-1)*16;return dot(round(x),round(Math.max(5,Math.min(54,y))),x<51?teal:coral,1.9,.82)})
  }
  case 'stack':return repeat(9,i=>{let a=9+rand()*10+(i>4?12:0),b=7+rand()*6,x=7+i*10;return rect(x,5,8,a,teal)+rect(x,5+a,8,b,gold)+rect(x,5+a+b,8,49-a-b,blue)});
  case 'interaction':return axis+repeat(2,k=>{const c=cols[k],y0=k?37:30,y1=k?12:42;return line(23,y0,81,y1,c,2)+repeat(12,j=>dot(round((j<6?23:81)+rand()*10-5),round((j<6?y0:y1)+rand()*12-6),c,1.8))});
  case 'mapping':return repeat(5,i=>line(26,10+i*10,75,10+([2,0,4,1,3][i])*10,soft,1.4)+dot(20,10+i*10,i%2?blue:teal,3.3)+rect(77,7+i*10,12,6,i%2?coral:gold,1));
  case 'timeline':return arrow(6,29,97,29)+repeat(5,i=>{const x=[10,25,39,61,86][i];return line(x,19,x,40,soft,1.3)+dot(x,29,i===2?coral:teal,3.5)+rect(x-4,45,8,2.6,soft,1)})+path('M25 14V8H61V14',coral,1.6);
  case 'trajectory':return axis+path('M18 43Q27 17 42 25T66 36L87 11',soft,1.6)+repeat(5,i=>repeat(5,()=>dot(round([18,36,51,67,86][i]+rand()*10-5),round([43,23,29,37,13][i]+rand()*12-6),[blue,teal,'#84b799',gold,coral][i],2.2)));
  case 'profiles':return repeat(3,i=>{const a=[[13,27,18,9,6],[7,14,25,19,12],[5,8,10,21,25]][i];return miniature(5+32*i,12,1,rect(0,0,29,34,'#f1f5f7',2)+repeat(4,j=>line(3+6*j,a[j]+4,9+6*j,a[j+1]+4,cols[i],1.7))+repeat(5,j=>dot(3+j*6,a[j]+4,cols[i],1.5)))});
  case 'trend':return rect(34,5,29,50,'#fbecd6')+axis+path('M13 45L31 41 48 20 65 12 90 17',teal,2.3)+path('M13 47L31 45 48 39 65 35 90 34',coral,2)+repeat(5,i=>dot([13,31,48,65,90][i],[45,41,20,12,17][i],teal,2.6));
  default:throw Error('Unknown panel sketch '+kind)
  }
 }
 return '<svg aria-hidden="true" viewBox="0 0 102 60" xmlns="http://www.w3.org/2000/svg">'+((design==='two'&&twoGroups())||chart())+'</svg>'
}
