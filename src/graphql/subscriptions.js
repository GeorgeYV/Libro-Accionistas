/* eslint-disable */
// this is an auto generated file. This will be overwritten

export const onCreateAumentoCapital = /* GraphQL */ `
  subscription OnCreateAumentoCapital(
    $filter: ModelSubscriptionAumentoCapitalFilterInput
  ) {
    onCreateAumentoCapital(filter: $filter) {
      id
      aum_cap_valor_nominal
      aum_cap_capital
      createdAt
      updatedAt
      __typename
    }
  }
`;
export const onUpdateAumentoCapital = /* GraphQL */ `
  subscription OnUpdateAumentoCapital(
    $filter: ModelSubscriptionAumentoCapitalFilterInput
  ) {
    onUpdateAumentoCapital(filter: $filter) {
      id
      aum_cap_valor_nominal
      aum_cap_capital
      createdAt
      updatedAt
      __typename
    }
  }
`;
export const onDeleteAumentoCapital = /* GraphQL */ `
  subscription OnDeleteAumentoCapital(
    $filter: ModelSubscriptionAumentoCapitalFilterInput
  ) {
    onDeleteAumentoCapital(filter: $filter) {
      id
      aum_cap_valor_nominal
      aum_cap_capital
      createdAt
      updatedAt
      __typename
    }
  }
`;
export const onCreateAccionistaOperacion = /* GraphQL */ `
  subscription OnCreateAccionistaOperacion(
    $filter: ModelSubscriptionAccionistaOperacionFilterInput
  ) {
    onCreateAccionistaOperacion(filter: $filter) {
      id
      acc_ope_detalle
      acc_ope_operacion_id
      acc_ope_accionista_id
      createdAt
      updatedAt
      __typename
    }
  }
`;
export const onUpdateAccionistaOperacion = /* GraphQL */ `
  subscription OnUpdateAccionistaOperacion(
    $filter: ModelSubscriptionAccionistaOperacionFilterInput
  ) {
    onUpdateAccionistaOperacion(filter: $filter) {
      id
      acc_ope_detalle
      acc_ope_operacion_id
      acc_ope_accionista_id
      createdAt
      updatedAt
      __typename
    }
  }
`;
export const onDeleteAccionistaOperacion = /* GraphQL */ `
  subscription OnDeleteAccionistaOperacion(
    $filter: ModelSubscriptionAccionistaOperacionFilterInput
  ) {
    onDeleteAccionistaOperacion(filter: $filter) {
      id
      acc_ope_detalle
      acc_ope_operacion_id
      acc_ope_accionista_id
      createdAt
      updatedAt
      __typename
    }
  }
`;
export const onCreateTituloPorOperacion = /* GraphQL */ `
  subscription OnCreateTituloPorOperacion(
    $filter: ModelSubscriptionTituloPorOperacionFilterInput
  ) {
    onCreateTituloPorOperacion(filter: $filter) {
      id
      tit_ope_acciones
      tit_ope_titulo_id
      tit_ope_operacion_id
      createdAt
      updatedAt
      __typename
    }
  }
`;
export const onUpdateTituloPorOperacion = /* GraphQL */ `
  subscription OnUpdateTituloPorOperacion(
    $filter: ModelSubscriptionTituloPorOperacionFilterInput
  ) {
    onUpdateTituloPorOperacion(filter: $filter) {
      id
      tit_ope_acciones
      tit_ope_titulo_id
      tit_ope_operacion_id
      createdAt
      updatedAt
      __typename
    }
  }
`;
export const onDeleteTituloPorOperacion = /* GraphQL */ `
  subscription OnDeleteTituloPorOperacion(
    $filter: ModelSubscriptionTituloPorOperacionFilterInput
  ) {
    onDeleteTituloPorOperacion(filter: $filter) {
      id
      tit_ope_acciones
      tit_ope_titulo_id
      tit_ope_operacion_id
      createdAt
      updatedAt
      __typename
    }
  }
`;
export const onCreateOperacion = /* GraphQL */ `
  subscription OnCreateOperacion(
    $filter: ModelSubscriptionOperacionFilterInput
  ) {
    onCreateOperacion(filter: $filter) {
      id
      ope_fecha
      ope_tipo
      ope_acciones
      ope_estado
      ope_ingresador
      ope_aprobador
      ope_fecha_aprobacion
      ope_motivo_rechazo
      ope_observacion
      ope_documento
      ope_motivo_anulacion
      createdAt
      updatedAt
      __typename
    }
  }
`;
export const onUpdateOperacion = /* GraphQL */ `
  subscription OnUpdateOperacion(
    $filter: ModelSubscriptionOperacionFilterInput
  ) {
    onUpdateOperacion(filter: $filter) {
      id
      ope_fecha
      ope_tipo
      ope_acciones
      ope_estado
      ope_ingresador
      ope_aprobador
      ope_fecha_aprobacion
      ope_motivo_rechazo
      ope_observacion
      ope_documento
      ope_motivo_anulacion
      createdAt
      updatedAt
      __typename
    }
  }
`;
export const onDeleteOperacion = /* GraphQL */ `
  subscription OnDeleteOperacion(
    $filter: ModelSubscriptionOperacionFilterInput
  ) {
    onDeleteOperacion(filter: $filter) {
      id
      ope_fecha
      ope_tipo
      ope_acciones
      ope_estado
      ope_ingresador
      ope_aprobador
      ope_fecha_aprobacion
      ope_motivo_rechazo
      ope_observacion
      ope_documento
      ope_motivo_anulacion
      createdAt
      updatedAt
      __typename
    }
  }
`;
export const onCreateTitulo = /* GraphQL */ `
  subscription OnCreateTitulo($filter: ModelSubscriptionTituloFilterInput) {
    onCreateTitulo(filter: $filter) {
      id
      tit_acciones
      tit_estado
      tit_desde
      tit_hasta
      tit_padre
      tit_nivel
      tit_accionista_id
      createdAt
      updatedAt
      __typename
    }
  }
`;
export const onUpdateTitulo = /* GraphQL */ `
  subscription OnUpdateTitulo($filter: ModelSubscriptionTituloFilterInput) {
    onUpdateTitulo(filter: $filter) {
      id
      tit_acciones
      tit_estado
      tit_desde
      tit_hasta
      tit_padre
      tit_nivel
      tit_accionista_id
      createdAt
      updatedAt
      __typename
    }
  }
`;
export const onDeleteTitulo = /* GraphQL */ `
  subscription OnDeleteTitulo($filter: ModelSubscriptionTituloFilterInput) {
    onDeleteTitulo(filter: $filter) {
      id
      tit_acciones
      tit_estado
      tit_desde
      tit_hasta
      tit_padre
      tit_nivel
      tit_accionista_id
      createdAt
      updatedAt
      __typename
    }
  }
`;
export const onCreatePersonaNatural = /* GraphQL */ `
  subscription OnCreatePersonaNatural(
    $filter: ModelSubscriptionPersonaNaturalFilterInput
  ) {
    onCreatePersonaNatural(filter: $filter) {
      id
      pn_primer_nombre
      pn_segundo_nombre
      pn_apellido_paterno
      pn_apellido_materno
      pn_estado_civil
      pn_doc_identificacion
      createdAt
      updatedAt
      __typename
    }
  }
`;
export const onUpdatePersonaNatural = /* GraphQL */ `
  subscription OnUpdatePersonaNatural(
    $filter: ModelSubscriptionPersonaNaturalFilterInput
  ) {
    onUpdatePersonaNatural(filter: $filter) {
      id
      pn_primer_nombre
      pn_segundo_nombre
      pn_apellido_paterno
      pn_apellido_materno
      pn_estado_civil
      pn_doc_identificacion
      createdAt
      updatedAt
      __typename
    }
  }
`;
export const onDeletePersonaNatural = /* GraphQL */ `
  subscription OnDeletePersonaNatural(
    $filter: ModelSubscriptionPersonaNaturalFilterInput
  ) {
    onDeletePersonaNatural(filter: $filter) {
      id
      pn_primer_nombre
      pn_segundo_nombre
      pn_apellido_paterno
      pn_apellido_materno
      pn_estado_civil
      pn_doc_identificacion
      createdAt
      updatedAt
      __typename
    }
  }
`;
export const onCreatePersonaJuridica = /* GraphQL */ `
  subscription OnCreatePersonaJuridica(
    $filter: ModelSubscriptionPersonaJuridicaFilterInput
  ) {
    onCreatePersonaJuridica(filter: $filter) {
      id
      pj_rl_tipo_identificacion
      pj_razon_social
      pj_rl_identificacion
      pj_rl_nombre
      pj_rl_nacionalidad
      pj_rl_telefono
      pj_rl_email
      pj_doc_nombramiento
      createdAt
      updatedAt
      __typename
    }
  }
`;
export const onUpdatePersonaJuridica = /* GraphQL */ `
  subscription OnUpdatePersonaJuridica(
    $filter: ModelSubscriptionPersonaJuridicaFilterInput
  ) {
    onUpdatePersonaJuridica(filter: $filter) {
      id
      pj_rl_tipo_identificacion
      pj_razon_social
      pj_rl_identificacion
      pj_rl_nombre
      pj_rl_nacionalidad
      pj_rl_telefono
      pj_rl_email
      pj_doc_nombramiento
      createdAt
      updatedAt
      __typename
    }
  }
`;
export const onDeletePersonaJuridica = /* GraphQL */ `
  subscription OnDeletePersonaJuridica(
    $filter: ModelSubscriptionPersonaJuridicaFilterInput
  ) {
    onDeletePersonaJuridica(filter: $filter) {
      id
      pj_rl_tipo_identificacion
      pj_razon_social
      pj_rl_identificacion
      pj_rl_nombre
      pj_rl_nacionalidad
      pj_rl_telefono
      pj_rl_email
      pj_doc_nombramiento
      createdAt
      updatedAt
      __typename
    }
  }
`;
export const onCreateConyuge = /* GraphQL */ `
  subscription OnCreateConyuge($filter: ModelSubscriptionConyugeFilterInput) {
    onCreateConyuge(filter: $filter) {
      id
      con_tipo_identificacion
      con_identificacion
      con_nombre
      con_nacionalidad
      con_doc_identifcacion
      createdAt
      updatedAt
      __typename
    }
  }
`;
export const onUpdateConyuge = /* GraphQL */ `
  subscription OnUpdateConyuge($filter: ModelSubscriptionConyugeFilterInput) {
    onUpdateConyuge(filter: $filter) {
      id
      con_tipo_identificacion
      con_identificacion
      con_nombre
      con_nacionalidad
      con_doc_identifcacion
      createdAt
      updatedAt
      __typename
    }
  }
`;
export const onDeleteConyuge = /* GraphQL */ `
  subscription OnDeleteConyuge($filter: ModelSubscriptionConyugeFilterInput) {
    onDeleteConyuge(filter: $filter) {
      id
      con_tipo_identificacion
      con_identificacion
      con_nombre
      con_nacionalidad
      con_doc_identifcacion
      createdAt
      updatedAt
      __typename
    }
  }
`;
export const onCreateDividendosTitulos = /* GraphQL */ `
  subscription OnCreateDividendosTitulos(
    $filter: ModelSubscriptionDividendosTitulosFilterInput
  ) {
    onCreateDividendosTitulos(filter: $filter) {
      id
      div_tit_participacion
      div_tit_dividendo
      div_tit_retencion
      div_tit_base_imponible
      div_tit_fecha_pago
      div_tit_documento
      div_tit_ddiv_id
      div_tit_titulo_id
      div_tit_accionista_id
      div_tit_periodo
      div_tit_desde
      div_tit_hasta
      div_tit_acciones
      div_tit_porcentaje
      div_tit_estado
      div_tit_aprobador
      div_tit_fecha_aprobacion
      createdAt
      updatedAt
      __typename
    }
  }
`;
export const onUpdateDividendosTitulos = /* GraphQL */ `
  subscription OnUpdateDividendosTitulos(
    $filter: ModelSubscriptionDividendosTitulosFilterInput
  ) {
    onUpdateDividendosTitulos(filter: $filter) {
      id
      div_tit_participacion
      div_tit_dividendo
      div_tit_retencion
      div_tit_base_imponible
      div_tit_fecha_pago
      div_tit_documento
      div_tit_ddiv_id
      div_tit_titulo_id
      div_tit_accionista_id
      div_tit_periodo
      div_tit_desde
      div_tit_hasta
      div_tit_acciones
      div_tit_porcentaje
      div_tit_estado
      div_tit_aprobador
      div_tit_fecha_aprobacion
      createdAt
      updatedAt
      __typename
    }
  }
`;
export const onDeleteDividendosTitulos = /* GraphQL */ `
  subscription OnDeleteDividendosTitulos(
    $filter: ModelSubscriptionDividendosTitulosFilterInput
  ) {
    onDeleteDividendosTitulos(filter: $filter) {
      id
      div_tit_participacion
      div_tit_dividendo
      div_tit_retencion
      div_tit_base_imponible
      div_tit_fecha_pago
      div_tit_documento
      div_tit_ddiv_id
      div_tit_titulo_id
      div_tit_accionista_id
      div_tit_periodo
      div_tit_desde
      div_tit_hasta
      div_tit_acciones
      div_tit_porcentaje
      div_tit_estado
      div_tit_aprobador
      div_tit_fecha_aprobacion
      createdAt
      updatedAt
      __typename
    }
  }
`;
export const onCreateDetalleDividendo = /* GraphQL */ `
  subscription OnCreateDetalleDividendo(
    $filter: ModelSubscriptionDetalleDividendoFilterInput
  ) {
    onCreateDetalleDividendo(filter: $filter) {
      id
      ddiv_usuario
      ddiv_secuencial
      ddiv_fecha_junta
      ddiv_fecha_pago
      ddiv_titulos
      ddiv_dividendo
      ddiv_porcentaje
      ddiv_dividendo_id
      ddiv_asamblea_id
      ddiv_fecha_corte
      ddiv_valor_accion
      ddiv_acciones
      ddiv_monto
      ddiv_reglas_retencion
      ddiv_tipo
      createdAt
      updatedAt
      __typename
    }
  }
`;
export const onUpdateDetalleDividendo = /* GraphQL */ `
  subscription OnUpdateDetalleDividendo(
    $filter: ModelSubscriptionDetalleDividendoFilterInput
  ) {
    onUpdateDetalleDividendo(filter: $filter) {
      id
      ddiv_usuario
      ddiv_secuencial
      ddiv_fecha_junta
      ddiv_fecha_pago
      ddiv_titulos
      ddiv_dividendo
      ddiv_porcentaje
      ddiv_dividendo_id
      ddiv_asamblea_id
      ddiv_fecha_corte
      ddiv_valor_accion
      ddiv_acciones
      ddiv_monto
      ddiv_reglas_retencion
      ddiv_tipo
      createdAt
      updatedAt
      __typename
    }
  }
`;
export const onDeleteDetalleDividendo = /* GraphQL */ `
  subscription OnDeleteDetalleDividendo(
    $filter: ModelSubscriptionDetalleDividendoFilterInput
  ) {
    onDeleteDetalleDividendo(filter: $filter) {
      id
      ddiv_usuario
      ddiv_secuencial
      ddiv_fecha_junta
      ddiv_fecha_pago
      ddiv_titulos
      ddiv_dividendo
      ddiv_porcentaje
      ddiv_dividendo_id
      ddiv_asamblea_id
      ddiv_fecha_corte
      ddiv_valor_accion
      ddiv_acciones
      ddiv_monto
      ddiv_reglas_retencion
      ddiv_tipo
      createdAt
      updatedAt
      __typename
    }
  }
`;
export const onCreateDividendoNuevo = /* GraphQL */ `
  subscription OnCreateDividendoNuevo(
    $filter: ModelSubscriptionDividendoNuevoFilterInput
  ) {
    onCreateDividendoNuevo(filter: $filter) {
      id
      div_periodo
      div_concepto
      div_dividendo
      div_repartido
      div_acciones_base
      createdAt
      updatedAt
      __typename
    }
  }
`;
export const onUpdateDividendoNuevo = /* GraphQL */ `
  subscription OnUpdateDividendoNuevo(
    $filter: ModelSubscriptionDividendoNuevoFilterInput
  ) {
    onUpdateDividendoNuevo(filter: $filter) {
      id
      div_periodo
      div_concepto
      div_dividendo
      div_repartido
      div_acciones_base
      createdAt
      updatedAt
      __typename
    }
  }
`;
export const onDeleteDividendoNuevo = /* GraphQL */ `
  subscription OnDeleteDividendoNuevo(
    $filter: ModelSubscriptionDividendoNuevoFilterInput
  ) {
    onDeleteDividendoNuevo(filter: $filter) {
      id
      div_periodo
      div_concepto
      div_dividendo
      div_repartido
      div_acciones_base
      createdAt
      updatedAt
      __typename
    }
  }
`;
export const onCreatePais = /* GraphQL */ `
  subscription OnCreatePais($filter: ModelSubscriptionPaisFilterInput) {
    onCreatePais(filter: $filter) {
      id
      nombre
      nombreCorto
      nacionalidad
      codigoTelefono
      estado
      paraisoFiscal
      createdAt
      updatedAt
      __typename
    }
  }
`;
export const onUpdatePais = /* GraphQL */ `
  subscription OnUpdatePais($filter: ModelSubscriptionPaisFilterInput) {
    onUpdatePais(filter: $filter) {
      id
      nombre
      nombreCorto
      nacionalidad
      codigoTelefono
      estado
      paraisoFiscal
      createdAt
      updatedAt
      __typename
    }
  }
`;
export const onDeletePais = /* GraphQL */ `
  subscription OnDeletePais($filter: ModelSubscriptionPaisFilterInput) {
    onDeletePais(filter: $filter) {
      id
      nombre
      nombreCorto
      nacionalidad
      codigoTelefono
      estado
      paraisoFiscal
      createdAt
      updatedAt
      __typename
    }
  }
`;
export const onCreateProvincia = /* GraphQL */ `
  subscription OnCreateProvincia(
    $filter: ModelSubscriptionProvinciaFilterInput
  ) {
    onCreateProvincia(filter: $filter) {
      id
      nombre
      Pais
      estado
      createdAt
      updatedAt
      __typename
    }
  }
`;
export const onUpdateProvincia = /* GraphQL */ `
  subscription OnUpdateProvincia(
    $filter: ModelSubscriptionProvinciaFilterInput
  ) {
    onUpdateProvincia(filter: $filter) {
      id
      nombre
      Pais
      estado
      createdAt
      updatedAt
      __typename
    }
  }
`;
export const onDeleteProvincia = /* GraphQL */ `
  subscription OnDeleteProvincia(
    $filter: ModelSubscriptionProvinciaFilterInput
  ) {
    onDeleteProvincia(filter: $filter) {
      id
      nombre
      Pais
      estado
      createdAt
      updatedAt
      __typename
    }
  }
`;
export const onCreateCiudad = /* GraphQL */ `
  subscription OnCreateCiudad($filter: ModelSubscriptionCiudadFilterInput) {
    onCreateCiudad(filter: $filter) {
      id
      nombre
      Provincia
      estado
      createdAt
      updatedAt
      __typename
    }
  }
`;
export const onUpdateCiudad = /* GraphQL */ `
  subscription OnUpdateCiudad($filter: ModelSubscriptionCiudadFilterInput) {
    onUpdateCiudad(filter: $filter) {
      id
      nombre
      Provincia
      estado
      createdAt
      updatedAt
      __typename
    }
  }
`;
export const onDeleteCiudad = /* GraphQL */ `
  subscription OnDeleteCiudad($filter: ModelSubscriptionCiudadFilterInput) {
    onDeleteCiudad(filter: $filter) {
      id
      nombre
      Provincia
      estado
      createdAt
      updatedAt
      __typename
    }
  }
`;
export const onCreateAccionista = /* GraphQL */ `
  subscription OnCreateAccionista(
    $filter: ModelSubscriptionAccionistaFilterInput
  ) {
    onCreateAccionista(filter: $filter) {
      id
      acc_decevale
      acc_estado
      acc_tipo_identificacion
      acc_identificacion
      acc_nacionalidad
      acc_residencia
      acc_pais
      acc_provincia
      acc_ciudad
      acc_direccion
      acc_dir_numero
      acc_banco
      acc_tipo_cuenta
      acc_cuenta_bancaria
      acc_doc_certificado_bancario
      acc_doc_actualizacion_datos
      acc_doc_uso_datos
      acc_doc_posesion_efectiva
      acc_telefonos
      acc_obs_telefonos
      acc_correos
      acc_cantidad_acciones
      acc_participacion
      acc_tipo_acciones
      acc_tipo_persona
      acc_nombre_completo
      acc_tiene_herederos
      createdAt
      updatedAt
      __typename
    }
  }
`;
export const onUpdateAccionista = /* GraphQL */ `
  subscription OnUpdateAccionista(
    $filter: ModelSubscriptionAccionistaFilterInput
  ) {
    onUpdateAccionista(filter: $filter) {
      id
      acc_decevale
      acc_estado
      acc_tipo_identificacion
      acc_identificacion
      acc_nacionalidad
      acc_residencia
      acc_pais
      acc_provincia
      acc_ciudad
      acc_direccion
      acc_dir_numero
      acc_banco
      acc_tipo_cuenta
      acc_cuenta_bancaria
      acc_doc_certificado_bancario
      acc_doc_actualizacion_datos
      acc_doc_uso_datos
      acc_doc_posesion_efectiva
      acc_telefonos
      acc_obs_telefonos
      acc_correos
      acc_cantidad_acciones
      acc_participacion
      acc_tipo_acciones
      acc_tipo_persona
      acc_nombre_completo
      acc_tiene_herederos
      createdAt
      updatedAt
      __typename
    }
  }
`;
export const onDeleteAccionista = /* GraphQL */ `
  subscription OnDeleteAccionista(
    $filter: ModelSubscriptionAccionistaFilterInput
  ) {
    onDeleteAccionista(filter: $filter) {
      id
      acc_decevale
      acc_estado
      acc_tipo_identificacion
      acc_identificacion
      acc_nacionalidad
      acc_residencia
      acc_pais
      acc_provincia
      acc_ciudad
      acc_direccion
      acc_dir_numero
      acc_banco
      acc_tipo_cuenta
      acc_cuenta_bancaria
      acc_doc_certificado_bancario
      acc_doc_actualizacion_datos
      acc_doc_uso_datos
      acc_doc_posesion_efectiva
      acc_telefonos
      acc_obs_telefonos
      acc_correos
      acc_cantidad_acciones
      acc_participacion
      acc_tipo_acciones
      acc_tipo_persona
      acc_nombre_completo
      acc_tiene_herederos
      createdAt
      updatedAt
      __typename
    }
  }
`;
export const onCreateHeredero = /* GraphQL */ `
  subscription OnCreateHeredero($filter: ModelSubscriptionHerederoFilterInput) {
    onCreateHeredero(filter: $filter) {
      id
      her_identificacion
      her_nombre
      her_id_accionisa
      her_cant_acciones
      createdAt
      updatedAt
      __typename
    }
  }
`;
export const onUpdateHeredero = /* GraphQL */ `
  subscription OnUpdateHeredero($filter: ModelSubscriptionHerederoFilterInput) {
    onUpdateHeredero(filter: $filter) {
      id
      her_identificacion
      her_nombre
      her_id_accionisa
      her_cant_acciones
      createdAt
      updatedAt
      __typename
    }
  }
`;
export const onDeleteHeredero = /* GraphQL */ `
  subscription OnDeleteHeredero($filter: ModelSubscriptionHerederoFilterInput) {
    onDeleteHeredero(filter: $filter) {
      id
      her_identificacion
      her_nombre
      her_id_accionisa
      her_cant_acciones
      createdAt
      updatedAt
      __typename
    }
  }
`;
export const onCreateParametro = /* GraphQL */ `
  subscription OnCreateParametro(
    $filter: ModelSubscriptionParametroFilterInput
  ) {
    onCreateParametro(filter: $filter) {
      id
      cantidadEmitida
      valorNominal
      baseImponible
      modeloCartaCesion
      modeloCartaGerente
      modeloCartaInstrucciones
      modeloSolicitudDividendos
      reglasRetencion
      createdAt
      updatedAt
      __typename
    }
  }
`;
export const onUpdateParametro = /* GraphQL */ `
  subscription OnUpdateParametro(
    $filter: ModelSubscriptionParametroFilterInput
  ) {
    onUpdateParametro(filter: $filter) {
      id
      cantidadEmitida
      valorNominal
      baseImponible
      modeloCartaCesion
      modeloCartaGerente
      modeloCartaInstrucciones
      modeloSolicitudDividendos
      reglasRetencion
      createdAt
      updatedAt
      __typename
    }
  }
`;
export const onDeleteParametro = /* GraphQL */ `
  subscription OnDeleteParametro(
    $filter: ModelSubscriptionParametroFilterInput
  ) {
    onDeleteParametro(filter: $filter) {
      id
      cantidadEmitida
      valorNominal
      baseImponible
      modeloCartaCesion
      modeloCartaGerente
      modeloCartaInstrucciones
      modeloSolicitudDividendos
      reglasRetencion
      createdAt
      updatedAt
      __typename
    }
  }
`;
export const onCreateParametroArchive = /* GraphQL */ `
  subscription OnCreateParametroArchive(
    $filter: ModelSubscriptionParametroArchiveFilterInput
  ) {
    onCreateParametroArchive(filter: $filter) {
      id
      fecha
      moneda
      cantidadEmitida
      valorNominal
      baseImponible
      noResidente
      IGdesde1
      IGhasta1
      FBretencion1
      FEretencion1
      IGdesde2
      IGhasta2
      FBretencion2
      FEretencion2
      IGdesde3
      IGhasta3
      FBretencion3
      FEretencion3
      IGdesde4
      IGhasta4
      FBretencion4
      FEretencion4
      IGdesde5
      IGhasta5
      FBretencion5
      FEretencion5
      IGdesde6
      IGhasta6
      FBretencion6
      FEretencion6
      Retencion_Minima
      Retencion_Maxima
      Retencion_PN_Loc
      Retencion_PN_NPF
      Retencion_PN_PF
      Retencion_PJ_Loc_Loc
      Retencion_PJ_Loc_NPF
      Retencion_PJ_Loc_PF
      Retencion_PJ_PF_Loc
      Retencion_PJ_PF_NPF
      Retencion_PJ_PF_PF
      Retencion_PJ_NPF_Loc
      Retencion_PJ_NPF_NPF
      Retencion_PJ_NPF_PF
      modeloCartaCesion
      modeloCartaGerente
      modeloCartaInstrucciones
      createdAt
      updatedAt
      __typename
    }
  }
`;
export const onUpdateParametroArchive = /* GraphQL */ `
  subscription OnUpdateParametroArchive(
    $filter: ModelSubscriptionParametroArchiveFilterInput
  ) {
    onUpdateParametroArchive(filter: $filter) {
      id
      fecha
      moneda
      cantidadEmitida
      valorNominal
      baseImponible
      noResidente
      IGdesde1
      IGhasta1
      FBretencion1
      FEretencion1
      IGdesde2
      IGhasta2
      FBretencion2
      FEretencion2
      IGdesde3
      IGhasta3
      FBretencion3
      FEretencion3
      IGdesde4
      IGhasta4
      FBretencion4
      FEretencion4
      IGdesde5
      IGhasta5
      FBretencion5
      FEretencion5
      IGdesde6
      IGhasta6
      FBretencion6
      FEretencion6
      Retencion_Minima
      Retencion_Maxima
      Retencion_PN_Loc
      Retencion_PN_NPF
      Retencion_PN_PF
      Retencion_PJ_Loc_Loc
      Retencion_PJ_Loc_NPF
      Retencion_PJ_Loc_PF
      Retencion_PJ_PF_Loc
      Retencion_PJ_PF_NPF
      Retencion_PJ_PF_PF
      Retencion_PJ_NPF_Loc
      Retencion_PJ_NPF_NPF
      Retencion_PJ_NPF_PF
      modeloCartaCesion
      modeloCartaGerente
      modeloCartaInstrucciones
      createdAt
      updatedAt
      __typename
    }
  }
`;
export const onDeleteParametroArchive = /* GraphQL */ `
  subscription OnDeleteParametroArchive(
    $filter: ModelSubscriptionParametroArchiveFilterInput
  ) {
    onDeleteParametroArchive(filter: $filter) {
      id
      fecha
      moneda
      cantidadEmitida
      valorNominal
      baseImponible
      noResidente
      IGdesde1
      IGhasta1
      FBretencion1
      FEretencion1
      IGdesde2
      IGhasta2
      FBretencion2
      FEretencion2
      IGdesde3
      IGhasta3
      FBretencion3
      FEretencion3
      IGdesde4
      IGhasta4
      FBretencion4
      FEretencion4
      IGdesde5
      IGhasta5
      FBretencion5
      FEretencion5
      IGdesde6
      IGhasta6
      FBretencion6
      FEretencion6
      Retencion_Minima
      Retencion_Maxima
      Retencion_PN_Loc
      Retencion_PN_NPF
      Retencion_PN_PF
      Retencion_PJ_Loc_Loc
      Retencion_PJ_Loc_NPF
      Retencion_PJ_Loc_PF
      Retencion_PJ_PF_Loc
      Retencion_PJ_PF_NPF
      Retencion_PJ_PF_PF
      Retencion_PJ_NPF_Loc
      Retencion_PJ_NPF_NPF
      Retencion_PJ_NPF_PF
      modeloCartaCesion
      modeloCartaGerente
      modeloCartaInstrucciones
      createdAt
      updatedAt
      __typename
    }
  }
`;
export const onCreateAsamblea = /* GraphQL */ `
  subscription OnCreateAsamblea($filter: ModelSubscriptionAsambleaFilterInput) {
    onCreateAsamblea(filter: $filter) {
      id
      tipo
      fecha
      hora
      junta
      lugar
      link
      ordenDia
      estado
      email
      registrados
      quorum
      acciones
      participacion
      capital
      acta
      votaciones
      horaCierreQuorum
      cierreQuorum
      presentes
      ausentes
      representados
      votacionTema1
      votacionTema2
      votacionTema3
      votacionTema4
      votacionTema5
      votacionTema6
      votacionTema7
      votacionTema8
      votacionTema9
      votacionTema10
      votacionTema11
      votacionTema12
      votacionTema13
      votacionTema14
      votacionTema15
      habilitanteTema1
      habilitanteTema2
      habilitanteTema3
      habilitanteTema4
      habilitanteTema5
      habilitanteTema6
      habilitanteTema7
      habilitanteTema8
      habilitanteTema9
      habilitanteTema10
      habilitanteTema11
      habilitanteTema12
      habilitanteTema13
      habilitanteTema14
      habilitanteTema15
      temaDividendo
      dividendoPeriodos
      dividendoBeneficiarios
      createdAt
      updatedAt
      __typename
    }
  }
`;
export const onUpdateAsamblea = /* GraphQL */ `
  subscription OnUpdateAsamblea($filter: ModelSubscriptionAsambleaFilterInput) {
    onUpdateAsamblea(filter: $filter) {
      id
      tipo
      fecha
      hora
      junta
      lugar
      link
      ordenDia
      estado
      email
      registrados
      quorum
      acciones
      participacion
      capital
      acta
      votaciones
      horaCierreQuorum
      cierreQuorum
      presentes
      ausentes
      representados
      votacionTema1
      votacionTema2
      votacionTema3
      votacionTema4
      votacionTema5
      votacionTema6
      votacionTema7
      votacionTema8
      votacionTema9
      votacionTema10
      votacionTema11
      votacionTema12
      votacionTema13
      votacionTema14
      votacionTema15
      habilitanteTema1
      habilitanteTema2
      habilitanteTema3
      habilitanteTema4
      habilitanteTema5
      habilitanteTema6
      habilitanteTema7
      habilitanteTema8
      habilitanteTema9
      habilitanteTema10
      habilitanteTema11
      habilitanteTema12
      habilitanteTema13
      habilitanteTema14
      habilitanteTema15
      temaDividendo
      dividendoPeriodos
      dividendoBeneficiarios
      createdAt
      updatedAt
      __typename
    }
  }
`;
export const onDeleteAsamblea = /* GraphQL */ `
  subscription OnDeleteAsamblea($filter: ModelSubscriptionAsambleaFilterInput) {
    onDeleteAsamblea(filter: $filter) {
      id
      tipo
      fecha
      hora
      junta
      lugar
      link
      ordenDia
      estado
      email
      registrados
      quorum
      acciones
      participacion
      capital
      acta
      votaciones
      horaCierreQuorum
      cierreQuorum
      presentes
      ausentes
      representados
      votacionTema1
      votacionTema2
      votacionTema3
      votacionTema4
      votacionTema5
      votacionTema6
      votacionTema7
      votacionTema8
      votacionTema9
      votacionTema10
      votacionTema11
      votacionTema12
      votacionTema13
      votacionTema14
      votacionTema15
      habilitanteTema1
      habilitanteTema2
      habilitanteTema3
      habilitanteTema4
      habilitanteTema5
      habilitanteTema6
      habilitanteTema7
      habilitanteTema8
      habilitanteTema9
      habilitanteTema10
      habilitanteTema11
      habilitanteTema12
      habilitanteTema13
      habilitanteTema14
      habilitanteTema15
      temaDividendo
      dividendoPeriodos
      dividendoBeneficiarios
      createdAt
      updatedAt
      __typename
    }
  }
`;
export const onCreateTituloxJunta = /* GraphQL */ `
  subscription OnCreateTituloxJunta(
    $filter: ModelSubscriptionTituloxJuntaFilterInput
  ) {
    onCreateTituloxJunta(filter: $filter) {
      id
      asambleaID
      accionistaID
      tituloID
      desde
      hasta
      acciones
      tituloEstado
      accionistaEstado
      createdAt
      updatedAt
      __typename
    }
  }
`;
export const onUpdateTituloxJunta = /* GraphQL */ `
  subscription OnUpdateTituloxJunta(
    $filter: ModelSubscriptionTituloxJuntaFilterInput
  ) {
    onUpdateTituloxJunta(filter: $filter) {
      id
      asambleaID
      accionistaID
      tituloID
      desde
      hasta
      acciones
      tituloEstado
      accionistaEstado
      createdAt
      updatedAt
      __typename
    }
  }
`;
export const onDeleteTituloxJunta = /* GraphQL */ `
  subscription OnDeleteTituloxJunta(
    $filter: ModelSubscriptionTituloxJuntaFilterInput
  ) {
    onDeleteTituloxJunta(filter: $filter) {
      id
      asambleaID
      accionistaID
      tituloID
      desde
      hasta
      acciones
      tituloEstado
      accionistaEstado
      createdAt
      updatedAt
      __typename
    }
  }
`;
export const onCreateAccionistasxJunta = /* GraphQL */ `
  subscription OnCreateAccionistasxJunta(
    $filter: ModelSubscriptionAccionistasxJuntaFilterInput
  ) {
    onCreateAccionistasxJunta(filter: $filter) {
      id
      asambleaID
      accionistaID
      identificacion
      nombre
      acciones
      estado
      presente
      horaLlegada
      representanteNombre
      representanteDocumento
      representanteDI
      votacion1
      votacion2
      votacion3
      votacion4
      votacion5
      votacion6
      votacion7
      votacion8
      votacion9
      votacion10
      votacion11
      votacion12
      votacion13
      votacion14
      votacion15
      createdAt
      updatedAt
      __typename
    }
  }
`;
export const onUpdateAccionistasxJunta = /* GraphQL */ `
  subscription OnUpdateAccionistasxJunta(
    $filter: ModelSubscriptionAccionistasxJuntaFilterInput
  ) {
    onUpdateAccionistasxJunta(filter: $filter) {
      id
      asambleaID
      accionistaID
      identificacion
      nombre
      acciones
      estado
      presente
      horaLlegada
      representanteNombre
      representanteDocumento
      representanteDI
      votacion1
      votacion2
      votacion3
      votacion4
      votacion5
      votacion6
      votacion7
      votacion8
      votacion9
      votacion10
      votacion11
      votacion12
      votacion13
      votacion14
      votacion15
      createdAt
      updatedAt
      __typename
    }
  }
`;
export const onDeleteAccionistasxJunta = /* GraphQL */ `
  subscription OnDeleteAccionistasxJunta(
    $filter: ModelSubscriptionAccionistasxJuntaFilterInput
  ) {
    onDeleteAccionistasxJunta(filter: $filter) {
      id
      asambleaID
      accionistaID
      identificacion
      nombre
      acciones
      estado
      presente
      horaLlegada
      representanteNombre
      representanteDocumento
      representanteDI
      votacion1
      votacion2
      votacion3
      votacion4
      votacion5
      votacion6
      votacion7
      votacion8
      votacion9
      votacion10
      votacion11
      votacion12
      votacion13
      votacion14
      votacion15
      createdAt
      updatedAt
      __typename
    }
  }
`;
export const onCreateAccionistaArchive = /* GraphQL */ `
  subscription OnCreateAccionistaArchive(
    $filter: ModelSubscriptionAccionistaArchiveFilterInput
  ) {
    onCreateAccionistaArchive(filter: $filter) {
      fecha
      id
      tipoIdentificacion
      identificacion
      nombre
      cantidadAcciones
      participacion
      tipoAcciones
      estado
      tipoPersona
      pn_primerNombre
      pn_segundoNombre
      pn_apellidoPaterno
      pn_apellidoMaterno
      decevale
      direccionPais
      paisNacionalidad
      createdAt
      updatedAt
      __typename
    }
  }
`;
export const onUpdateAccionistaArchive = /* GraphQL */ `
  subscription OnUpdateAccionistaArchive(
    $filter: ModelSubscriptionAccionistaArchiveFilterInput
  ) {
    onUpdateAccionistaArchive(filter: $filter) {
      fecha
      id
      tipoIdentificacion
      identificacion
      nombre
      cantidadAcciones
      participacion
      tipoAcciones
      estado
      tipoPersona
      pn_primerNombre
      pn_segundoNombre
      pn_apellidoPaterno
      pn_apellidoMaterno
      decevale
      direccionPais
      paisNacionalidad
      createdAt
      updatedAt
      __typename
    }
  }
`;
export const onDeleteAccionistaArchive = /* GraphQL */ `
  subscription OnDeleteAccionistaArchive(
    $filter: ModelSubscriptionAccionistaArchiveFilterInput
  ) {
    onDeleteAccionistaArchive(filter: $filter) {
      fecha
      id
      tipoIdentificacion
      identificacion
      nombre
      cantidadAcciones
      participacion
      tipoAcciones
      estado
      tipoPersona
      pn_primerNombre
      pn_segundoNombre
      pn_apellidoPaterno
      pn_apellidoMaterno
      decevale
      direccionPais
      paisNacionalidad
      createdAt
      updatedAt
      __typename
    }
  }
`;
export const onCreateCertificado = /* GraphQL */ `
  subscription OnCreateCertificado(
    $filter: ModelSubscriptionCertificadoFilterInput
  ) {
    onCreateCertificado(filter: $filter) {
      id
      cer_accionista_id
      cer_nombre
      cer_identificacion
      cer_acciones
      cer_valor_nominal
      cer_fecha_emision
      cer_emisor
      cer_estado
      cer_fecha_baja
      cer_motivo_baja
      createdAt
      updatedAt
      __typename
    }
  }
`;
export const onUpdateCertificado = /* GraphQL */ `
  subscription OnUpdateCertificado(
    $filter: ModelSubscriptionCertificadoFilterInput
  ) {
    onUpdateCertificado(filter: $filter) {
      id
      cer_accionista_id
      cer_nombre
      cer_identificacion
      cer_acciones
      cer_valor_nominal
      cer_fecha_emision
      cer_emisor
      cer_estado
      cer_fecha_baja
      cer_motivo_baja
      createdAt
      updatedAt
      __typename
    }
  }
`;
export const onDeleteCertificado = /* GraphQL */ `
  subscription OnDeleteCertificado(
    $filter: ModelSubscriptionCertificadoFilterInput
  ) {
    onDeleteCertificado(filter: $filter) {
      id
      cer_accionista_id
      cer_nombre
      cer_identificacion
      cer_acciones
      cer_valor_nominal
      cer_fecha_emision
      cer_emisor
      cer_estado
      cer_fecha_baja
      cer_motivo_baja
      createdAt
      updatedAt
      __typename
    }
  }
`;
