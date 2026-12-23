const $=s=>[...document.querySelectorAll(s)],calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
document.getElementById('projects').innerHTML=projects.map(p=>`<article class="proj r"><div class="ph" data-img="${p.img}">Project image</div><div><h3>${p.title}</h3><p>${p.text}</p><p>${p.tech}</p>${p.github?`<a href="${p.github}" target="_blank" rel="noopener">View on GitHub</a>`:'<p>[GitHub link]</p>'}</div></article>`).join('');
const skills={HTML:'The structure: semantic, accessible pages.',CSS:'Layout, motion and visual detail.',JavaScript:'Interaction and logic in the browser.','Tailwind CSS':'Fast, consistent styling with utility classes.',PHP:'Server-side pages and APIs.',Java:'Object-oriented application development.',SQL:'Querying and shaping data.',MySQL:'Relational databases behind real applications.'};
const tech=document.getElementById('tech'),info=document.getElementById('info');let spin=0;
Object.keys(skills).forEach((k,i)=>{const b=document.createElement('button');b.className='big';b.textContent=k;const pick=()=>{$('#tech button').forEach(x=>x.setAttribute('aria-pressed',x===b));info.textContent=skills[k];spin=.08};b.onclick=b.onmouseenter=b.onfocus=pick;tech.append(b);if(!i)pick()});
$('[data-img]').forEach(e=>{if(e.dataset.img.endsWith('.mp4')){
  // video: plays silently in a loop, click to turn the sound on or off
  const v=document.createElement('video');v.src=e.dataset.img;v.muted=v.loop=v.playsInline=v.autoplay=true;v.preload='metadata';
  e.textContent='';e.classList.remove('video');e.append(v);e.style.cursor='pointer';e.title='Click for sound';e.onclick=()=>{v.muted=!v.muted;v.play()};
}else if(e.dataset.img){e.style.backgroundImage=`url("${e.dataset.img}")`;e.textContent=''}});
if(!calm)$('.ph').forEach(e=>{e.onpointermove=v=>{if(v.pointerType!=='mouse')return;const r=e.getBoundingClientRect();e.style.transform=`rotateY(${((v.clientX-r.left)/r.width-.5)*10}deg) rotateX(${(.5-(v.clientY-r.top)/r.height)*10}deg)`};e.onpointerleave=()=>e.style.transform=''});
const io=new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting&&e.target.classList.add('in')),{threshold:.08});$('.r').forEach(e=>io.observe(e));
const so=new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting&&$('nav div a').forEach(a=>a.classList.toggle('on',a.hash==='#'+e.target.id))),{rootMargin:'-50% 0px -50%'});$('section').forEach(s=>so.observe(s));

// 3D scene
try{
const R=new THREE.WebGLRenderer({canvas:document.getElementById('c'),antialias:true});
R.setPixelRatio(Math.min(devicePixelRatio,1.75));R.setClearColor(0x08090b);R.shadowMap.enabled=true;
const S=new THREE.Scene(),C=new THREE.PerspectiveCamera(45,1,.1,100);S.fog=new THREE.Fog(0x08090b,8,20);
const L=(c,i,x,y,z)=>{const l=new THREE.PointLight(c,i,30);l.position.set(x,y,z);S.add(l);return l};
L(0xff5a2c,1.1,4,-3,3).castShadow=true;L(0xff2448,.8,-5,-2,1);L(0xffffff,.5,0,4,6);
const mat=new THREE.MeshStandardMaterial({color:0x3a3b42,emissive:0x35150c,metalness:.6,roughness:.35,flatShading:true});
const mesh=(g,m=mat)=>{const o=new THREE.Mesh(g,m);o.castShadow=o.receiveShadow=true;return o};
// moon: real surface map, lit by one side "sun" so it has a day and night edge
const skin=new THREE.TextureLoader().load('images/moon.jpg');skin.anisotropy=8;
const core=new THREE.Mesh(new THREE.SphereGeometry(1.5,96,96),new THREE.ShaderMaterial({uniforms:{m:{value:skin}},
vertexShader:'varying vec2 v;varying vec3 nn,e;void main(){v=uv;nn=normalize(normalMatrix*normal);vec4 q=modelViewMatrix*vec4(position,1.);e=-q.xyz;gl_Position=projectionMatrix*q;}',
fragmentShader:`uniform sampler2D m;varying vec2 v;varying vec3 nn,e;
float H(vec2 q){return texture2D(m,q).r;}
void main(){vec3 N=normalize(nn),V=normalize(e);
vec3 T=normalize(cross(vec3(0,1,0),N)),B=cross(N,T);
vec2 d=vec2(1./1024.,1./512.);
vec3 M=normalize(N-T*(H(v+vec2(d.x,0))-H(v-vec2(d.x,0)))*2.5-B*(H(v+vec2(0,d.y))-H(v-vec2(0,d.y)))*2.5);
float l=max(dot(M,normalize(vec3(-.7,.35,.62))),0.)*smoothstep(-.1,.25,dot(N,normalize(vec3(-.7,.35,.62))));
vec3 c=pow(texture2D(m,v).rgb,vec3(1.2))*(l*1.35+.035);
c+=vec3(.5,.13,.04)*pow(1.-max(dot(N,V),0.),3.)*max(-N.y,0.);
gl_FragColor=vec4(c,1.);}`}));S.add(core);
// fire: a full-screen shader drawn behind everything
const U={t:{value:0},a:{value:1},p:{value:1}};
const fire=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:U,depthTest:false,depthWrite:false,
vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,1.,1.);}',
fragmentShader:`varying vec2 v;uniform float t,a,p;
float h(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fb(vec2 q){float s=0.,w=.5;for(int i=0;i<5;i++){s+=w*n(q);q*=2.03;w*=.5;}return s;}
void main(){vec2 q=vec2(v.x*a*3.5,v.y*3.-t*1.7);vec2 w=vec2(fb(q*1.3+vec2(t*.35,-t*.9)),fb(q*1.7-vec2(t*.4,t*1.3)));float f=fb(q+w*1.6-.5);
float i=clamp((f*2.-v.y*2.1-.2+.08*sin(t*7.+v.x*23.)*n(vec2(v.x*9.,t*3.)))*p,0.,1.);
vec3 c=vec3(.031,.035,.043)+vec3(.85,.09,.06)*smoothstep(0.,.5,i)+vec3(.15,.32,0.)*smoothstep(.35,.85,i)+vec3(0.,.3,.15)*smoothstep(.75,1.,i);
gl_FragColor=vec4(c,1.);}`}));
fire.renderOrder=-1;fire.frustumCulled=false;S.add(fire);
const geo=[new THREE.IcosahedronGeometry(.3),new THREE.OctahedronGeometry(.28),new THREE.BoxGeometry(.34,.34,.34)];
const bits=Array.from({length:14},(_,i)=>{const o=mesh(geo[i%3]);o.position.set(Math.sin(i*2.4)*(3+i%4),Math.cos(i*1.7)*3,-(i%5)+1);S.add(o);return o});
const P=new Float32Array((innerWidth<760?350:900)*3).map(()=>(Math.random()-.5)*18);
const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.BufferAttribute(P,3));
const dust=new THREE.Points(pg,new THREE.PointsMaterial({color:0xffa58a,size:.025,transparent:true,opacity:.7}));S.add(dust);
let mx=0,my=0,t=0,side=2,small=false;
addEventListener('pointermove',e=>{mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5});
const size=()=>{small=innerWidth<760;side=small?.8:2.6;R.setSize(innerWidth,innerHeight);C.aspect=innerWidth/innerHeight;C.updateProjectionMatrix()};size();addEventListener('resize',size);
const draw=()=>{
 const k=scrollY/innerHeight;if(!calm){t+=.006;spin*=.95}
 // the moon travels across the sky as you scroll
 const x=Math.cos(k*1.1)*side,y=(small?-1.5:1)+Math.sin(k*1.3)*(small?.6:1.3),ease=calm?1:.05;
 core.position.x+=(x-core.position.x)*ease;core.position.y+=(y-core.position.y)*ease;
 core.scale.setScalar(small?.55:1);core.rotation.y=k*.9+t*.3+mx*.3;core.rotation.x=my*.2;
 U.t.value=performance.now()/1000%600;U.a.value=C.aspect;U.p.value=k<.6?1:.6;
 C.position.x+=((calm?0:mx*1.4)-C.position.x)*.04;C.position.y+=((calm?0:-my)-C.position.y)*.04;
 C.position.z=8+Math.sin(k*1.2)*1.2;C.lookAt(0,0,0);
 bits.forEach((o,i)=>{if(!calm){o.rotation.x+=.004;o.rotation.y+=.006;o.position.y+=Math.sin(t*2+i)*.002}});
 dust.rotation.y=t*.15+k*.12;
 // dim the scene behind reading sections
 R.domElement.style.opacity=k<.6?1:small?.45:.6;
 R.render(S,C);requestAnimationFrame(draw)};draw();
}catch(e){document.getElementById('c').remove()}
