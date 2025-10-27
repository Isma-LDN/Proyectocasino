document.addEventListener("DOMContentLoaded", () => {
  const canvas = document.getElementById("ruleta");
  const ctx = canvas.getContext("2d");
  const boton = document.getElementById("boton");
  const contadorEl = document.getElementById("contador");
  const radius = canvas.width / 2;
  let puntos = 100;
  let anguloActual = 0;

  const sonidoGiro = document.getElementById("audioGiro");
  const sonidoPremio = document.getElementById("audioPremio");

  const premios = [
    { texto: "+50", valor: 50, color: "#f39c12" },
    { texto: "+100", valor: 100, color: "#2980b9" },
    { texto: "-20", valor: -20, color: "#c0392b" },
    { texto: "+200", valor: 200, color: "#27ae60" },
    { texto: "+10", valor: 10, color: "#e67e22" },
    { texto: "-50", valor: -50, color: "#8e44ad" },
  ];

  const numSegmentos = premios.length;
  const angulo = (2 * Math.PI) / numSegmentos;

  function dibujarRuleta() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let i = 0; i < numSegmentos; i++) {
      const inicio = i * angulo;

      // Segmento
      ctx.beginPath();
      ctx.moveTo(radius, radius);
      ctx.arc(radius, radius, radius, inicio, inicio + angulo);
      ctx.fillStyle = premios[i].color;
      ctx.fill();

      // Texto
      ctx.save();
      ctx.translate(radius, radius);
      ctx.rotate(inicio + angulo / 2);
      ctx.textAlign = "right";
      ctx.fillStyle = "white";
      ctx.font = "bold 16px Poppins";
      ctx.fillText(premios[i].texto, radius - 20, 10);
      ctx.restore();
    }
  }

  dibujarRuleta();

  function girar() {
    boton.disabled = true;
    const giroExtra = 360 * 5 + Math.random() * 360;
    const duracion = 4000;
    const inicio = performance.now();

    sonidoGiro.currentTime = 0;
    sonidoGiro.loop = true;
    sonidoGiro.play().catch(e => console.log("Audio de giro bloqueado"));

    function animar(t) {
      const progreso = Math.min((t - inicio) / duracion, 1);
      const ease = 1 - Math.pow(1 - progreso, 3);
      const rotacion = anguloActual + giroExtra * ease;
      canvas.style.transform = `rotate(${rotacion}deg)`;

      if (progreso < 1) requestAnimationFrame(animar);
      else {
        anguloActual = rotacion % 360;
        sonidoGiro.pause();

        sonidoPremio.currentTime = 0;
        sonidoPremio.play().catch(e => console.log("Audio de premio bloqueado"));

        calcularPremio();
        boton.disabled = false;
      }
    }

    requestAnimationFrame(animar);
  }

  function calcularPremio() {
    const grados = (270 - (anguloActual % 360) + 360) % 360;
    const indice = Math.floor(grados / (360 / numSegmentos));
    const premio = premios[indice];

    puntos += premio.valor;
    contadorEl.textContent = puntos;

    alert(`🎉 Resultado: ${premio.texto}`);
    if (premio.valor >= 100) lanzarConfeti();
  }

  function lanzarConfeti() {
    for (let i = 0; i < 80; i++) {
      const confeti = document.createElement("div");
      confeti.classList.add("confeti");
      confeti.style.left = Math.random() * window.innerWidth + "px";
      confeti.style.top = "-10px";
      confeti.style.background = ["gold", "orange", "white", "red"][Math.floor(Math.random() * 4)];
      document.body.appendChild(confeti);
      setTimeout(() => confeti.remove(), 2000);
    }
  }

  boton.addEventListener("click", girar);
});
