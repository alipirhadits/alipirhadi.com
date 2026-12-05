// Original, generic geometric illustrations for design review only.
// No CFD/FEM solver, physical field, measured data, or owner geometry is used.
import fs from 'node:fs/promises';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
const require=createRequire(import.meta.url),sharp=require('sharp');
await fs.mkdir(new URL('./assets/',import.meta.url),{recursive:true});
const W=1600,H=860;
const iso=(x,y,z)=>[210+x*.99-y*.58,650+x*.105+y*.38-z*.95];
const f=n=>n.toFixed(2),pt=p=>p.map(f).join(','),points=a=>a.map(pt).join(' ');
const poly=(a,fill,stroke='#68949c',opacity=1)=>`<polygon points="${points(a)}" fill="${fill}" stroke="${stroke}" stroke-width="1.2" opacity="${opacity}"/>`;
const line=(a,stroke='#75d8df',width=1,opacity=1)=>`<polyline points="${points(a)}" fill="none" stroke="${stroke}" stroke-width="${width}" opacity="${opacity}" stroke-linejoin="round" stroke-linecap="round"/>`;
const defs=`<defs><linearGradient id="base" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#132d3a"/><stop offset="1" stop-color="#07141d"/></linearGradient><linearGradient id="steel" x1="0" y1="0" x2=".7" y2="1"><stop stop-color="#56808c"/><stop offset=".45" stop-color="#203e4c"/><stop offset="1" stop-color="#0d202b"/></linearGradient><linearGradient id="flow"><stop stop-color="#35749a"/><stop offset=".48" stop-color="#79dedb"/><stop offset=".7" stop-color="#f0b777"/><stop offset="1" stop-color="#6ab4c0"/></linearGradient><radialGradient id="ball" cx="30%" cy="24%"><stop stop-color="#8bc5ce"/><stop offset=".34" stop-color="#457783"/><stop offset="1" stop-color="#122b39"/></radialGradient><linearGradient id="heat"><stop stop-color="#5eacc0"/><stop offset=".45" stop-color="#93c9c1"/><stop offset=".7" stop-color="#d1ba7c"/><stop offset="1" stop-color="#bd765b"/></linearGradient></defs>`;
function stage(){let s='';for(let y=-100;y<650;y+=50)s+=line([iso(0,y,-12),iso(1200,y,-12)],'#2a4b59',.7,.45);for(let x=0;x<1300;x+=75)s+=line([iso(x,-100,-12),iso(x,600,-12)],'#2a4b59',.7,.45);return s}
function box(x,y,z,dx,dy,dz,fill='url(#steel)'){
 return poly([iso(x,y,z),iso(x+dx,y,z),iso(x+dx,y,z+dz),iso(x,y,z+dz)],'#173442','#47717c')+
 poly([iso(x+dx,y,z),iso(x+dx,y+dy,z),iso(x+dx,y+dy,z+dz),iso(x+dx,y,z+dz)],'#102733','#47717c')+
 poly([iso(x,y,z+dz),iso(x+dx,y,z+dz),iso(x+dx,y+dy,z+dz),iso(x,y+dy,z+dz)],fill,'#67949d');
}
function flow(){let s=stage();
 // A transparent generic domain; not a model of any research facility.
 for(const z of [35,370])for(const y of [0,360])s+=line([iso(50,y,z),iso(1210,y,z)],'#3b626f',1,.6);
 for(const x of [50,1210])for(const y of [0,360])s+=line([iso(x,y,35),iso(x,y,370)],'#3b626f',1,.6);
 for(const x of [50,1210])for(const z of [35,370])s+=line([iso(x,0,z),iso(x,360,z)],'#3b626f',1,.6);
 const body=(u,v)=>{const shape=Math.sin(Math.PI*u);return iso(310+u*610,70+v*220,85+Math.pow(shape,.75)*110*(1-.25*v));};
 // Curved shell assembled from deterministic surface strips.
 for(let v=0;v<1;v+=.05){const a=[];for(let u=0;u<=1.001;u+=.025)a.push(body(u,v));for(let u=1;u>=-.001;u-=.025)a.push(body(u,v+.05));s+=poly(a,`hsl(199 29% ${18+v*12}%)`,'#365866',.95)}
 for(let v=0;v<=1.001;v+=.1)s+=line(Array.from({length:51},(_,i)=>body(i/50,v)),'#6a9ea9',.85,.7);
 for(let u=0;u<=1.001;u+=.05)s+=line([body(u,0),body(u,1)],'#6a9ea9',.85,.65);
 // Art-directed paths: Gaussian routing gives space around the shell, not a flow solution.
 for(let j=0;j<25;j++){const y=8+j*14;for(const layer of [0,1]){const a=[];for(let i=0;i<=100;i++){const x=10+i*12.2;const bump=Math.exp(-(((x-595)/280)**2));const z=layer?205+52*bump:95+130*bump;const lateral=(y-180)*(.45*bump);a.push(iso(x,y+lateral,z))}s+=line(a,'url(#flow)',j%4===0?2.8:1.2,j%4===0?.95:.5)}}
 // End-face mesh hints make the computational volume legible.
 for(let y=0;y<=360;y+=30)s+=line([iso(1210,y,35),iso(1210,y,370)],'#5ba9bd',.7,.35);
 for(let z=35;z<=370;z+=28)s+=line([iso(1210,0,z),iso(1210,360,z)],'#5ba9bd',.7,.35);
 return s;
}
function pavement(){let s=stage();const top=(u,v)=>iso(180+u*950,25+v*360,190+18*Math.sin(u*Math.PI)*Math.sin(v*Math.PI));
 s+=box(180,25,0,950,360,55,'#293b43');s+=box(180,25,64,950,360,58,'#223342');s+=box(180,25,131,950,360,58,'#426675');
 // Triangulated, slightly warped schematic surface. Color indicates mesh grouping only.
 const nx=24,ny=12;for(let j=ny-1;j>=0;j--)for(let i=0;i<nx;i++){
 const a=top(i/nx,j/ny),b=top((i+1)/nx,j/ny),c=top((i+1)/nx,(j+1)/ny),d=top(i/nx,(j+1)/ny);
 const fill=`hsl(${190+i*1.4} ${30+i*.4}% ${28+j*.6}%)`;s+=poly([a,b,c],fill,'#73c9d1');s+=poly([a,c,d],fill,'#73c9d1');}
 for(const [x,y] of [[580,160],[680,220]]){const p=iso(x,y,390),q=iso(x,y,230);s+=line([p,q],'#e4b779',5);s+=poly([[q[0]-12,q[1]-20],q,[q[0]+12,q[1]-20]],'#e4b779','#e4b779')}
 // Exploded edge details give the slab assembly depth without implying actual dimensions.
 for(let i=0;i<8;i++){const p=iso(230+i*118,20,124);s+=line([p,iso(230+i*118,-40,124)],'#8b9ea4',3,.7)}
 return s;
}
function porous(){let s=stage();s+=box(300,100,0,570,310,36,'#284b5b');
 const spheres=[];for(let k=0;k<5;k++)for(let j=0;j<5;j++)for(let i=0;i<6;i++)spheres.push({x:340+i*86+(j%2)*24,y:130+j*52,z:80+k*58});
 spheres.sort((a,b)=>(a.x*.105+a.y*.38-a.z*.95)-(b.x*.105+b.y*.38-b.z*.95));
 for(const b of spheres){const p=iso(b.x,b.y,b.z);s+=`<ellipse cx="${f(p[0])}" cy="${f(p[1]+17)}" rx="29" ry="9" fill="#020c13" opacity=".25"/><circle cx="${f(p[0])}" cy="${f(p[1])}" r="30" fill="url(#ball)" stroke="#5d8a96" stroke-width=".8"/>`;}
 for(const z of [48,360])s+=line([iso(300,100,z),iso(870,100,z),iso(870,410,z),iso(300,410,z),iso(300,100,z)],'#91b7be',1.5,.6);
 for(const x of [300,870])for(const y of [100,410])s+=line([iso(x,y,48),iso(x,y,360)],'#91b7be',1.5,.6);
 for(let j=0;j<8;j++){const a=[];for(let i=0;i<80;i++){const x=20+i*16;const y=95+j*42+8*Math.sin(i*.35+j);const z=210+15*Math.cos(i*.45+j);a.push(iso(x,y,z))}s+=line(a,'url(#flow)',1.8,.65)}return s;
}
function thermal(){let s=stage();
 for(let k=0;k<9;k++){const z=30+k*33;const fill=`hsl(${202-k*23} 38% ${28+k*2}%)`;s+=box(240+k*12,70+k*5,z,750,320,13,fill);}
 for(let j=0;j<12;j++){const a=[];for(let i=0;i<70;i++)a.push(iso(80+i*18,60+j*30,390+17*Math.sin(i*.13+j*.2)));s+=line(a,'url(#flow)',1.5,.75)}
 for(let i=0;i<15;i++)s+=line([iso(240+i*50,70,30),iso(348+i*50,115,307)],'#d4b88b',.9,.4);
 return s;
}
function experiment(){let s=stage();s+=box(220,50,0,890,340,30,'#385562');
 // A generic benchtop column and an adjacent wireframe counterpart.
 for(const x of [390,900]){
 const b=iso(x,210,60),t=iso(x,210,430);
 s+=`<path d="M${b[0]-64},${b[1]} L${t[0]-64},${t[1]} A64 22 0 0 1 ${t[0]+64},${t[1]} L${b[0]+64},${b[1]} A64 22 0 0 1 ${b[0]-64},${b[1]}" fill="${x===390?'#365966':'#16323f'}" fill-opacity=".65" stroke="#8bb7be" stroke-width="2"/>`;
 for(let k=0;k<=12;k++){const p=iso(x,210,60+k*30);s+=`<ellipse cx="${p[0]}" cy="${p[1]}" rx="64" ry="22" fill="none" stroke="#6bb3c0" stroke-width="${k===0||k===12?3:1}" opacity=".8"/>`;}
 for(let a=0;a<Math.PI*2;a+=Math.PI/6)s+=line([[t[0]+64*Math.cos(a),t[1]+22*Math.sin(a)],[b[0]+64*Math.cos(a),b[1]+22*Math.sin(a)]],'#74bfca',.9,.7);
 if(x===390)for(let k=1;k<5;k++){const p=iso(x,210,80+k*65);s+=line([[p[0]+65,p[1]],[p[0]+120,p[1]-5]],'#d9b274',3);s+=`<circle cx="${p[0]+125}" cy="${p[1]-5}" r="5" fill="#d9b274"/>`;}
 }
 return s;
}
function computing(){let s=stage();
 for(let k=0;k<3;k++){const x=200+k*350;s+=box(x,80,70+k*30,200,320,18,k===1?'#407583':'#244656');
 for(let j=0;j<5;j++)for(let i=0;i<4;i++){const p=iso(x+26+i*48,100+j*60,110+k*30);s+=`<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${k===1?7:5}" fill="${j%3===0?'#d4ab77':'#8bcbd1'}"/>`;}
 if(k<2)for(let j=0;j<5;j++){const a=iso(x+195,100+j*60,105+k*30),b=iso(x+350,100+j*60,135+k*30);s+=line([a,[(a[0]+b[0])/2,(a[1]+b[1])/2-35],b],'#6dabb9',1.4,.75)}
 }
 return s;
}
for(const [name,fn] of Object.entries({flow,pavement,porous,thermal,experiment,computing})){
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 140 ${W} ${H}" role="img"><title>Original conceptual ${name} engineering illustration; not a simulation result</title>${defs}<rect width="1600" height="1000" fill="#091923"/>${fn()}</svg>`;
 const dir=new URL('./assets/',import.meta.url);await fs.writeFile(new URL(name+'.svg',dir),svg);
 await sharp(Buffer.from(svg)).webp({quality:88}).toFile(fileURLToPath(new URL(name+'.webp',dir)));
 await sharp(Buffer.from(svg)).resize(800,430).webp({quality:83}).toFile(fileURLToPath(new URL(name+'-800.webp',dir)));
 console.log(`Generated original conceptual ${name} illustration.`);
}
