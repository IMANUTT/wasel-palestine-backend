import http from 'k6/http';
import { check, sleep } from 'k6';
import { authHeaders, BASE_URL, loginAndGetToken } from './helpers.js';

export const options = {
  vus: 10,
  duration: '30s',
  thresholds: {
    http_req_failed: ['rate<0.05'],
    http_req_duration: ['p(95)<800'],
  },
};

export function setup() {
  return {
    token: loginAndGetToken(),
  };
}

export default function (data) {
  const headers = authHeaders(data.token);

  const responses = http.batch([
    ['GET', `${BASE_URL}/reports?page=1&limit=20`, null, { headers, tags: { name: 'reports_list' } }],
    ['GET', `${BASE_URL}/incidents?page=1&limit=20`, null, { headers, tags: { name: 'incidents_list' } }],
    ['GET', `${BASE_URL}/checkpoints?page=1&limit=20`, null, { headers, tags: { name: 'checkpoints_list' } }],
    ['GET', `${BASE_URL}/routes/history`, null, { tags: { name: 'routes_history' } }],
  ]);

  check(responses[0], { 'reports list 200': (r) => r.status === 200 });
  check(responses[1], { 'incidents list 200': (r) => r.status === 200 });
  check(responses[2], { 'checkpoints list 200': (r) => r.status === 200 });
  check(responses[3], { 'routes history 200': (r) => r.status === 200 });

  sleep(1);
}
