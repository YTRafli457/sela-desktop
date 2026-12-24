const SelaFX=(()=>{
 const effects='Fade In|Fade Out|Slide Left|Slide Right|Slide Up|Slide Down|Zoom In|Zoom Out|Rapid Shake|Horizontal Shake|Vertical Shake|Camera Shake|Elastic Bounce|Smooth Bounce|Beat Punch|Motion Blur|Blur Reveal|Glitch|RGB Split|Chromatic Aberration|Letter Cascade|Word Chaining|Word Explosion|Word Collision|Typography Morph|Typewriter|Floating Text|Rotation|Spin Reveal|Wave Text|Ripple Effect|Echo Trail|Ghost Text|Double Exposure Text|Stretch Text|Perspective Transform|3D Flip|Mask Reveal|Gradient Reveal|Neon Pulse|Elastic Stretch|Text Distortion|Particle Dissolve|Sequential Letter Reveal|Sequential Word Reveal|Scale Punch|Staggered Animation|Cinematic Tracking|Text Fragmentation|Smooth Layout Transition'.split('|')
 const backgrounds='RGB Per Line|RGB Per Word|Beat Reactive RGB|Random RGB|Rainbow Flow|Animated Gradient|Album Palette|Adaptive Color|Dark Neon|Soft Pastel|Pure Black|Static Color|Custom Palette|Custom Background|Aura'.split('|')
 const layouts='Horizontal|Stack|Center|Diagonal|Alternating|Oversized|Mixed|Wrap|Progressive|Dynamic'.split('|')
 const modes='Pure Lyrics|Kinetic|Chaos|Cinematic|Dream|Karaoke|Random|Adaptive|Custom'.split('|')
 const presets={
 'Pure Lyrics':['Pure Lyrics',10,[0]],'Cinematic':['Cinematic',6,[16,47,6]],'Kinetic RGB':['Kinetic',0,[21,12]],Chaos:['Chaos',3,[8,17,18,11]],Dream:['Dream',9,[26,16,0]],Neon:['Kinetic',8,[29,39]],'Minimal OLED':['Pure Lyrics',10,[]],'Rap Typography':['Kinetic',1,[21,23,45]],'EDM Reactive':['Adaptive',2,[14,18]],'Rock Shake':['Chaos',8,[8,9,7]],'Soft Acoustic':['Dream',5,[26,0]],'Random Everything':['Random',3,[21]],'Adaptive Visual':['Adaptive',7,[14,39]],Custom:['Custom',0,[21]],Karaoke:['Karaoke',0,[0]]}
 const clamp=(x,l=0,r=1)=>Math.max(l,Math.min(r,x))
 function pose(ids,p,i,t,o,pulse,end){
  const a=o.strength,b=(1-p)*a,s=Math.sin(t*6.283*o.hz+i)*o.amplitude*a,q=Math.sin(t*3+i)
  let x=0,y=0,z=1,w=1,h=1,r=0,skew=0,alpha=1,blur=0,glow=o.glow,split=0,trail=0,clip=1
  for(const id of ids)switch(id){
   case 0:alpha*=p;break
   case 1:alpha*=end;break
   case 2:x+=b*120;break
   case 3:x-=b*120;break
   case 4:y+=b*80;break
   case 5:y-=b*80;break
   case 6:z-=b*o.zoom;break
   case 7:z+=b*o.zoom;break
   case 8:x+=s;y+=Math.cos(t*75+i)*o.amplitude*a;break
   case 9:x+=s;break
   case 10:y+=s;break
   case 11:break
   case 12:y+=Math.cos(p*12)*b*58;break
   case 13:y-=Math.sin(p*Math.PI)*28*a;break
   case 14:z+=pulse*o.zoom*a;break
   case 15:blur+=o.blur*b;x+=60*b;break
   case 16:blur+=o.blur*b;alpha*=Math.sqrt(p);break
   case 17:if(s>o.amplitude*a*.8){x+=s;skew+=.17*a;split+=5*a}break
   case 18:split+=4*a;break
   case 19:split+=(1+q)*3*a;break
   case 20:y-=b*(25+i%4*12);break
   case 21:x+=b*35;alpha*=p;break
   case 22:x+=Math.cos(i*3)*b*90;y+=Math.sin(i)*b*95;break
   case 23:x+=(i%2?1:-1)*b*96;break
   case 24:w-=b*.5;h+=b*.4;break
   case 25:alpha*=p>.1?1:0;break
   case 26:y+=q*9*a;break
   case 27:r+=o.angle*b;break
   case 28:r+=360*b;z-=b*.7;break
   case 29:y+=Math.sin(t*5-i*.6)*16*a;break
   case 30:z+=.1*a*Math.sin(t*7-i);break
   case 31:trail=3;break
   case 32:trail=1;break
   case 33:trail=2;split+=2*a;break
   case 34:w+=b*.6;break
   case 35:skew+=.42*b;h-=.35*b;break
   case 36:w*=Math.cos(b*Math.PI);break
   case 37:clip=p;break
   case 38:clip=Math.sqrt(p);alpha*=p;break
   case 39:glow+=a*(12+10*q);break
   case 40:w+=Math.sin(p*15)*b*.55;break
   case 41:skew+=q*.18*a;break
   case 42:alpha*=1-Math.pow(1-p,2);break
   case 43:alpha*=p;break
   case 44:alpha*=Math.sqrt(p);break
   case 45:z+=Math.sin(p*Math.PI)*o.zoom*a;break
   case 46:y+=(i%2?1:-1)*b*31;break
   case 47:x+=b*(i%10-4)*11;break
   case 48:y+=b*(i%2?-50:50);r+=b*(i%3-1)*34;break
   case 49:x+=b*b*50;y+=b*b*20;break
  }
  return {x,y,z:clamp(z,.15,1.65),w,h,r,skew,alpha,blur,glow,split,trail,clip}
 }
 return {effects,backgrounds,layouts,modes,presets,clamp,pose}
})()
if(typeof module!=='undefined')module.exports=SelaFX
