import http from 'k6/http';
import { check, sleep } from 'k6';
import { authHeaders, BASE_URL, loginAndGetToken } from './helpers.js';

export const options = {
  vus: 5,
  duration: '5m',
  thresholds: {
    http_req_failed: ['rate<0.05'],
    http_req_duration: ['p(95)<1200'],
  },
};

export function setup() {
  return {
    token: loginAndGetToken(),
  };
}

export default function (data) {
  const response = http.get(`${BASE_URL}/reports?page=1&limit=20`, {
    headers: authHeaders(data.token),
    tags: { name: 'reports_list_soak' },
  });

  check(response, { 'reports list soak 200': (r) => r.status === 200 });
  sleep(1);
}
