# SPRING LAB — Game Feel Simulator

Proyecto 4 de Ecuaciones Diferenciales: Resortes para animar.

## Ejecutar localmente
1. Descarga o clona este repositorio.
2. Abre la carpeta en Visual Studio Code.
3. Abre `index.html` en un navegador. Recomendado: la extensión **Live Server** de VS Code y luego “Open with Live Server”.

## Controles
- Haz clic o toca el escenario para elegir un nuevo destino.
- Cambia `ω` para controlar la rapidez.
- Cambia `ζ` para modificar el amortiguamiento.
- Activa/desactiva la comparación lineal.
- Usa los presets de rebote, crítico y pesado.
- Selecciona cámara, menú o barra de vida para probar valores de diseño.

## Modelo matemático
x'' + 2ζωx' + ω²(x - xf) = 0

El movimiento se integra con Runge-Kutta de cuarto orden (RK4), usando un paso fijo.
La gráfica muestra la solución analítica para x(0)=0, x'(0)=0 y destino xf.

## Publicar con GitHub Pages
En GitHub: Settings → Pages → Deploy from a branch → `main` → `/ (root)` → Save.

## Créditos y uso de IA
Proyecto académico realizado para explicar el modelo de resorte amortiguado y su aplicación al game feel. Declaren en la entrega cualquier herramienta de IA utilizada para apoyar el diseño o desarrollo, según las instrucciones de la docente.
