import http from 'k6/http';
import { check, fail } from 'k6';

const BASE_URL = __ENV.K6_BASE_URL || 'http://localhost:3000/api/v1';
const EMAIL = __ENV.K6_EMAIL || 'test1@example.com';
const PASSWORD = __ENV.K6_PASSWORD || '123456';

export { BASE_URL };

export function loginAndGetToken() {
  const response = http.post(
    `${BASE_URL}/auth/login`,
    JSON.stringify({
      email: EMAIL,
      password: PASSWORD,
    }),
    {
      headers: { 'Content-Type': 'application/json' },
      tags: { name: 'auth_login' },
    },
  );

  const ok = check(response, {
    'login status is 201 or 200': (r) => r.status === 200 || r.status === 201,
    'login returned access token': (r) => {
      const body = safeJson(r);
      return typeof body.accessToken === 'string' && body.accessToken.length > 0;
    },
  });

  if (!ok) {
    fail(`Login failed: status=${response.status}, body=${response.body}`);
  }

  return safeJson(response).accessToken;
}

export function authHeaders(token) {
  return {
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
  };
}

export function randomReportPayload() {
  const categories = ['DELAY', 'CLOSURE', 'ACCIDENT', 'WEATHER_HAZARD', 'OTHER'];
  const category = categories[Math.floor(Math.random() * categories.length)];
  const lat = 31.49 + Math.random() * 0.05;
  const lon = 35.08 + Math.random() * 0.06;

  return {
    category,
    description: `k6 generated report ${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    locationLat: Number(lat.toFixed(6)),
    locationLong: Number(lon.toFixed(6)),
  };
}

export function safeJson(response) {
  try {
    return response.json();
  } catch {
    return {};
  }
}
