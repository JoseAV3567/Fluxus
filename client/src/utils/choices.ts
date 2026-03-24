// choice.ts

export const GENDER_OPTIONS = [
    { id: "M", name: "MASCULINO" },
    { id: "F", name: "FEMENINO" },
    { id: "NB", name: "NO BINARIO" },
    { id: "O", name: "OTRO" },
    { id: "PN", name: "PREFIERO NO DECIRLO" },
];

export const RELATIONSHIP_OPTIONS = [
    { id: "PADRE", name: "PADRE" },
    { id: "MADRE", name: "MADRE" },
    { id: "CONYUGE", name: "CÓNYUGE / PAREJA" },
    { id: "HIJO", name: "HIJO (A)" },
    { id: "HERMANO", name: "HERMANO (A)" },
    { id: "ABUELO", name: "ABUELO (A)" },
    { id: "TIO", name: "TÍO (A)" },
    { id: "PRIMO", name: "PRIMO (A)" },
    { id: "AMIGO", name: "AMIGO (A)" },
    { id: "OTRO", name: "OTRO" },
];

export const BLOOD_TYPE_OPTIONS = [
    { id: "A+", name: "A+" }, { id: "A-", name: "A-" },
    { id: "B+", name: "B+" }, { id: "B-", name: "B-" },
    { id: "AB+", name: "AB+" }, { id: "AB-", name: "AB-" },
    { id: "O+", name: "O+" }, { id: "O-", name: "O-" },
];

export const ALLERGY_OPTIONS = [
    { id: "NINGUNA", name: "NINGUNA" },
    { id: "ALIMENTARIA", name: "ALERGIA ALIMENTARIA" },
    { id: "MEDICAMENTOS", name: "ALERGIA A MEDICAMENTOS" },
    { id: "POLEN", name: "ALERGIA AL POLEN / POLVO" },
    { id: "INSECTOS", name: "ALERGIA A PICADURAS" },
    { id: "LATEX", name: "ALERGIA AL LÁTEX" },
    { id: "OTRA", name: "OTRA ALERGIA" },
];

export const CHRONIC_DISEASE_OPTIONS = [
    { id: "NINGUNA", name: "NINGUNA" },
    { id: "DIABETES", name: "DIABETES" },
    { id: "HIPERTENSION", name: "HIPERTENSIÓN ARTERIAL" },
    { id: "ASMA", name: "ASMA" },
    { id: "CARDIOPATIA", name: "ENFERMEDAD CARDÍACA" },
    { id: "EPILEPSIA", name: "EPILEPSIA" },
    { id: "TIROIDES", name: "PROBLEMAS DE TIROIDES" },
    { id: "INSUFICIENCIA_RENAL", name: "INSUFICIENCIA RENAL" },
    { id: "OTRA", name: "OTRA ENFERMEDAD" },
];

export const DEGREE_OPTIONS = [
    { id: "SECUNDARIA", name: "SECUNDARIA" },
    { id: "PREPARATORIA", name: "PREPARATORIA / BACHILLERATO" },
    { id: "TECNICO", name: "TÉCNICO / CARRERA CORTA" },
    { id: "LICENCIATURA", name: "LICENCIATURA / INGENIERÍA" },
    { id: "MAESTRIA", name: "MAESTRÍA" },
    { id: "DOCTORADO", name: "DOCTORADO" },
    { id: "TRUNCA", name: "CARRERA TRUNCA" },
    { id: "OTRO", name: "OTRO" },
];

export const CONTRACT_TYPE_OPTIONS = [
    { id: "INDETERMINADO", name: "TIEMPO INDETERMINADO" },
    { id: "DETERMINADO", name: "TIEMPO DETERMINADO" },
    { id: "HONORARIOS", name: "HONORARIOS / ASIMILADOS" },
    { id: "PRACTICAS", name: "PRÁCTICAS / BECARIO" },
    { id: "TEMPORADA", name: "POR TEMPORADA" },
    { id: "OTRO", name: "OTRO" },
];