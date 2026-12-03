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
uniform float uTime;
uniform float uCompact;
uniform float uFocus;
uniform float uImpulse;
uniform float uComet;
uniform float uScroll;
uniform float uTheater;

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
  float turn = clock / (.9 + r*.8);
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
  float core = exp(-20.*r) + .42*exp(-7.*r);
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
  p = rot(.18) * p;
  float theta = atan(p.y,p.x+.00001);
  float x = p.x;
  float y = p.y;
  float side = .77 - .25*x/(1.+abs(x));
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
  c += top * side * arcZone * corr * mix(HONEY,IVORY,.42*subrings) * 2.9;
  float photon = exp(-abs(r-.961)*min(145.,1.55/max(.0001,pix)));
  c += vec3(1.,.76,.45) * photon * (0.58+vapor*.55) * top;

  float offset = .015 + .14/(1.+x*x*.6);
  float band = y - offset;
  float tilt = .139 + .046*sin(uFocus*PI*.5) + uLook.y*.009;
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
    energy *= (.10+1.77*lumps) * (.31+.38*swirls+.94*micro) * (.50+.95*whirl+.93*flare);
    vec3 hot = mix(vec3(1.,.37,.065), vec3(1.05,.91,.73), clamp(.12+.83*micro*exp(-.46*(diskR-1.))+.52*flare,0.,1.));
    c += energy*hot*2.18;
  }
  c += vec3(.26,.125,.034) * exp(-abs(band)*6.7) * exp(-abs(x)*.87)
     * (1.-silhouette*.83);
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
  float phase = t*.318 + 3.70;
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
      bg=mix(bg,ground,1.-smoothstep(1.-pix,1.+pix,r));
    }
  }
  if(front) bg=satellite(bg,(q-moon)/moonR,t,pix/moonR);
  return bg;
}

vec3 cometLight(vec2 uv,float aspect,float phase) {
  if(phase<0. || phase>1.) return vec3(0.);
  float head=mix(-.24,1.26,phase);
  float x=uv.x;
  float y=.74 - .57*x + .097*sin(5.0*x+.45);
  float dx=(head-x)*aspect;
  float dy=uv.y-y;
  float lengthTail=mix(.23,.42,phase);
  float v=clamp(dx/lengthTail,0.,1.);
  float width=.0011 + .014*v + v*v*.012;
  float trail=step(0.,dx)*exp(-3.*v) * (1.-smoothstep(.72,1.,v));
  float curled=dy - v*v*.033;
  float tail=trail*(exp(-sq(curled/width))*.7 + .40*exp(-sq((dy+.014*v)/(.0017+.004*v))));
  float headY=.74-.57*head+.097*sin(5.*head+.45);
  vec2 rel=vec2((x-head)*aspect,uv.y-headY);
  float core=starGlare(rel,.012)+.30*exp(-length(rel)*75.);
  float fade=smoothstep(0.,.09,phase)*(1.-smoothstep(.92,1.,phase));
  return fade*(tail*mix(IVORY,vec3(.54,.62,.71),v)+core*vec3(1.6,1.38,1.07));
}

void main() {
  float aspect=uSize.x/uSize.y;
  vec2 metric=vec2(aspect,1.);
  float small=uCompact;
  vec2 uv=vUv;
  vec2 screen=uv*metric;
  float t=uTime;
  float holeFocus=smoothstep(0.,1.,uFocus)*(1.-smoothstep(1.,2.,uFocus));
  float worldFocus=smoothstep(1.,2.,uFocus);
  vec2 bh=mix(mix(vec2(.715,.48),vec2(.54,.47),uTheater),vec2(.52,.43),small)*metric;
  vec2 planet=mix(mix(vec2(.87,.78),vec2(.79,.78),uTheater),vec2(.76,.77),small)*metric;
  vec2 sun=mix(mix(vec2(.49,.21),vec2(.20,.25),uTheater),vec2(.155,.245),small)*metric;
  vec2 galA=mix(mix(vec2(.85,.164),vec2(.82,.17),uTheater),vec2(.80,.166),small)*metric;
  vec2 galB=mix(mix(vec2(.474,.682),vec2(.22,.69),uTheater),vec2(.17,.66),small)*metric;
  float zoom=1.+holeFocus*.48+worldFocus*.47+.018*sin(t*.087);
  vec2 target=mix(mix(vec2(.72,.50),vec2(.52,.51),uTheater),vec2(.5,.49),small)*metric;
  vec2 recenter=(planet-target)*worldFocus;
  vec2 pivot=mix(bh,planet,worldFocus);
  vec2 search=(screen - pivot + recenter)/zoom + pivot;
  vec2 glide=.008*vec2(sin(t*.117),cos(t*.133))+.0055*vec2(sin(t*.187+.4),sin(t*.158+.7));
  vec2 gaze=(uLook*vec2(.051,.035) + glide + vec2(0.,uScroll*.020))*min(1.,aspect);
  float scaleFit=mix(1.,min(1.,aspect*1.12),small);
  float br=.091*scaleFit*(1.+.15*holeFocus);
  vec2 well=search - gaze*.83 - bh;
  float fall=1.-smoothstep(br*1.5,br*4.4,length(well));
  vec2 deflection=well*(.71*br*br/(dot(well,well)+.35*br*br))*fall;
  vec2 distant=search-gaze*.14-deflection;
  float sceneLight=mix(smoothstep(.035,.62,uv.x)*.84+.16,1.,max(small,uTheater));
  vec3 c=dustySky(distant,aspect,sceneLight);

  vec2 ga=rot(-.39)*(search - deflection - gaze*.32 - galA) / (.385*scaleFit);
  c+=spiral(ga,t*.102,32.,.55)*sceneLight;
  vec2 gb=rot(.39)*(search - deflection - gaze*.51 - galB) / (.263*scaleFit);
  c+=spiral(gb,-t*.148,72.,.74)*sceneLight*.83;

  float pixel=1./uSize.y;
  float sr=.038*scaleFit;
  c=solar(c,(search-gaze*.61-sun)/sr,t,pixel/(sr*zoom));
  c=accretion(c,(search-gaze*.83-bh)/br,t,pixel/(br*zoom));
  float pr=.119*scaleFit*(1.+mix(.55,.31,small)*worldFocus);
  c=planetary(c,(search-gaze*1.52-planet)/pr,t,pixel/(pr*zoom));
  c+=cometLight(uv,aspect,uComet);
  float flash=uImpulse*exp(-14.*abs(distance(screen,bh)-(.16+.75*(1.-uImpulse))));
  c+=HONEY*flash*.13;
  c*=.97-.085*dot(uv-.5,uv-.5);
  // Filmic shoulder preserves texture in the hottest lava and photon arcs.
  c=1.-exp(-c*1.36);
  c=pow(max(c,vec3(0.)),vec3(.82));
  float dither=(grain(gl_FragCoord.xy+11.)-.5)/255.;
  gl_FragColor=vec4(c+dither,1.);
}`;
