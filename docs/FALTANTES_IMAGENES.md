# Faltantes de logos e imágenes — Guía Internacional de Turismo

Generado el 2026-12-08. Se compararon: el catálogo (`data/*.js`, cargado del Excel `Guia-2`), la carpeta `Desktop/img_guia` (Logos-Sponsor y TIB-img-paisajes), `Documents/tib-bolivia-web/contenido` y las imágenes ya usadas en el proyecto (`img/`).

## 1. Logos que SOLICITAR (el rubro muestra el logo genérico de la guía)

Ninguno de estos tiene imagen en ninguna de las carpetas revisadas. Pedir logo en alta (PNG con fondo transparente o SVG).

### Agencias / Operadores (22)
- [ ] FUTURISMO GROUP AND TRAVEL
- [ ] RAHIMA - SRZ
- [ ] SHAKE TO WIN
- [ ] KOMUNA
- [ ] ARGENTUR
- [ ] SAJAMA EXPEDICIONES UYUNI
- [ ] EXPEDICIONES SAJAMA
- [ ] EVOLUTION ADVENTURE TRAVEL
- [ ] ETERNIPHAT INTEGRALES S.R.L.
- [ ] Agencia de viajes y turismo Cerro de Plata
- [ ] ENINREINA AGENCIA DE VIAJES Y TURISMO S.R.L.
- [ ] Disfruta Bolivia
- [ ] OPERADORA TURISTICA YOTAU
- [ ] BOLIVIA SPECIALIST
- [ ] ELEVATE TRAVEL
- [ ] MISIONAL TOURS
- [ ] Barracuda Biking
- [ ] Miramar Tours Bolivia
- [ ] AM Travel Bolivia
- [ ] Kimza Travel Tour Operador Bolivia
- [ ] AMARU TOURS EIRL
- [ ] Bolivia tour

### Hoteles y hospedajes (9)
- [ ] KALLUCHI ECOLODGE
- [ ] DOS RIOS CAMPING
- [ ] CABAÑITAS TARAPAYA
- [ ] Hostal Sajama
- [ ] COMPLEJO HOTELERO YOTAU SRZ
- [ ] Hotel del Valle Azapa
- [ ] HOTEL BY ARMONIA SANTA CRUZ
- [ ] HOTEL KACHI DE UYUNI
- [ ] HOTEL HUALIMEI

### Transporte (1)
- [ ] RED ANDINA TRAVEL - TODO TURISMO

### Instituciones y municipios (5)
- [ ] MUNICIPIO DE CARANAVI (escudo o bandera)
- [ ] ASETUR TARIJA
- [ ] Gobierno Autónomo Municipal de Tiquipaya / Unidad de Turismo
- [ ] Museo Etnográfico Chaupi Molino
- [ ] Asociación de Líneas Aéreas de Bolivia (ALA Bolivia)

### Gastronomía (2)
- [ ] Azahar Cafés de Origen
- [ ] TA CHINGONA

**Total: 39 logos por solicitar.**

### Embajadas (3)
Hoy muestran solo una bandera (`img/banderas/`). Si se quiere un logo oficial o escudo de cada embajada, solicitarlo: Embajada de México, Embajada de Costa Rica, Embajada de Japón (HIS).

## 2. Logos que YA se completaron con imágenes existentes

| Entrada | Logo asignado |
|---|---|
| CANOTUR (inst-14) | `img/empresas/canotur.webp` |
| ABATUR (inst-15) | `img/empresas/abatur-dia-136.webp` |
| GUIASTUR (inst-16) | `img/empresas/guiastur.webp` |
| VIKINGA PASTELERIA (gas-04) | `img/empresas/vikingacafe-sin-fondo.webp` (el carrusel lo llama «Viking Fika»; **confirmar que es la misma marca**) |

## 3. Socios fundadores (index)

Se reemplazó el texto por logos (fuente: `Documents/tib-bolivia-web/contenido/TIB-Logos`): SCATUR, AGB, Black Bulls (ya existía), DOMOS Titicaca y TIB Bolivia. El rótulo «TIP» pasó a ser el logo de **TIB Bolivia** (Feria Internacional TIB Bolivia).

## 4. Logos en la carpeta que el sitio no usa en ningún rubro

Están en el carrusel de empresas del index pero no son entradas del catálogo. Si se quiere que aparezcan en un rubro, hay que pedir sus datos (contacto, descripción, web, redes): Hotel Estelar del Titicaca, Hotel Las Brisas, Hotel Panamerican, Las Torres Mall, ACESTUR, ACTUAL, Avialine Turismo, Bolivia Travel Channel (BTC-GO), Contame, Fest Eventos, Medláser, El Preste, Whats Perú, Mamani Mamani, Navtur, Pesoa Models, Red Travel Bolivia, Turismo Relámpago, Revista Emprende, Revista Óptima, Sociedad Orquestal y Coral, Yape, Unifranz, Universidad Católica Boliviana, Mesa Ejecutiva de Turismo, Cámara Hotelera de La Paz, Marca Ciudad, GAMLP, Viceministerio.

Variantes sin usar en `Desktop/img_guia`: `logo emprende blanco.png`, `logo emprende negro.png`, `ESCUDO INSTITUCIONAL EN LETRA DORADA_extend.jpg`.

## 5. Fotos de paisajes

En `Desktop/img_guia/TIB-img-paisajes` hay 3 fotos que el sitio aún no usa: `fransoopatrick-lake-3669992.webp`, `jovanel-bolivia-2533226.webp` y `paisaje_vertical para formatos especiales.webp`. Sobran fotos, no faltan. El proyecto tiene `altiplano` y `lago-titicaca`, que no están en esa carpeta (vienen de otra fuente).

## 6. Datos que faltan en el catálogo (para quien busque información)

Contacto, correo, web o dirección vacíos en entradas con importancia práctica:

- FUTURISMO GROUP AND TRAVEL: email y dirección
- Kimza Travel: dirección
- Embajada de México y Embajada de Japón: email y descripción
- Embajada de Costa Rica: web
- Viceministerio de Turismo: contacto y dirección
- Municipio de Caranavi: email, web y dirección
- Municipio de Sorata: email y dirección
- Municipio de Coripata: email, web y dirección
- ASETUR Tarija: email y web
- CANOTUR: contacto y web
- ABATUR: web y dirección
- GUIASTUR: email, web y dirección
- ALA Bolivia: contacto y web
- Vikinga Pastelería: email, web y dirección
- Ta Chingona: email y web

Las redes sociales (Facebook/Instagram) y webs faltantes son opcionales y están vacías en la mayoría de las entradas.

## 7. Diferencias Excel vs. catálogo

- El catálogo del sitio está más completo que `Guia-2 (3).xlsx`: agrega CANOTUR, ABATUR, GUIASTUR, ALA Bolivia, Ta Chingona, Vikinga Pastelería y Hotel Hualimei, que no están en el Excel.
- El Excel tiene «SAJAMA EXPEDICIONES» (agencias, fila 10) que el sitio no incluye (parece duplicada de Expediciones Sajama / Sajama Uyuni).
- La columna `logo` del Excel está vacía en todas las filas; los logos se manejan solo en `data/*.js`.
