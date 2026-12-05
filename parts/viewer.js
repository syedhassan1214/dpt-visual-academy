const MODELS={body:"Full Human Body",arm:"Upper Limb & Brachial Plexus",knee:"Knee Joint & Ligaments",heart:"Heart — Cardiac Cycle",sarcomere:"Sarcomere — Sliding Filaments",brain:"Brain & Cranial Nerves",lever:"Lever Systems & Force Vectors"};
let activeViewers=[],BODYSEX="male";
function killViewers(){activeViewers.forEach(v=>v.destroy());activeViewers=[]}
function viewer(host,key){
 if(!window.THREE){host.innerHTML='<div class="empty">The 3D engine could not load. Check your connection and reload.</div>';return null}
 S.seen3d[key]=1;checkBadges();save();
 host.innerHTML='<canvas aria-label="Interactive 3D model: '+esc(MODELS[key])+'. Drag to rotate, scroll or pinch to zoom, tap a structure for details." role="img"></canvas><div class="v3ctl"></div><div class="v3b"></div>';
 const cv=host.querySelector("canvas"),ctl=host.querySelector(".v3ctl"),bot=host.querySelector(".v3b");
 const R=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true});R.setPixelRatio(Math.min(devicePixelRatio,2));
 const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(40,1,.1,100);
 scene.add(new THREE.HemisphereLight(0xdfefff,0x1a2140,.9));const dl=new THREE.DirectionalLight(0xffffff,.9);dl.position.set(4,6,5);scene.add(dl);const rl=new THREE.DirectionalLight(0x8be9ff,.4);rl.position.set(-5,2,-4);scene.add(rl);
 const root=new THREE.Group();scene.add(root);
 const layers={},labels=[],pickables=[];let upd=null,statusEl=null,info=null;
 let rx=-.1,ry=.5,dist=11,home=11,auto=true,showL=true;
 const mat=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.55,metalness:.05,transparent:true,opacity:1},o));
 function reg(mesh,layer,name,infoTxt){mesh.userData={layer,name,info:infoTxt};(layers[layer]=layers[layer]||[]).push(mesh);pickables.push(mesh);return mesh}
 function label(text,obj,off){const d=document.createElement("div");d.className="lbl";d.textContent=text;host.appendChild(d);labels.push({d,obj,off:off||new THREE.Vector3()});return d}
 function between(mesh,a,b){const dir=new THREE.Vector3().subVectors(b,a);mesh.position.copy(a);mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),dir.normalize());return mesh}
 function bone(a,b,r,c){const len=a.distanceTo(b);const pts=[];for(let i=0;i<=20;i++){const t=i/20,w=r*(1+1.1*Math.pow(Math.abs(t-.5)*2,6));pts.push(new THREE.Vector2(i===0||i===20?0.001:w,t*len))}const m=new THREE.Mesh(new THREE.LatheGeometry(pts,20),mat(c||0xEDE3CF,{roughness:.7}));between(m,a,b);return m}
 function tube(pts,r,c,emis){return new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),64,r,10,false),mat(c,{emissive:emis||0x000000,emissiveIntensity:.35}))}
 function blob(p,s,c){const m=new THREE.Mesh(new THREE.SphereGeometry(1,32,24),mat(c));m.position.copy(p);m.scale.set(s[0],s[1],s[2]);return m}
 const V=(x,y,z)=>new THREE.Vector3(x,y,z);
 const api={root,reg,label,bone,tube,blob,V,mat,between,layers,cam:d=>{dist=home=d},
  status:t=>{if(!statusEl){statusEl=document.createElement("div");statusEl.className="v3stat";host.appendChild(statusEl)}statusEl.textContent=t},
  range:(txt,min,max,val,on)=>{const l=document.createElement("label");l.innerHTML=esc(txt)+' <input type="range" min="'+min+'" max="'+max+'" value="'+val+'">';l.querySelector("input").oninput=e=>on(+e.target.value);bot.appendChild(l);on(val)},
  button:(txt,on)=>{const b=document.createElement("button");b.className="btn sm";b.textContent=txt;b.onclick=()=>on(b);bot.appendChild(b);return b},
  onUpdate:f=>upd=f};
 BUILD[key](api);
 const chips={};
 Object.keys(layers).forEach(n=>{const b=document.createElement("button");b.textContent=n;b.className="on";b.setAttribute("aria-pressed","true");b.onclick=()=>setLayer(n,!b.classList.contains("on"));ctl.appendChild(b);chips[n]=b});
 function setLayer(n,on){if(!chips[n])return;chips[n].classList.toggle("on",on);chips[n].setAttribute("aria-pressed",on);layers[n].forEach(m=>m.visible=on&&!(m.userData.layer==="Skin"&&m.userData.baseOp===0))}
 const lb=document.createElement("button");lb.textContent="Labels";lb.className="on";lb.onclick=()=>{showL=!showL;lb.classList.toggle("on",showL)};ctl.appendChild(lb);
 const ab=document.createElement("button");ab.textContent="Auto-rotate";ab.className="on";ab.onclick=()=>{auto=!auto;ab.classList.toggle("on",auto)};ctl.appendChild(ab);
 const rb=document.createElement("button");rb.textContent="Reset";ctl.appendChild(rb);rb.onclick=()=>{rx=-.1;ry=.5;dist=home;unisolate()};
 let drag=null;const ptrs=new Map();
 cv.addEventListener("pointerdown",e=>{cv.setPointerCapture(e.pointerId);ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});drag={moved:0};auto=false;ab.classList.remove("on")});
 cv.addEventListener("pointermove",e=>{if(!ptrs.has(e.pointerId))return;const p=ptrs.get(e.pointerId);
  if(ptrs.size===2){const[a,b]=[...ptrs.values()];const d0=Math.hypot(a.x-b.x,a.y-b.y);p.x=e.clientX;p.y=e.clientY;const[c,d]=[...ptrs.values()];const d1=Math.hypot(c.x-d.x,c.y-d.y)||1;dist=Math.min(30,Math.max(3,dist*d0/d1));if(drag)drag.moved=99;return}
  const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;ry+=dx*.008;rx=Math.max(-1.3,Math.min(1.3,rx+dy*.008));if(drag)drag.moved+=Math.abs(dx)+Math.abs(dy)});
 cv.addEventListener("pointerup",e=>{ptrs.delete(e.pointerId);if(drag&&drag.moved<6&&ptrs.size===0)pick(e);drag=null});
 cv.addEventListener("pointercancel",e=>{ptrs.delete(e.pointerId);drag=null});
 cv.addEventListener("wheel",e=>{e.preventDefault();dist=Math.min(30,Math.max(3,dist*(1+Math.sign(e.deltaY)*.1)))},{passive:false});
 const ray=new THREE.Raycaster();
 function pick(e){const r=cv.getBoundingClientRect();const m=new THREE.Vector2((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(m,cam);const hit=ray.intersectObjects(pickables.filter(p=>p.visible&&!p.userData.dead&&p.material.opacity>.05),false)[0];if(hit)isolate(hit.object);else unisolate()}
 const F=[["d","What it is"],["a","Function / action"],["n","Innervation"],["b","Blood supply"],["c","Clinical relevance"],["e","Examination"],["r","Rehab approach"]];
 function isolate(o){pickables.forEach(p=>{const on=p.userData.name===o.userData.name;p.material.opacity=on?1:.1;p.material.depthWrite=on});
  if(!info){info=document.createElement("div");info.className="v3info";host.appendChild(info)}
  const inf=o.userData.info,nm=o.userData.name;const body=inf&&typeof inf==="object"?F.filter(([k])=>inf[k]).map(([k,l])=>`<div style="margin-top:7px"><b class="small" style="color:var(--cyan)">${l}</b><div>${esc(inf[k])}</div></div>`).join(""):`<div>${esc(inf||"")}</div>`;
  const q=encodeURIComponent(nm.replace(/^(Left|Right) /,"")+" anatomy physiotherapy");
  info.innerHTML=`<b>${esc(nm)}</b><div class="small mute">${esc(o.userData.layer)}</div>${body}<div class="row" style="margin-top:10px"><a class="btn sm" href="https://www.youtube.com/results?search_query=${q}" target="_blank" rel="noopener">Related lectures</a><button class="btn sm" data-x="ask">Quiz me with AI</button><button class="btn sm" data-x="close">Show all</button></div>`;
  info.querySelector('[data-x="close"]').onclick=unisolate;
  info.querySelector('[data-x="ask"]').onclick=()=>{pendingQ="Give me 3 quick MCQs (with answers at the end) on the "+nm.replace(/^(Left|Right) /,"")+": function, innervation, blood supply and clinical relevance.";location.hash="ai"}}
 function unisolate(){pickables.forEach(p=>{const b=p.userData.baseOp==null?1:p.userData.baseOp;p.material.opacity=b;p.material.depthWrite=b>=1});if(info){info.remove();info=null}}
 pickables.forEach(p=>{if(p.userData.baseOp==null)p.userData.baseOp=p.material.opacity});
 const ro=new ResizeObserver(()=>{const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()});ro.observe(host);
 let raf;const t0=performance.now();const tmp=new THREE.Vector3();
 function loop(now){raf=requestAnimationFrame(loop);const t=Math.max(0,now-t0)/1000;if(auto)ry+=.003;
  cam.position.set(dist*Math.cos(rx)*Math.sin(ry),dist*Math.sin(rx)+.3,dist*Math.cos(rx)*Math.cos(ry));cam.lookAt(0,.3,0);
  if(upd)upd(t);R.render(scene,cam);const w=host.clientWidth,h=host.clientHeight;
  labels.forEach(L=>{if(!showL||!L.obj.visible||(L.obj.parent&&!L.obj.parent.visible)||(L.obj.material&&L.obj.material.opacity<.5)){L.d.style.display="none";return}L.obj.getWorldPosition(tmp);tmp.add(L.off);tmp.project(cam);if(tmp.z>1){L.d.style.display="none";return}L.d.style.display="block";L.d.style.left=((tmp.x+1)/2*w)+"px";L.d.style.top=((1-tmp.y)/2*h)+"px"})}
 raf=requestAnimationFrame(loop);
 const v={names:[...new Set(pickables.map(p=>p.userData.name))].filter(n=>n!=="Skin"),
  focus(n){const o=pickables.find(p=>p.userData.name===n&&!p.userData.dead);if(o){if(!o.visible)setLayer(o.userData.layer,true);isolate(o)}},
  showOnly(list){Object.keys(chips).forEach(n=>setLayer(n,list.includes(n)));unisolate()},
  destroy(){cancelAnimationFrame(raf);ro.disconnect();R.dispose();scene.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)o.material.dispose()})}};
 activeViewers.push(v);return v}
