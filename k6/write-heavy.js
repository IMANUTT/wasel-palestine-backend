import http from 'k6/http';
import { check, sleep } from 'k6';
import {
  authHeaders,
  BASE_URL,
  loginAndGetToken,
  randomReportPayload,
} from './helpers.js';

export const options = {
  vus: 8,
  duration: '30s',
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
  const response = http.post(
    `${BASE_URL}/reports`,
    JSON.stringify(randomReportPayload()),
    {
      headers: authHeaders(data.token),
      tags: { name: 'reports_create' },
    },
  );

  check(response, {
    'report create 200 or 201': (r) => r.status === 200 || r.status === 201,
  });

  sleep(1);
}
