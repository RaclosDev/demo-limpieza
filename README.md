# Web para una empresa de limpieza

Web de presentación de una página, pensada para el móvil. Lo publicado es una **demostración con datos, reseñas y fotos de ejemplo**.

- **Para convertirla en la web de un negocio:** [RELLENAR.md](RELLENAR.md)
- **Letra, iconos y fotos:** [LICENCIAS.md](LICENCIAS.md)

En Windows, escribe las órdenes en el **Símbolo del sistema** (`cmd`): PowerShell suele bloquear `npm`.

| Orden | Qué hace |
|---|---|
| `npm run ver` | Enseña la web con lo que haya en `datos.js` |
| `npm run ver:plantilla` | La enseña vacía, con los huecos marcados |
| `npm run ver:ejemplo` | La enseña terminada, con datos inventados |
| `npm run comprobar` | Dice qué falta y qué está mal |
| `npm run construir` | La deja lista en `salida/` |
| `npm run construir:demo` | Crea en `docs/` la demostración que se publica |
| `npm test` | Pasa las pruebas |

`datos.js` y `fotos/` son del negocio, `ejemplo/` es la demostración y `motor/` monta la página.
