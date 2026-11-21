window.SpringPlayground = {
  init() {
    this.canvas=document.getElementById("stage");this.ctx=this.canvas.getContext("2d");
    this.state=[0,0];this.linear=0;this.target=.8;this.elapsed=0;this.last=0;this.acc=0;this.omega=8;this.zeta=.5;this.compare=true;
    this.resize();window.addEventListener("resize",()=>this.resize());
    this.canvas.addEventListener("pointerdown",e=>this.setTarget(e));
    this.loop=this.loop.bind(this);requestAnimationFrame(this.loop);
  },
  resize(){const r=this.canvas.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);this.canvas.width=Math.max(1,Math.round(r.width*d));this.canvas.height=Math.max(1,Math.round(r.height*d));this.draw();},
  setTarget(e){const r=this.canvas.getBoundingClientRect();this.target=Math.max(.05,Math.min(.95,(e.clientX-r.left)/r.width));this.elapsed=0;},
  reset(){this.state=[0,0];this.linear=0;this.elapsed=0;},
  loop(now){if(!this.last)this.last=now;let dt=Math.min((now-this.last)/1000,.05);this.last=now;this.acc+=dt;
    const step=1/240;while(this.acc>=step){this.state=SpringMath.rk4(this.state,step,this.omega,this.zeta,this.target);this.linear+=(this.target-this.linear)*Math.min(1,step*8);this.acc-=step;}
    this.elapsed+=dt;this.draw();requestAnimationFrame(this.loop);
  },
  draw(){
    if(!this.canvas.width)return;
    const ctx=this.ctx,r=this.canvas.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2),w=r.width,h=r.height;
    ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,w,h);
    // grid
    ctx.strokeStyle="#1b2940";ctx.lineWidth=1;
    for(let x=0;x<w;x+=28){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,h);ctx.stroke();}
    for(let y=0;y<h;y+=28){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke();}
    const cy=h*.48, sx=28, ex=w-28, px=x=>sx+x*(ex-sx);
    // target
    ctx.strokeStyle="#fbbf24";ctx.setLineDash([5,5]);ctx.beginPath();ctx.moveTo(px(this.target),22);ctx.lineTo(px(this.target),h-35);ctx.stroke();ctx.setLineDash([]);
    ctx.fillStyle="#fbbf24";ctx.font="10px monospace";ctx.textAlign="center";ctx.fillText("DESTINO",px(this.target),16);
    // spring zigzag from anchor to object
    const drawSpring=(x,color,rad,label)=>{
      const end=px(x),start=sx,coilStart=start+18,coilEnd=end-rad-7,segments=16;
      ctx.strokeStyle=color;ctx.lineWidth=2.3;ctx.beginPath();ctx.moveTo(start,cy);ctx.lineTo(coilStart,cy);
      for(let i=0;i<=segments;i++){const xx=coilStart+(coilEnd-coilStart)*i/segments;const yy=cy+(i===0||i===segments?0:(i%2?1:-1)*10);ctx.lineTo(xx,yy);}
      ctx.lineTo(end-rad,cy);ctx.stroke();
      ctx.shadowColor=color;ctx.shadowBlur=18;ctx.fillStyle=color;ctx.beginPath();ctx.arc(end,cy,rad,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;
      ctx.fillStyle="#09101d";ctx.font="bold 11px monospace";ctx.textAlign="center";ctx.fillText(label,end,cy+4);
    };
    ctx.fillStyle="#53647f";ctx.fillRect(sx-5,cy-32,8,64);
    drawSpring(this.state[0],"#67e8f9",12,"S");
    if(this.compare){drawSpring(this.linear,"#a78bfa",9,"L");}
    // ground
    ctx.strokeStyle="#33415a";ctx.beginPath();ctx.moveTo(12,h-34);ctx.lineTo(w-12,h-34);ctx.stroke();
    document.getElementById("positionValue").textContent=this.state[0].toFixed(2);
    document.getElementById("velocityValue").textContent=this.state[1].toFixed(2);
    document.getElementById("targetValue").textContent=this.target.toFixed(2);
  }
};
