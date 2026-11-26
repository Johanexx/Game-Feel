
(() => {
  const $ = id => document.getElementById(id);

  // ==========================================
  // NAVEGACIÓN ENTRE LAS TRES SECCIONES
  // ==========================================

  const tabs = document.querySelectorAll(".game-tab");
  const panels = document.querySelectorAll(".tab-panel");

  tabs.forEach(button => {
    button.addEventListener("click", () => {
      const selectedTab = button.dataset.tab;

      // Activar el botón seleccionado
      tabs.forEach(tab => {
        tab.classList.toggle("active", tab === button);
      });

      // Mostrar únicamente el panel correspondiente
      panels.forEach(panel => {
        panel.classList.toggle(
          "active",
          panel.id === `tab-${selectedTab}`
        );
      });

      // Redibujar las gráficas cuando se abre una sección
      if (selectedTab === "lab" && typeof SpringGraph !== "undefined") {
        requestAnimationFrame(() => {
          SpringGraph.draw(
            $("graph"),
            Number(omega.value),
            Number(zeta.value),
            SpringPlayground.target,
            SpringPlayground.elapsed
          );
        });
      }

      // Avisar a los juegos que se ha cambiado de pestaña
      window.dispatchEvent(
        new CustomEvent("springlab:tabchange", {
          detail: { tab: selectedTab }
        })
      );
    });
  });

  // ==========================================
  // CONTROLES DEL LABORATORIO ORIGINAL
  // ==========================================

  const omega = $("omega");
  const zeta = $("zeta");

  SpringPlayground.init();

  function updateParams() {
    SpringPlayground.omega = Number(omega.value);
    SpringPlayground.zeta = Number(zeta.value);

    $("omegaOut").textContent =
      Number(omega.value).toFixed(1);

    $("zetaOut").textContent =
      Number(zeta.value).toFixed(2);

    const z = Number(zeta.value);

    let name;
    let desc;
    let icon;

    if (z < 1 - 1e-6) {
      name = "Subamortiguado";
      desc = "Oscila y puede sobrepasar el destino.";
      icon = "≈";
    } else if (Math.abs(z - 1) < 1e-6) {
      name = "Amortiguamiento crítico";
      desc = "Llega sin oscilar y con respuesta rápida.";
      icon = "◎";
    } else {
      name = "Sobreamortiguado";
      desc = "No rebota; la respuesta es más lenta.";
      icon = "⌁";
    }

    $("regimeName").textContent = name;
    $("regimeDesc").textContent = desc;

    $("regimeCard")
      .querySelector(".regime-icon")
      .textContent = icon;

    document.querySelectorAll(".preset").forEach(button => {
      button.classList.toggle(
        "active",
        Math.abs(Number(button.dataset.zeta) - z) < 0.001
      );
    });

    SpringGraph.draw(
      $("graph"),
      Number(omega.value),
      z,
      SpringPlayground.target,
      SpringPlayground.elapsed
    );
  }

  omega.addEventListener("input", updateParams);
  zeta.addEventListener("input", updateParams);

  // Comparación de movimientos
  $("compareToggle").addEventListener("change", event => {
    SpringPlayground.compare = event.target.checked;
  });

  // Reiniciar laboratorio
  $("resetBtn").addEventListener("click", () => {
    SpringPlayground.reset();
  });

  // Presets de amortiguamiento
  document.querySelectorAll(".preset").forEach(button => {
    button.addEventListener("click", () => {
      zeta.value = button.dataset.zeta;
      updateParams();
    });
  });

  // ==========================================
  // APLICACIONES DEL GAME FEEL
  // ==========================================

  const apps = {
    camera: {
      z: 1,
      text: "Una cámara necesita perseguir al personaje sin rebotar demasiado para evitar una sensación incómoda."
    },

    menu: {
      z: 0.5,
      text: "Un menú o botón puede tener un pequeño rebote para sentirse responsivo y agradable."
    },

    health: {
      z: 2,
      text: "Una barra de vida puede moverse con más peso y sin rebotar, para comunicar un cambio claro."
    }
  };

  document.querySelectorAll(".application").forEach(button => {
    button.addEventListener("click", () => {
      document.querySelectorAll(".application").forEach(item => {
        item.classList.remove("active");
      });

      button.classList.add("active");

      const application = apps[button.dataset.app];

      if (!application) return;

      zeta.value = application.z;

      $("appExplanation").textContent = application.text;

      updateParams();
    });
  });

  // ==========================================
  // ACTUALIZACIÓN CONTINUA DE LA GRÁFICA
  // ==========================================

  function graphLoop() {
    SpringGraph.draw(
      $("graph"),
      Number(omega.value),
      Number(zeta.value),
      SpringPlayground.target,
      SpringPlayground.elapsed
    );

    requestAnimationFrame(graphLoop);
  }

  // Inicializar valores
  updateParams();

  // Iniciar actualización de gráfica
  requestAnimationFrame(graphLoop);

})();
