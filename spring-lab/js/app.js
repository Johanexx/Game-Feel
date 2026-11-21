(() => {
  const $=id=>document.getElementById(id);
  const omega=$("omega"),zeta=$("zeta");
  SpringPlayground.init();
  function updateParams(){
    SpringPlayground.omega=Number(omega.value);SpringPlayground.zeta=Number(zeta.value);
    $("omegaOut").textContent=Number(omega.value).toFixed(1);$("zetaOut").textContent=Number(zeta.value).toFixed(2);
    const z=Number(zeta.value);
    let name,desc,icon;
    if(z<1-1e-6){name="Subamortiguado";desc="Oscila y puede sobrepasar el destino.";icon="≈";}
    else if(Math.abs(z-1)<1e-6){name="Amortiguamiento crítico";desc="Llega sin oscilar y con respuesta rápida.";icon="◎";}
    else{name="Sobreamortiguado";desc="No rebota; la respuesta es más lenta.";icon="⌁";}
    $("regimeName").textContent=name;$("regimeDesc").textContent=desc;$("regimeCard").querySelector(".regime-icon").textContent=icon;
    document.querySelectorAll(".preset").forEach(b=>b.classList.toggle("active",Math.abs(Number(b.dataset.zeta)-z)<.001));
    SpringGraph.draw($("graph"),Number(omega.value),z,SpringPlayground.target,SpringPlayground.elapsed);
  }
  omega.addEventListener("input",updateParams);zeta.addEventListener("input",updateParams);
  $("compareToggle").addEventListener("change",e=>{SpringPlayground.compare=e.target.checked;});
  $("resetBtn").addEventListener("click",()=>SpringPlayground.reset());
  document.querySelectorAll(".preset").forEach(b=>b.addEventListener("click",()=>{zeta.value=b.dataset.zeta;updateParams();}));
  const apps={
    camera:{z:1,text:"Una cámara necesita perseguir al personaje sin rebotar demasiado para evitar una sensación incómoda."},
    menu:{z:.5,text:"Un menú o botón puede tener un pequeño rebote para sentirse responsivo y agradable."},
    health:{z:2,text:"Una barra de vida puede moverse con más peso y sin rebotar, para comunicar un cambio claro."}
  };
  document.querySelectorAll(".application").forEach(b=>b.addEventListener("click",()=>{
    document.querySelectorAll(".application").forEach(x=>x.classList.remove("active"));b.classList.add("active");
    const a=apps[b.dataset.app];zeta.value=a.z; $("appExplanation").textContent=a.text;updateParams();
  }));
  // Redraw graph smoothly at display refresh rate; it shows the analytical curve.
  function graphLoop(){SpringGraph.draw($("graph"),Number(omega.value),Number(zeta.value),SpringPlayground.target,SpringPlayground.elapsed);requestAnimationFrame(graphLoop);}
  updateParams();requestAnimationFrame(graphLoop);
})();
