// World units are measured in viewport heights. Every body shares one camera;
// different depth factors give the stars, dust and foreground satellite parallax.
export const vertexSource = `
attribute vec2 aPosition;
varying vec2 vUv;
void main() {
  vUv = aPosition * vec2(.5, -.5) + .5;
  gl_Position = vec4(aPosition, 0., 1.);
}`;

export const fragmentSource = `
precision highp float;
varying vec2 vUv;
uniform sampler2D uNoise;
uniform sampler2D uStars;
uniform vec2 uSize;
uniform vec2 uLook;
uniform vec4 uPlay;        // clock, compact, lens focus, impulse
uniform vec4 uView;        // comet, journey, theater
uniform vec4 uBodies[5];   // projected center, radius, roll
uniform vec4 uRoute;       // outer spiral, pair, stellar nursery, deep galaxy
uniform vec4 uVault;       // star-vault translation, scale and bank
uniform vec2 uShapes;      // galaxy inclinations
uniform vec4 uActivity;    // raw lifetimes, or -1 for dormant
#define uTime uPlay.x
#define uCompact uPlay.y
#define uFocus uPlay.z
#define uImpulse uPlay.w
#define uComet uView.x
#define uScroll uView.y
#define uTheater uView.z

const float PI = 3.141592654;
const vec3 HONEY = vec3(1., .59, .19);
const vec3 IVORY = vec3(1., .91, .71);
const vec3 ASH = vec3(.47, .58, .67);

mat2 rot(float a) {
  return mat2(cos(a), sin(a), -sin(a), cos(a));
}
float grain(vec2 p) {
  return texture2D(uNoise, p / 128.).r;
}
float cloud(vec2 p) {
  float f = .52 * grain(p);
  p = rot(.68) * p * 2.07 + 17.3;
  f += .27 * grain(p);
  p = rot(.87) * p * 2.13 + 9.2;
  f += .14 * grain(p);
  return f + .07 * grain(p * 2.03);
}
float sq(float a) { return a*a; }
float envelope(float progress) {
  return smoothstep(0.,.12,progress) * (1.-smoothstep(.71,1.,progress));
}
float starGlare(vec2 p, float size) {
  vec2 v = abs(p) / size;
  float core = exp(-7. * dot(v,v));
  float rays = exp(-45.*v.x-2.*v.y) + exp(-45.*v.y-2.*v.x);
  return core + .47*rays;
}

vec3 spiral(vec2 p, float clock, float seed, float flattening) {
  p.y /= flattening;
  float r = length(p);
  if (r > 1.3) return vec3(0.);
  float angle = atan(p.y, p.x + .00001);
  // Differential rotation winds the inner arms faster than the outer dust.
  float response = envelope(uActivity.w);
  float wave = response * exp(-sq((r-(.05+1.35*uActivity.w))/.20));
  float turn = clock/(.9+r*.8) + .52*wave;
  vec2 face = rot(turn) * p;
  float w = cloud(face*8.7 + seed);
  float armsCount = seed < 50. ? 2. : 3.;
  float phase = armsCount*(angle + turn) - (4.6 + .65*armsCount)*log(1.+r*3.4) + .9*(w-.5);
  float path = .5+.5*cos(phase);
  float arm = pow(path, 5.3);
  float strands = .5+.5*cos(phase * 3. + 3.1*w + 4.5*r);
  float outwards = 1.-smoothstep(.52,1.30,r);
  float falloff = exp(-2.6*r) * outwards;
  vec2 material = face*42. + 5.*vec2(w, grain(face*7.1));
  float knots = cloud(material);
  float dust = smoothstep(.40,.70, knots);
  float lane = mix(.16,1.,dust);
  vec3 gas = mix(vec3(.25,.22,.22), vec3(.89,.59,.32), w);
  vec3 arms = gas * falloff * (.10 + arm * (.55 + 1.6*strands) * lane);
  vec2 st = face*1.43 + seed*.197;
  float grains = texture2D(uStars, st).r;
  arms += mix(ASH, IVORY, w) * outwards * grains * (.60 + 3.7*arm) * dust;
  // A compression front propagates outwards through the spiral arms.
  arms *= 1.+wave*(2.8+2.4*arm);
  arms += (IVORY*.68+HONEY*.48)*wave*(.19+.88*arm)*(.30+1.25*grains);
  float core = (exp(-20.*r) + .42*exp(-7.*r)) * (1.+.95*response);
  return arms + core*mix(HONEY,IVORY,exp(-32.*r));
}

vec3 dustySky(vec2 p, float aspect, float panorama) {
  vec2 uv = p;
  vec2 axis = rot(.29) * (uv - vec2(aspect*.69,.49));
  float envelope = exp(-2.8*abs(axis.y + .08*sin(axis.x*6.)));
  float fold = cloud(uv*3. + vec2(uTime*.027, 4.));
  float mist = cloud(uv*9. + vec2(4.2*fold, -6.*fold));
  float veins = smoothstep(.37,.71,mist) * smoothstep(.29,.67,fold);
  float veil = envelope * veins;
  vec3 color = vec3(.0028,.0038,.0075);
  color += vec3(.069,.041,.034) * veil + vec3(.014,.025,.045)*mist*envelope;
  vec2 sky = uv + uLook*.0018;
  vec3 backStars = texture2D(uStars, sky*.94).rgb;
  vec3 nearStars = texture2D(uStars, rot(.31)*sky*1.61 + vec2(0.36,.62)).rgb;
  float shimmer = .79 + .21*sin(uTime*1.5 + 21.*sky.x + 5.*sky.y);
  color += shimmer * (backStars*.83 + nearStars*.31);
  // The molecular dust lane is shaped in world space, so its luminous
  // edge runs from the distant spiral towards the central accretion flow.
  float center = mix(.70,.52,max(uCompact,uTheater));
  vec2 lane = uv - vec2(aspect*center,.44);
  float d = lane.y + lane.x*.70 + .042*sin(lane.x*7.4) + .14*(fold-.5);
  float bank = exp(-sq(d/.19))*exp(-sq(lane.x/.98));
  float rough = cloud(uv*18. + vec2(fold*5.8, mist*6.3));
  float broken = smoothstep(.27,.72,rough);
  float rim = exp(-abs(d + .077*sin(4.7*lane.x+3.1*mist) + .11*(rough-.5))*31.);
  float ember = bank*(.12 + .88*broken)*(.19 + 1.25*rim);
  float dustLane = smoothstep(.29,.56,mist)*smoothstep(.25,.64,rough);
  color += vec3(.16,.078,.032)*ember * (.24 + 1.2*dustLane);
  color += vec3(.032,.047,.070)*bank*(1.-dustLane)*(.26+.74*mist);
  return color * panorama;
}

vec3 accretion(vec3 background, vec2 p, float t, float pix) {
  float r = length(p);
  if (r > 4.65) return background;
  // A lens bends the far hemisphere of the disk into an upper arc with a
  // dim secondary image below. The near edge is composited across the shadow.
  p = rot(-uBodies[1].w) * p;
  float theta = atan(p.y,p.x+.00001);
  float x = p.x;
  float y = p.y;
  float response=envelope(uActivity.y);
  float side = .77 - .25*x/(1.+abs(x));
  float wake=pow(.5+.5*cos(theta-13.*max(0.,uActivity.y)),5.)*response;
  float vapor = cloud(p*1.5 + vec2(t*.15,3.17));
  vec3 c = background + vec3(.128,.056,.014)*exp(-1.24*r)*(.38 + vapor);
  float silhouette = 1.-smoothstep(.924-pix, .934+pix, r);
  c = mix(c, vec3(.001,.0011,.002), silhouette);

  float arcR = length(vec2(x*.944, y / (y<0. ? 1.13 : .98)));
  float orbitMix = theta*2.7 + log(max(.03,arcR))*13. - t*.38;
  float arcGrain = cloud(vec2(theta*6. + t*.46, arcR*18.) + 20.);
  float top = mix(.29,1.,smoothstep(-.16,.70,-y));
  float arcZone = exp(-8.9*abs(arcR-1.11)) * smoothstep(.92,.99,r);
  float stretched = cloud(vec2(theta*3.2+t*.32,arcR*38.+.72*arcGrain));
  float subrings = .5+.5*cos(46.*arcR - 7.3*arcGrain + .8*sin(orbitMix));
  float corr = (.19+.97*arcGrain) * (.16+.36*subrings+.85*stretched);
  c += (1.+response*.8+wake*3.4) * top * side * arcZone * corr * mix(HONEY,IVORY,.42*subrings) * 2.9;
  float photon = exp(-abs(r-.961)*min(145.,1.55/max(.0001,pix)));
  c += vec3(1.,.76,.45) * photon * (0.58+vapor*.55) * top;

  float offset = .015 + .14/(1.+x*x*.6);
  float band = y - offset;
  float tilt = .139 + .046*sin(uFocus*PI*.5) + uLook.y*.009 + .06*response;
  float diskR = length(vec2(x,band/tilt));
  if (diskR < 4.45 && diskR > .91) {
    float lane = atan(band/tilt, x+.00001);
    float drift = t*(.30/(.44+diskR*.39));
    vec2 matter = vec2(lane*4.5 - drift*5.0 + 13., diskR*8.);
    float lumps = cloud(matter);
    float turbulence = cloud(vec2(4.*sin(lane-drift), diskR*26.+8.*lumps) + vec2(drift*.9,10.));
    float whirl = cloud(vec2(cos(lane-drift)*5.+4.*lumps, diskR*17.+sin(lane*3.-drift)*1.1));
    float swirls = .5+.5*cos(21.*diskR-5.4*lumps - 3.8*whirl + 2.*sin(2.*lane-drift));
    float micro = smoothstep(.32,.75,turbulence);
    float flare = pow(.5+.5*cos(lane-t*.68 + .8*log(diskR)),10.) * exp(-abs(diskR-1.38)*2.1);
    float inside = smoothstep(.96,1.17,diskR);
    float outside = 1.-smoothstep(2.3,4.45,diskR);
    float front = smoothstep(-.03,.025,band);
    float visible = (1.-silhouette*(1.-front))*inside*outside;
    float energy = visible * exp(-.97*max(0.,diskR-1.10)) * side;
    energy *= (1.+response*(.44+3.3*flare)) * (.10+1.77*lumps) * (.31+.38*swirls+.94*micro) * (.50+.95*whirl+.93*flare);
    vec3 hot = mix(vec3(1.,.37,.065), vec3(1.05,.91,.73), clamp(.12+.83*micro*exp(-.46*(diskR-1.))+.52*flare,0.,1.));
    c += energy*hot*2.18;
  }
  c += vec3(.26,.125,.034) * exp(-abs(band)*6.7) * exp(-abs(x)*.87)
     * (1.-silhouette*.83);
  if(response>.001) {
    // Magnetically collimated jets emerge from both poles. Wisps diverge
    // with distance, while the funnel itself stays dark behind the shadow.
    float along=abs(p.y);
    float flight=clamp((uActivity.y+.08)*8.-along,0.,1.);
    float bend=.12*sin(along*2.3-uTime*.70)*along;
    float across=abs(p.x - bend);
    float width=.055 + along*.065;
    float jet=exp(-sq(across/width))*exp(-along*.45)*smoothstep(.82,1.22,along);
    float braid=.60+.40*cos(11.*across/width + along*8.-uTime*3.4);
    c+=response*flight*jet*braid*mix(IVORY,vec3(.59,.68,.85),clamp(along/4.,0.,1.))*2.7;
  }
  return c;
}

vec3 solar(vec3 bg, vec2 q, float t, float pix) {
  float r=length(q);
  if(r>5.1) return bg;
  float angle=atan(q.y,q.x+.00001);
  float noiseRing = grain(vec2(30.*angle/PI+t*.9,17.1))*.59 + grain(vec2(14.*angle/PI-t*.4,4.))*.41;
  float wav = .31+.69*cloud(vec2(3.6*cos(angle)+t*.14,3.6*sin(angle)) + noiseRing*.86);
  float corona=exp(-max(r-1.,0.)*(3.9 - 1.35*noiseRing - .92*wav));
  vec3 color=bg+vec3(1.,.45,.092)*corona*(.55+.38*wav);
  color += vec3(.55,.22,.045)*exp(-r*1.07);
  // A loop of hot plasma rises and curls over the photosphere.
  vec2 prominence = rot(.48 + t*.096)*q - vec2(.31,-.991);
  float loop = length(vec2(prominence.x/.29, prominence.y/.18));
  float prominenceLight = exp(-abs(loop-1.)*10.) * smoothstep(.96,1.05,r)
    * (.25+.75*noiseRing);
  color += vec3(.92,.38,.06)*prominenceLight;
  color += vec3(.18,.07,.018)*exp(-abs(loop-1.)*2.1)*smoothstep(.94,1.09,r);
  if(r<1.+pix) {
    vec3 n=vec3(q.x,-q.y,sqrt(max(0.,1.-dot(q,q))));
    vec2 cell=vec2(atan(n.x,n.z+.0001)*2.0+t*.13,asin(clamp(n.y,-1.,1.))*2.4);
    float crust=cloud(cell*3.6+vec2(t*.09,10.));
    float vein=cloud(cell*6.1+vec2(3.8*crust,11.));
    float lava=smoothstep(.30,.70,crust*.55+vein*.45);
    vec3 surface=mix(vec3(.98,.30,.035),vec3(1.8,1.24,.59),lava);
    surface+=vec3(.64,.38,.12)*pow(1.-n.z,3.);
    color=mix(color,surface,1.-smoothstep(1.-pix,1.+pix,r));
  }
  float response=envelope(uActivity.x);
  if(response>.001) {
    // A coronal mass ejection lifts an arched magnetic loop clear of the limb.
    float progress=max(0.,uActivity.x);
    vec2 plume=rot(.47+progress*.27)*q;
    vec2 polar=(plume-vec2(-.06,-.92-.44*progress));
    float loopR=length(polar / vec2(.48+progress*.87,.36+.97*progress));
    float filament=exp(-abs(loopR-1.)*(15.+9.*noiseRing));
    float sheath=exp(-abs(loopR-1.)*3.3);
    float warp=.68+.32*cos(angle*18.+progress*13.+noiseRing*7.);
    float limbMask=smoothstep(.82,1.18,r);
    color+=response*limbMask*warp*(IVORY*filament*2.4+HONEY*sheath*.86);
    float blast=exp(-sq((r-(1.+2.5*progress))/.15));
    color+=response*HONEY*blast*(.18+.45*warp)*(.28+.72*smoothstep(-.2,.85,-q.y/max(.1,r)));
    color+=response*vec3(.46,.17,.026)*exp(-r*.90);
  }
  return color;
}

vec3 satellite(vec3 bg, vec2 q, float t, float px) {
  float r=length(q);
  if(r>1.+px) return bg;
  vec3 n=vec3(q.x,-q.y,sqrt(max(0.,1.-dot(q,q))));
  vec3 l=normalize(vec3(-.73,.56,.35));
  vec2 stone=vec2(atan(n.x,n.z+.0001)+t*.022, asin(clamp(n.y,-1.,1.)))*10.;
  float lunar=cloud(stone*2.3);
  float crater=1.-smoothstep(.03,.135,abs(lunar-.50));
  vec3 reflected=mix(vec3(.20,.21,.23), vec3(.87,.79,.68),lunar)*(1.-.28*crater);
  vec3 lit=reflected*(.11+.94*max(0.,dot(n,l))) + ASH*.08*pow(1.-n.z,4.);
  return mix(bg,lit,1.-smoothstep(1.-px,1.+px,r));
}

vec3 planetary(vec3 bg, vec2 q, float t, float pix) {
  // The moon's actual position along an inclined orbit selects draw order.
  float response=envelope(uActivity.z);
  float advance=smoothstep(0.,1.,uActivity.z);
  float phase = t*.318 + 3.70 + advance*(2.*PI);
  vec2 moon = rot(-.39) * vec2(cos(phase)*1.63, sin(phase)*.38);
  float moonR = .195;
  bool front = sin(phase) > 0.;
  if (!front) bg=satellite(bg,(q-moon)/moonR,t,pix/moonR);
  float r=length(q);
  if(r<1.51) {
    vec3 light=normalize(vec3(-.88,.46,.17));
    float edgeLight=clamp(dot(normalize(vec2(q.x,-q.y)+.00001),light.xy)*.6+.43,0.,1.);
    bg += vec3(.39,.39,.32)*exp(-max(0.,r-1.)*31.)*edgeLight*.50;
    if (r<1.+pix) {
      vec3 n=vec3(q.x,-q.y,sqrt(max(0.,1.-dot(q,q))));
      vec2 sphere=vec2(atan(n.x,n.z+.0001)+t*.091, asin(clamp(n.y,-1.,1.)));
      float geology=cloud(sphere*5.7+vec2(.45*sin(sphere.y*7.),7.));
      float mineral=cloud(sphere*23.+vec2(5.*geology,6.));
      float highland=smoothstep(.41,.59,geology);
      float streams=cloud(vec2(sphere.x*3.9+t*.018,sphere.y*17.) + 4.7*geology);
      vec3 albedo=mix(vec3(.12,.19,.23),vec3(.71,.49,.29),highland);
      albedo*=.49+.91*mineral;
      albedo=mix(albedo,vec3(.82,.75,.56),.66*smoothstep(.48,.70,streams));
      float diffuse=dot(n,light);
      float rim=pow(1.-n.z,3.2);
      float shadow=front ? mix(.38,1.,smoothstep(.09,.24,distance(q,moon+vec2(.13,.07)))) : 1.;
      vec3 ground=albedo*(.065+max(0.,diffuse)*1.23)*shadow;
      ground+=rim*(vec3(.25,.29,.35)*.18+vec3(.94,.73,.43)*edgeLight*.87);
      if(response>.001) {
        float a=atan(n.x,n.z+.002);
        float curtain=exp(-sq((n.y-.55-.095*sin(a*5.+t*.8)-.10*mineral)/.079));
        float fingers=.50+.50*pow(.5+.5*cos(a*29.+streams*8.-t*.76),2.);
        ground+=response*curtain*fingers*vec3(.48,1.00,.83)*1.63;
      }
      bg=mix(bg,ground,1.-smoothstep(1.-pix,1.+pix,r));
    }
  }
  if(response>.001) {
    vec2 ring=rot(.32)*q;
    float rr=length(ring/vec2(1.,.29));
    float rrStart=1.26+.45*advance;
    float pulse=exp(-abs(rr-rrStart)*22.)+.36*exp(-abs(rr-rrStart-.13)*26.);
    float edge=(r>.995 || ring.y>0.) ? 1.:0.;
    bg+=response*edge*pulse*mix(IVORY,vec3(.48,.93,.84),.55)*(1.+.55*cos(rr*63.-t));
  }
  if(front) bg=satellite(bg,(q-moon)/moonR,t,pix/moonR);
  return bg;
}

// Tidal debris is sampled along the line connecting the two galaxy cores.
// A leading blue filament and a broader warm stream cross at the midpoint.
vec3 tidalBridge(vec2 screen, vec4 a, vec4 b) {
  vec2 delta=b.xy-a.xy;
  float lengthAB=max(.08,length(delta));
  vec2 tangent=delta/lengthAB;
  vec2 rel=screen-a.xy;
  float x=dot(rel,tangent)/lengthAB;
  if(x<-.65 || x>1.60) return vec3(0.);
  float y=dot(rel,vec2(-tangent.y,tangent.x))/lengthAB;
  float w=cloud(vec2(x*7.-uTime*.029,y*8.+3.));
  float curve=.105*sin(PI*1.8*x+.21) + .08*(w-.5) + .035*sin(8.*x+w*4.);
  float axis=y-curve;
  float vapor=cloud(vec2(x*18.+2.*w,axis*37.+4.*w));
  float edge=exp(-abs(axis+.049*sin(x*11.+w*8.))*17.);
  float strand=exp(-abs(axis+.036-.086*w)*78.)*smoothstep(.31,.76,vapor);
  float fading=smoothstep(-.65,-.12,x)*(1.-smoothstep(1.1,1.60,x));
  float front=texture2D(uStars,vec2(x*.86,axis*2.3)+.19).r;
  return fading*(vec3(.49,.27,.12)*(edge*(.11+1.3*vapor*vapor)+front*edge*1.05)
       +vec3(.32,.43,.53)*strand*(.13+1.1*vapor));
}

// A sculpted stellar nursery. The curved cavity is carved out of turbulent
// molecular gas; three rising columns carry localized backlit ionization rims.
vec3 nursery(vec2 screen,float aspect,vec2 sun) {
  vec2 p=(screen-sun)/min(1.,aspect*1.24);
  float f=cloud(p*3.4+vec2(uTime*.026,12.));
  vec2 warp=p+vec2(.23*(f-.5),.12*(cloud(p*4.9+11.)-.5));
  float fibres=cloud(warp*15.4+vec2(f*4.9,2.7));
  float rough=cloud(warp*36.+vec2(fibres*4.4,uTime*.017));
  float r=length(warp*vec2(.78,1.06));
  float ridge=exp(-sq((r-.32-.10*sin(atan(p.y,p.x+.00001)*3.+f*4.))/.155));
  float face=smoothstep(.23,.72,fibres*.62+rough*.38);
  vec3 mist=mix(vec3(.080,.11,.15),vec3(.91,.46,.19),face)*ridge*(.12+face*.77);
  float voidLight=exp(-r*3.4);
  mist+=vec3(.061,.090,.11)*voidLight;
  for(int i=0;i<3;i++) {
    float id=float(i);
    float mid=-.43+.35*id+.09*sin(warp.y*5.1+id*2.9);
    float tip=.025+.11*sin(id*2.4);
    float wid=.040+.061*max(0.,warp.y-tip);
    float sdf=max(abs(warp.x-mid)-wid,tip-warp.y)+.048*(fibres-.5);
    float core=1.-smoothstep(-.018,.016,sdf);
    float edge=exp(-abs(sdf)*68.);
    float illum=.39+.61*smoothstep(-.7,.7,mid-warp.x);
    float upright=1.-smoothstep(.32,.83,warp.y-tip);
    mist=mix(mist,vec3(.035,.030,.029)*(.6+rough),core*upright*.85);
    mist+=upright*edge*illum*(.31+.73*rough)*vec3(.87,.48,.22);
    vec2 starTip=vec2(mid-.02,tip-.022);
    mist+=IVORY*starGlare(warp-starTip,.015)*(.9+.10*sin(uTime*.8+id));
  }
  // A young cluster shines through the evacuated cavity. Its brighter
  // members illuminate the same world-space clouds as the embedded sun.
  vec2 cluster=p-vec2(-.17,-.16);
  float clusterGlow=exp(-length(cluster)*9.);
  mist+=vec3(.10,.17,.22)*clusterGlow;
  mist+=IVORY*.91*starGlare(cluster-vec2(.023,.008),.024);
  mist+=vec3(.72,.87,.98)*starGlare(cluster+vec2(.028,.031),.015);
  mist+=IVORY*.68*starGlare(cluster+vec2(.046,-.019),.011);
  mist+=texture2D(uStars,p*1.27+.34).rgb*(ridge*(.32+2.1*face)+clusterGlow*2.4);
  return mist;
}

vec3 cometLight(vec2 uv,float aspect,float phase) {
  if(phase<0. || phase>1.) return vec3(0.);
  float head=mix(-.105,1.12,phase);
  float x=uv.x;
  float y=.73-.49*x+.113*sin(4.8*x+.38);
  float dx=(head-x)*aspect;
  float dy=uv.y-y;
  float lengthTail=mix(.30,.56,phase);
  float v=clamp(dx/lengthTail,0.,1.);
  float width=.0014+.012*v+.026*v*v;
  float trail=step(0.,dx)*exp(-2.25*v)*(1.-smoothstep(.80,1.,v));
  float turbulence=grain(vec2(16.*v-uTime*.63,dy*230.-uTime*.047));
  float curled=dy-v*v*.058-.006*sin(10.*v-uTime*.77)*v;
  float hot=exp(-sq(curled/width))*(.22+.91*turbulence);
  float ion=exp(-sq((dy+.017*v)/(.0016+.0045*v)));
  float fork=exp(-sq((curled-.018*v-.017*v*v)/(.0014+.007*v)));
  float headY=.73-.49*head+.113*sin(4.8*head+.38);
  vec2 rel=vec2((x-head)*aspect,uv.y-headY);
  float coma=exp(-length(rel)*117.);
  float core=starGlare(rel,.014)+.52*coma;
  float fade=smoothstep(0.,.045,phase)*(1.-smoothstep(.964,1.,phase));
  return fade*(trail*(hot*mix(IVORY,HONEY,.42+.32*v)+ion*.83*ASH+fork*.54*IVORY)+core*vec3(1.8,1.53,1.11));
}

void main() {
  float aspect=uSize.x/uSize.y;
  vec2 uv=vUv;
  vec2 screen=uv*vec2(aspect,1.);
  float t=uTime;
  vec4 sun=uBodies[0], bh=uBodies[1], planet=uBodies[2];
  vec4 galA=uBodies[3],galB=uBodies[4];
  vec2 well=screen-bh.xy;
  float br=bh.z;
  float horizonPulse=envelope(uActivity.y);
  float fall=1.-smoothstep(br*1.5,br*(4.4+horizonPulse),length(well));
  vec2 deflection=well*((.71+horizonPulse*.62)*br*br/(dot(well,well)+.35*br*br))*fall;
  vec2 distant=rot(uVault.w)*(screen-.5*vec2(aspect,1.))*uVault.z+uVault.xy+.5*vec2(aspect,1.)*uVault.z-deflection;
  float allSky=max(max(uCompact,uTheater),smoothstep(.04,.20,uScroll));
  float sceneLight=mix(smoothstep(.035,.62,uv.x)*.84+.16,1.,allSky);
  vec3 c=dustySky(distant,aspect,sceneLight);

  vec2 ga=rot(galA.w)*(screen-deflection-galA.xy)/galA.z;
  vec2 gb=rot(galB.w)*(screen-deflection-galB.xy)/galB.z;
  c+=spiral(ga,t*.102+uScroll*.74,32.,uShapes.x)*sceneLight*(1.+uRoute.x*.60+uRoute.w*.87+uRoute.y*.47);
  c+=spiral(gb,-t*.148-uScroll*.81,72.,uShapes.y)*sceneLight*(.83+uRoute.y*.72);
  if(uRoute.y>.001) c+=uRoute.y*tidalBridge(screen,galA,galB);
  if(uRoute.z>.001) c+=uRoute.z*nursery(screen,aspect,sun.xy);
  if(uRoute.x+uRoute.w>.001) {
    vec2 plane=ga/vec2(1.,max(.22,uShapes.x));
    float r=length(plane);
    float theta=atan(plane.y,plane.x+.00001);
    float ripple=exp(-sq((r-.83-.075*sin(theta*2.+t*.037))/.13));
    float clumps=cloud(ga*17.+vec2(t*.075,9.7));
    float grains=texture2D(uStars,rot(t*.031)*plane*1.43).r;
    c+=(uRoute.x*.92+uRoute.w*.72)*ripple*(vec3(.26,.16,.10)*clumps*clumps+IVORY*grains*(.8+.8*clumps));
  }
  float pixel=1./uSize.y;
  c=solar(c,(screen-sun.xy)/sun.z,t,pixel/sun.z);
  c=accretion(c,(screen-bh.xy)/bh.z,t,pixel/bh.z);
  c=planetary(c,rot(planet.w)*(screen-planet.xy)/planet.z,t,pixel/planet.z);
  c+=cometLight(uv,aspect,uComet);
  float flash=uImpulse*exp(-14.*abs(distance(screen,bh.xy)-(.16+.75*(1.-uImpulse))));
  c+=HONEY*flash*.13;
  c*=.97-.085*dot(uv-.5,uv-.5);
  c=1.-exp(-c*1.36);
  c=pow(max(c,vec3(0.)),vec3(.82));
  float dither=(grain(gl_FragCoord.xy+11.)-.5)/255.;
  gl_FragColor=vec4(c+dither,1.);
}`;
