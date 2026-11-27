// Canvas projection of the same orthographic Three.js meshes on WebGL-free browsers.
class PaperCanvasRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.shadowMap = {};
    this.capabilities = { getMaxAnisotropy: () => 1 };
    this.cache = new WeakMap();
    this.stamps=new WeakMap();
    this.version = 0;
  }
  setPixelRatio() {}
  setSize(w, h) {
    const scale=Math.min(1,900/w,760/h);
    this.canvas.width = Math.max(1,Math.round(w*scale));
    this.canvas.height = Math.max(1,Math.round(h*scale));
    this.version++;
  }
  render(scene, cam) {
    const c = this.ctx,
      w = this.canvas.width,
      h = this.canvas.height;
    scene.updateMatrixWorld();
    cam.updateMatrixWorld();
    this.angle=[Math.round(book.rotation.y*10),Math.round(pitch*(1-.52*backgroundView.blend)*9)].join("/");
    let vp = new THREE.Matrix4().multiplyMatrices(
        cam.projectionMatrix,
        cam.matrixWorldInverse,
      ),
      tris = [];
    c.clearRect(0,0,w,h);
    const base="#"+table.material.color.getHexString(),veil=c.createLinearGradient(0,h*.34,0,h*.56);
    veil.addColorStop(0,base+"00");veil.addColorStop(1,base);c.fillStyle=veil;
    c.fillRect(0, 0, w, h);
    if(backgroundView.blend>.002){const pal=environmentPalettes[Math.round(position)],gradient=c.createLinearGradient(0,0,0,h*.88);gradient.addColorStop(0,pal[0]+"00");gradient.addColorStop(.44,pal[0]+"00");gradient.addColorStop(.7,pal[1]);gradient.addColorStop(1,pal[1]);c.save();c.globalAlpha=backgroundView.blend;c.fillStyle=gradient;c.fillRect(0,0,w,h);c.restore();}
    let cx = w * 0.5,
      cy = h * 0.68;
    c.save();
    c.globalAlpha=1-backgroundView.blend;
    c.translate(cx, cy);
    c.scale(1, 0.27);
    let shade = c.createRadialGradient(0, 0, w * 0.25, 0, 0, w * 0.51);
    shade.addColorStop(0, "#0d201f9e");
    shade.addColorStop(1, "#0d201f00");
    c.fillStyle = shade;
    c.fillRect(-w, -w, w * 2, w * 2);
    c.restore();
    scene.traverseVisible((o) => {
      if (!o.isMesh || o === table) return;
      // Rasterize each rigid, merged cutout once at reading resolution.
      // Its hinge still moves every frame; only its painted interior is reused.
      const isStamp=(o.material===paper || o.userData.blockPrint) && o.parent!==book;
      let pose=o.matrixWorld;
      if(isStamp){
        const saved=this.stamps.get(o);
        if(saved?.version===this.version && saved.angle===this.angle){tris.push(this.placeStamp(saved,pose,vp,w,h));return;}
        let unit=o.parent;
        while(unit && unit.userData.baseX===undefined)unit=unit.parent;
        if(unit){
          const neutral=book.matrixWorld.clone().multiply(new THREE.Matrix4().makeTranslation(unit.userData.baseX,Y+.05,unit.position.z));
          pose=neutral.multiply(unit.matrixWorld.clone().invert()).multiply(o.matrixWorld);
        }
      }
      let g = o.geometry,
        M = pose,
        mat = o.material,
        tex = mat.map,
        im = tex?.image,
        stamp =
          Array.from(M.elements).join(",") +
          "|" +
          this.version +
          "|" +
          g.attributes.position.version +
          "|" +
          mat.uuid +
          "|" +
          (im?.width || 0) +
          "|" +
          (tex?.uuid || "");
      stamp+="|"+vp.elements.join(",");
      let old = this.cache.get(o);
      if (old?.stamp === stamp) {
        tris.push(...old.tris);
        return;
      }
      let m = new THREE.Matrix4().multiplyMatrices(vp, M).elements,
        world = M.elements,
        nm = new THREE.Matrix3().getNormalMatrix(M).elements,
        pa = g.attributes.position,
        uv = g.attributes.uv,
        col = g.attributes.color,
        norm = g.attributes.normal,
        idx = g.index,
        verts = [],
        faces = [];
      for (let i = 0; i < pa.count; i++) {
        let x = pa.getX(i),
          y = pa.getY(i),
          z = pa.getZ(i);
        const invW = 1 / (m[3] * x + m[7] * y + m[11] * z + m[15]);
        verts.push([
          ((1 + (m[0] * x + m[4] * y + m[8] * z + m[12]) * invW) * w) / 2,
          ((1 - (m[1] * x + m[5] * y + m[9] * z + m[13]) * invW) * h) / 2,
          (m[2] * x + m[6] * y + m[10] * z + m[14]) * invW,
        ]);
      }
      let count = idx ? idx.count : pa.count;
      for (let k = 0; k < count; k += 3) {
        let ia = idx ? idx.getX(k) : k,
          ib = idx ? idx.getX(k + 1) : k + 1,
          ic = idx ? idx.getX(k + 2) : k + 2,
          A = verts[ia],
          B = verts[ib],
          C = verts[ic],
          cross = (B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0]);
        if (
          Math.abs(cross) < 0.06 ||
          (mat.side === THREE.FrontSide && cross > 0) ||
          (mat.side === THREE.BackSide && cross < 0)
        )
          continue;
        let level =
          o.parent === book
            ? o === left || o === right
              ? 1
              : o === curl || o === back
                ? 3
                : 0
            : 2;
        if(o.userData.backdrop)level=1.5;
        if (o.userData.cardOrder) level = 2.1 + o.userData.cardOrder * 0.001;
        let face = { A, B, C, level, z: (A[2] + B[2] + C[2]) / 3 };
        if (im?.width && uv && !o.userData.blockPrint) {
          let pts = [ia, ib, ic].map((i) => [
            uv.getX(i) * im.width,
            (1 - uv.getY(i)) * im.height,
          ]);
          face.im = im;
          face.src = pts;
        } else {
          let nx = norm.getX(ia),
            ny = norm.getY(ia),
            nz = norm.getZ(ia),
            xx = nm[0] * nx + nm[3] * ny + nm[6] * nz,
            yy = nm[1] * nx + nm[4] * ny + nm[7] * nz,
            zz = nm[2] * nx + nm[5] * ny + nm[8] * nz,
            l = Math.hypot(xx, yy, zz) || 1,
            light =
              0.7 +
              0.34 * Math.max(0, (-xx * 0.44 + yy * 0.75 + zz * 0.49) / l);
          let color = col
            ? new THREE.Color().fromBufferAttribute(col, ia)
            : mat.color;
          face.color = "#" + color.clone().multiplyScalar(light).getHexString();
        }
        faces.push(face);
      }
      if(isStamp&&faces.length){
        let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity,z=0;
        for(const f of faces){for(const p of [f.A,f.B,f.C]){x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1]);}z+=f.z;}
        x0=Math.floor(x0)-1;y0=Math.floor(y0)-1;
        const tile=document.createElement("canvas");tile.width=Math.max(1,Math.ceil(x1)-x0+2);tile.height=Math.max(1,Math.ceil(y1)-y0+2);
        this.rasterCutout(tile,faces,x0,y0);
        if(o.userData.blockPrint && im?.width){const ink=tile.getContext("2d");ink.globalCompositeOperation="source-atop";ink.globalAlpha=.11;ink.fillStyle=ink.createPattern(im,"repeat");ink.fillRect(0,0,tile.width,tile.height);}
        const matrix=vp.clone().multiply(pose);const inv=matrix.clone().invert();
        const corners=[[x0,y0],[x0+tile.width,y0],[x0,y0+tile.height]].map(([x,y])=>new THREE.Vector3(2*x/w-1,1-2*y/h,z/faces.length).applyMatrix4(inv));
        const saved={tile,corners,level:o.userData.groundTile?1.25:2,version:this.version,angle:this.angle};this.stamps.set(o,saved);tris.push(this.placeStamp(saved,o.matrixWorld,vp,w,h));return;
      }
      this.cache.set(o, { stamp, tris: faces });
      tris.push(...faces);
    });
    this.paint(c,tris);
  }
  // A merged paper model often has a long wall behind many small details.
  // Resolve occlusion per pixel once, then reuse the transparent raster at its hinge.
  rasterCutout(tile,faces,left,top) {
    const w=tile.width,h=tile.height,ctx=tile.getContext("2d");
    const bitmap=ctx.createImageData(w,h),pixels=new Uint32Array(bitmap.data.buffer);
    const depth=new Float32Array(w*h);depth.fill(Infinity);
    for(const {A,B,C,color} of faces){
      const x0=A[0]-left,y0=A[1]-top,dx1=B[0]-A[0],dy1=B[1]-A[1],dx2=C[0]-A[0],dy2=C[1]-A[1];
      const area=dx1*dy2-dy1*dx2;if(Math.abs(area)<.025)continue;
      const inv=1/area,z1=B[2]-A[2],z2=C[2]-A[2],rgb=parseInt(color.slice(1),16);
      const rgba=(0xff000000|((rgb&255)<<16)|(rgb&65280)|(rgb>>>16))>>>0;
      const minX=Math.max(0,Math.floor(Math.min(x0,x0+dx1,x0+dx2))),maxX=Math.min(w-1,Math.ceil(Math.max(x0,x0+dx1,x0+dx2)));
      const minY=Math.max(0,Math.floor(Math.min(y0,y0+dy1,y0+dy2))),maxY=Math.min(h-1,Math.ceil(Math.max(y0,y0+dy1,y0+dy2)));
      for(let y=minY;y<=maxY;y++){let yy=y+.5-y0;
        for(let x=minX;x<=maxX;x++){let xx=x+.5-x0,b=(xx*dy2-yy*dx2)*inv,d=(yy*dx1-xx*dy1)*inv;
          if(b<-.001||d<-.001||b+d>1.001)continue;
          const z=A[2]+b*z1+d*z2,index=y*w+x;
          if(z<=depth[index]){depth[index]=z;pixels[index]=rgba}
        }
      }
    }
    ctx.putImageData(bitmap,0,0);
  }
  placeStamp(saved,pose,vp,w,h){
    const matrix=vp.clone().multiply(pose);
    const points=saved.corners.map(v=>{const p=v.clone().applyMatrix4(matrix);return [(p.x+1)*w*.5,(1-p.y)*h*.5,p.z]});
    return {tile:saved.tile,points,level:saved.level,z:points.reduce((v,p)=>v+p[2],0)/3};
  }
  paint(c,tris){
    tris.sort((a, b) => a.level - b.level || b.z - a.z);
    for (let f of tris) {
      if(f.tile){const [a,b,d]=f.points,t=f.tile;c.save();c.transform((b[0]-a[0])/t.width,(b[1]-a[1])/t.width,(d[0]-a[0])/t.height,(d[1]-a[1])/t.height,a[0],a[1]);c.drawImage(t,0,0);c.restore();continue}
      let { A, B, C } = f;
      c.beginPath();
      c.moveTo(A[0], A[1]);
      c.lineTo(B[0], B[1]);
      c.lineTo(C[0], C[1]);
      c.closePath();
      if (!f.im) {
        c.fillStyle = c.strokeStyle = f.color;
        c.fill();
        c.lineWidth = 0.5;
        c.stroke();
        continue;
      }
      let [u, v, q] = f.src,
        ux = v[0] - u[0],
        uy = v[1] - u[1],
        vx = q[0] - u[0],
        vy = q[1] - u[1],
        det = ux * vy - uy * vx;
      if (Math.abs(det) < 0.0001) continue;
      let ax = B[0] - A[0],
        ay = B[1] - A[1],
        bx = C[0] - A[0],
        by = C[1] - A[1],
        a = (ax * vy - bx * uy) / det,
        b = (ay * vy - by * uy) / det,
        cc = (bx * ux - ax * vx) / det,
        d = (by * ux - ay * vx) / det;
      c.save();
      c.clip();
      c.transform(
        a,
        b,
        cc,
        d,
        A[0] - a * u[0] - cc * u[1],
        A[1] - b * u[0] - d * u[1],
      );
      // Sample just the UV patch. A turning strip needs only a sliver of the map.
      const x=Math.max(0,Math.floor(Math.min(u[0],v[0],q[0]))-1),y=Math.max(0,Math.floor(Math.min(u[1],v[1],q[1]))-1);
      const width=Math.min(f.im.width,Math.ceil(Math.max(u[0],v[0],q[0]))+1)-x,height=Math.min(f.im.height,Math.ceil(Math.max(u[1],v[1],q[1]))+1)-y;
      if(width>0&&height>0)c.drawImage(f.im,x,y,width,height,x,y,width,height);
      c.restore();
    }
  }
}
