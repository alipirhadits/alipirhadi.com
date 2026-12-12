import * as T from './vendor/three/three-pilot.js';

// One renderer per open session. No perpetual animation loop or automatic motion.
export function createViewer(host, model, ui, onFailure) {
 if(model.schemaVersion!==1||model.classification!=='conceptual-geometry'||model.units!=='illustrative-unitless')throw Error('Unsupported model schema');
 const canvas=document.createElement('canvas'),scene=new T.Scene(),camera=new T.PerspectiveCamera(38,1,.05,150),abort=new AbortController(),groups=new Map();
 canvas.tabIndex=0;canvas.setAttribute('role','application');canvas.setAttribute('aria-label',ui.stage);canvas.setAttribute('aria-describedby','model-help model-caption');
 let renderer,controls,resizeObserver,themeObserver,frame=0,disposed=false,lastFit=0;
 const center=new T.Vector3(...model.center),offset=new T.Vector3(),right=new T.Vector3(),vertical=new T.Vector3(),materials=[];
 const dispose=()=>{
  if(disposed)return;disposed=true;cancelAnimationFrame(frame);frame=0;abort.abort();resizeObserver?.disconnect();themeObserver?.disconnect();controls?.dispose();
  const geometries=new Set(),allMaterials=new Set();scene.traverse(o=>{if(o.geometry)geometries.add(o.geometry);if(o.material)for(const m of Array.isArray(o.material)?o.material:[o.material])allMaterials.add(m);if(o.isInstancedMesh)o.dispose();if(o.shadow){o.shadow.map?.dispose();o.shadow.mapPass?.dispose()}});
  geometries.forEach(g=>g.dispose());allMaterials.forEach(m=>m.dispose());scene.clear();groups.clear();materials.length=0;
  renderer?.renderLists.dispose();renderer?.dispose();renderer?.forceContextLoss();canvas.remove();
 };
 const fail=()=>{if(!disposed){dispose();onFailure(ui.lost)}};
 const invalidate=()=>{if(disposed||frame||document.hidden)return;frame=requestAnimationFrame(()=>{frame=0;if(disposed)return;try{renderer.render(scene,camera)}catch{fail()}})};
 try{
  renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'low-power'});renderer.setPixelRatio(Math.min(devicePixelRatio,1.75));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;
  controls=new T.OrbitControls(camera,canvas);controls.enableDamping=false;controls.autoRotate=false;controls.target.copy(center);controls.cursor.copy(center);controls.maxTargetRadius=4;controls.minPolarAngle=.001;controls.maxPolarAngle=Math.PI*.88;controls.minDistance=2.5;
  controls.addEventListener('change',invalidate);
  scene.add(new T.HemisphereLight(0xe5f4ff,0x5e625c,2.4));
  const key=new T.DirectionalLight(0xfff5df,3.2);key.position.set(3,8,5);key.castShadow=true;key.shadow.mapSize.set(1024,1024);Object.assign(key.shadow.camera,{left:-5,right:5,top:5,bottom:-5,near:.5,far:25});key.shadow.bias=-.0003;scene.add(key);
  const fill=new T.DirectionalLight(0xb6e6ed,1.5);fill.position.set(-5,3,-5);scene.add(fill);
  const floor=new T.Mesh(new T.PlaneGeometry(80,80),new T.ShadowMaterial({opacity:.18}));floor.rotation.x=-Math.PI/2;floor.position.y=-.035;floor.receiveShadow=true;scene.add(floor);
  const material=(color,metalness=.08,roughness=.65)=>{const m=new T.MeshStandardMaterial({color,metalness,roughness});materials.push({material:m,color});return m};
  for(const layer of model.layers){
   const group=new T.Group();groups.set(layer.id,group);scene.add(group);
   const geometry=new T.BoxGeometry(model.width,layer.top-layer.bottom,model.depth,24,1,12),mesh=new T.Mesh(geometry,material(layer.color));mesh.position.y=(layer.top+layer.bottom)/2;mesh.castShadow=true;mesh.receiveShadow=true;group.add(mesh);
   const edge=new T.LineSegments(new T.EdgesGeometry(geometry),new T.LineBasicMaterial({color:0x76949a,transparent:true,opacity:.48}));edge.position.copy(mesh.position);group.add(edge);
  }
  const decor=model.aggregateDecoration,grain=new T.IcosahedronGeometry(1,0),grainMaterial=material('#c1b49c',0,.92),stones=new T.InstancedMesh(grain,grainMaterial,decor.count),dummy=new T.Object3D();let seed=decor.seed;
  const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
  for(let i=0;i<decor.count;i++){const r=decor.minRadius+random()*(decor.maxRadius-decor.minRadius);dummy.position.set((random()-.5)*(model.width-.12),.42+random()*.32,model.depth/2+.012);dummy.rotation.set(random()*3,random()*3,random()*3);dummy.scale.set(r,r*.8,r*.7);dummy.updateMatrix();stones.setMatrixAt(i,dummy.matrix);stones.setColorAt(i,new T.Color(['#c3b3a1','#887865','#b0a68f'][i%3]))}stones.castShadow=true;groups.get('aggregate').add(stones);
  const wheels=new T.Group();groups.set(model.wheel.id,wheels);scene.add(wheels);
  for(const p of model.wheel.centers){
   const tire=new T.Mesh(new T.CylinderGeometry(model.wheel.radius,model.wheel.radius,model.wheel.width,64,2),material(model.wheel.color,.05,.65));tire.rotation.x=Math.PI/2;tire.position.set(...p);tire.castShadow=true;wheels.add(tire);
   for(const side of[-1,1]){const hub=new T.Mesh(new T.CylinderGeometry(.22,.22,.03,48),material('#b4c2c8',.65,.3));hub.rotation.x=Math.PI/2;hub.position.set(p[0],p[1],p[2]+side*(model.wheel.width/2+.015));hub.castShadow=true;wheels.add(hub)}
  }
  const bounds=new T.Box3();for(const group of groups.values())bounds.expandByObject(group);
  const fitDistance=(direction,aspect=camera.aspect)=>{const d=direction.clone().normalize(),r=new T.Vector3().crossVectors(camera.up,d).normalize(),v=new T.Vector3().crossVectors(d,r).normalize(),tan=Math.tan(camera.fov*Math.PI/360);let distance=3;
   for(const x of[bounds.min.x,bounds.max.x])for(const y of[bounds.min.y,bounds.max.y])for(const z of[bounds.min.z,bounds.max.z]){const p=new T.Vector3(x,y,z).sub(center),depth=p.dot(d);distance=Math.max(distance,Math.abs(p.dot(r))/(tan*aspect)+depth,Math.abs(p.dot(v))/tan+depth)}return distance*1.14};
  const preset=name=>{const vectors={isometric:[8,6,8],top:[0,1,.0001],front:[0,.08,1],side:[1,.08,0]};controls.target.copy(center);const direction=new T.Vector3(...(vectors[name]||vectors.isometric)).normalize(),distance=fitDistance(direction);controls.maxDistance=distance*3;camera.position.copy(center).add(direction.multiplyScalar(distance));controls.update();invalidate()};
  const resize=()=>{if(disposed)return;const {width,height}=host.getBoundingClientRect();if(!width||!height)return;const direction=camera.position.clone().sub(controls.target).normalize(),oldFit=lastFit?fitDistance(direction):1;camera.aspect=width/height;camera.updateProjectionMatrix();renderer.setSize(width,height,false);const nextFit=lastFit?fitDistance(direction):1;controls.maxDistance=nextFit*3;if(!lastFit){lastFit=nextFit;preset('isometric')}else{camera.position.sub(controls.target).multiplyScalar(nextFit/oldFit).add(controls.target);lastFit=nextFit;controls.update();invalidate()}};
  const theme=()=>{const dark=document.documentElement.dataset.theme==='dark';scene.background=new T.Color(dark?'#122c39':'#e7edef');for(const {material:m,color}of materials)m.color.set(m.wireframe?(dark?'#8ce0df':'#24616d'):color);invalidate()};
  const action=name=>{
   if(disposed)return;
   if(name==='reset'){preset('isometric');return}
   offset.copy(camera.position).sub(controls.target);
   if(name==='zoom-in'||name==='zoom-out'){offset.multiplyScalar(name==='zoom-in'?.86:1/.86);offset.setLength(T.MathUtils.clamp(offset.length(),controls.minDistance,controls.maxDistance));camera.position.copy(controls.target).add(offset)}
   else if(name.startsWith('pan-')){camera.updateMatrix();right.setFromMatrixColumn(camera.matrix,0);vertical.setFromMatrixColumn(camera.matrix,1);const direction=name==='pan-left'?right.multiplyScalar(-.25):name==='pan-right'?right.multiplyScalar(.25):name==='pan-up'?vertical.multiplyScalar(.25):vertical.multiplyScalar(-.25);const target=controls.target.clone().add(direction);if(target.distanceTo(center)<=4){controls.target.copy(target);camera.position.add(direction)}}
   else{if(name==='left'||name==='right')offset.applyAxisAngle(camera.up,name==='left'?-.12:.12);else{right.crossVectors(offset,camera.up).normalize();offset.applyAxisAngle(right,name==='up'?-.12:.12)}camera.position.copy(controls.target).add(offset)}
   controls.update();invalidate();
  };
  canvas.addEventListener('keydown',event=>{
   if(event.altKey||event.ctrlKey||event.metaKey)return;
   const key=event.code==='KeyR'?'r':event.key.replace(/[۰-۹]/g,c=>String(c.charCodeAt(0)-0x6f0)).replace(/[٠-٩]/g,c=>String(c.charCodeAt(0)-0x660));
   const map={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down','+':'zoom-in','=':'zoom-in','-':'zoom-out','−':'zoom-out',r:'reset',R:'reset'};
   if(['1','2','3','4'].includes(key)){event.preventDefault();preset(['isometric','top','front','side'][Number(key)-1]);host.dispatchEvent(new CustomEvent('model-preset',{detail:['isometric','top','front','side'][Number(key)-1]}));return}
   let command=map[key];if(!command)return;event.preventDefault();if(event.shiftKey&&key.startsWith('Arrow'))command='pan-'+command;action(command);if(command==='reset')host.dispatchEvent(new CustomEvent('model-preset',{detail:'isometric'}));
  },{signal:abort.signal});
  canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();fail()},{signal:abort.signal});
  document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(frame);frame=0}else invalidate()},{signal:abort.signal});
  host.append(canvas);resizeObserver=new ResizeObserver(resize);resizeObserver.observe(host);themeObserver=new MutationObserver(theme);themeObserver.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});theme();resize();
  return {dispose,action,preset,setMode:mode=>{for(const {material:m}of materials)m.wireframe=mode==='wireframe';scene.traverse(o=>{if(o.isLineSegments)o.visible=mode!=='wireframe'});theme()},setVisible:(id,visible)=>{groups.get(id).visible=visible;invalidate()}};
 }catch(error){dispose();throw error}
}
