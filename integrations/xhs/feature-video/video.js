/* GameVado offline MP4 writer: ISO BMFF + an AVC Baseline I_PCM frame per sample.
   Fixed-size, bounded result reels; no WASM, media recording, codecs, network, or browser file API. */
'use strict';
(function(root){
  const text=s=>Uint8Array.from(s.split('').map(c=>c.charCodeAt(0)));
  const raw=(...values)=>Uint8Array.of(...values);
  const n16=v=>raw(v>>>8,v);
  const n32=v=>raw(v>>>24,v>>>16,v>>>8,v);
  const zeros=n=>new Uint8Array(n);
  function join(...parts){
    let at=0;
    const out=new Uint8Array(parts.reduce((n,p)=>n+p.length,0));
    for(const p of parts){out.set(p,at);at+=p.length;}
    return out;
  }
  const box=(name,...parts)=>join(n32(8+parts.reduce((n,p)=>n+p.length,0)),text(name),...parts);
  const full=(name,flags,...parts)=>box(name,n32(flags),...parts);
  const matrix=join(n32(65536),zeros(12),n32(65536),zeros(12),n32(0x40000000));
  class Bits {
    constructor(){this.o=[];this.byte=0;this.shift=7;}
    b(v){this.byte|=(v&1)<<this.shift;if(--this.shift<0){this.o.push(this.byte);this.byte=0;this.shift=7;}}
    u(v,n){for(let a=n-1;a>=0;a--)this.b(v>>>a);}
    ue(v){let n=0;for(let j=v+1;j>1;j>>>=1)n++;this.u(0,n);this.u(v+1,n+1);}
    se(v){this.ue(v>0?2*v-1:-2*v);}
    align(){while(this.shift!==7)this.b(0);}
    finish(){this.b(1);this.align();return Uint8Array.from(this.o);}
  }
  // Escape sequences around NAL headers; PCM payload always uses limited-range 16..240.
  function escapeRbsp(body){
    let count=0, zero=0;
    for(let i=0;i<body.length;i++){
      const v=body[i];
      if(zero===2&&v<=3){count++;zero=0;}
      zero=v===0?zero+1:0;
    }
    if(!count)return body;
    const out=new Uint8Array(body.length+count);let at=0;zero=0;
    for(let i=0;i<body.length;i++){
      const v=body[i];if(zero===2&&v<=3){out[at++]=3;zero=0;}
      out[at++]=v;zero=v===0?zero+1:0;
    }
    return out;
  }
  function sequence(w,h){
    const b=new Bits();
    b.u(66,8);b.u(0xc0,8);b.u(31,8);b.ue(0); // constrained Baseline, Level 3.1
    b.ue(0);b.ue(2);b.ue(1);b.b(0); // 4-bit frame_num; POC type 2; references
    b.ue(w/16-1);b.ue(h/16-1);b.b(1);b.b(1);b.b(0);b.b(1);
    b.b(0);b.b(0);b.b(1);b.u(5,3);b.b(0);b.b(1);b.u(6,8);b.u(6,8);b.u(6,8); // BT.601 SMPTE170M
    b.b(0);b.b(0);b.b(0);b.b(0);b.b(0);b.b(0);
    return join(raw(0x67),escapeRbsp(b.finish()));
  }
  function picture(){
    const b=new Bits();b.ue(0);b.ue(0);b.b(0);b.b(0);b.ue(0);b.ue(0);b.ue(0);b.b(0);b.u(0,2);
    b.se(0);b.se(0);b.se(0);b.b(0);b.b(0);b.b(0);
    return join(raw(0x68),escapeRbsp(b.finish()));
  }
  function iFrame(rgba,w,h,index){
    const b=new Bits();b.ue(0);b.ue(2);b.ue(0);b.u(0,4);b.ue(index%2);b.b(0);b.b(0);b.se(0);
    b.ue(25);b.align();
    const hdr=escapeRbsp(Uint8Array.from(b.o));
    // Each macroblock starts with I_PCM (ue(25)=000011010) and padding (bytes 0d 00).
    const out=new Uint8Array(4+1+hdr.length+(w*h/256)*386-2+1);
    new DataView(out.buffer).setUint32(0,out.length-4);
    out[4]=0x65;out.set(hdr,5);let off=5+hdr.length;
    const stride=w*4, first=off, clamp=v=>v<16?16:v>240?240:v;
    for(let y=0;y<h;y+=16)for(let x=0;x<w;x+=16){
      if(off!==first){out[off++]=0x0d;out[off++]=0;}
      for(let row=0;row<16;row++){
        let p=(y+row)*stride+x*4;
        for(let col=0;col<16;col++,p+=4){
          out[off++]=16+((66*rgba[p]+129*rgba[p+1]+25*rgba[p+2]+128)>>8);
        }
      }
      let uOff=off,vOff=off+64;
      for(let row=0;row<16;row+=2)for(let col=0;col<16;col+=2){
        const p=(y+row)*stride+(x+col)*4,q=p+stride;
        const r=rgba[p]+rgba[p+4]+rgba[q]+rgba[q+4];
        const g=rgba[p+1]+rgba[p+5]+rgba[q+1]+rgba[q+5];
        const bl=rgba[p+2]+rgba[p+6]+rgba[q+2]+rgba[q+6];
        out[uOff++]=clamp(128+((-38*r-74*g+112*bl+512)>>10));
        out[vOff++]=clamp(128+((112*r-94*g-18*bl+512)>>10));
      }
      off+=128;
    }
    if(off!==out.length-1)throw new Error('无法生成视频帧。');
    out[off]=128;return out;
  }
  function movie(w,h,fps,frames){
    const ftyp=box('ftyp',text('isom'),n32(512),text('isomiso2avc1mp41'));
    const frameDur=1000/fps, dur=frames.length*frameDur;
    const mvhd=full('mvhd',0,zeros(8),n32(1000),n32(dur),n32(65536),n16(256),zeros(10),matrix,zeros(24),n32(2));
    const tkhd=full('tkhd',7,zeros(8),n32(1),zeros(4),n32(dur),zeros(16),matrix,n32(w<<16),n32(h<<16));
    const mdhd=full('mdhd',0,zeros(8),n32(1000),n32(dur),n16(0x55c4),n16(0)); // 'und'
    const hdlr=full('hdlr',0,zeros(4),text('vide'),zeros(12),text('GameVado Video\0'));
    const vmhd=full('vmhd',1,zeros(8));
    const dref=full('dref',0,n32(1),full('url ',1));
    const sps=sequence(w,h), pps=picture();
    const avcC=box('avcC',raw(1,sps[1],sps[2],sps[3],0xff,0xe1),n16(sps.length),sps,raw(1),n16(pps.length),pps);
    const avc1=box('avc1',zeros(6),n16(1),zeros(16),n16(w),n16(h),n32(72<<16),n32(72<<16),
      zeros(4),n16(1),zeros(32),n16(24),n16(0xffff),avcC);
    function moov(offset){
      const stbl=box('stbl',
        full('stsd',0,n32(1),avc1),
        full('stts',0,n32(1),n32(frames.length),n32(frameDur)),
        full('stsc',0,n32(1),n32(1),n32(frames.length),n32(1)),
        full('stsz',0,n32(0),n32(frames.length),...frames.map(f=>n32(f.length))),
        full('stco',0,n32(1),n32(offset))
      );
      return box('moov',mvhd,box('trak',tkhd,box('mdia',mdhd,hdlr,box('minf',vmhd,box('dinf',dref),stbl))));
    }
    const h1=moov(0), h2=moov(ftyp.length+h1.length+8);
    const size=8+frames.reduce((n,f)=>n+f.length,0);
    return join(ftyp,h2,n32(size),text('mdat'),...frames);
  }
  async function create(options){
    if(!options||typeof options.drawFrame!=='function')throw new TypeError('缺少街区视频画面。');
    // Fixed resolution and cadence keep Level 3.1 bitrate and memory conservative.
    const width=224,height=400,fps=8,frames=30,c=root.document.createElement('canvas');
    c.width=width;c.height=height;
    const ctx=c.getContext('2d',{alpha:false,willReadFrequently:true});
    if(!ctx)throw new Error('当前设备无法生成游戏视频，可改发图文笔记。');
    const aborted=()=>options.signal&&options.signal.aborted;
    const check=()=>{if(aborted()){const e=new Error('已取消生成游戏视频。');e.name='AbortError';throw e;}};
    const out=[];
    try {
      for(let i=0;i<frames;i++){
        check();
        ctx.save();
        try {ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#000';ctx.fillRect(0,0,width,height);options.drawFrame(ctx,i/(frames-1),i);}
        finally{ctx.restore();}
        out.push(iFrame(ctx.getImageData(0,0,width,height).data,width,height,i));
        if(typeof options.onProgress==='function')options.onProgress((i+1)/frames);
        if((i+1)%2===0)await new Promise(resolve=>root.setTimeout(resolve,0));
      }
      check();
      return {bytes:movie(width,height,fps,out),mime:'video/mp4',format:'mp4',width,height,duration:frames/fps};
    } finally{c.width=c.height=1;}
  }
  function toDataUri(bytes){
    if(!(bytes instanceof Uint8Array)||bytes.length<32||bytes.length>4*1024*1024||
      bytes[4]!==102||bytes[5]!==116||bytes[6]!==121||bytes[7]!==112)throw new TypeError('不是有效的视频数据。');
    const chunks=[]; // 16380 divides by three: no interior base64 padding.
    for(let i=0;i<bytes.length;i+=16380)chunks.push(root.btoa(String.fromCharCode.apply(null,bytes.subarray(i,i+16380))));
    return 'data:video/mp4;base64,'+chunks.join('');
  }
  root.GameVadoStreetVideo=Object.freeze({create,toDataUri});
})(typeof window!=='undefined'?window:global);
