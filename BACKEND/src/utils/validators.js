function validateRutFormat(rut) {
  if (typeof rut !== "string") return false;
  return /^[0-9]{7,8}-[0-9kK]$/.test(rut.trim());
}

const VALID_TRANSITIONS = {
  BORRADOR: ["ACTIVO", "CANCELADO"],
  ACTIVO: ["FINALIZADO", "SUSPENDIDO", "CANCELADO"],
  SUSPENDIDO: ["ACTIVO", "CANCELADO"],
  FINALIZADO: [],
  CANCELADO: [],
};

function isValidStatusTransition(currentStatus, nextStatus) {
  const allowed = VALID_TRANSITIONS[currentStatus];
  if (!allowed) return false;
  return allowed.includes(nextStatus);
}

function calculateContractTotal(amount, taxRate = 0.19) {
  if (typeof amount !== "number" || amount < 0 || taxRate < 0) {
    throw new Error("Monto o tasa inválidos");
  }
  return Math.round(amount * (1 + taxRate));
}

function hasValidPermissions(role, action) {
  const permissions = {
    ADMIN: ["READ", "CREATE", "UPDATE", "DELETE"],
    OPERADOR: ["READ", "CREATE", "UPDATE"],
    CONSULTA: ["READ"],
  };
  return Boolean(permissions[role] && permissions[role].includes(action));
}

module.exports = {
  validateRutFormat,
  isValidStatusTransition,
  calculateContractTotal,
  hasValidPermissions,
};