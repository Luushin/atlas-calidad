const jwt = require("jsonwebtoken");
const { authRequired, requireRole } = require("../../src/middleware/auth");

function mockRes() {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
}

describe("Middleware de autenticación y roles (NFR-SEG-1, NFR-SEG-3)", () => {
  test("rechaza con 401 cuando no hay cabecera Authorization", () => {
    const req = { headers: {} };
    const res = mockRes();
    const next = jest.fn();

    authRequired(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  test("rechaza con 401 cuando el formato no es Bearer", () => {
    const req = { headers: { authorization: "Basic abc123" } };
    const res = mockRes();
    const next = jest.fn();

    authRequired(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  test("rechaza con 401 cuando el token está mal formado", () => {
    const req = { headers: { authorization: "Bearer token-invalido" } };
    const res = mockRes();
    const next = jest.fn();

    authRequired(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  test("rechaza con 401 cuando el token está expirado", () => {
    const expired = jwt.sign({ id: 1, rol: "ADMIN" }, process.env.JWT_SECRET, {
      expiresIn: -10,
    });
    const req = { headers: { authorization: `Bearer ${expired}` } };
    const res = mockRes();
    const next = jest.fn();

    authRequired(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  test("permite continuar y carga req.user cuando el token es válido", () => {
    const token = jwt.sign(
      { id: 7, email: "ana@atlas.cl", rol: "ADMIN" },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );
    const req = { headers: { authorization: `Bearer ${token}` } };
    const res = mockRes();
    const next = jest.fn();

    authRequired(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(req.user.id).toBe(7);
    expect(req.user.rol).toBe("ADMIN");
  });

  test("requireRole bloquea con 403 cuando el rol no está autorizado", () => {
    const req = { user: { id: 3, rol: "CONSULTA" } };
    const res = mockRes();
    const next = jest.fn();

    requireRole("ADMIN")(req, res, next);

    expect(res.status).toHaveBeenCalledWith(403);
    expect(next).not.toHaveBeenCalled();
  });

  test("requireRole permite continuar cuando el rol está autorizado", () => {
    const req = { user: { id: 1, rol: "ADMIN" } };
    const res = mockRes();
    const next = jest.fn();

    requireRole("ADMIN", "OPERADOR")(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
  });
});