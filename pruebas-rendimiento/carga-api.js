import http from "k6/http";
import { check, sleep } from "k6";

export const options = {
  stages: [
    { duration: "10s", target: 10 }, // Sube a 10 usuarios virtuales
    { duration: "20s", target: 25 }, // Mantiene 25 usuarios simultáneos
    { duration: "10s", target: 0 },  // Baja gradualmente a 0
  ],
  thresholds: {
    http_req_duration: ["p(95)<500"], // El 95% de peticiones debe responder en menos de 500 ms
    http_req_failed: ["rate<0.05"],   // Menos del 5% de errores permitidos
  },
};

const BASE_URL = __ENV.BASE_URL || "http://localhost:4450";

export function setup() {
  const res = http.post(
    `${BASE_URL}/autenticacion/login`,
    JSON.stringify({ nombre_usuario: "admin", password: "admin" }),
    { headers: { "Content-Type": "application/json" } }
  );
  const body = res.json();
  return { token: body ? body.token : "" };
}

export default function (data) {
  const params = {
    headers: {
      Authorization: `Bearer ${data.token}`,
      "Content-Type": "application/json",
    },
  };

  const r1 = http.get(`${BASE_URL}/`);
  check(r1, { "status raíz 200": (r) => r.status === 200 });

  const r2 = http.get(`${BASE_URL}/clientes`, params);
  check(r2, { "status clientes 200": (r) => r.status === 200 });

  sleep(0.5);
}
