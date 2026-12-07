/**
 * Tema visual - Guía Internacional de Turismo
 * Paleta azul (acero, cielo y turquesa) a juego con los iconos de rubros, y tipografía con carácter.
 * Incluir justo después del script de Tailwind CDN:
 *   <script src="js/tema.js"></script>
 * Sobrescribe las escalas "red", "amber" y "emerald" de Tailwind (se conservan los
 * nombres para no tocar cada página): todas las clases red-*, amber-* y emerald-*
 * del proyecto usan esta paleta. La franja de la bandera del header usa hex fijos.
 */
(function () {
  if (typeof tailwind === "undefined") return;

  tailwind.config = {
    theme: {
      extend: {
        colors: {
          // Azul acero (color principal, el de los iconos de rubros). Ocupa la escala "red".
          red: {
            50: "#EEF5F9", 100: "#D6E6F0", 200: "#B0CEE1", 300: "#84B0CC", 400: "#5A8DB0",
            500: "#3F7499", 600: "#2E5C7C", 700: "#254B66", 800: "#1D3B51", 900: "#162D3E", 950: "#0B1822"
          },
          // Azul cielo (acento claro). Ocupa la escala "amber".
          amber: {
            50: "#F0F8FC", 100: "#DCEEF8", 200: "#BDE0F2", 300: "#96CEEA", 400: "#6FBBE0",
            500: "#4AA3CF", 600: "#2F86B3", 700: "#246A8F", 800: "#1C5373", 900: "#153F57", 950: "#0A2230"
          },
          // Turquesa petróleo (acento de apoyo). Ocupa la escala "emerald".
          emerald: {
            50: "#EDF8F8", 100: "#D3EFEF", 200: "#A8DFDF", 300: "#74CBCB", 400: "#3FB1B3",
            500: "#1F9AA0", 600: "#1A7F89", 700: "#166772", 800: "#12515B", 900: "#0E3E46", 950: "#072328"
          }
        },
        fontFamily: {
          display: ["Bricolage Grotesque", "system-ui", "sans-serif"]
        }
      }
    }
  };

  var estilo = document.createElement("style");
  estilo.id = "tema-tipografia";
  estilo.textContent =
    "body{font-family:'Nunito',system-ui,sans-serif}" +
    "h1,h2,h3{font-family:'Bricolage Grotesque',system-ui,sans-serif;letter-spacing:-0.015em}";
  document.head.appendChild(estilo);
})();
