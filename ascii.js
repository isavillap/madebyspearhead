/* 3D models drawn in glowing points. three.js renders a tiny picture, then a second pass turns every pixel into a point, or into an ASCII character near the cursor. */
window.makeAscii=(THREE,FISH)=>{
const RAMP=' .:;=+sperahd8%@';
const atlas=()=>{const c=document.createElement('canvas');c.width=16*28;c.height=44;const x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,c.width,44);x.fillStyle='#fff';x.font='700 36px ui-monospace,Menlo,Consolas,monospace';x.textAlign='center';x.textBaseline='middle';[...RAMP].forEach((s,i)=>x.fillText(s,i*28+14,23));return c};
const mat=(col,o={})=>new THREE.ShaderMaterial({side:THREE.DoubleSide,extensions:{derivatives:true},uniforms:{t:{value:0},amp:{value:o.amp||0},ph:{value:o.ph||0},thin:{value:o.amp?.3:1},col:{value:new THREE.Color(...col)}},
 vertexShader:`uniform float t,amp,ph,thin;varying vec3 v;void main(){vec3 p=position;float k=clamp((p.x+480.)/955.,0.,1.);p.z=p.z*mix(1.,thin,k)+sin(t*5.-k*5.+ph)*k*k*amp;vec4 m=modelViewMatrix*vec4(p,1.);v=m.xyz;gl_Position=projectionMatrix*m;}`,
 fragmentShader:`uniform vec3 col;varying vec3 v;void main(){vec3 n=normalize(cross(dFdx(v),dFdy(v)));if(n.z<0.)n=-n;gl_FragColor=vec4(col*(.4+.44*n.z+.2*n.x+.16*n.y),1.);}`});
/* cut big triangles up so the body can bend */
function fine(g,max=80){g=g.index?g.toNonIndexed():g;const a=g.attributes.position.array,out=[],st=[];for(let i=0;i<a.length;i+=9)st.push([[a[i],a[i+1],a[i+2]],[a[i+3],a[i+4],a[i+5]],[a[i+6],a[i+7],a[i+8]]]);
 const d=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2]);
 while(st.length){const [p,q,r]=st.pop(),A=d(p,q),B=d(q,r),C=d(r,p),m=Math.max(A,B,C);if(m<max){out.push(...p,...q,...r);continue}
  const mid=(x,y)=>[(x[0]+y[0])/2,(x[1]+y[1])/2,(x[2]+y[2])/2];if(m===A){const k=mid(p,q);st.push([p,k,r],[k,q,r])}else if(m===B){const k=mid(q,r);st.push([p,q,k],[p,k,r])}else{const k=mid(r,p);st.push([p,q,k],[k,q,r])}}
 const o=new THREE.BufferGeometry();o.setAttribute('position',new THREE.Float32BufferAttribute(out,3));return o}
const slab=(shape,depth)=>{const g=new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:false});g.translate(0,0,-depth/2);return g};
const pts=p=>{const o=[];for(let i=0;i<p.length;i+=2)o.push(new THREE.Vector2(p[i]-480,-p[i+1]));return o};
let parts;
function fishParts(){if(parts)return parts;const S=(p,hole)=>{const s=new THREE.Shape(pts(p));if(hole)s.holes.push(new THREE.Path(pts(hole)));return s};
 const join=a=>{const n=a.reduce((s,g)=>s+g.attributes.position.array.length,0),o=new Float32Array(n);let i=0;for(const g of a){o.set(g.attributes.position.array,i);i+=g.attributes.position.array.length}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(o,3));return g};
 const hw=[...FISH.headW].sort((a,b)=>b.length-a.length),wide=p=>{let a=1e9,b=-1e9;for(let i=0;i<p.length;i+=2){a=Math.min(a,p[i]);b=Math.max(b,p[i])}return b-a};hw.sort((a,b)=>wide(b)-wide(a));
 parts=[[join([...FISH.body,...FISH.head].map(p=>fine(slab(S(p),84)))),[.2,.2,.2]],[join([...FISH.bodyW.map(p=>fine(slab(S(p),104))),fine(slab(S(hw[0],hw[1]),104))]),[1,1,1]],[join(FISH.iris.map(p=>fine(slab(S(p),150)))),[1,.13,.1]]];return parts}
function fish(ph=0,amp=95){const g=new THREE.Group(),ms=[];for(const [geo,c] of fishParts()){const m=mat(c,{amp,ph});ms.push(m);g.add(new THREE.Mesh(geo,m))}const o=new THREE.Group();o.add(g);o.time=t=>{for(const m of ms)m.uniforms.t.value=t};return o}
const POST=`uniform sampler2D src,atlas,halo;uniform vec2 grid,size;uniform float flood,wipe,phase,time,stars;uniform vec3 cur;varying vec2 u;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float glyph(float l,vec2 f){f.x=(f.x-.5)/.66+.5;if(f.x<0.||f.x>1.)return 0.;return texture2D(atlas,vec2((1.+floor(clamp(l,0.,.999)*15.)+f.x)/16.,f.y)).r;}
float dot_(vec2 f,float r){float d=length(f-.5),w=grid.x/size.x*.6;return 1.-smoothstep(r-w,r+w,d);}
float line(float d,float w){return 1.-smoothstep(w,w+1.,abs(d));}
vec3 ink(vec4 s,float l){return s.r>.25&&s.g<s.r*.5?vec3(1.,.17,.12)*mix(.45,1.,l):vec3(mix(.34,1.,smoothstep(.1,.75,l)));}
void main(){
 vec2 P=u*size,c=floor(u*grid),f=fract(u*grid),q=floor(u*grid*.5),k=fract(u*grid*.5),m=(q+.5)*2./grid;
 vec4 s=texture2D(src,(c+.5)/grid);float r=h(c),l=max(s.r,max(s.g,s.b)),A=1.;vec3 o=vec3(0.),g=vec3(0.);
 /* light spilling off the points */
 g=texture2D(halo,u).rgb;
 bool scan=cur.z>0.&&length(m*size-cur.xy)<cur.z*(.72+.45*h(q));
 if(wipe>-1.){float e=c.x/grid.x+(r-.5)*.24,x=phase<.5?wipe-e:e-wipe;A=dot_(f,clamp(x/.2,0.,1.)*.85);float w=h(c+floor(time*7.));o=vec3(.42)*dot_(f,.1+.2*w)*step(.6,r)+vec3(.9)*dot_(f,.46)*(1.-smoothstep(0.,.16,x));}
 else if(r<stars){float w=.5+.5*sin(time*2.+r*4000.);o=vec3(.2+.5*w)*dot_(f,.16+.2*w);}
 if(scan){vec4 t=texture2D(src,m);float y=max(t.r,max(t.g,t.b));o=t.a>.3?ink(t,y)*glyph(y*.9+.08,k):vec3(.3)*glyph(h(q)*.25,k)*step(.55,h(q+3.));o+=g*.25;A=1.;}
 else{if(s.a>.3){o=ink(s,l)*dot_(f,mix(.15,.47,smoothstep(.08,.8,l)));A=max(A,dot_(f,.72));}o+=g*.62*(1.-.55*step(.3,s.a))*A;}
 if(flood>0.){float w=(flood*2.1-length((u-.5)*vec2(size.x/size.y,1.))-r*.12)/.55;if(w>0.)o=mix(o,vec3(1.),dot_(f,w*.8));}
 gl_FragColor=vec4(o*A,A);}`;
/* one view on one canvas: glowing points, and ASCII around the cursor */
function view(cv,cell=6){
 const R=new THREE.WebGLRenderer({canvas:cv,alpha:true,antialias:false,powerPreference:'low-power'});R.setClearColor(0,0);
 const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(38,1,10,9000);cam.position.z=2000;
 const rt=new THREE.WebGLRenderTarget(8,8,{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter}),at=new THREE.CanvasTexture(atlas());at.minFilter=THREE.LinearFilter;at.generateMipmaps=false;
 const U={src:{value:rt.texture},atlas:{value:at},grid:{value:new THREE.Vector2(8,8)},size:{value:new THREE.Vector2(8,8)},flood:{value:0},wipe:{value:-9},phase:{value:0},time:{value:0},stars:{value:.006},cur:{value:new THREE.Vector3()}};
 const pm=new THREE.ShaderMaterial({uniforms:U,blending:THREE.NoBlending,depthTest:false,extensions:{derivatives:true},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:POST});
 const hm=dir=>new THREE.ShaderMaterial({uniforms:{t:{value:null},d:{value:new THREE.Vector2()}},blending:THREE.NoBlending,depthTest:false,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`uniform sampler2D t;uniform vec2 d;varying vec2 u;void main(){vec3 c=vec3(0.);float n=0.;for(int i=-7;i<=7;i++){float x=float(i),w=exp(-x*x/18.);vec4 e=texture2D(t,u+d*x);c+=${dir?'e.rgb':'e.rgb*e.rgb*e.a'}*w;n+=w;}gl_FragColor=vec4(c/n,1.);}`});
 const h1=hm(0),h2=hm(1),r1=rt.clone(),r2=rt.clone();U.halo={value:r2.texture};h1.uniforms.t.value=rt.texture;h2.uniforms.t.value=r1.texture;
 const ps=new THREE.Scene(),q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),pm);q.frustumCulled=false;ps.add(q);const pc=new THREE.Camera();
 const o={scene,cam,U,w:0,h:0,
  size(){const w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return false;o.w=w;o.h=h;R.setPixelRatio(Math.min(devicePixelRatio||1,2));R.setSize(w,h,false);const cw=w<600?cell*.8:cell,gx=2*Math.round(w/cw/2),gy=2*Math.round(h/cw/2);U.grid.value.set(gx,gy);U.size.value.set(w,h);rt.setSize(gx*2,gy*2);const a=Math.ceil(gx/3),b=Math.ceil(gy/3);r1.setSize(a,b);r2.setSize(a,b);h1.uniforms.d.value.set(1/a,0);h2.uniforms.d.value.set(0,1/b);cam.aspect=w/h;cam.updateProjectionMatrix();return true},
  halfW(z=0){return Math.tan(cam.fov*Math.PI/360)*(cam.position.z-z)*cam.aspect},
  /* the cursor, in pixels from the top left; null hides it */
  look(p,r=0){p?U.cur.value.set(p[0],o.h-p[1],r):U.cur.value.set(0,0,0)},
  draw(t){U.time.value=t;R.setRenderTarget(rt);R.render(scene,cam);q.material=h1;R.setRenderTarget(r1);R.render(ps,pc);q.material=h2;R.setRenderTarget(r2);R.render(ps,pc);q.material=pm;R.setRenderTarget(null);R.render(ps,pc)},
  end(){R.dispose();rt.dispose();r1.dispose();r2.dispose();R.forceContextLoss()}};
 return o}
/* a small object for each client */
const add=(g,geo,c,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{const m=new THREE.Mesh(geo,mat(c));m.position.set(x,y,z);m.rotation.set(rx,ry,rz);g.add(m);return m};
const W=[1,1,1],K=[.12,.12,.12],G=[.55,.55,.55],RED=[1,.13,.1];
const round=(w,h,r)=>{const s=new THREE.Shape(),x=-w/2,y=-h/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);return s};
const MODEL={
 citycharge(){const g=new THREE.Group();add(g,slab(round(470,900,60),120),W);for(const z of [62,-62]){add(g,new THREE.TorusGeometry(135,24,8,36),K,0,110,z);add(g,slab(round(110,100,26),30),RED,0,95,z);add(g,new THREE.BoxGeometry(22,60,30),RED,-28,165,z);add(g,new THREE.BoxGeometry(22,60,30),RED,28,165,z);for(let i=0;i<4;i++)add(g,new THREE.BoxGeometry(44,44,24),K,-105+i*70,-300,z)}return g},
 'moon-treats'(){const g=new THREE.Group(),s=new THREE.Shape();s.moveTo(-210,75);s.absarc(-300,115,110,-.4,3.6,false);s.absarc(-300,-115,110,2.7,6.7,false);s.lineTo(210,-75);s.absarc(300,-115,110,2.75,6.75,false);s.absarc(300,115,110,-.45,3.55,false);s.lineTo(-210,75);
  add(g,new THREE.ExtrudeGeometry(s,{depth:90,bevelEnabled:true,bevelSize:26,bevelThickness:30,bevelSegments:3}).translate(0,0,-45),W);const p=new THREE.Group();add(p,new THREE.SphereGeometry(92,20,14),G,640,150,0);g.add(p);g.tick=t=>{p.rotation.y=t*.9};return g},
 beurre(){const g=new THREE.Group();add(g,new THREE.CylinderGeometry(360,340,360,40),W,0,-120);add(g,new THREE.CylinderGeometry(385,385,190,40),G,0,175);add(g,new THREE.CylinderGeometry(366,360,46,40,1,true),RED,0,-70);add(g,new THREE.CylinderGeometry(364,356,26,40,1,true),K,0,-160);return g},
 platepost(){const g=new THREE.Group(),P=[[0,-20],[230,-20],[400,60],[410,80],[395,84],[235,14],[0,14]].map(a=>new THREE.Vector2(...a));add(g,new THREE.LatheGeometry(P,44),W,0,0,0,Math.PI/2);const t=new THREE.Shape([[-60,85],[-60,-85],[95,0]].map(a=>new THREE.Vector2(...a)));add(g,slab(t,60),RED,0,0,20);
  const f=new THREE.Group();add(f,new THREE.BoxGeometry(44,520,34),G,0,-130);add(f,new THREE.BoxGeometry(170,60,34),G,0,150);for(const x of [-68,-23,23,68])add(f,new THREE.BoxGeometry(26,220,30),G,x,270);f.position.x=-560;g.add(f);
  const n=new THREE.Group();add(n,new THREE.BoxGeometry(44,420,34),G,0,-180);add(n,slab(new THREE.Shape([[-22,0],[22,0],[74,90],[60,330],[0,400],[-22,400]].map(a=>new THREE.Vector2(...a))),24),W,0,20);n.position.x=560;g.add(n);return g}};
return{view,fish,MODEL}};
