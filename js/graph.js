window.SpringGraph = {
  draw(canvas, omega, zeta, target, elapsed) {
    const ctx = canvas.getContext("2d");
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.round(rect.width*dpr));
    canvas.height = Math.max(1, Math.round(rect.height*dpr));
    ctx.setTransform(dpr,0,0,dpr,0,0);
    const w=rect.width,h=rect.height;
    ctx.clearRect(0,0,w,h);
    const left=35,right=12,top=12,bottom=27;
    const gw=w-left-right, gh=h-top-bottom;
    const tMax=3.2, yMin=-0.2, yMax=1.5;
    const X=t=>left+(t/tMax)*gw;
    const Y=y=>top+(yMax-y)/(yMax-yMin)*gh;
    ctx.font="10px monospace";ctx.fillStyle="#71819b";ctx.strokeStyle="#243149";ctx.lineWidth=1;
    for(let y=0;y<=1.5+1e-6;y+=0.5){
      ctx.beginPath();ctx.moveTo(left,Y(y));ctx.lineTo(w-right,Y(y));ctx.stroke();
      ctx.fillText(y.toFixed(1),4,Y(y)+3);
    }
    for(let t=0;t<=3.2+1e-6;t+=0.8){
      ctx.beginPath();ctx.moveTo(X(t),top);ctx.lineTo(X(t),h-bottom);ctx.stroke();
      ctx.fillText(t.toFixed(1),X(t)-9,h-8);
    }
    // destino
    ctx.strokeStyle="#fbbf24";ctx.setLineDash([5,5]);ctx.beginPath();ctx.moveTo(left,Y(target));ctx.lineTo(w-right,Y(target));ctx.stroke();ctx.setLineDash([]);
    // curva analítica
    ctx.strokeStyle="#67e8f9";ctx.lineWidth=2.5;ctx.beginPath();
    for(let i=0;i<=240;i++){const t=tMax*i/240;const x=SpringMath.exact(t,omega,zeta,target,0,0);if(i===0)ctx.moveTo(X(t),Y(x));else ctx.lineTo(X(t),Y(x));}
    ctx.stroke();
    // marcador de tiempo transcurrido
    const marker=Math.min(elapsed,tMax);
    ctx.strokeStyle="#a78bfa";ctx.setLineDash([3,4]);ctx.beginPath();ctx.moveTo(X(marker),top);ctx.lineTo(X(marker),h-bottom);ctx.stroke();ctx.setLineDash([]);
    ctx.fillStyle="#a78bfa";ctx.beginPath();ctx.arc(X(marker),Y(SpringMath.exact(marker,omega,zeta,target,0,0)),4,0,Math.PI*2);ctx.fill();
    ctx.fillStyle="#8b9ab4";ctx.font="9px monospace";ctx.fillText("t [s]",w-31,h-8);
  }
};
