const {
  validateRutFormat,
  isValidStatusTransition,
  calculateContractTotal,
  hasValidPermissions,
} = require("../../src/utils/validators");

describe("Reglas de negocio y validaciones de dominio Atlas", () => {
  test("valida RUT chileno con formato correcto (dígito numérico y K)", () => {
    expect(validateRutFormat("12345678-9")).toBe(true);
    expect(validateRutFormat("9876543-K")).toBe(true);
    expect(validateRutFormat("9876543-k")).toBe(true);
  });

  test("rechaza RUT con formato inválido o vacío", () => {
    expect(validateRutFormat("12.345.678-9")).toBe(false);
    expect(validateRutFormat("12345678")).toBe(false);
    expect(validateRutFormat("")).toBe(false);
    expect(validateRutFormat(null)).toBe(false);
  });

  test("permite transiciones de estado válidas de contrato", () => {
    expect(isValidStatusTransition("BORRADOR", "ACTIVO")).toBe(true);
    expect(isValidStatusTransition("ACTIVO", "FINALIZADO")).toBe(true);
    expect(isValidStatusTransition("SUSPENDIDO", "ACTIVO")).toBe(true);
  });

  test("rechaza transiciones de estado inválidas o desde estados terminales", () => {
    expect(isValidStatusTransition("FINALIZADO", "ACTIVO")).toBe(false);
    expect(isValidStatusTransition("CANCELADO", "BORRADOR")).toBe(false);
    expect(isValidStatusTransition("BORRADOR", "FINALIZADO")).toBe(false);
    expect(isValidStatusTransition("DESCONOCIDO", "ACTIVO")).toBe(false);
  });

  test("calcula correctamente el monto total con IVA (19%)", () => {
    expect(calculateContractTotal(100000)).toBe(119000);
    expect(calculateContractTotal(50000, 0)).toBe(50000);
  });

  test("lanza error al calcular total con montos o tasas negativas", () => {
    expect(() => calculateContractTotal(-100)).toThrow();
    expect(() => calculateContractTotal(1000, -0.1)).toThrow();
  });

  test("verifica permisos por rol correctamente", () => {
    expect(hasValidPermissions("ADMIN", "DELETE")).toBe(true);
    expect(hasValidPermissions("OPERADOR", "UPDATE")).toBe(true);
    expect(hasValidPermissions("OPERADOR", "DELETE")).toBe(false);
    expect(hasValidPermissions("CONSULTA", "READ")).toBe(true);
    expect(hasValidPermissions("CONSULTA", "CREATE")).toBe(false);
  });
});