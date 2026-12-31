  // =========================================================================
  // 5. WEBGL TOON-SHADED 3D ENGINE
  // =========================================================================
  const Mat4 = {
    create: () => new Float32Array([1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1]),
    multiply(out,a,b){const a00=a[0],a01=a[1],a02=a[2],a03=a[3],a10=a[4],a11=a[5],a12=a[6],a13=a[7],a20=a[8],a21=a[9],a22=a[10],a23=a[11],a30=a[12],a31=a[13],a32=a[14],a33=a[15];for(let i=0;i<4;i++){const b0=b[i*4],b1=b[i*4+1],b2=b[i*4+2],b3=b[i*4+3];out[i*4]=b0*a00+b1*a10+b2*a20+b3*a30;out[i*4+1]=b0*a01+b1*a11+b2*a21+b3*a31;out[i*4+2]=b0*a02+b1*a12+b2*a22+b3*a32;out[i*4+3]=b0*a03+b1*a13+b2*a23+b3*a33;}return out;},
    perspective(out,fovy,aspect,near,far){const f=1/Math.tan(fovy/2),nf=1/(near-far);out.fill(0);out[0]=f/aspect;out[5]=f;out[10]=(far+near)*nf;out[11]=-1;out[14]=2*far*near*nf;return out;},
    lookAt(out,eye,target,up){let zx=eye[0]-target[0],zy=eye[1]-target[1],zz=eye[2]-target[2],l=Math.hypot(zx,zy,zz)||1;zx/=l;zy/=l;zz/=l;let xx=up[1]*zz-up[2]*zy,xy=up[2]*zx-up[0]*zz,xz=up[0]*zy-up[1]*zx;l=Math.hypot(xx,xy,xz)||1;xx/=l;xy/=l;xz/=l;const yx=zy*xz-zz*xy,yy=zz*xx-zx*xz,yz=zx*xy-zy*xx;out[0]=xx;out[1]=yx;out[2]=zx;out[3]=0;out[4]=xy;out[5]=yy;out[6]=zy;out[7]=0;out[8]=xz;out[9]=yz;out[10]=zz;out[11]=0;out[12]=-(xx*eye[0]+xy*eye[1]+xz*eye[2]);out[13]=-(yx*eye[0]+yy*eye[1]+yz*eye[2]);out[14]=-(zx*eye[0]+zy*eye[1]+zz*eye[2]);out[15]=1;return out;},
    fromTRS(out,pos,rot,sc){const cx=Math.cos(rot[0]),sx=Math.sin(rot[0]),cy=Math.cos(rot[1]),sy=Math.sin(rot[1]),cz=Math.cos(rot[2]),sz=Math.sin(rot[2]);out[0]=(cy*cz+sy*sx*sz)*sc[0];out[1]=(cx*sz)*sc[0];out[2]=(cy*sx*sz-cz*sy)*sc[0];out[3]=0;out[4]=(cz*sy*sx-cy*sz)*sc[1];out[5]=(cx*cz)*sc[1];out[6]=(sy*sz+cy*cz*sx)*sc[1];out[7]=0;out[8]=(cx*sy)*sc[2];out[9]=(-sx)*sc[2];out[10]=(cy*cx)*sc[2];out[11]=0;out[12]=pos[0];out[13]=pos[1];out[14]=pos[2];out[15]=1;return out;}
  };
  function makeBox(){const hw=0.5,f=[{n:[0,0,1],v:[[-hw,-hw,hw],[hw,-hw,hw],[hw,hw,hw],[-hw,hw,hw]]},{n:[0,0,-1],v:[[hw,-hw,-hw],[-hw,-hw,-hw],[-hw,hw,-hw],[hw,hw,-hw]]},{n:[0,1,0],v:[[-hw,hw,hw],[hw,hw,hw],[hw,hw,-hw],[-hw,hw,-hw]]},{n:[0,-1,0],v:[[-hw,-hw,-hw],[hw,-hw,-hw],[hw,-hw,hw],[-hw,-hw,hw]]},{n:[1,0,0],v:[[hw,-hw,hw],[hw,-hw,-hw],[hw,hw,-hw],[hw,hw,hw]]},{n:[-1,0,0],v:[[-hw,-hw,-hw],[-hw,-hw,hw],[-hw,hw,hw],[-hw,hw,-hw]]}];const p=[],n=[],idx=[];f.forEach((fc,fi)=>{fc.v.forEach(pt=>{p.push(...pt);n.push(...fc.n);});const o=fi*4;idx.push(o,o+1,o+2,o,o+2,o+3);});return{pos:new Float32Array(p),norm:new Float32Array(n),idx:new Uint16Array(idx)};}
  function makeSphere(r=0.5,seg=14,rings=10){const p=[],n=[],idx=[];for(let y=0;y<=rings;y++){const phi=y/rings*Math.PI;for(let x=0;x<=seg;x++){const th=x/seg*Math.PI*2,nx=Math.sin(phi)*Math.cos(th),ny=Math.cos(phi),nz=Math.sin(phi)*Math.sin(th);p.push(nx*r,ny*r,nz*r);n.push(nx,ny,nz);}}for(let y=0;y<rings;y++)for(let x=0;x<seg;x++){const a=y*(seg+1)+x,b=a+seg+1;idx.push(a,a+1,b,a+1,b+1,b);}return{pos:new Float32Array(p),norm:new Float32Array(n),idx:new Uint16Array(idx)};}
  function makeCylinder(rt=0.5,rb=0.5,h=1,seg=16){const p=[],n=[],idx=[],hh=h/2,sl=(rb-rt)/h;for(let i=0;i<=seg;i++){const a=i/seg*Math.PI*2,ca=Math.cos(a),sa=Math.sin(a),nl=Math.hypot(1,sl);p.push(ca*rt,hh,sa*rt,ca*rb,-hh,sa*rb);n.push(ca/nl,sl/nl,sa/nl,ca/nl,sl/nl,sa/nl);}for(let i=0;i<seg;i++){const o=i*2;idx.push(o,o+1,o+2,o+1,o+3,o+2);}if(rt>0.001){const tc=p.length/3;p.push(0,hh,0);n.push(0,1,0);for(let i=0;i<=seg;i++){const a=i/seg*Math.PI*2;p.push(Math.cos(a)*rt,hh,Math.sin(a)*rt);n.push(0,1,0);}for(let i=0;i<seg;i++)idx.push(tc,tc+i+2,tc+i+1);}if(rb>0.001){const bc=p.length/3;p.push(0,-hh,0);n.push(0,-1,0);for(let i=0;i<=seg;i++){const a=i/seg*Math.PI*2;p.push(Math.cos(a)*rb,-hh,Math.sin(a)*rb);n.push(0,-1,0);}for(let i=0;i<seg;i++)idx.push(bc,bc+i+1,bc+i+2);}return{pos:new Float32Array(p),norm:new Float32Array(n),idx:new Uint16Array(idx)};}
  function makeOcta(r=0.5){const v=[[0,r,0],[r,0,0],[0,0,r],[-r,0,0],[0,0,-r],[0,-r,0]],f=[[0,2,1],[0,3,2],[0,4,3],[0,1,4],[5,1,2],[5,2,3],[5,3,4],[5,4,1]],p=[],n=[],idx=[];f.forEach((t,ti)=>{const a=v[t[0]],b=v[t[1]],c=v[t[2]],ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx,l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;[a,b,c].forEach(pt=>{p.push(...pt);n.push(nx,ny,nz);});idx.push(ti*3,ti*3+1,ti*3+2);});return{pos:new Float32Array(p),norm:new Float32Array(n),idx:new Uint16Array(idx)};}
  function makeRing(innerR=0.40,outerR=0.50,height=0.08,segs=36){
    const p=[],n=[],idx=[],hh=height*0.5;
    const pushQuad=(a,b,c,d,nx,ny,nz)=>{const o=p.length/3;p.push(...a,...b,...c,...d);for(let k=0;k<4;k++)n.push(nx,ny,nz);idx.push(o,o+1,o+2,o,o+2,o+3);};
    for(let i=0;i<segs;i++){
      const a0=(i/segs)*Math.PI*2,a1=((i+1)/segs)*Math.PI*2;
      const c0=Math.cos(a0),s0=Math.sin(a0),c1=Math.cos(a1),s1=Math.sin(a1);
      const cm=Math.cos((a0+a1)*0.5),sm=Math.sin((a0+a1)*0.5);
      // Top cap (CCW looking down +Y)
      pushQuad([c0*innerR,hh,s0*innerR],[c0*outerR,hh,s0*outerR],[c1*outerR,hh,s1*outerR],[c1*innerR,hh,s1*innerR],0,1,0);
      // Bottom cap (CCW looking up -Y)
      pushQuad([c0*outerR,-hh,s0*outerR],[c0*innerR,-hh,s0*innerR],[c1*innerR,-hh,s1*innerR],[c1*outerR,-hh,s1*outerR],0,-1,0);
      // Outer rim (normal outward)
      pushQuad([c0*outerR,-hh,s0*outerR],[c1*outerR,-hh,s1*outerR],[c1*outerR,hh,s1*outerR],[c0*outerR,hh,s0*outerR],cm,0,sm);
      // Inner rim (normal inward)
      pushQuad([c1*innerR,-hh,s1*innerR],[c0*innerR,-hh,s0*innerR],[c0*innerR,hh,s0*innerR],[c1*innerR,hh,s1*innerR],-cm,0,-sm);
    }
    return{pos:new Float32Array(p),norm:new Float32Array(n),idx:new Uint16Array(idx)};
  }
  function makeGear(r=0.50,height=0.14,teeth=12){
    const p=[],n=[],idx=[],hh=height*0.5,ir=r*0.78,holeR=r*0.24,step=Math.PI*2/teeth;
    const pushTri=(a,b,c,nx,ny,nz)=>{const o=p.length/3;p.push(...a,...b,...c);for(let k=0;k<3;k++)n.push(nx,ny,nz);idx.push(o,o+1,o+2);};
    const pushQuad=(a,b,c,d,nx,ny,nz)=>{const o=p.length/3;p.push(...a,...b,...c,...d);for(let k=0;k<4;k++)n.push(nx,ny,nz);idx.push(o,o+1,o+2,o,o+2,o+3);};
    const wall=(x0,z0,x1,z1)=>{const dx=x1-x0,dz=z1-z0,l=Math.hypot(dx,dz)||1,nx=dz/l,nz=-dx/l;pushQuad([x0,-hh,z0],[x1,-hh,z1],[x1,hh,z1],[x0,hh,z0],nx,0,nz);};
    for(let i=0;i<teeth;i++){
      const a0=i*step,a1=a0+step*0.22,a2=a0+step*0.30,a3=a0+step*0.70,a4=a0+step*0.78,a5=a0+step;
      const pts=[
        [Math.cos(a0)*ir,Math.sin(a0)*ir],
        [Math.cos(a1)*ir,Math.sin(a1)*ir],
        [Math.cos(a2)*r, Math.sin(a2)*r],
        [Math.cos(a3)*r, Math.sin(a3)*r],
        [Math.cos(a4)*ir,Math.sin(a4)*ir],
        [Math.cos(a5)*ir,Math.sin(a5)*ir]
      ];
      // Outer toothed perimeter walls
      for(let k=0;k<5;k++) wall(pts[k][0],pts[k][1],pts[k+1][0],pts[k+1][1]);
      // Top & bottom annulus from inner axle hole to gear root
      const h0=[Math.cos(a0)*holeR,Math.sin(a0)*holeR],h5=[Math.cos(a5)*holeR,Math.sin(a5)*holeR];
      pushQuad([h0[0],hh,h0[1]],[pts[0][0],hh,pts[0][1]],[pts[5][0],hh,pts[5][1]],[h5[0],hh,h5[1]],0,1,0);
      pushQuad([pts[0][0],-hh,pts[0][1]],[h0[0],-hh,h0[1]],[h5[0],-hh,h5[1]],[pts[5][0],-hh,pts[5][1]],0,-1,0);
      // Inner axle hole wall (normal inward toward axis)
      const cm=Math.cos((a0+a5)*0.5),sm=Math.sin((a0+a5)*0.5);
      pushQuad([h5[0],-hh,h5[1]],[h0[0],-hh,h0[1]],[h0[0],hh,h0[1]],[h5[0],hh,h5[1]],-cm,0,-sm);
      // Top & bottom tooth face caps
      pushQuad([pts[1][0],hh,pts[1][1]],[pts[2][0],hh,pts[2][1]],[pts[3][0],hh,pts[3][1]],[pts[4][0],hh,pts[4][1]],0,1,0);
      pushQuad([pts[2][0],-hh,pts[2][1]],[pts[1][0],-hh,pts[1][1]],[pts[4][0],-hh,pts[4][1]],[pts[3][0],-hh,pts[3][1]],0,-1,0);
      // Fill tiny bevel gaps around tooth base
      pushTri([pts[0][0],hh,pts[0][1]],[pts[1][0],hh,pts[1][1]],[pts[4][0],hh,pts[4][1]],0,1,0);
      pushTri([pts[0][0],hh,pts[0][1]],[pts[4][0],hh,pts[4][1]],[pts[5][0],hh,pts[5][1]],0,1,0);
      pushTri([pts[1][0],-hh,pts[1][1]],[pts[0][0],-hh,pts[0][1]],[pts[4][0],-hh,pts[4][1]],0,-1,0);
      pushTri([pts[4][0],-hh,pts[4][1]],[pts[0][0],-hh,pts[0][1]],[pts[5][0],-hh,pts[5][1]],0,-1,0);
    }
    return{pos:new Float32Array(p),norm:new Float32Array(n),idx:new Uint16Array(idx)};
  }

  const canvas = document.getElementById('gl'), gl = canvas.getContext('webgl', { antialias: true, alpha: false });
  if (!gl) { alert('WebGL is not supported.'); return; }
  const VS = `attribute vec3 aPos; attribute vec3 aNorm; uniform mat4 uProj, uView, uModel; varying vec3 vNorm, vWP; void main(){ vec4 wp=uModel*vec4(aPos,1.0); vWP=wp.xyz; vNorm=normalize(mat3(uModel)*aNorm); gl_Position=uProj*uView*wp; }`;
  const FS = `precision mediump float; varying vec3 vNorm, vWP; uniform vec3 uColor, uEmissive, uCamPos, uSunDir, uFogColor, uHemiLow, uHemiHigh, uRimColor; uniform float uAlpha, uRimStrength, uFogStart, uFogEnd, uTime; void main(){ vec3 N=normalize(vNorm),L=normalize(uSunDir),V=normalize(uCamPos-vWP); float ndl=dot(N,L),toon=ndl>0.45?1.02:(ndl>0.05?0.76:0.44); vec3 hemi=mix(uHemiLow,uHemiHigh,N.y*0.5+0.5); float rim=pow(1.0-max(dot(N,V),0.0),3.0)*uRimStrength; vec3 col=uColor*(toon*0.82+hemi*0.26)+uRimColor*rim+uEmissive; float fog=clamp((length(uCamPos-vWP)-uFogStart)/max(1.0,uFogEnd-uFogStart),0.0,0.80); gl_FragColor=vec4(mix(col,uFogColor,fog),uAlpha); }`;
  function sh(t,s){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o;}
  const prog = gl.createProgram(); gl.attachShader(prog,sh(gl.VERTEX_SHADER,VS)); gl.attachShader(prog,sh(gl.FRAGMENT_SHADER,FS)); gl.linkProgram(prog); gl.useProgram(prog);
  const LOC = {
    aPos:gl.getAttribLocation(prog,'aPos'),
    aNorm:gl.getAttribLocation(prog,'aNorm'),
    uProj:gl.getUniformLocation(prog,'uProj'),
    uView:gl.getUniformLocation(prog,'uView'),
    uModel:gl.getUniformLocation(prog,'uModel'),
    uColor:gl.getUniformLocation(prog,'uColor'),
    uEmissive:gl.getUniformLocation(prog,'uEmissive'),
    uAlpha:gl.getUniformLocation(prog,'uAlpha'),
    uCamPos:gl.getUniformLocation(prog,'uCamPos'),
    uSunDir:gl.getUniformLocation(prog,'uSunDir'),
    uFogColor:gl.getUniformLocation(prog,'uFogColor'),
    uHemiLow:gl.getUniformLocation(prog,'uHemiLow'),
    uHemiHigh:gl.getUniformLocation(prog,'uHemiHigh'),
    uRimColor:gl.getUniformLocation(prog,'uRimColor'),
    uRimStrength:gl.getUniformLocation(prog,'uRimStrength'),
    uFogStart:gl.getUniformLocation(prog,'uFogStart'),
    uFogEnd:gl.getUniformLocation(prog,'uFogEnd'),
    uTime:gl.getUniformLocation(prog,'uTime')
  };
  // Safe default lighting uniforms
  gl.uniform3fv(LOC.uHemiLow, [0.28,0.36,0.52]);
  gl.uniform3fv(LOC.uHemiHigh, [0.96,0.99,1.0]);
  gl.uniform3fv(LOC.uRimColor, [0.95,0.96,0.88]);
  gl.uniform1f(LOC.uRimStrength, 0.30);
  gl.uniform1f(LOC.uFogStart, 54.0);
  gl.uniform1f(LOC.uFogEnd, 139.0);
  gl.uniform1f(LOC.uTime, 0.0);

  // Lightweight gradient sky backdrop with optional animated aurora waves
  const SKY_VS = `attribute vec2 aSkyPos; varying vec2 vUV; void main(){ vUV = aSkyPos * 0.5 + 0.5; gl_Position = vec4(aSkyPos, 0.9999, 1.0); }`;
  const SKY_FS = `precision mediump float; varying vec2 vUV; uniform vec3 uZenith, uHorizon, uSkyFog; uniform float uTime, uAurora, uYaw; void main(){ float y = clamp(vUV.y, 0.0, 1.0); vec3 col = y < 0.42 ? mix(uSkyFog, uHorizon, smoothstep(0.0, 0.42, y)) : mix(uHorizon, uZenith, smoothstep(0.38, 1.0, y)); if (uAurora > 0.01) { float x = vUV.x + uYaw * 0.16; float w1 = sin(x * 7.0 + uTime * 0.45) * 0.08 + cos(x * 13.0 - uTime * 0.28) * 0.04; float band = exp(-pow((y - 0.72 - w1) * 7.5, 2.0)); float band2 = exp(-pow((y - 0.62 + w1 * 0.8) * 9.0, 2.0)); vec3 aCol = mix(vec3(0.18, 0.98, 0.78), vec3(0.56, 0.42, 1.0), 0.5 + 0.5 * sin(x * 5.0 + uTime * 0.32)); col += aCol * (band * 0.38 + band2 * 0.22) * uAurora; } float sunGlow = smoothstep(0.62, 0.96, y) * 0.08; col += vec3(sunGlow); gl_FragColor = vec4(col, 1.0); }`;
  const skyProg = gl.createProgram(); gl.attachShader(skyProg,sh(gl.VERTEX_SHADER,SKY_VS)); gl.attachShader(skyProg,sh(gl.FRAGMENT_SHADER,SKY_FS)); gl.linkProgram(skyProg);
  const SKY_LOC = {
    aPos: gl.getAttribLocation(skyProg,'aSkyPos'),
    uZenith: gl.getUniformLocation(skyProg,'uZenith'),
    uHorizon: gl.getUniformLocation(skyProg,'uHorizon'),
    uSkyFog: gl.getUniformLocation(skyProg,'uSkyFog'),
    uTime: gl.getUniformLocation(skyProg,'uTime'),
    uAurora: gl.getUniformLocation(skyProg,'uAurora'),
    uYaw: gl.getUniformLocation(skyProg,'uYaw')
  };
  const skyBuf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, skyBuf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 3,-1, -1,3]), gl.STATIC_DRAW);

  function up(g){const vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,g.pos,gl.STATIC_DRAW);const nb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,nb);gl.bufferData(gl.ARRAY_BUFFER,g.norm,gl.STATIC_DRAW);const ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,g.idx,gl.STATIC_DRAW);return{vb,nb,ib,count:g.idx.length};}
  const GEO = { box:up(makeBox()), sphere:up(makeSphere(0.5)), cyl:up(makeCylinder(0.5,0.5,1)), cone:up(makeCylinder(0.001,0.5,1)), taper:up(makeCylinder(0.42,0.55,1,12)), islandCone:up(makeCylinder(1.0,0.12,1,14)), octa:up(makeOcta(0.5)), ring:up(makeRing(0.42,0.50,0.10,36)), gear:up(makeGear(0.50,0.14,12)) };
  Object.keys(GEO).forEach((k) => { GEO[k].kind = k; });
  window.__THREE_DEPTH_WRITE = true;
  const _origDepthMask = gl.depthMask.bind(gl);
  gl.depthMask = (v) => { window.__THREE_DEPTH_WRITE = Boolean(v); return _origDepthMask(v); };
  const tmpMat = Mat4.create(), childMat = Mat4.create();
  let lastGeo = null;
  function drawSkyBackdrop(zenith, horizon, fogCol, time=0, aurora=0, yaw=0) {
    gl.useProgram(skyProg);
    gl.disable(gl.DEPTH_TEST);
    gl.depthMask(false);
    gl.bindBuffer(gl.ARRAY_BUFFER, skyBuf);
    gl.enableVertexAttribArray(SKY_LOC.aPos);
    gl.vertexAttribPointer(SKY_LOC.aPos, 2, gl.FLOAT, false, 0, 0);
    gl.uniform3fv(SKY_LOC.uZenith, zenith);
    gl.uniform3fv(SKY_LOC.uHorizon, horizon);
    gl.uniform3fv(SKY_LOC.uSkyFog, fogCol);
    gl.uniform1f(SKY_LOC.uTime, time);
    gl.uniform1f(SKY_LOC.uAurora, aurora);
    gl.uniform1f(SKY_LOC.uYaw, yaw);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.depthMask(true);
    gl.enable(gl.DEPTH_TEST);
    gl.useProgram(prog);
    lastGeo = null;
  }
  function drawMesh(geo,m,col,em=[0,0,0],alpha=1){if(window.__THREE_ACTIVE&&window.__THREE_ENGINE){window.__THREE_ENGINE.pushDraw(geo.kind||'box',m,col,em,alpha,window.__THREE_DEPTH_WRITE);return;}if(geo!==lastGeo){gl.bindBuffer(gl.ARRAY_BUFFER,geo.vb);gl.enableVertexAttribArray(LOC.aPos);gl.vertexAttribPointer(LOC.aPos,3,gl.FLOAT,false,0,0);gl.bindBuffer(gl.ARRAY_BUFFER,geo.nb);gl.enableVertexAttribArray(LOC.aNorm);gl.vertexAttribPointer(LOC.aNorm,3,gl.FLOAT,false,0,0);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,geo.ib);lastGeo=geo;}gl.uniformMatrix4fv(LOC.uModel,false,m);gl.uniform3fv(LOC.uColor,col);gl.uniform3fv(LOC.uEmissive,em);gl.uniform1f(LOC.uAlpha,alpha);gl.drawElements(gl.TRIANGLES,geo.count,gl.UNSIGNED_SHORT,0);}
  function drawPart(pMat,geo,pos,rot,sc,col,em=[0,0,0],alpha=1){Mat4.fromTRS(tmpMat,pos,rot,sc);if(pMat){Mat4.multiply(childMat,pMat,tmpMat);drawMesh(geo,childMat,col,em,alpha);}else drawMesh(geo,tmpMat,col,em,alpha);}

