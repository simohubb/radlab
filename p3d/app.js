// RadLab — posizionamento 3D. Corpo: MakeHuman (CC0). Motore: three.js (MIT).
import * as T from './three.js';
import {OrbitControls} from './OrbitControls.js';
const V=(x,y,z)=>new T.Vector3(x,y,z),A=a=>V(...a),R=Math.PI/180;
const CY=0x00e5ff;

/* ---------- pose: direzioni nel sistema del corpo. X = sinistra del paziente, Y = testa, Z = davanti ---------- */
const DOWN={ua:[.2,-.97,.05],fa:[.08,-.98,.16],f:[.03,-1,.1],p:[-1,0,.1]};
const LEG={ul:[.03,-1,.02],ll:[.02,-1,-.03]};
const UP=[0,1,0];
/* anchor: punto anatomico [osso, x,y,z nella posa di riposo in metri] */
export const PROJ=[
 {id:'torace-pa',d:'torace',v:0,e:0,n:'PA',yaw:180,sup:'stand',sid:1.8,det:[.35,.43],cp:['spine02',0,1.275,-.09],field:[.33,.40],
  P:{head:[-14,0,0],L:{ua:[.72,-.62,.32],fa:[-.55,-.52,-.62],f:[-.25,-.75,-.6],p:[.75,-.05,-.55],cl:.35,fw:14}},touch:['Petto e spalle','Chest and shoulders'],cam:[-52,14,2.7]},
 {id:'torace-ll',d:'torace',v:1,e:1,n:'Laterale',yaw:90,sup:'stand',sid:1.8,det:[.35,.43],cp:['spine02',.0,1.265,.01],field:[.33,.40],
  P:{head:[-12,0,0],L:{ua:[.12,.93,.34],fa:[-.93,.2,.28],f:[-.9,.1,.3],p:[0,-.9,-.3],cl:.5},R:{ua:[-.12,.93,.34],fa:[.93,.32,.2],f:[.9,.2,.2],p:[0,-.9,-.3],cl:.5}},touch:['Fianco sinistro','Left side'],cam:[42,12,2.7]},
 {id:'cranio-pa',d:'cranio',v:0,e:0,n:'PA',yaw:180,sup:'stand',sid:1.15,det:[.24,.30],cp:['head',0,1.668,.135],field:[.2,.26],
  P:{head:[9,0,0]},touch:['Fronte e naso','Forehead and nose'],cam:[-58,8,1.5]},
 {id:'cranio-ll',d:'cranio',v:1,e:1,n:'Laterale',yaw:90,sup:'stand',sid:1.15,det:[.30,.24],cp:['head',.07,1.688,.03],field:[.285,.235],gap:-.0,
  P:{lat:0,head:[0,0,0]},touch:['Lato in esame della testa','Side of the head being examined'],cam:[44,8,1.5]},
 {id:'cervicale-ll',d:'cervicale',v:0,e:0,n:'Laterale',yaw:90,sup:'stand',sid:1.8,det:[.24,.30],cp:['neck02',0,1.535,.02],field:[.16,.24],
  P:{head:[-6,0,0],L:{ua:[.1,-.99,-.03],fa:[.03,-1,.05],f:[0,-1,.05],p:[-1,0,0],cl:-.18}},touch:['Spalla sinistra','Left shoulder'],cam:[42,10,1.7]},
 {id:'cervicale-ap',d:'cervicale',v:1,e:1,n:'AP',yaw:0,sup:'stand',sid:1.15,tilt:17,det:[.24,.30],cp:['neck02',0,1.53,.06],field:[.15,.22],
  P:{head:[-10,0,0]},touch:['Schiena e nuca','Back and back of the head'],cam:[-50,10,1.7]},
 {id:'cervicale-od',d:'cervicale',v:2,e:1,n:'Bocca aperta',yaw:0,sup:'stand',sid:1.15,det:[.24,.30],cp:['head',0,1.574,.12],field:[.10,.10],
  P:{head:[-9,0,0],jaw:26},touch:['Nuca','Back of the head'],cam:[-34,4,1.15]},
 {id:'lombare-ap',d:'lombare',v:0,e:0,n:'AP',lie:'sup',sup:'table',sid:1.15,det:[.35,.43],cp:['spine04',0,1.075,.09],field:[.24,.40],
  P:{L:{ua:[.32,-.94,-.08],fa:[.1,-.99,.02],f:[.05,-1,0],p:[0,0,-1]},LL:{ul:[.05,-.66,.75],ll:[.02,-.66,-.75],t:[.08,-1,0],s:[0,0,-1]}},touch:['Tutta la schiena, lordosi appoggiata','The whole back, lordosis flattened'],cam:[-38,30,2.5]},
 {id:'lombare-ll',d:'lombare',v:1,e:1,n:'Laterale',lie:'lat',sup:'table',sid:1.15,det:[.35,.43],cp:['spine04',0,1.075,.018],field:[.20,.40],pillow:1,
  P:{L:{ua:[.03,.05,1],fa:[-.02,1,.05],f:[0,1,-.12],p:[-1,0,0]},R:{ua:[.22,-.35,.9],fa:[.72,.55,.42],f:[.25,.85,.45],p:[.95,-.2,-.1]},LL:{ul:[0,-.72,.69],ll:[0,-.62,-.78],t:[0,-.85,.5],s:[0,-.5,-.86]}},touch:['Fianco, colonna parallela al tavolo','Side, spine parallel to the table'],cam:[35,30,2.5]},
 {id:'spalla-grashey',d:'spalla',v:0,e:0,n:'Grashey',yaw:40,sup:'stand',sid:1.15,det:[.24,.30],cp:['shoulder01.L',.17,1.395,.02],field:[.19,.20],
  P:{L:{ua:[.24,-.97,.02],fa:[.02,-.97,.24],f:[0,-1,.15],p:[-.3,0,1]}},touch:['Scapola del lato in esame','Scapula of the side being examined'],cam:[38,10,1.8]},
 {id:'spalla-y',d:'spalla',v:1,e:1,n:'Y',yaw:128,sup:'stand',sid:1.15,det:[.24,.30],cp:['shoulder01.L',.165,1.38,-.02],field:[.16,.24],
  P:{L:{ua:[.18,-.98,-.03]}},touch:['Davanti della spalla in esame','Front of the shoulder being examined'],cam:[-60,12,1.8]},
 {id:'gomito-ll',d:'gomito',v:0,e:0,n:'Laterale',seat:1,sup:'arm',sid:1.05,det:[.24,.30],cp:['lowerarm01.L',.372,1.216,.012],field:[.17,.18],twist:0,
  P:{L:{ua:[.86,-.05,.5],fa:[-.5,0,.86],f:[-.5,0,.86],p:[-.86,0,-.5],cl:.15},R:'rest'},touch:['Lato dell\'ulna: gomito e avambraccio','Ulnar side: elbow and forearm'],cam:[28,34,1.6]},
 {id:'gomito-ap',d:'gomito',v:-1,e:1,n:'AP',seat:1,sup:'arm',sid:1.05,det:[.24,.30],cp:['lowerarm01.L',.352,1.216,.045],field:[.14,.2],
  P:{L:{ua:[.62,-.06,.78],fa:[.62,0,.78],f:[.62,0,.78],p:[0,1,0],cl:.15,hx:[.78,0,-.62]},R:'rest'},touch:['Dietro del gomito, mano supinata','Back of the elbow, hand supinated'],cam:[28,34,1.6]},
 {id:'polso-pa',d:'polso',v:0,e:0,n:'PA',seat:1,sup:'arm',sid:1.05,det:[.18,.24],cp:['wrist.L',.50,1.075,.225],field:[.1,.15],
  P:{L:{ua:[.55,-.62,.56],fa:[.1,-.0,1],f:[.02,-.06,1],p:[0,-1,0],curl:12},R:'rest'},touch:['Palmo e carpo','Palm and carpus'],cam:[30,34,1.25]},
 {id:'polso-ll',d:'polso',v:1,e:1,n:'Laterale',seat:1,sup:'arm',sid:1.05,det:[.18,.24],cp:['wrist.L',.50,1.075,.225],field:[.09,.15],
  P:{L:{ua:[.86,-.05,.5],fa:[-.5,0,.86],f:[-.5,0,.86],p:[-.86,0,-.5],cl:.15},R:'rest'},touch:['Lato dell\'ulna','Ulnar side'],cam:[28,34,1.35]},
 {id:'mano-pa',d:'mano',v:0,e:0,n:'PA',seat:1,sup:'arm',sid:1.05,det:[.24,.30],cp:['finger3-1.L',.5412,1.0355,.2961],field:[.18,.23],
  P:{L:{ua:[.55,-.62,.56],fa:[.1,0,1],f:[.02,0,1],p:[0,-1,0],spread:6},R:'rest'},touch:['Tutto il palmo','The whole palm'],cam:[30,36,1.25]},
 {id:'mano-obl',d:'mano',v:-1,e:1,n:'Obliqua',seat:1,sup:'arm',sid:1.05,det:[.24,.30],cp:['finger3-1.L',.5412,1.0355,.2961],field:[.18,.23],
  P:{L:{ua:[.6,-.6,.52],fa:[.05,.02,1],f:[0,0,1],p:[-.7,-.7,0],spread:5},R:'rest'},touch:['Bordo del mignolo, pollice sollevato','Little-finger edge, thumb raised'],cam:[30,30,1.25]},
 {id:'bacino-ap',d:'bacino',v:0,e:0,n:'AP',lie:'sup',sup:'table',sid:1.15,det:[.43,.35],cp:['root',0,.945,.09],field:[.42,.34],
  P:{L:{ua:[.42,-.9,-.05],fa:[.12,-.98,.02],f:[.1,-1,0],p:[0,0,-1]},LL:{ul:[.05,-1,.0],ll:[.02,-1,0],rot:15}},touch:['Dietro del bacino, talloni sul tavolo','Back of the pelvis, heels on the table'],cam:[-38,32,2.5]},
 {id:'ginocchio-ap',d:'ginocchio',v:0,e:0,n:'AP',lie:'sup',sup:'table',sid:1.05,det:[.24,.30],cp:['lowerleg01.L',.152,.485,.085],field:[.16,.24],
  P:{LL:{ul:[.03,-1,0],ll:[.03,-1,0],rot:5},RL:{ul:[-.2,-.98,0],ll:[-.2,-.98,0]}},touch:['Dietro del ginocchio','Back of the knee'],cam:[-40,32,1.9]},
 {id:'ginocchio-ll',d:'ginocchio',v:1,e:1,n:'Laterale',lie:'lat',sup:'table',sid:1.05,tiltCran:5,det:[.24,.30],cp:['lowerleg01.L',.152,.495,.035],field:[.18,.24],pillow:1,
  P:{L:{ua:[.03,.05,1],fa:[-.02,1,.05],f:[0,1,-.12],p:[-1,0,0]},R:{ua:[.22,-.35,.9],fa:[.72,.55,.42],f:[.25,.85,.45],p:[.95,-.2,-.1]},LL:{ul:[.08,-.98,.12],ll:[.03,-.95,-.32],t:[0,-.3,.95],s:[0,-.95,-.3]},RL:{ul:[.2,-.92,-.4],ll:[.2,-.78,-.58],t:[.1,-.62,.78],s:[0,-.78,-.62]}},touch:['Lato esterno del ginocchio','Outer side of the knee'],cam:[35,34,1.9]},
 {id:'caviglia-ap',d:'caviglia',v:0,e:0,n:'AP',lie:'sup',sup:'table',sid:1.05,det:[.24,.30],cp:['foot.L',.197,.085,.03],field:[.14,.2],
  P:{LL:{ul:[.03,-1,0],ll:[.03,-1,0],t:[.0,0,1],s:[0,-1,0]},RL:{ul:[-.2,-.98,0],ll:[-.2,-.98,0]}},touch:['Tallone, piede a 90°','Heel, foot at 90°'],cam:[-40,30,1.5]},
 {id:'caviglia-mortaio',d:'caviglia',v:-1,e:0,n:'Mortaio',lie:'sup',sup:'table',sid:1.05,det:[.24,.30],cp:['foot.L',.197,.085,.03],field:[.14,.2],
  P:{LL:{ul:[.03,-1,0],ll:[.03,-1,0],t:[0,0,1],s:[0,-1,0],rot:18},RL:{ul:[-.2,-.98,0],ll:[-.2,-.98,0]}},touch:['Tallone, gamba intraruotata di 15–20°','Heel, leg internally rotated 15–20°'],cam:[-40,30,1.5]},
 {id:'caviglia-ll',d:'caviglia',v:1,e:1,n:'Laterale',lie:'lat',sup:'table',sid:1.05,det:[.24,.30],cp:['foot.L',.165,.085,.03],field:[.2,.2],pillow:1,
  P:{L:{ua:[.03,.05,1],fa:[-.02,1,.05],f:[0,1,-.12],p:[-1,0,0]},R:{ua:[.22,-.35,.9],fa:[.72,.55,.42],f:[.25,.85,.45],p:[.95,-.2,-.1]},LL:{ul:[.07,-.95,.3],ll:[.03,-.96,-.28],t:[0,-.28,.96],s:[0,-.96,-.28]},RL:{ul:[.2,-.92,-.4],ll:[.2,-.78,-.58],t:[.1,-.62,.78],s:[0,-.78,-.62]}},touch:['Lato esterno della caviglia','Outer side of the ankle'],cam:[35,34,1.6]}
];

/* ---------- base di rotazione da due direzioni ---------- */
function basis(d,s){const x=d.clone().normalize(),z=s.clone().addScaledVector(x,-s.dot(x)).normalize(),y=new T.Vector3().crossVectors(z,x);return new T.Matrix4().makeBasis(x,y,z)}
function q2(r,rs,d,ds){const a=basis(r,rs),b=basis(d,ds);return new T.Quaternion().setFromRotationMatrix(b.multiply(a.invert()))}
const swing=(a,b)=>new T.Quaternion().setFromUnitVectors(a.clone().normalize(),b.clone().normalize());
const eu=(x,y,z)=>new T.Quaternion().setFromEuler(new T.Euler(x*R,y*R,z*R,'YXZ'));
const I=new T.Quaternion();
const mir=a=>a&&[-a[0],a[1],a[2]];

class Body{
 constructor(meta,buf){const n=meta.nv,ex=meta.lo.map((l,i)=>meta.hi[i]-l);let o=0;
  const q=new Uint16Array(buf,0,n*3);o=n*6;this.si=new Uint8Array(buf,o,n*4);o+=n*4;this.sw=new Uint8Array(buf,o,n*4);o+=n*4;this.reg=new Uint8Array(buf,o,n);
  this.p=new Float32Array(n*3);for(let i=0;i<n*3;i++)this.p[i]=meta.lo[i%3]+q[i]/65535*ex[i%3];
  this.idx=new Uint16Array(buf,meta.ioff,meta.ni);this.nv=n;
  this.B=meta.bones.map(b=>({n:b.n,p:b.p,h:A(b.h),t:A(b.t)}));this.I={};this.B.forEach((b,i)=>this.I[b.n]=i);
  const g=this.geo=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(this.p,3));g.setIndex(new T.BufferAttribute(this.idx,1));g.computeVertexNormals();
  g.setAttribute('skinIndex',new T.BufferAttribute(this.si,4));g.setAttribute('skinWeight',new T.BufferAttribute(this.sw,4,true));g.setAttribute('reg',new T.BufferAttribute(this.reg,1,true));
  this.bones=this.B.map(()=>new T.Bone());this.B.forEach((b,i)=>{const o=b.h.clone();if(b.p>=0){o.sub(this.B[b.p].h);this.bones[b.p].add(this.bones[i])}this.bones[i].position.copy(o)});
  this.bones[0].updateMatrixWorld(true);
  this.fa=n=>this.B[this.I[n]]}
 /* rotazioni assolute (sistema corpo) -> locali */
 solve(P){const W={},Q=this.B.map(()=>I.clone());const set=(n,q)=>{W[n]=q};
  const h=P.head||[0,0,0];
  const rel={};if(P.flex)['spine05','spine04','spine03','spine02','spine01'].forEach(b=>rel[b]=eu(P.flex/5,0,0));
  ['neck01','neck02','neck03','head'].forEach((b,i)=>rel[b]=eu(h[0]*[.15,.2,.2,.45][i],h[1]*.25,h[2]*.25));
  if(P.jaw)rel.jaw=eu(P.jaw,0,0);
  const arm=(s,a)=>{const m=s==='L'?1:-1,b=n=>this.fa(n+'.'+s);
   const ua=A(a.ua),fa=A(a.fa),ru=b('lowerarm01').h.clone().sub(b('upperarm01').h),rf=b('wrist').h.clone().sub(b('lowerarm01').h);
   const rn=new T.Vector3().crossVectors(ru,rf);let n=new T.Vector3().crossVectors(ua,fa);if(n.length()<.12*ua.length()*fa.length())n=a.hx?A(a.hx):V(-1,0,0);if(s==='R'&&a.hx)n=A(a.hx);
   const c=a.cl||0,sw=swing(ru,ua);
   if(c){rel['clavicle.'+s]=eu(0,0,0).slerp(sw,Math.abs(c)*.45);if(c<0)rel['clavicle.'+s]=eu(0,0,-m*7);rel['shoulder01.'+s]=I.clone().slerp(sw,Math.max(c,0)*.35)}
   if(a.fw)rel['clavicle.'+s]=eu(0,-m*a.fw,0).multiply(rel['clavicle.'+s]||I);
   const qu=q2(ru,rn,ua,n),qf=q2(rf,rn,fa,n);
   const rh=b('finger3-1').h.clone().sub(b('wrist').h),ac=b('finger5-1').h.clone().sub(b('finger2-1').h);let rp=new T.Vector3().crossVectors(rh,ac);if(rp.dot(V(-m,-.6,-.2))<0)rp.negate();
   const qh=q2(rh,rp,A(a.f),A(a.p));
   const sh=I.clone().slerp(sw,.55);
   set('upperarm01.'+s,qu.clone().slerp(sh.clone().slerp(qu,.5),.15));set('upperarm02.'+s,qu);set('lowerarm01.'+s,qf);set('lowerarm02.'+s,qf.clone().slerp(qh.clone(),.5).premultiply(I));
   { // meta torsione, asse dell'avambraccio mantenuto
     const half=qf.clone().slerp(qh,.5),dir=rf.clone().applyQuaternion(half);half.premultiply(swing(dir,fa));set('lowerarm02.'+s,half)}
   set('wrist.'+s,qh);
   const pal=A(a.p).normalize(),fin=A(a.f).normalize(),side=new T.Vector3().crossVectors(pal,fin).normalize();
   const rest=new T.Vector3().crossVectors(rp,rh).normalize();
   for(let k=2;k<=5;k++){let q=qh.clone();const d0=b(`finger${k}-2`).h.clone().sub(b(`finger${k}-1`).h);
     // dita tese: allineo ogni falange alla direzione della mano + apertura + piega
     const sp=(a.spread||1.5)*(3.4-k)*R*m;const base=fin.clone().applyAxisAngle(pal,-sp);
     for(let j=1;j<=3;j++){const r=(j<3?b(`finger${k}-${j+1}`).h:b(`finger${k}-${j}`).t).clone().sub(b(`finger${k}-${j}`).h);const cu=(a.curl||3)*j*R;const d=base.clone().applyAxisAngle(side,0).addScaledVector(pal,Math.tan(Math.min(cu,1.2))).normalize();
       set(`finger${k}-${j}.`+s,q2(r,rp,d,pal.clone().addScaledVector(fin,-Math.tan(Math.min(cu,1.2)))))}}
  };
  const L=P.L||DOWN;let Rr=P.R||P.L||DOWN;const mm=a=>({...a,ua:mir(a.ua),fa:mir(a.fa),f:mir(a.f),p:mir(a.p)});
  const Lf={...DOWN,...L};arm('L',Lf);
  if(P.R==='rest')arm('R',{ua:[-.22,-.93,.22],fa:[.12,-.42,.9],f:[.1,-.3,.95],p:[.1,-.95,-.3]});else if(P.R)arm('R',{...mm(DOWN),...P.R});else arm('R',mm(P.one?DOWN:Lf));
  const leg=(s,a)=>{const m=s==='L'?1:-1,b=n=>this.fa(n+'.'+s);const ul=A(a.ul),ll=A(a.ll),ru=b('lowerleg01').h.clone().sub(b('upperleg01').h),rl=b('foot').h.clone().sub(b('lowerleg01').h);
   let f=V(0,0,1);const un=ul.clone().normalize(),ln=ll.clone().normalize();if(un.dot(ln)<.97||Math.abs(un.y)<.9)f=un.clone().sub(ln);if(f.length()<.05)f=V(0,0,1);
   const rot=(a.rot||0)*-m*R;const fu=f.clone().applyAxisAngle(un,-rot),fl=f.clone().applyAxisAngle(ln,-rot);
   set('upperleg01.'+s,q2(ru,V(0,0,1),ul,fu));set('upperleg02.'+s,q2(ru,V(0,0,1),ul,fu));set('lowerleg01.'+s,q2(rl,V(0,0,1),ll,fl));set('lowerleg02.'+s,q2(rl,V(0,0,1),ll,fl));
   if(a.t){const t=A(a.t).applyAxisAngle(ln,-rot);set('foot.'+s,q2(V(m*.18,0,1),V(0,-1,0),t,A(a.s)))}};
  const LL=P.LL||(P.seat?{ul:[.13,-.12,1],ll:[.02,-1,.05],t:[.12,0,1],s:[0,-1,0]}:LEG);leg('L',LL);const rl=P.RL||{...LL,ul:mir(LL.ul),ll:mir(LL.ll),t:mir(LL.t),s:mir(LL.s)};leg('R',rl);
  const abs=[];this.B.forEach((b,i)=>{const pq=b.p>=0?abs[b.p]:I;let w=W[b.n];if(!w)w=pq.clone().multiply(rel[b.n]||I);abs[i]=w;Q[i]=pq.clone().invert().multiply(w)});
  return Q}
 /* posizione dei vertici per appoggi e contatti */
 skin(Q,rq,rp){const M=[],n=this.B.length;for(let i=0;i<n;i++){const b=this.B[i],l=new T.Matrix4().compose(b.p>=0?b.h.clone().sub(this.B[b.p].h):b.h.clone(),Q[i],V(1,1,1));M[i]=b.p>=0?M[b.p].clone().multiply(l):l}
  const root=new T.Matrix4().compose(rp,rq,V(1,1,1));const F=M.map((m,i)=>root.clone().multiply(m).multiply(new T.Matrix4().makeTranslation(-this.B[i].h.x,-this.B[i].h.y,-this.B[i].h.z)));
  const out=new Float32Array(this.nv*3),v=V(0,0,0),t=V(0,0,0);for(let i=0;i<this.nv;i++){t.set(0,0,0);for(let k=0;k<4;k++){const w=this.sw[i*4+k];if(!w)continue;v.set(this.p[i*3],this.p[i*3+1],this.p[i*3+2]).applyMatrix4(F[this.si[i*4+k]]);t.addScaledVector(v,w/255)}out[i*3]=t.x;out[i*3+1]=t.y;out[i*3+2]=t.z}
  return{v:out,F}}
}

/* ---------- geometria della proiezione ---------- */
function layout(body,p){const Q=body.solve({...p.P,seat:p.seat});
 let rq=new T.Quaternion();
 if(p.lie==='sup')rq=basisQ(V(-1,0,0),V(0,1,0));            // testa a -X, davanti in alto
 else if(p.lie==='lat')rq=basisQ(V(1,0,0),V(0,0,1));       // fianco sinistro sul tavolo
 else rq.setFromAxisAngle(V(0,1,0),(p.yaw||0)*R);
 let {v,F}=body.skin(Q,rq,V(0,0,0));const n=body.nv,sh=V(0,0,0);
 const names=body.B.map(b=>b.n),isArm=names.map(x=>/^(lowerarm|wrist|finger|metacarpal)/.test(x)&&/L$/.test(x)),isUp=names.map(x=>/^(upperarm02|lowerarm|wrist|finger|metacarpal)/.test(x)&&/L$/.test(x));
 const dom=i=>body.si[i*4];
 let lo=1e9,arm=1e9,sit=1e9;for(let i=0;i<n;i++){const y=v[i*3+1];if(!(p.lie==='lat'&&/(arm|wrist|finger|metacarpal|shoulder|clavicle|head|neck)/.test(names[dom(i)])))lo=Math.min(lo,y);if(isArm[dom(i)])arm=Math.min(arm,y);if(/^(pelvis|upperleg01|root)/.test(names[dom(i)]))sit=Math.min(sit,y)}
 const out={Q,rq,floor:0};const TB=.86;
 if(p.sup==='stand')sh.y=-lo;else if(p.sup==='table')sh.y=TB-lo;else sh.y=-lo;
 const c0=A(p.cp.slice(1)).applyMatrix4(F[body.I[p.cp[0]]]);
 if(p.sup==='stand'){sh.x=-c0.x}else if(p.sup==='table'){sh.x=-c0.x*.55;sh.z=p.lie==='lat'?-.1:0}else{sh.x=-c0.x*.5;sh.z=-c0.z*.5}
 const cp=c0.clone().add(sh);out.cp=cp;out.pos=sh;out.tableY=p.sup==='table'?TB:p.sup==='arm'?arm+sh.y:null;out.seatY=p.seat?sit+sh.y:null;
 let dir,up;const tl=(p.tilt||0)*R,tc=(p.tiltCran||0)*R;
 if(p.sup==='stand'){dir=V(0,Math.sin(tl),-Math.cos(tl));up=V(0,1,0)}
 else if(p.sup==='table'){const hs=p.lie==='lat'?1:-1;dir=V(hs*Math.sin(tc),-Math.cos(tc),0);up=V(hs,0,0)}
 else{dir=V(0,-1,0);const f=A(p.P.L.f).applyQuaternion(rq);f.y=0;up=f.normalize()}
 out.dir=dir;out.up=up;const N=p.sup==='stand'?V(0,0,1):V(0,1,0);out.N=N;
 // il detettore tocca il corpo dentro il campo
 let k=1e9;if(p.sup==='stand'){for(let i=0;i<n;i++){const x=v[i*3]+sh.x-cp.x,y=v[i*3+1]+sh.y-cp.y;if(Math.abs(x)<.26&&Math.abs(y)<.24)k=Math.min(k,v[i*3+2]+sh.z)}out.plane=k-.006}
 else out.plane=out.tableY-.012;
 const dN=dir.dot(N),dist=((p.sup==='stand'?out.plane-cp.z:out.plane-cp.y))/(p.sup==='stand'?dir.z:dir.y);
 out.det=cp.clone().addScaledVector(dir,dist);out.src=out.det.clone().addScaledVector(dir,-p.sid);
 out.right=new T.Vector3().crossVectors(dir,up).normalize();out.vup=new T.Vector3().crossVectors(out.right,dir).normalize();
 out.bbox=lo;return out}
function basisQ(y,z){const x=new T.Vector3().crossVectors(y,z);return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z))}

/* ---------- scena ---------- */
export async function mount(el,opt){const EN=opt.lang==='en',base=opt.base||'p3d/',tx=(a,b)=>EN?b:a;
 const [meta,buf]=await Promise.all([fetch(base+'body.json').then(r=>r.json()),fetch(base+'body.bin').then(r=>r.arrayBuffer())]);
 const body=new Body(meta,buf);
 const ren=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});ren.setPixelRatio(Math.min(devicePixelRatio,2));ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;ren.toneMapping=T.ACESFilmicToneMapping;ren.toneMappingExposure=1.05;
 el.appendChild(ren.domElement);ren.domElement.style.cssText='display:block;width:100%;height:100%;touch-action:none;outline:none';
 const sc=new T.Scene();sc.fog=new T.Fog(0x071425,5,11);const cam=new T.PerspectiveCamera(34,1,.05,30);const oc=new OrbitControls(cam,ren.domElement);oc.enableDamping=true;oc.dampingFactor=.08;oc.minDistance=.5;oc.maxDistance=5;oc.maxPolarAngle=Math.PI*.53;oc.enablePan=false;
 sc.add(new T.HemisphereLight(0xbfe4ff,0x0a1a30,1.25));const key=new T.DirectionalLight(0xffffff,2.1);key.castShadow=true;key.shadow.mapSize.set(1024,1024);const sc_=key.shadow.camera;sc_.left=sc_.bottom=-1.7;sc_.right=sc_.top=1.7;sc_.near=.1;sc_.far=8;key.shadow.bias=-.0006;key.shadow.normalBias=.02;sc.add(key,key.target);const rim=new T.DirectionalLight(CY,1.5);sc.add(rim,rim.target);
 // pavimento
 const fl=new T.Mesh(new T.CircleGeometry(4,64),new T.MeshStandardMaterial({color:0x0a1d35,roughness:.95}));fl.rotation.x=-Math.PI/2;fl.receiveShadow=true;sc.add(fl);const gr=new T.GridHelper(8,32,0x1c4a75,0x12304f);gr.position.y=.002;gr.material.transparent=true;gr.material.opacity=.5;sc.add(gr);
 // luce del collimatore sul corpo
 const U={uS:{value:V(0,0,0)},uD:{value:V(0,0,-1)},uR:{value:V(1,0,0)},uU:{value:V(0,1,0)},uF:{value:new T.Vector2(.1,.1)},uL:{value:1},uC:{value:1}};
 const lit=m=>{m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW;attribute float reg;varying float vReg;varying vec3 vB;').replace('#include <project_vertex>','#include <project_vertex>\nvB=position;vW=(modelMatrix*vec4(transformed,1.)).xyz;vReg=reg;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vW;varying float vReg;varying vec3 vB;uniform vec3 uS,uD,uR,uU;uniform vec2 uF;uniform float uL,uC;')
  .replace('#include <color_fragment>','#include <color_fragment>\n'+(m.userData.body?'float hem=.745+.0*vB.x;float sh=step(.75,vReg)*smoothstep(hem-.0015,hem+.0015,vB.y)*(1.-smoothstep(1.0085,1.0115,vB.y-.25*vB.z*step(0.,vB.z)*.3));float ey=step(.3,vReg)*(1.-step(.75,vReg))*step(1.61,vB.y);float bd=sh*(1.-smoothstep(.002,.004,min(abs(vB.y-hem-.012),abs(vB.y-1.0-.0))));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.035,.10,.19),sh);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.,.55,.65),bd);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.55,.62,.7),ey);':''))
  .replace('#include <opaque_fragment>',`vec3 dp=vW-uS;float z=dot(dp,uD);vec2 q=vec2(dot(dp,uR),dot(dp,uU))/max(z,.01);vec2 a=abs(q)/uF;float ins=(1.-smoothstep(.985,1.015,a.x))*(1.-smoothstep(.985,1.015,a.y));vec3 Nw=inverseTransformDirection(normal,viewMatrix);float fac=smoothstep(.0,.25,dot(Nw,-uD));float cr=1.-smoothstep(.0014,.0026,min(abs(q.x),abs(q.y)));float ed=smoothstep(.95,.985,max(a.x,a.y))*ins;
   outgoingLight+=uL*ins*fac*(vec3(.05,.13,.15)+outgoingLight*.30);outgoingLight=mix(outgoingLight,vec3(0.,.03,.06),uL*uC*ins*fac*cr*.92);outgoingLight+=uL*ed*fac*vec3(0.,.5,.6);
   ${m.userData.body?'float fr=pow(1.-saturate(dot(normalize(vViewPosition),normal)),3.);outgoingLight+=fr*vec3(.0,.34,.42);':''}
   #include <opaque_fragment>`)};return m};
 const bm=new T.MeshStandardMaterial({color:0xa9bccf,roughness:.62,metalness:.02});bm.userData.body=1;lit(bm);
 const mesh=new T.SkinnedMesh(body.geo,bm);mesh.castShadow=mesh.receiveShadow=true;mesh.frustumCulled=false;const pivot=new T.Group();pivot.add(mesh);mesh.add(body.bones[0]);mesh.bind(new T.Skeleton(body.bones));sc.add(pivot);
 // attrezzatura
 const mt=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.5,metalness:.35,...o});const box=(w,h,d,m)=>{const x=new T.Mesh(new T.BoxGeometry(w,h,d),m);x.castShadow=x.receiveShadow=true;return x};
 const eq=new T.Group();sc.add(eq);const beam=new T.Group();sc.add(beam);
 const clear=g=>{g.traverse(o=>{o.geometry&&o.geometry.dispose()});g.clear()};
 const edge=(m,c=CY,o=.9)=>{const l=new T.LineSegments(new T.EdgesGeometry(m.geometry),new T.LineBasicMaterial({color:c,transparent:true,opacity:o}));m.add(l);return m};
 function build(p,L){clear(eq);clear(beam);const Z=V(0,0,1);
  // detettore
  const [dw,dh]=p.det,det=new T.Group();const pl=edge(box(dw,dh,.018,mt(0x06223a,{emissive:0x003a4a,emissiveIntensity:.8})));det.add(pl);
  const m4=new T.Matrix4();const du=L.up.clone().addScaledVector(L.N,-L.up.dot(L.N)).normalize(),dr=new T.Vector3().crossVectors(du,L.N).normalize();m4.makeBasis(dr,du,L.N);det.quaternion.setFromRotationMatrix(m4);det.position.copy(L.det).addScaledVector(L.N,-.011);eq.add(det);
  if(p.sup==='stand'){const x=L.det.x,z=L.plane-.05,cy=L.det.y;const pan=box(.52,.56,.05,mt(0x255a8c));pan.position.set(x,cy,z);eq.add(pan);const col=box(.13,2.05,.09,mt(0x1d4a78));col.position.set(x,1.025,z-.09);eq.add(col);const bs=box(.6,.03,.42,mt(0x1d4a78));bs.position.set(x,.015,z-.06);eq.add(bs)}
  if(p.sup==='table'){const y=L.tableY;const top=box(2.25,.03,.8,mt(0x15395e,{transparent:true,opacity:.66,roughness:.85,metalness:.1}));top.position.set(.02,y-.017,0);top.castShadow=false;eq.add(edge(top,0x2b6fa3,.7));const leg=box(1.0,y-.12,.42,mt(0x1d4a78));leg.position.set(.1,(y-.12)/2,0);eq.add(leg);const ban=box(1.7,.07,.5,mt(0x22527f));ban.position.set(.05,y-.085,0);eq.add(ban)
   if(p.pillow){const F=L.head;const h=Math.max(F.y-.075-y,.03);const pw=box(.3,h,.42,mt(0x27527c,{metalness:0,roughness:.95}));pw.position.set(F.x-.02,y+h/2,F.z);eq.add(pw)}}
  if(p.sup==='arm'){const y=L.tableY;const c=L.det;const top=box(.95,.03,.6,mt(0x15395e,{transparent:true,opacity:.72,roughness:.85,metalness:.1}));const o=L.tab;top.position.set(o.x,y-.016,o.z);eq.add(edge(top,0x2b6fa3,.7));const leg=box(.1,y-.03,.1,mt(0x1d4a78));leg.position.set(o.x+.2,(y-.03)/2,o.z+.1);eq.add(leg);const bs=box(.5,.03,.44,mt(0x1d4a78));bs.position.set(o.x+.2,.015,o.z+.1);eq.add(bs);
   const st=new T.Mesh(new T.CylinderGeometry(.19,.19,.05,40),mt(0x15395e));st.position.set(L.pel.x,L.seatY-.022,L.pel.z);st.castShadow=true;eq.add(st);const po=new T.Mesh(new T.CylinderGeometry(.03,.03,L.seatY,16),mt(0x1d4a78));po.position.set(L.pel.x,L.seatY/2-.03,L.pel.z);eq.add(po);const ba=new T.Mesh(new T.CylinderGeometry(.2,.22,.03,40),mt(0x1d4a78));ba.position.set(L.pel.x,.016,L.pel.z);eq.add(ba)}
  // tubo e collimatore
  const tube=new T.Group();const col=box(.16,.16,.11,mt(0x3a78ad));col.position.z=-.075;tube.add(edge(col,0x2b6fa3,.8));const hs=new T.Mesh(new T.CylinderGeometry(.075,.075,.34,32),mt(0x4a8cc2));hs.rotation.z=Math.PI/2;hs.position.z=.02;hs.castShadow=true;tube.add(hs);const win=box(.09,.09,.004,new T.MeshBasicMaterial({color:0xcffaff}));win.position.z=-.132;tube.add(win);
  m4.makeBasis(L.right,L.vup,L.dir.clone().negate());tube.quaternion.setFromRotationMatrix(m4);tube.position.copy(L.src);eq.add(tube);tube.name='tube';L.tubeObj=tube;
  if(p.sup==='stand'){const c=box(.09,2.15,.09,mt(0x1d4a78));c.position.set(L.src.x+.42,1.075,L.src.z+.1);eq.add(c);const a=box(.36,.06,.06,mt(0x255a8c));a.position.set(L.src.x+.24,L.src.y,L.src.z+.06);eq.add(a)}
  else{const a=box(.07,1.2,.07,mt(0x255a8c));a.position.set(L.src.x,L.src.y+.68,L.src.z);eq.add(a)}
  // fascio
  const [fw,fh]=p.field,k=1,c=(sx,sy,t)=>L.src.clone().addScaledVector(L.dir,t).addScaledVector(L.right,sx*fw/2*t/p.sid).addScaledVector(L.vup,sy*fh/2*t/p.sid);
  const hit=(sx,sy)=>{const d=c(sx,sy,p.sid).sub(L.src),t=L.det.clone().sub(L.src).dot(L.N)/d.dot(L.N);return L.src.clone().addScaledVector(d,t)};
  const n=[[-1,-1],[1,-1],[1,1],[-1,1]],f=n.map(a=>hit(...a)),s=n.map(a=>c(...a,.13));const pos=[];for(let i=0;i<4;i++){const j=(i+1)%4;[s[i],f[i],f[j],s[i],f[j],s[j]].forEach(v=>pos.push(v.x,v.y,v.z))}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));beam.add(new T.Mesh(g,new T.MeshBasicMaterial({color:CY,transparent:true,opacity:.085,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending})));
  const lp=[];for(let i=0;i<4;i++){lp.push(s[i],f[i],f[i],f[(i+1)%4])}beam.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(lp),new T.LineBasicMaterial({color:CY,transparent:true,opacity:.42})));
  const cr=new T.Mesh(new T.CylinderGeometry(.0028,.0028,L.src.distanceTo(L.det)-.13,8),new T.MeshBasicMaterial({color:0xffd666}));const mid=L.src.clone().addScaledVector(L.dir,.13).add(L.det).multiplyScalar(.5);cr.position.copy(mid);cr.quaternion.setFromUnitVectors(V(0,1,0),L.dir);beam.add(cr);
  U.uS.value.copy(L.src);U.uD.value.copy(L.dir);U.uR.value.copy(L.right);U.uU.value.copy(L.vup);U.uF.value.set(fw/2/p.sid,fh/2/p.sid);
  key.target.position.copy(L.cp);key.position.copy(L.cp).add(V(1.6,2.6,2.0));if(p.sup==='stand')key.position.copy(L.cp).add(V(p.cam[0]>0?1.9:-1.9,2.2,1.7));rim.target.position.copy(L.cp);rim.position.copy(L.cp).add(V(-1.5,1.2,-2.4))}
 // stato e animazione
 let curP=null,L=null,anim=null,camA=null,mode='free';const cache={};
 function get(p){if(cache[p.id])return cache[p.id];const l=layout(body,p);const {F}=body.skin(l.Q,l.rq,l.pos);l.head=V(0,1.66,.03).applyMatrix4(F[body.I.head]);l.pel=V(0,.93,-.03).applyMatrix4(F[body.I.root]);
  if(p.sup==='arm'){const w=l.cp.clone();const el=body.B[body.I['lowerarm01.L']].h.clone().applyMatrix4(F[body.I['lowerarm01.L']]);l.tab=w.clone().lerp(el,.4);l.tab.z=Math.max(l.tab.z,l.pel.z+.5)}
  return cache[p.id]=l}
 function camFor(p,l){const [az,elv,d]=p.cam;const asp=el.clientWidth/el.clientHeight,k=asp<1?1+(1-asp)*.75:1;const t=l.cp.clone();const dir=V(Math.sin(az*R)*Math.cos(elv*R),Math.sin(elv*R),Math.cos(az*R)*Math.cos(elv*R));if(p.sup==='stand')t.z+=.12;return{tg:t,p:t.clone().addScaledVector(dir,d*k),f:34,up:V(0,1,0)}}
 function go(p,now){const from=body.bones.map(b=>b.quaternion.clone()),fq=pivot.quaternion.clone(),fp=pivot.position.clone();curP=p;L=get(p);mode='free';oc.enabled=true;const c=camFor(p,L);
  build(p,L);U.uL.value=0;
  anim={t:0,d:now?0.001:.95,from,fq,fp,to:L};camA={t:0,d:now?.001:1.1,p0:cam.position.clone(),t0:oc.target.clone(),f0:cam.fov,...c};sync();opt.onChange&&opt.onChange(p,mode)}
 function view(m){if(!curP)return;mode=m;let c;if(m==='tube'){c={p:L.src.clone().addScaledVector(L.dir,.14),tg:L.det.clone(),f:2*Math.atan(Math.max(curP.field[1],curP.field[0]*el.clientHeight/el.clientWidth)*.95/(curP.sid-.14))/R,up:L.vup.clone()};oc.enabled=false}
  else if(m==='side'){const s=curP.sup==='stand'?V(curP.cam[0]>0?1:-1,.06,.0):V(0,.12,1);c={tg:L.cp.clone().lerp(L.src,.32),p:L.cp.clone().lerp(L.src,.32).addScaledVector(s,3.1*(el.clientWidth<el.clientHeight?1.35:1)),f:34,up:V(0,1,0)};oc.enabled=true}else{c=camFor(curP,L);oc.enabled=true}
  if(L.tubeObj)L.tubeObj.visible=true;camA={t:0,d:.9,p0:cam.position.clone(),t0:oc.target.clone(),f0:cam.fov,...c};opt.onChange&&opt.onChange(curP,m)}
 const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
 function sync(){const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;ren.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
 let last=0,run=true,dirty=2;
 function step(dt){let b=false;if(anim){anim.t=Math.min(1,anim.t+dt/anim.d);const e=ease(anim.t);body.bones.forEach((x,i)=>x.quaternion.slerpQuaternions(anim.from[i],anim.to.Q[i],e));pivot.quaternion.slerpQuaternions(anim.fq,anim.to.rq,e);pivot.position.lerpVectors(anim.fp,anim.to.pos,e);U.uL.value=Math.max(0,(e-.75)*4);if(anim.t>=1){anim=null;U.uL.value=1}b=true}
  if(camA){camA.t=Math.min(1,camA.t+dt/camA.d);const e=ease(camA.t);cam.position.lerpVectors(camA.p0,camA.p,e);oc.target.lerpVectors(camA.t0,camA.tg,e);cam.fov=camA.f0+(camA.f-camA.f0)*e;cam.up.copy(camA.up.y>.5||e>.5?camA.up:V(0,1,0));cam.updateProjectionMatrix();cam.lookAt(oc.target);
   if(mode==='tube'&&e>.6&&L.tubeObj)L.tubeObj.visible=false;beam.visible=!(mode==='tube'&&e>.6);if(camA.t>=1)camA=null;b=true}
  else if(oc.enabled){if(oc.update())b=true}
  return b}
 function draw(){ren.render(sc,cam)}
 function loop(t){if(!run)return;requestAnimationFrame(loop);const dt=Math.min(.05,(t-last)/1000||.016);last=t;if(step(dt))dirty=3;if(dirty>0){dirty--;draw()}}
 new ResizeObserver(()=>{sync();dirty=3}).observe(el);oc.addEventListener('change',()=>dirty=3);
 requestAnimationFrame(loop);
 return{PROJ,go,view,pause(){run=false},play(){if(!run){run=true;last=performance.now();requestAnimationFrame(loop)}},shot(){step(5);step(5);draw()},_:{body,get,cam,oc,U,sc,ren,pivot,beam,eq,T}}}
