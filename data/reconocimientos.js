/**
 * Reconocimientos otorgados a TIB Bolivia.
 * Fuente: "Reconocimientos ._.xlsx" + fotos de cada distinción.
 *
 * Campos:
 *  - entidad:   quien otorga
 *  - titulo:    nombre de la distinción
 *  - motivo:    por qué se otorgó
 *  - fecha:     texto visible; fechaOrden (ISO) sirve para ordenar (más reciente primero)
 *  - tipo:      Medalla | Certificado | Estatuilla | combinaciones
 *  - foto:      imagen (tal cual la entregó el cliente, sin editar)
 *  - enfoque:   (opcional) acerca la vista a una zona de la foto sin modificar el archivo
 *  - provisional: (opcional) true si la foto es de reemplazo hasta recibir la definitiva
 *
 * Pendientes por confirmar con el cliente:
 *  - Cuál medalla de la FEPA es de 2025 y cuál de 2026 (asignación provisional por cinta).
 *  - Foto individual de la estatuilla de ASEMAT (hoy se enfoca la máscara en la foto de conjunto).
 *  - Mes de la medalla 2026.
 */
window.DATOS_RECONOCIMIENTOS = [
  {
    id: 'rec-senadores',
    entidad: 'Cámara de Senadores · Asamblea Legislativa Plurinacional',
    titulo: 'Reconocimiento a TIB Bolivia',
    motivo: 'Por su labor, compromiso y permanente contribución al desarrollo de la cultura, el arte, la música, la comunicación, la educación, el emprendimiento, la actividad empresarial y la gestión institucional.',
    fecha: '17 de noviembre de 2026',
    fechaOrden: '2026-11-17',
    tipo: 'Certificado',
    foto: 'img/reconocimientos/camara-senadores.webp',
    alt: 'Certificado de reconocimiento a TIB Bolivia de la Cámara de Senadores'
  },
  {
    id: 'rec-capital-cielo',
    entidad: 'Gobierno Autónomo Municipal de La Paz · Turismo de Altura',
    titulo: 'Reconocimiento Capital del Cielo',
    motivo: 'Por su aporte al desarrollo, fortalecimiento y posicionamiento turístico del Municipio de La Paz y su contribución a la construcción del Hub del Turismo de Altura. Recibido por Renzo Dario Parraga Estrada, representante de TIB Bolivia.',
    fecha: '25 de septiembre de 2026',
    fechaOrden: '2026-09-25',
    tipo: 'Estatuilla y certificado',
    foto: 'img/reconocimientos/capital-del-cielo.webp',
    alt: 'Estatuilla y certificado Reconocimiento Capital del Cielo'
  },
  {
    id: 'rec-illimani',
    entidad: 'Premios Illimani',
    titulo: 'Mejor plataforma para el desarrollo turístico de Bolivia',
    motivo: 'Distinción a TIB Bolivia — Feria Internacional de Turismo y Negocios — como la mejor plataforma para el desarrollo turístico de Bolivia.',
    fecha: '20 de agosto de 2026',
    fechaOrden: '2026-08-20',
    tipo: 'Estatuilla',
    foto: 'img/reconocimientos/premio-illimani.webp',
    alt: 'Estatuilla del cóndor de los Premios Illimani'
  },
  {
    id: 'rec-asemat',
    entidad: 'Asociación de Expositores Microempresarios en Artesanías Turísticas (ASEMAT)',
    titulo: 'Reconocimiento a TIB Bolivia',
    motivo: 'Por ser el espacio donde los artesanos difunden su trabajo.',
    fecha: '19 de agosto de 2026',
    fechaOrden: '2026-08-19',
    tipo: 'Estatuilla',
    foto: 'img/reconocimientos/conjunto.webp',
    alt: 'Estatuilla de máscara tallada y pintada, reconocimiento de ASEMAT',
    enfoque: { zoom: 1.5, x: '58%', y: '42%' },
    provisional: true
  },
  {
    id: 'rec-policia',
    entidad: 'Policía Boliviana · Comando Departamental La Paz · Policía Turística',
    titulo: 'Reconocimiento a la Feria Internacional de Turismo (TIB Bolivia)',
    motivo: 'Por su valioso apoyo a la Unidad de la Policía Turística y su cooperación en favor de la seguridad del visitante nacional y extranjero. «La seguridad turística es compromiso de todos».',
    fecha: '14 de agosto de 2026',
    fechaOrden: '2026-08-14',
    tipo: 'Certificado y estatuilla',
    foto: 'img/reconocimientos/policia-turistica.webp',
    alt: 'Placa de cristal y certificado de la Policía Turística'
  },
  {
    id: 'rec-fepa-2026',
    entidad: 'Federación de Empresarios Privados de El Alto',
    titulo: 'Condecoración Empresarial',
    motivo: 'Condecoración empresarial otorgada a TIB Bolivia por la Federación de Empresarios Privados de El Alto.',
    fecha: '2026',
    fechaOrden: '2026-01-01',
    tipo: 'Medalla',
    foto: 'img/reconocimientos/medalla-fepa-2026.webp',
    alt: 'Medalla de la Condecoración Empresarial con cinta roja y verde'
  },
  {
    id: 'rec-viceministerio',
    entidad: 'Viceministerio de Turismo · Estado Plurinacional de Bolivia',
    titulo: 'Embajador de Turismo del Bicentenario',
    motivo: 'Por su significativa contribución al fortalecimiento y consolidación del turismo en Bolivia, en el marco del Año del Bicentenario y del Día Mundial del Turismo.',
    fecha: '27 de septiembre de 2025',
    fechaOrden: '2025-09-27',
    tipo: 'Certificado',
    foto: 'img/reconocimientos/embajador-bicentenario.webp',
    alt: 'Carpeta abierta con el Reconocimiento Honorífico de Embajador de Turismo del Bicentenario'
  },
  {
    id: 'rec-fepa-2025',
    entidad: 'Federación de Empresarios Privados de El Alto',
    titulo: 'Condecoración Empresarial',
    motivo: 'Condecoración empresarial otorgada a TIB Bolivia por la Federación de Empresarios Privados de El Alto.',
    fecha: 'Agosto de 2025',
    fechaOrden: '2025-08-01',
    tipo: 'Medalla',
    foto: 'img/reconocimientos/medalla-fepa-2025.webp',
    alt: 'Medalla de la Condecoración Empresarial con cinta tricolor'
  }
];

/** Foto de conjunto: se muestra mientras no se pasa el cursor por ningún reconocimiento. */
window.FOTO_CONJUNTO_RECONOCIMIENTOS = {
  src: 'img/reconocimientos/conjunto.webp',
  alt: 'Conjunto de reconocimientos recibidos por TIB Bolivia'
};
