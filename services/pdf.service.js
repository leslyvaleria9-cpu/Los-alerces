const PDFDocument = require('pdfkit');
const QRCode = require('qrcode');
const env = require('../config/env');
const { formatearRut } = require('../utils/rut');

const MESES = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre'
];

const VERDE = '#1B5E20';
const AMARILLO = '#FBC02D';
const ROJO = '#D32F2F';
const GRIS = '#4A4A4A';

function formatoClp(valor) {
  return `$ ${Number(valor || 0).toLocaleString('es-CL')}`;
}

function formatoFecha(fecha) {
  const valor = new Date(fecha);
  if (Number.isNaN(valor.getTime())) return String(fecha);
  return valor.toLocaleString('es-CL', {
    timeZone: 'America/Santiago',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

async function generarComprobante(datos) {
  const {
    folio,
    rut,
    nombreSocio,
    mes,
    anio,
    monto,
    fechaPago,
    hash
  } = datos;

  const verificacionUrl = `${env.publicBaseUrl}/verificar?folio=${encodeURIComponent(folio)}&hash=${hash}`;
  const qrBuffer = await QRCode.toBuffer(
    JSON.stringify({
      club: 'Los Alerces F.C.',
      folio,
      rut,
      periodo: `${mes}/${anio}`,
      monto: Number(monto),
      hash,
      verificacion: verificacionUrl
    }),
    { type: 'png', width: 200, margin: 1, errorCorrectionLevel: 'M' }
  );

  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      size: 'A4',
      margin: 48,
      info: {
        Title: `Comprobante de cuota ${folio}`,
        Author: 'Los Alerces F.C.',
        Subject: 'Comprobante digital de pago de cuota'
      }
    });

    const chunks = [];
    doc.on('data', (chunk) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    const ancho = doc.page.width;
    const margen = 48;
    const contenido = ancho - margen * 2;

    doc.rect(0, 0, ancho, 112).fill(VERDE);
    doc.rect(0, 112, ancho, 8).fill(AMARILLO);

    doc
      .fillColor('#FFFFFF')
      .font('Helvetica-Bold')
      .fontSize(24)
      .text('CLUB LOS ALERCES F.C.', margen, 34, { width: contenido - 110 });

    doc
      .font('Helvetica')
      .fontSize(11)
      .text('Fundado en 1951 - Coronel, Región del Biobío', margen, 66)
      .text('Rama de fútbol amateur afiliada a ANFA', margen, 82);

    doc
      .save()
      .circle(ancho - margen - 34, 56, 34)
      .fill(AMARILLO)
      .restore();

    doc
      .fillColor(VERDE)
      .font('Helvetica-Bold')
      .fontSize(18)
      .text('LA', ancho - margen - 57, 47, { width: 46, align: 'center' });

    let y = 150;

    doc.fillColor(VERDE).font('Helvetica-Bold').fontSize(17)
      .text('COMPROBANTE DE PAGO DE CUOTA', margen, y, { width: contenido, align: 'center' });

    y += 34;

    doc
      .roundedRect(margen, y, contenido, 250, 8)
      .lineWidth(1)
      .strokeColor('#D9D9D9')
      .stroke();

    const filas = [
      ['Folio único', folio],
      ['Socio', `${nombreSocio || 'Socio'} (${formatearRut(rut)})`],
      ['Período pagado', `${MESES[Number(mes) - 1] || mes} ${anio}`],
      ['Monto cancelado', formatoClp(monto)],
      ['Fecha de pago', formatoFecha(fechaPago)],
      ['Estado', 'PAGADO']
    ];

    let filaY = y + 22;

    for (const [etiqueta, valor] of filas) {
      doc
        .fillColor(GRIS)
        .font('Helvetica')
        .fontSize(11)
        .text(etiqueta, margen + 24, filaY, { width: 170 });

      const esMonto = etiqueta === 'Monto cancelado';
      const esEstado = etiqueta === 'Estado';
      const color = esEstado ? VERDE : '#111111';

      doc
        .fillColor(esMonto ? VERDE : color)
        .font('Helvetica-Bold')
        .fontSize(esMonto ? 14 : 12)
        .text(String(valor), margen + 210, filaY, { width: contenido - 234 });

      filaY += 38;

      if (etiqueta !== 'Estado') {
        doc
          .moveTo(margen + 24, filaY - 12)
          .lineTo(margen + contenido - 24, filaY - 12)
          .lineWidth(0.5)
          .strokeColor('#EEEEEE')
          .stroke();
      }
    }

    y += 280;

    doc
      .fillColor(VERDE)
      .font('Helvetica-Bold')
      .fontSize(12)
      .text('Verificación digital del documento', margen, y);

    y += 20;

    doc.image(qrBuffer, margen, y, { width: 118, height: 118 });

    doc
      .fillColor(GRIS)
      .font('Helvetica')
      .fontSize(9)
      .text(
        'Escanee el código QR para validar el folio y el hash del comprobante. ' +
        'Conserve este documento como respaldo del pago de su cuota social.',
        margen + 136,
        y + 4,
        { width: contenido - 136 }
      );

    doc
      .fillColor('#111111')
      .font('Courier-Bold')
      .fontSize(8)
      .text(`SHA-256: ${hash}`, margen + 136, y + 52, { width: contenido - 136 });

    doc
      .fillColor(ROJO)
      .font('Helvetica-Bold')
      .fontSize(8)
      .text(
        'Documento generado electrónicamente. Válido sin firma manuscrita.',
        margen + 136,
        y + 82,
        { width: contenido - 136 }
      );

    doc
      .fillColor('#777777')
      .font('Helvetica')
      .fontSize(8)
      .text(
        `Los Alerces F.C. - Coronel - Comprobante ${folio} - ${verificacionUrl}`,
        margen,
        doc.page.height - 70,
        { width: contenido, align: 'center' }
      );

    doc.end();
  });
}

module.exports = { generarComprobante, MESES, formatoClp };
