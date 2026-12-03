const { z } = require('zod');
const AppError = require('../utils/AppError');

const schemas = {
  login: z
    .object({
      identificador: z.string().trim().min(1).optional(),
      run: z.string().trim().min(1).optional(),
      correo: z.string().trim().email().optional(),
      password: z.string().min(6, 'La contraseña debe tener al menos 6 caracteres')
    })
    .refine((data) => data.identificador || data.run || data.correo, {
      message: 'Debe indicar RUN, correo o identificador',
      path: ['identificador']
    }),

  jugadorCrear: z.object({
    run: z.string().trim().min(3).max(12),
    correo: z.string().trim().email(),
    password: z.string().min(8).max(72).optional(),
    fecha_nacimiento: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, 'Formato esperado YYYY-MM-DD')
      .refine((value) => !Number.isNaN(Date.parse(value)), 'Fecha inválida'),
    tipo_jugador: z.enum(['FORMATIVO', 'PROFESIONAL', 'HONORARIO']).optional(),
    sueldo_ayuda: z.coerce.number().min(0).optional(),
    estado_habilitacion: z.enum(['HABILITADO', 'INHABILITADO', 'SUSPENDIDO']).optional(),
    id_categoria: z.coerce.number().int().positive(),
    url_foto: z.string().trim().url().max(512).optional().or(z.literal(''))
  }),

  pagoCuota: z.object({
    rut: z.string().trim().min(3).max(12),
    mes: z.coerce.number().int().min(1).max(12),
    anio: z.coerce.number().int().min(2000).max(2100),
    monto: z.coerce.number().positive()
  }),

  traspaso: z.object({
    id_jugador: z.coerce.number().int().positive(),
    tipo_operacion: z.enum(['VENTA', 'PRESTAMO', 'TRANSFERENCIA']),
    club_contraparte: z.string().trim().min(2).max(120),
    monto_total: z.coerce.number().positive()
  }),

  egresoCrear: z.object({
    tipo_egreso: z.string().trim().min(3).max(60),
    monto: z.coerce.number().positive(),
    valor_utm: z.coerce.number().min(0),
    url_comprobante: z.string().trim().url().max(512).optional().or(z.literal(''))
  }),

  rutParam: z.object({
    rut: z.string().trim().min(3).max(12)
  }),

  verificacion: z.object({
    folio: z
      .string()
      .trim()
      .regex(/^ALC-\d{4}-\d{6}$/i, 'Formato de folio inválido')
      .transform((value) => value.toUpperCase()),
    hash: z
      .string()
      .trim()
      .regex(/^[a-f0-9]{64}$/i, 'Hash SHA-256 inválido')
      .transform((value) => value.toLowerCase())
  })
};

function validate(schema, fuente = 'body') {
  return function validation(req, res, next) {
    const resultado = schema.safeParse(req[fuente]);

    if (!resultado.success) {
      const detalles = resultado.error.issues.map((issue) => ({
        campo: issue.path.join('.'),
        mensaje: issue.message
      }));

      return next(AppError.badRequest('Datos de entrada inválidos', detalles));
    }

    req[fuente] = resultado.data;
    return next();
  };
}

module.exports = { validate, schemas };
