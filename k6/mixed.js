import http from 'k6/http';
import { check, sleep } from 'k6';
import {
  authHeaders,
  BASE_URL,
  loginAndGetToken,
  randomReportPayload,
} from './helpers.js';

export const options = {
  vus: 10,
  duration: '45s',
  thresholds: {
    http_req_failed: ['rate<0.05'],
    http_req_duration: ['p(95)<1000'],
  },
};

export function setup() {
  return {
    token: loginAndGetToken(),
  };
}

export default function (data) {
  const headers = authHeaders(data.token);

  const listResponse = http.get(`${BASE_URL}/reports?page=1&limit=20`, {
    headers,
    tags: { name: 'reports_list' },
  });
  check(listResponse, { 'reports list 200': (r) => r.status === 200 });

  const createResponse = http.post(
    `${BASE_URL}/reports`,
    JSON.stringify(randomReportPayload()),
    {
      headers,
      tags: { name: 'reports_create' },
    },
  );
  check(createResponse, {
    'report create 200 or 201': (r) => r.status === 200 || r.status === 201,
  });

  const incidentsResponse = http.get(`${BASE_URL}/incidents?page=1&limit=20`, {
    headers,
    tags: { name: 'incidents_list' },
  });
  check(incidentsResponse, { 'incidents list 200': (r) => r.status === 200 });

  sleep(1);
}
