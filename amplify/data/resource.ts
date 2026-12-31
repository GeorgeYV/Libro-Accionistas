import { defineData } from '@aws-amplify/backend';
import type { Backend } from '../backend';
import { aws_iam } from 'aws-cdk-lib';

const schema = `type AumentoCapital @model @auth(rules: [{allow: public}]) {
  id: ID!
  aum_cap_valor_nominal: Float
  aum_cap_capital: Float
}

type AccionistaOperacion @model @auth(rules: [{allow: public}]) {
  id: ID!
  acc_ope_detalle: String
  acc_ope_operacion_id: String
  acc_ope_accionista_id: String
}

type TituloPorOperacion @model @auth(rules: [{allow: public}]) {
  id: ID!
  tit_ope_acciones: Int
  tit_ope_titulo_id: String
  tit_ope_operacion_id: String
}

type Operacion @model @auth(rules: [{allow: public}]) {
  id: ID!
  ope_fecha: String
  ope_tipo: Int
  ope_acciones: Int
  ope_estado: Int
  ope_ingresador: String
  ope_aprobador: String
  ope_fecha_aprobacion: String
  ope_motivo_rechazo: Int
  ope_observacion: String
  ope_documento: String
  # Motivo de la anulación (catálogo MOTIVOS_ANULACION + detalle); vacío si no se anuló.
  ope_motivo_anulacion: String
}

type Titulo @model @auth(rules: [{allow: public}]) {
  id: ID!
  tit_acciones: Int
  tit_estado: Int
  tit_desde: Int
  tit_hasta: Int
  tit_padre: String
  tit_nivel: Int
  tit_accionista_id: String
}

type PersonaNatural @model @auth(rules: [{allow: public}]) {
  id: ID!
  pn_primer_nombre: String
  pn_segundo_nombre: String
  pn_apellido_paterno: String
  pn_apellido_materno: String
  pn_estado_civil: String
  pn_doc_identificacion: String
}

type PersonaJuridica @model @auth(rules: [{allow: public}]) {
  id: ID!
  pj_rl_tipo_identificacion: Int
  pj_razon_social: String
  pj_rl_identificacion: String
  pj_rl_nombre: String
  pj_rl_nacionalidad: String
  pj_rl_telefono: String
  pj_rl_email: String
  pj_doc_nombramiento: String
}

type Conyuge @model @auth(rules: [{allow: public}]) {
  id: ID!
  con_tipo_identificacion: Int
  con_identificacion: String
  con_nombre: String
  con_nacionalidad: String
  con_doc_identifcacion: String
}

# byAccionista: dividendos de un accionista (reporte por accionista y cambios de dueño) sin recorrer toda la tabla.
type DividendosTitulos @model @auth(rules: [{allow: public}]) {
  id: ID!
  div_tit_participacion: Float
  div_tit_dividendo: Float
  div_tit_retencion: Float
  div_tit_base_imponible: Float
  div_tit_fecha_pago: String
  div_tit_documento: String
  div_tit_ddiv_id: String
  div_tit_titulo_id: String
  div_tit_accionista_id: String @index(name: "byAccionista", queryField: "dividendosTitulosByAccionista")
  # Control de cobertura anual: qué acciones (rango) recibieron este dividendo.
  div_tit_periodo: Int
  div_tit_desde: Int
  div_tit_hasta: Int
  div_tit_acciones: Int
  # % del dividendo del período que este tramo paga a esas acciones (null = 100, repartos sin porcentaje).
  div_tit_porcentaje: Float
  # Pendiente | Retenido (accionista o título bloqueado al corte) | Pagado
  div_tit_estado: String
  div_tit_aprobador: String
  div_tit_fecha_aprobacion: String
}

# Un reparto dentro del período (DividendoNuevo).
type DetalleDividendo @model @auth(rules: [{allow: public}]) {
  id: ID!
  ddiv_usuario: String
  ddiv_secuencial: Int
  ddiv_fecha_junta: String
  ddiv_fecha_pago: String
  ddiv_titulos: Int
  ddiv_dividendo: Float
  ddiv_porcentaje: Float
  ddiv_dividendo_id: String
  ddiv_asamblea_id: ID
  ddiv_fecha_corte: String
  ddiv_valor_accion: Float
  ddiv_acciones: Int
  # Monto total del reparto (incluye lo que se pone al día de repartos anteriores).
  ddiv_monto: Float
  # Copia de las reglas de retención con que se calculó el reparto.
  ddiv_reglas_retencion: AWSJSON
  # General (sube el nivel del año para todos; null en repartos anteriores) | Grupo (solo sus beneficiarios).
  ddiv_tipo: String
}

type DividendoNuevo @model @auth(rules: [{allow: public}]) {
  id: ID!
  div_periodo: Int
  div_concepto: String
  div_dividendo: Float
  div_repartido: Float
  # Acciones que forman el 100% del período; se actualiza si hay aumento de capital en el año.
  div_acciones_base: Int
}

type Pais @model @auth(rules: [{allow: public}]) {
  id: ID!
  nombre: String!
  nombreCorto: String!
  nacionalidad: String!
  codigoTelefono: String
  estado: String!
  # Paraíso fiscal / régimen de menor imposición (para las reglas de retención de dividendos).
  paraisoFiscal: Boolean
}

type Provincia @model @auth(rules: [{allow: public}]) {
  id: ID!
  nombre: String!
  Pais: String!
  estado: String!
}

type Ciudad @model @auth(rules: [{allow: public}]) {
  id: ID!
  nombre: String!
  Provincia: String!
  estado: String!
}

type Accionista @model @auth(rules: [{allow: public}]) {
  id: ID!
  acc_decevale: String
  acc_estado: Int
  acc_tipo_identificacion: Int
  acc_identificacion: String
  acc_nacionalidad: String
  acc_residencia: String
  acc_pais: String
  acc_provincia: String
  acc_ciudad: String
  acc_direccion: String
  acc_dir_numero: String
  acc_banco: String
  acc_tipo_cuenta: String
  acc_cuenta_bancaria: String
  acc_doc_certificado_bancario: String
  acc_doc_actualizacion_datos: String
  acc_doc_uso_datos: String
  acc_doc_posesion_efectiva: String
  acc_telefonos: String
  acc_obs_telefonos: String
  acc_correos: String
  acc_cantidad_acciones: Int
  acc_participacion: Float
  acc_tipo_acciones: Int
  acc_tipo_persona: Int
  acc_nombre_completo: String
  acc_tiene_herederos: Boolean
}

type Heredero @model @auth(rules: [{allow: public}]) {
  id: ID!
  her_identificacion: String
  her_nombre: String
  her_id_accionisa: String
  her_cant_acciones: Int
}

type Parametro @model @auth(rules: [{allow: public}]) {
  id: ID!
  cantidadEmitida: Int
  valorNominal: Float
  baseImponible: Float
  modeloCartaCesion: String
  modeloCartaGerente: String
  modeloCartaInstrucciones: String
  modeloSolicitudDividendos: String
  # Reglas de retención de dividendos (lista ordenada, se aplica la primera que coincide). Ver src/utils/retencion.js.
  reglasRetencion: AWSJSON
}

type ParametroArchive @model @auth(rules: [{allow: public}]) {
  id: ID!
  fecha: String
  moneda: String
  cantidadEmitida: Int
  valorNominal: Float
  baseImponible: Float
  noResidente: Float
  IGdesde1: Float
  IGhasta1: Float
  FBretencion1: Float
  FEretencion1: Float
  IGdesde2: Float
  IGhasta2: Float
  FBretencion2: Float
  FEretencion2: Float
  IGdesde3: Float
  IGhasta3: Float
  FBretencion3: Float
  FEretencion3: Float
  IGdesde4: Float
  IGhasta4: Float
  FBretencion4: Float
  FEretencion4: Float
  IGdesde5: Float
  IGhasta5: Float
  FBretencion5: Float
  FEretencion5: Float
  IGdesde6: Float
  IGhasta6: Float
  FBretencion6: Float
  FEretencion6: Float
  Retencion_Minima: Float
  Retencion_Maxima: Float
  Retencion_PN_Loc: Int
  Retencion_PN_NPF: Int
  Retencion_PN_PF: Int
  Retencion_PJ_Loc_Loc: Int
  Retencion_PJ_Loc_NPF: Int
  Retencion_PJ_Loc_PF: Int
  Retencion_PJ_PF_Loc: Int
  Retencion_PJ_PF_NPF: Int
  Retencion_PJ_PF_PF: Int
  Retencion_PJ_NPF_Loc: Int
  Retencion_PJ_NPF_NPF: Int
  Retencion_PJ_NPF_PF: Int
  modeloCartaCesion: String
  modeloCartaGerente: String
  modeloCartaInstrucciones: String
}

type Asamblea @model @auth(rules: [{allow: public}]) {
  id: ID!
  tipo: String
  fecha: String
  hora: String
  junta: String
  lugar: String
  link: String
  ordenDia: String
  estado: String
  email: String
  registrados: Int
  quorum: Int
  acciones: Int
  participacion: Float
  capital: Float
  acta: String
  votaciones: Int
  horaCierreQuorum: String
  cierreQuorum: Boolean
  presentes: Int
  ausentes: Int
  representados: Int
  votacionTema1: String
  votacionTema2: String
  votacionTema3: String
  votacionTema4: String
  votacionTema5: String
  votacionTema6: String
  votacionTema7: String
  votacionTema8: String
  votacionTema9: String
  votacionTema10: String
  votacionTema11: String
  votacionTema12: String
  votacionTema13: String
  votacionTema14: String
  votacionTema15: String
  habilitanteTema1: String
  habilitanteTema2: String
  habilitanteTema3: String
  habilitanteTema4: String
  habilitanteTema5: String
  habilitanteTema6: String
  habilitanteTema7: String
  habilitanteTema8: String
  habilitanteTema9: String
  habilitanteTema10: String
  habilitanteTema11: String
  habilitanteTema12: String
  habilitanteTema13: String
  habilitanteTema14: String
  habilitanteTema15: String
  # Número del tema (1..15) cuya votación decide el reparto de dividendos; null si no aplica.
  temaDividendo: Int
  # Años (períodos) de dividendo que reparte la asamblea: un reparto por año.
  dividendoPeriodos: [Int]
  # Ids de los accionistas que reciben los dividendos de la asamblea (lista JSON); null = los presentes.
  dividendoBeneficiarios: AWSJSON
}

# Foto de los títulos al armar la lista de la asamblea (incluye accionistas bloqueados).
type TituloxJunta @model @auth(rules: [{allow: public}]) {
  id: ID!
  asambleaID: ID! @index(name: "byAsamblea", queryField: "titulosxJuntaByAsamblea")
  accionistaID: ID!
  tituloID: ID!
  desde: Int!
  hasta: Int!
  acciones: Int!
  tituloEstado: Int
  accionistaEstado: Int
}

type AccionistasxJunta @model @auth(rules: [{allow: public}]) {
  id: ID!
  asambleaID: ID! @index(name: "byAsamblea", queryField: "accionistasxJuntaByAsamblea")
  accionistaID: ID!
  identificacion: String!
  nombre: String!
  acciones: Int!
  estado: String
  presente: Boolean
  horaLlegada: String
  representanteNombre: String
  representanteDocumento: String
  representanteDI: String
  votacion1: Boolean
  votacion2: Boolean
  votacion3: Boolean
  votacion4: Boolean
  votacion5: Boolean
  votacion6: Boolean
  votacion7: Boolean
  votacion8: Boolean
  votacion9: Boolean
  votacion10: Boolean
  votacion11: Boolean
  votacion12: Boolean
  votacion13: Boolean
  votacion14: Boolean
  votacion15: Boolean
}



type AccionistaArchive @model @auth(rules: [{allow: public}]) {
  fecha: String! @index(name: "accionistaArchiveByFecha", queryField: "AccionistaArchiveByFecha", sortKeyFields: ["estado"])
  id: ID!
  tipoIdentificacion: String!
  identificacion: String!
  nombre: String!
  cantidadAcciones: Int
  participacion: Float
  tipoAcciones: String
  estado: String!
  tipoPersona: String!
  pn_primerNombre: String
  pn_segundoNombre: String
  pn_apellidoPaterno: String
  pn_apellidoMaterno: String
  decevale: String
  direccionPais: String
  paisNacionalidad: String
}

 
# Certificado de acciones emitido (PDF con QR). La página pública /verificar/<id> lo consulta por id (uuid aleatorio).
# Guarda solo los datos que se muestran al verificar; la identificación va enmascarada.
type Certificado @model @auth(rules: [{allow: public}]) {
  id: ID!
  cer_accionista_id: String! @index(name: "byAccionista", queryField: "certificadosByAccionista")
  cer_nombre: String!
  cer_identificacion: String
  cer_acciones: Int!
  cer_valor_nominal: Float
  cer_fecha_emision: String!
  cer_emisor: String
  # Vigente | SinVigencia (cambiaron las acciones o el estado del accionista después de emitirlo)
  cer_estado: String!
  cer_fecha_baja: String
  cer_motivo_baja: String
}
`;

export const data = defineData({
  migratedAmplifyGen1DynamoDbTableMappings: [
    {
      //The "branchName" variable needs to be the same as your deployment branch if you want to reuse your Gen1 app tables
      branchName: 'develop',
      modelNameToTableNameMapping: {
        AumentoCapital: 'AumentoCapital-uvwmhskzgnd2zdeew2jrdsxo5q-staging',
        AccionistaOperacion:
          'AccionistaOperacion-uvwmhskzgnd2zdeew2jrdsxo5q-staging',
        TituloPorOperacion:
          'TituloPorOperacion-uvwmhskzgnd2zdeew2jrdsxo5q-staging',
        Operacion: 'Operacion-uvwmhskzgnd2zdeew2jrdsxo5q-staging',
        Titulo: 'Titulo-uvwmhskzgnd2zdeew2jrdsxo5q-staging',
        PersonaNatural: 'PersonaNatural-uvwmhskzgnd2zdeew2jrdsxo5q-staging',
        PersonaJuridica: 'PersonaJuridica-uvwmhskzgnd2zdeew2jrdsxo5q-staging',
        Conyuge: 'Conyuge-uvwmhskzgnd2zdeew2jrdsxo5q-staging',
        DividendosTitulos:
          'DividendosTitulos-uvwmhskzgnd2zdeew2jrdsxo5q-staging',
        DetalleDividendo: 'DetalleDividendo-uvwmhskzgnd2zdeew2jrdsxo5q-staging',
        DividendoNuevo: 'DividendoNuevo-uvwmhskzgnd2zdeew2jrdsxo5q-staging',
        Pais: 'Pais-uvwmhskzgnd2zdeew2jrdsxo5q-staging',
        Provincia: 'Provincia-uvwmhskzgnd2zdeew2jrdsxo5q-staging',
        Ciudad: 'Ciudad-uvwmhskzgnd2zdeew2jrdsxo5q-staging',
        Accionista: 'Accionista-uvwmhskzgnd2zdeew2jrdsxo5q-staging',
        Heredero: 'Heredero-uvwmhskzgnd2zdeew2jrdsxo5q-staging',
        Parametro: 'Parametro-uvwmhskzgnd2zdeew2jrdsxo5q-staging',
        ParametroArchive: 'ParametroArchive-uvwmhskzgnd2zdeew2jrdsxo5q-staging',
        Asamblea: 'Asamblea-uvwmhskzgnd2zdeew2jrdsxo5q-staging',
        TituloxJunta: 'TituloxJunta-uvwmhskzgnd2zdeew2jrdsxo5q-staging',
        AccionistasxJunta:
          'AccionistasxJunta-uvwmhskzgnd2zdeew2jrdsxo5q-staging',
        AccionistaArchive:
          'AccionistaArchive-uvwmhskzgnd2zdeew2jrdsxo5q-staging',
        Certificado: 'Certificado-uvwmhskzgnd2zdeew2jrdsxo5q-staging',
      },
    },
  ],
  authorizationModes: {
    defaultAuthorizationMode: 'apiKey',
    apiKeyAuthorizationMode: {
      expiresInDays: 30,
      description: 'api key description',
    },
  },
  schema,
});

export function applyEscapeHatches(backend: Backend) {
  const cfnGraphqlApi = backend.data.resources.cfnResources.cfnGraphqlApi;
  cfnGraphqlApi.additionalAuthenticationProviders = [
    {
      authenticationType: 'AWS_IAM',
    },
  ];
  backend.auth.resources.authenticatedUserIamRole.addToPrincipalPolicy(
    new aws_iam.PolicyStatement({
      effect: aws_iam.Effect.ALLOW,
      actions: ['appsync:GraphQL'],
      resources: [
        `arn:aws:appsync:${backend.data.stack.region}:${backend.data.stack.account}:apis/uvwmhskzgnd2zdeew2jrdsxo5q/*`,
      ],
    })
  );
}
