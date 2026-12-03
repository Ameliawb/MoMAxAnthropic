/* Kin Garden · salvage parts as SVG strings. No dependencies. window.KP
   Every stem is ink: wobbling, kinked, thick at the base and thin at the tip, no curls.
   Parts come from the kin's own vocabulary: leaves, spring coils, dotted discs, pixel clusters, tangles, hair roots. */
(function(){
var C={ink:"#0B1020",paper:"#EFE8D8",signal:"#FF5A1F",brass:"#B98F3E",seed:"#6F7D27",leaf:["#0B1020","#0B1020","#3F6B2A","#D9532B","#E9A0C0","#7B5CC4"]};
function rng(s){s=(s>>>0)||1;return function(){s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296}}
function f(n){return Math.round(n*10)/10}
var hid=0;
function halo(x,y,r,col,op){hid++;op=op==null?0.5:op;var id="kph"+hid;return '<radialGradient id="'+id+'"><stop offset="0" stop-color="'+col+'" stop-opacity="'+Math.min(1,op*1.4)+'"/><stop offset=".5" stop-color="'+col+'" stop-opacity="'+op+'"/><stop offset="1" stop-color="'+col+'" stop-opacity="0"/></radialGradient><circle cx="'+f(x)+'" cy="'+f(y)+'" r="'+f(r)+'" fill="url(#'+id+')"/>'}
function pth(p){return "M"+p.map(function(q){return f(q[0])+" "+f(q[1])}).join(" L")}
function grid(x,y,col,n,c,r){var o="";for(var i=0;i<n;i++)for(var j=0;j<n;j++)if((i+j)%2==0)o+='<rect x="'+f(x+i*c)+'" y="'+f(y+j*c)+'" width="'+(c-3)+'" height="'+(c-3)+'" fill="'+((i*3+j)%7==0?C.signal:col)+'"/>';return o}
function tangle(x,y,r,col,R){var o="";for(var i=0;i<5;i++)o+='<ellipse cx="'+f(x)+'" cy="'+f(y)+'" rx="'+f(r*(0.6+R()*0.5))+'" ry="'+f(r*(0.35+R()*0.4))+'" fill="none" stroke="'+col+'" stroke-width="1.6" transform="rotate('+f(R()*180)+" "+f(x)+" "+f(y)+')"/>';return o}
/* stem(points,{seed,w,col,parts,halo,pulse,dur,bg}) : points are the kinks, in order from the base */
function stem(P,o){o=o||{};var R=rng(o.seed||7),w=o.w||4,col=o.col||C.ink,bg=o.bg||C.paper,W=[P[0]],i,j;
  for(i=0;i<P.length-1;i++){var a=P[i],b=P[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.floor(L/50)),nx=-(b[1]-a[1])/Math.max(L,1),ny=(b[0]-a[0])/Math.max(L,1);
    for(j=1;j<n;j++){var t=j/n,k=(R()-0.5)*10;W.push([a[0]+(b[0]-a[0])*t+nx*k,a[1]+(b[1]-a[1])*t+ny*k])}W.push(b)}
  var out="",back="";[[1,w],[0.66,w+3],[0.33,w+6]].forEach(function(s){out+='<path d="'+pth(W.slice(0,Math.max(2,Math.floor(W.length*s[0]))))+'" fill="none" stroke="'+col+'" stroke-width="'+s[1]+'" stroke-linejoin="round" stroke-linecap="round"/>'});
  if(o.parts!==false)for(i=0;i<P.length-1;i++){var a2=P[i],b2=P[i+1],L2=Math.hypot(b2[0]-a2[0],b2[1]-a2[1]);if(L2<44)continue;var an=Math.atan2(b2[1]-a2[1],b2[0]-a2[0]),m=Math.max(1,Math.floor(L2/80));
    for(var q=0;q<m;q++){var t2=(q+0.5)/m,mx=a2[0]+(b2[0]-a2[0])*t2,my=a2[1]+(b2[1]-a2[1])*t2,sd=R()<0.5?1:-1,bb=an+sd*1.57,kk=R();
      if(kk<0.42){for(var s2=-1;s2<=1;s2+=2){var Lf=20+R()*18;out+='<ellipse cx="'+f(Lf*0.6)+'" cy="0" rx="'+f(Lf*0.6)+'" ry="'+f(Lf*0.24)+'" fill="'+C.leaf[Math.floor(R()*C.leaf.length)]+'" transform="translate('+f(mx)+" "+f(my)+") rotate("+f(an*57.3+s2*(40+R()*30))+')"/>'}}
      else if(kk<0.6){var z="M"+f(mx)+" "+f(my);for(j=1;j<=8;j++){var rr=j*6,sx=j%2?7:-7;z+=" L"+f(mx+Math.cos(bb)*rr+Math.cos(an)*sx)+" "+f(my+Math.sin(bb)*rr+Math.sin(an)*sx)}var ex=mx+Math.cos(bb)*58,ey=my+Math.sin(bb)*58;out+='<path d="'+z+'" fill="none" stroke="'+col+'" stroke-width="1.8" stroke-linejoin="round"/><circle cx="'+f(ex)+'" cy="'+f(ey)+'" r="6" fill="'+bg+'" stroke="'+col+'" stroke-width="2.4"/>'}
      else if(kk<0.78){var ex2=mx+Math.cos(bb)*40,ey2=my+Math.sin(bb)*40;if(o.halo)back+=halo(ex2,ey2,58,o.halo,0.6);out+='<path d="M'+f(mx)+" "+f(my)+" L"+f(ex2)+" "+f(ey2)+'" stroke="'+col+'" stroke-width="2.4"/><circle cx="'+f(ex2)+'" cy="'+f(ey2)+'" r="14" fill="'+C.brass+'" stroke="'+col+'" stroke-width="2.4"/><circle cx="'+f(ex2)+'" cy="'+f(ey2)+'" r="21" fill="none" stroke="'+col+'" stroke-width="1.6" stroke-dasharray="3 5"/>'}
      else if(kk<0.9){var ex3=mx+Math.cos(bb)*30,ey3=my+Math.sin(bb)*30;out+='<path d="M'+f(mx)+" "+f(my)+" L"+f(ex3)+" "+f(ey3)+'" stroke="'+col+'" stroke-width="1.8"/>'+grid(ex3-14+Math.cos(bb)*14,ey3-14+Math.sin(bb)*14,col,4,8)}
      else out+=tangle(mx,my,20,col,R)}}
  for(i=1;i<P.length-1;i++)out+='<circle cx="'+f(P[i][0])+'" cy="'+f(P[i][1])+'" r="'+(w+2)+'" fill="'+col+'"/>';
  if(o.pulse!==false)out+='<circle r="6" fill="'+C.signal+'"><animateMotion dur="'+(o.dur||6)+'s" repeatCount="indefinite" path="'+pth(W)+'"/></circle>';
  return back+out}
function roots(x,y,o){o=o||{};var R=rng(o.seed||3),n=o.n||5,out="";for(var i=0;i<n;i++)out+='<path d="M'+f(x)+" "+f(y)+" q"+f((R()-0.5)*50)+" "+f(16+R()*30)+" "+f((R()-0.5)*(o.spread||160))+" "+f(40+R()*(o.depth||60))+'" fill="none" stroke="'+(o.col||C.ink)+'" stroke-width="1.3" opacity="'+(o.opacity||0.7)+'"/>';return out}
/* head(x,y,r,{cols,seed,bg}) : a dotted ring, a few petals of line, small discs in the kin's colours */
function head(x,y,r,o){o=o||{};var R=rng(o.seed||5),cols=o.cols||[C.signal],bg=o.bg||C.paper,out="",n=11;
  for(var i=0;i<n;i++){var a=i/n*6.2832;out+='<path d="M'+f(x)+" "+f(y)+" L"+f(x+Math.cos(a)*r*1.25)+" "+f(y+Math.sin(a)*r*1.25)+'" stroke="'+(i%3==0?cols[i%cols.length]:C.ink)+'" stroke-width="'+f(Math.max(2,r*0.14))+'" stroke-linecap="round"/>'}
  out+='<circle cx="'+f(x)+'" cy="'+f(y)+'" r="'+f(r*0.62)+'" fill="'+bg+'" stroke="'+C.ink+'" stroke-width="3"/><circle cx="'+f(x)+'" cy="'+f(y)+'" r="'+f(r*0.84)+'" fill="none" stroke="'+C.ink+'" stroke-width="2" stroke-dasharray="3 6"><animateTransform attributeName="transform" type="rotate" from="0 '+f(x)+" "+f(y)+'" to="360 '+f(x)+" "+f(y)+'" dur="24s" repeatCount="indefinite"/></circle>';
  cols.forEach(function(c,i){var a=i/cols.length*6.2832+R()*2;out+='<circle cx="'+f(x+Math.cos(a)*r*0.28)+'" cy="'+f(y+Math.sin(a)*r*0.28)+'" r="'+f(r*0.2)+'" fill="'+c+'" stroke="'+C.ink+'" stroke-width="1.4"/>'});
  return out+tangle(x,y,r*0.5,C.ink,R)}
/* splat(cx,cy,rx,ry,{seed,col,n}) : an ink splash with tentacled edge and stray drops */
function splat(cx,cy,rx,ry,o){o=o||{};var R=rng(o.seed||1),n=o.n||40,col=o.col||C.ink,p=[],i;
  for(i=0;i<n;i++){var a=i/n*6.2832,k=1+(R()-0.45)*0.18;if(R()<0.3){var L=1.25+R()*0.65,da=3.1416/n*0.5;p.push([a-da,k],[a-da*0.3,L*0.96],[a,L],[a+da*0.3,L*0.96],[a+da,k])}else p.push([a,k])}
  var xy=p.map(function(q){return[cx+Math.cos(q[0])*rx*q[1],cy+Math.sin(q[0])*ry*q[1]]}),m=function(u,v){return[(u[0]+v[0])/2,(u[1]+v[1])/2]},st=m(xy[xy.length-1],xy[0]),d="M"+f(st[0])+" "+f(st[1]);
  for(i=0;i<xy.length;i++){var e=m(xy[i],xy[(i+1)%xy.length]);d+=" Q"+f(xy[i][0])+" "+f(xy[i][1])+" "+f(e[0])+" "+f(e[1])}
  var out='<path d="'+d+'Z" fill="'+col+'"/>';for(i=0;i<(o.drops==null?9:o.drops);i++){var a2=R()*6.2832,r2=1.5+R()*0.6;out+='<circle cx="'+f(cx+Math.cos(a2)*rx*r2)+'" cy="'+f(cy+Math.sin(a2)*ry*r2)+'" r="'+f(2+R()*5)+'" fill="'+col+'"/>'}return out}
function seed(x,y,h,href){h=h||56;var w=h*0.66;return href?'<image href="'+href+'" x="'+f(x-w/2)+'" y="'+f(y-h/2)+'" width="'+f(w)+'" height="'+f(h)+'"/>':'<ellipse cx="'+f(x)+'" cy="'+f(y)+'" rx="'+f(w/2)+'" ry="'+f(h/2)+'" fill="'+C.seed+'" stroke="'+C.ink+'" stroke-width="2.4"/>'}
/* lens(x,y,R) : the dark optical lens. No thick brass rim, no rivets, no handle. */
function lens(x,y,R){return '<circle cx="'+x+'" cy="'+y+'" r="'+R+'" fill="'+C.ink+'"/>'+
  '<circle cx="'+x+'" cy="'+y+'" r="'+f(R*1.12)+'" fill="none" stroke="'+C.ink+'" stroke-width="'+f(Math.max(1.5,R*0.02))+'" stroke-dasharray="3 7"><animateTransform attributeName="transform" type="rotate" from="0 '+x+" "+y+'" to="360 '+x+" "+y+'" dur="40s" repeatCount="indefinite"/></circle>'+
  '<circle cx="'+x+'" cy="'+y+'" r="'+f(R*0.88)+'" fill="#070B16" stroke="'+C.brass+'" stroke-width="'+f(Math.max(1.5,R*0.025))+'"/>'+
  '<circle cx="'+x+'" cy="'+y+'" r="'+f(R*0.6)+'" fill="#10182F" stroke="#7B5CC4" stroke-width="'+f(Math.max(1,R*0.012))+'" opacity=".9"/>'+
  '<path d="M'+f(x-R*0.62)+" "+f(y-R*0.42)+" A"+f(R*0.76)+" "+f(R*0.76)+" 0 0 1 "+f(x-R*0.18)+" "+f(y-R*0.74)+'" fill="none" stroke="'+C.paper+'" stroke-width="'+f(Math.max(2,R*0.03))+'" stroke-linecap="round" opacity=".7"/>'+
  '<circle cx="'+x+'" cy="'+y+'" r="'+f(R*0.13)+'" fill="'+C.signal+'"><animate attributeName="r" values="'+f(R*0.09)+";"+f(R*0.18)+";"+f(R*0.09)+'" dur="4s" repeatCount="indefinite"/></circle>'}
/* sprout(seedNumber, cols, parts, {seedHref}) : a drop-in for the plant drawn in garden.html */
function sprout(sd,cols,n,o){o=o||{};var R=rng(sd),h=200+R()*110,w=230,x=w/2,top=70,by=top+h,k=2+(R()<0.5?1:0),P=[[x,by-22]],i;
  for(i=1;i<=k;i++)P.push([x+(R()-0.5)*(i==k?30:70),by-22-(h-40)*i/k]);var tip=P[P.length-1];
  return '<svg width="'+w+'" height="'+f(by+70)+'" viewBox="0 0 '+w+" "+f(by+70)+'" style="overflow:visible">'+halo(tip[0],tip[1],70,cols[0]||C.signal,0.45)+roots(x,by+18,{seed:sd+1,n:5,depth:30,spread:120})+stem(P,{seed:sd+2,w:4,halo:cols[cols.length>1?1:0],dur:5+R()*4})+head(tip[0],tip[1],26,{cols:cols,seed:sd+3})+seed(x,by,48,o.seedHref)+"</svg>"}
window.KP={splat:splat,C:C,rng:rng,halo:halo,stem:stem,roots:roots,head:head,seed:seed,lens:lens,sprout:sprout,grid:grid};
})();
