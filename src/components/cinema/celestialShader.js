// A ruled metal surface lit by long studio softboxes. The wires are resolved
// in material coordinates so the engraving follows the actual folded geometry.
export const fieldVertex = `
attribute vec2 aPosition;
varying vec2 vUV;
void main(){
  vUV = aPosition * .5 + .5;
  gl_Position = vec4(aPosition, 0., 1.);
}`

export const fieldFragment = `
precision highp float;
varying vec2 vUV;
uniform vec4 uView;
uniform vec4 uCamera;
uniform vec2 uCenter;
uniform vec4 uContacts[4];

float fibers(vec2 p, float layer) {
  float x = p.x;
  float y = p.y + .20*x + .155*sin(x*2.5 + layer + uView.x*.035)
    + .065*sin(x*4.1 - .7*layer + .11*sin(uView.x*.107));
  float s = y*(13. + 4.*layer) + .67*sin(y*6.8 - .85*x + layer);
  float id = floor(s+.5);
  float seed = fract(sin(id*43.23 + 144.6*layer)*4376.52);
  float d = abs(fract(s+.5)-.5);
  float run = .5+.5*cos(x*(2.8+seed*3.6) + id*3.12 + layer*1.5 - uView.x*(.065+.029*seed));
  float envelope = exp(-abs(y-(.05+.13*layer))*2.4)*(.12+seed*seed)*(.16+run*run*run);
  float width = clamp(uView.w*(13.+4.*layer),.017,.12);
  return envelope * exp(-d*d/(width*width));
}

void main(){
  vec2 uv = vec2(vUV.x,1.-vUV.y);
  vec2 metric = vec2(max(uView.z,1.), max(1./uView.z,1.));
  vec2 p = (uv-uCenter)*metric;
  vec2 local = p + vec2(uCamera.x, uCamera.y)*.032;
  float aura = exp(-dot((local-vec2(.08,-.04))*vec2(1.15,.86),(local-vec2(.08,-.04))*vec2(1.15,.86))*2.7);
  float field = fibers(local,0.) + .52*fibers(local + vec2(.16,-.17),1.);
  vec3 color = vec3(.014,.015,.017) + aura*vec3(.034,.028,.021)
    + vec3(.115,.083,.049)*field;
  for(int i=0;i<4;i++) {
    vec4 c = uContacts[i];
    if(c.w<=0.) continue;
    vec2 d = (uv-c.xy)*metric;
    float radius=length(d), life=max(0.,1.-c.z/3.15)*c.w;
    float wave=exp(-pow((radius-.102*c.z)/(.037+.015*c.z),2.));
    color += vec3(.085,.048,.014)*life*(.32*exp(-radius*radius*58.)+wave*(.06+field*4.));
  }
  float grain = fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  gl_FragColor=vec4(color+(grain-.5)*.0048,1.);
}`

export const wireVertex = `
precision highp float;
attribute vec3 aPosition, aNormal, aTangent;
attribute vec2 aUV;
attribute vec2 aShelter;
uniform mat3 uRotation;
uniform vec4 uView, uCamera;
uniform vec2 uCenter, uScale;
uniform vec4 uContacts[4], uAnchors[4];
varying vec3 vPosition, vNormal, vTangent;
varying vec2 vUV, vShelter;
varying float vSurge;

float loopDistance(float a,float b){
  return abs(fract(a-b+.5)-.5);
}
void main(){
  vec3 p=uRotation*aPosition;
  vec3 n=uRotation*aNormal;
  vec3 tangent=uRotation*aTangent;
  vec2 center=vec2(uCenter.x,1.-uCenter.y)*2.-1.;
  float w=1.-p.z/uCamera.z;
  vec2 projected=vec2(.5)+.5*(center+p.xy*uScale/w);
  projected.y=1.-projected.y;
  vec2 metric=vec2(max(uView.z,1.),max(1./uView.z,1.));
  float surge=0.;
  for (int i=0;i<4;i++){
    vec4 c=uContacts[i], anchor=uAnchors[i];
    if(c.w<=0.) continue;
    float life=c.w*max(0.,1.-c.z/3.15);
    vec2 delta=(projected-c.xy)*metric;
    float local=exp(-dot(delta,delta)*75.);
    float dist=loopDistance(aUV.x,anchor.x);
    float advance=dist-c.z*.122;
    float head=exp(-advance*advance/(.00012+.00016*c.z));
    float across=aUV.y-anchor.y;
    float tracking=exp(-across*across/(.085+.12*c.z));
    float pulse=head*tracking*anchor.z;
    float displacement=life*(.095*local*exp(-c.z*1.25)*cos(c.z*4.6)+.048*pulse);
    p+=n*displacement;
    p.xy+=delta*(.13*life*local*cos(c.z*3.));
    surge+=life*(1.75*pulse+.57*local*exp(-c.z*2.1));
  }
  w=1.-p.z/uCamera.z;
  gl_Position=vec4(center*w+p.xy*uScale, -p.z*.24*w, w);
  vPosition=p;vNormal=n;vTangent=tangent;
  vUV=aUV;vShelter=aShelter;vSurge=surge;
}`

export function wireFragment(derivatives, precision) {
  return (derivatives ? '#extension GL_OES_standard_derivatives : enable\n' : '') + `
precision ${precision} float;
varying vec3 vPosition, vNormal, vTangent;
varying vec2 vUV, vShelter;
varying float vSurge;
uniform vec4 uView, uCamera;

float lobe(vec3 reflection,vec3 axis,float power){
  return pow(max(0.,dot(reflection,normalize(axis))),power);
}
void main(){
  const float tau=6.2831853;
  float t=vUV.x*tau, u=vUV.y;
  vec3 V=normalize(vec3(-vPosition.xy,uCamera.z-vPosition.z));
  vec3 T=normalize(vTangent);
  vec3 base=normalize(vNormal - T*dot(vNormal,T));
  base*=dot(base,V)>=0.?1.:-1.;
  vec3 B=normalize(cross(T,base));
  float groove=u*42.;
  float repeat=fract(groove);
  float dist=abs(repeat-.5)*2.;
  float footprint=${derivatives ? 'clamp(fwidth(groove),.018,9.)' : 'clamp(.13+uView.w*270./(.18+abs(dot(base,V))),.13,3.5)'};
  float detail=1.-smoothstep(.23,.87,footprint);
  float wire=mix(.64,1.-smoothstep(.61-footprint*.20,.92+footprint*.14,dist),detail);
  float cylindrical=sin((repeat-.5)*2.55)*(.65+.35*detail);
  vec3 N=normalize(base*(1.-.28*cylindrical*cylindrical) + B*cylindrical*.74*detail);
  vec3 R=reflect(-V,N);
  float orbit=uView.x;
  // Long, asymmetric studio emitters create distinct brushed, glossy and
  // dark bronze regions on the same alloy as it turns towards the viewer.
  float overhead=lobe(R,vec3(-.36,.80,.51),3.5);
  float ivory=lobe(R,vec3(-.42,.59,.68),16.);
  float window=lobe(R,vec3(.64,.33,.64),9.);
  float bronze=lobe(R,vec3(.14,-.71,.54),7.);
  float edge=pow(1.-clamp(dot(base,V),0.,1.),3.);
  float stripY=R.y+.17*R.x-.36-.065*sin(orbit*.10);
  float slit=exp(-stripY*stripY*140.) * smoothstep(-.91,.27,R.x);
  float fine=clamp(.47+.36*sin(t*8.+u*6.5-orbit*.42)+.16*sin(t*17.-u*9.+orbit*.23),0.,1.);
  float lane=floor(groove);
  float seed=fract(sin(lane*17.61+3.1)*1457.3);
  float warm=.5+.5*sin(u*8.4+1.1);
  vec3 alloy=mix(vec3(.30,.22,.133),vec3(.41,.224,.09),warm);
  float ao=vShelter.x, shadow=vShelter.y;
  vec3 bed=vec3(.014,.015,.016)+vec3(.045,.034,.02)*(overhead+window*.35);
  vec3 metal=alloy*(.17+.92*overhead+.32*window+.40*bronze)+
    vec3(1.46,1.23,.88)*ivory*2.62+vec3(1.20,1.02,.72)*slit*1.26+
    vec3(.59,.52,.40)*window*.67+vec3(.28,.219,.14)*edge;
  metal*=mix(.80,1.18,seed*detail+.5*(1.-detail))*(.94+.06*fine);
  metal*=mix(.38,1.,ao)*mix(.64,1.,shadow);
  // A longer current runs in independently pitched conductor bundles. Crest
  // and tail envelope stay continuous around the closed loop.
  float phase=t*2.-.40*orbit+u*.88+.25*sin(t+u*4.-orbit*.09);
  float traveling=pow(.5+.5*cos(phase),9.);
  float second=pow(.5+.5*cos(t*3.+.23*orbit+.62-u*.47),22.);
  float channel=pow(.5+.5*cos(u*tau*4.5+.39*sin(t)),5.);
  float selectLane=mix(.20,pow(seed,4.),detail);
  float stream=(traveling+.48*second)*(.20+1.50*channel+selectLane*.51)*(.52+.48*ao);
  float rail=exp(-min(u,1.-u)*100.);
  float rim=rail*(.14+.72*overhead+1.05*slit+.44*edge)*ao;
  // Small detached tracer rails cut across the face optically at the silhouette.
  float seam=min(abs(u-.095),min(abs(u-.165),min(abs(u-.813),abs(u-.946))));
  float seamAA=max(.0006,footprint/42.);
  float slot=smoothstep(.004-seamAA*.3,.009+seamAA*.3,seam);
  if(seamAA<.006 && seam < .005-seamAA*.45) discard;
  vec3 light=mix(bed,metal,wire)*(.34+.66*slot)+vec3(.91,.649,.342)*rim+
             vec3(1.21,.92,.58)*stream*(.10+.90*wire)*slot;
  // Group the finest etchings into wider, sparser transmission channels.
  // Those longer ridges remain legible even when the wires are subpixel.
  float coarse=abs(fract(u*16.5+.12)-.5)*2.;
  float aa=footprint*16.5/42.;
  float resolved=1.-smoothstep(.32,1.1,aa);
  float notch=smoothstep(.76-aa*.26,.99+aa*.17,coarse)*resolved;
  light*=1.-.42*notch;
  float traced=abs(fract(u*6.5+.17)-.5)*2.;
  float line=(1.-smoothstep(.015+aa*.03,.059+aa*.15,traced))*(1.-smoothstep(.65,1.25,aa));
  float current=pow(.5+.5*cos(t*3.-.55*orbit+.42*u),14.);
  light+=vec3(1.18,.82,.37)*(current+.08)*line*(.50+.5*ao);
  float driver=.55+.45*cos(t*14.-orbit*4.1+u*12.);
  light+=vSurge*vec3(1.18,.74,.33)*(.22+wire*(.15+.65*driver)+selectLane);
  vec3 display=1.-exp(-max(light,vec3(0.))*1.52);
  gl_FragColor=vec4(pow(display,vec3(.82)),1.);
}`
}

// Selected conductor tips scatter a little light into the lens. Project the
// tangent too so the small highlights stay aligned with the underlying wire.
export const glintVertex = `
precision highp float;
attribute vec3 aPosition, aTangent;
attribute vec2 aUV;
uniform mat3 uRotation;
uniform vec4 uCamera, uView;
uniform vec2 uCenter, uScale;
varying vec3 vGlint;
void main(){
  vec3 p=uRotation*aPosition, t=uRotation*aTangent;
  vec2 center=vec2(uCenter.x,1.-uCenter.y)*2.-1.;
  float w=1.-p.z/uCamera.z;
  gl_Position=vec4(center*w+p.xy*uScale, (-p.z*.24-.0012)*w, w);
  gl_PointSize=clamp((.023+.015*aUV.y)/uView.w/w,5.,42.);
  vec2 direction=t.xy+p.xy*t.z/(uCamera.z-p.z);
  vGlint=vec3(normalize(direction+vec2(.0001)),aUV.y);
}`

export const glintFragment = `
precision mediump float;
varying vec3 vGlint;
void main(){
  vec2 p=(gl_PointCoord-.5)*2.;
  p.y=-p.y;
  vec2 axes=vec2(dot(p,vGlint.xy),dot(p,vec2(-vGlint.y,vGlint.x)));
  float soft=exp(-dot(axes*vec2(2.5,3.95),axes*vec2(2.5,3.95)));
  float filament=exp(-dot(axes*vec2(2.3,16.),axes*vec2(2.3,16.)));
  float light=vGlint.z*(.135*soft+.52*filament);
  gl_FragColor=vec4(vec3(1.,.84,.56)*light,1.);
}`
