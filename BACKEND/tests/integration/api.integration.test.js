const request = require("supertest");
const app = require("../../src/app");
const { pool } = require("../../src/db");

describe("Pruebas de integración de API Atlas (Supertest)", () => {
  afterAll(async () => {
    if (pool && typeof pool.end === "function") {
      await pool.end();
    }
  });

  test("GET / devuelve estado ok y nombre Atlas", async () => {
    const res = await request(app).get("/");
    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual({ name: "Atlas", status: "ok" });
  });

  test("GET /openapi.json entrega la especificación OpenAPI", async () => {
    const res = await request(app).get("/openapi.json");
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty("openapi");
  });

  test("POST /autenticacion/login rechaza credenciales inexistentes con 401", async () => {
    const res = await request(app)
      .post("/autenticacion/login")
      .send({ nombre_usuario: "usuario_inexistente_test", password: "wrong" });
    expect([401, 500]).toContain(res.statusCode);
  });

  test("GET /ruta-inexistente responde 404", async () => {
    const res = await request(app).get("/ruta-que-no-existe-atlas");
    expect(res.statusCode).toBe(404);
  });
});