import { check, sleep } from 'k6';
import http from 'k6/http';
import { authHeaders, BASE_URL, loginAndGetToken } from './helpers.js';

export const options = {
  stages: [
    { duration: '10s', target: 5 },
    { duration: '10s', target: 40 },
    { duration: '20s', target: 40 },
    { duration: '10s', target: 0 },
  ],
  thresholds: {
    http_req_failed: ['rate<0.1'],
    http_req_duration: ['p(95)<1500'],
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
    tags: { name: 'reports_list_spike' },
  });

  check(response, { 'reports list spike 200': (r) => r.status === 200 });
  sleep(0.5);
}
