// Load test for GET /:code. k6 runs this file, not Node.
//
// 1. npm run load:fill    (once, adds the 1,000 links)
// 2. npm run build
// 3. npm run load:app     (the production build on port 3100; keep it running)
// 4. k6 run load/redirect.js     (in another terminal)
import http from 'k6/http';
import { check } from 'k6';

// Not port 3000, so a test never hits the app and database you use by hand.
const BASE_URL = 'http://127.0.0.1:3100';

// The codes made by load/fill-links.js: load000, load001 ... load999.
const CODES = Array.from(
  { length: 1000 },
  (_, i) => `load${String(i).padStart(3, '0')}`,
);

export const options = {
  // A VU (virtual user) is one pretend visitor. It runs the main function again
  // and again. `target` is how many VUs are active at the end of each stage.
  stages: [
    { duration: '10s', target: 50 }, // warm up: go from 1 to 50 visitors
    { duration: '30s', target: 50 }, // stay at 50: the part we care about
    { duration: '5s', target: 0 }, // slow down and stop
  ],

  // Never follow a redirect. k6 reads our 302 and stops there, so no traffic
  // goes to the real website behind the link.
  maxRedirects: 0,

  // Pass or fail rules. Here the test fails if 1% or more of requests fail.
  // k6 counts 200 to 399 as success, so our 302 is a success.
  // There is no speed rule yet: first we measure, then we choose a goal.
  thresholds: {
    http_req_failed: ['rate<0.01'],
    checks: ['rate>0.99'], // at least 99% must be a 302
  },

  // The numbers in the report. p(95) = 200ms means that 95 of 100 requests
  // took 200ms or less. med is the middle value.
  summaryTrendStats: ['avg', 'med', 'p(95)', 'p(99)', 'max'],
};

// Runs once, before the visitors start. It stops the test if the app isn't
// ready. It uses HEAD because HEAD doesn't save a click.
export function setup() {
  const response = http.head(`${BASE_URL}/${CODES[0]}`);
  if (response.status !== 302) {
    throw new Error(
      `Expected 302 but got ${response.status}. Is "npm run load:app" running, and did you run "npm run load:fill"?`,
    );
  }
}

// The main function: what one visitor does, again and again.
export default function () {
  // Group the URLs under one name (see "URL grouping" in the k6 docs), or k6
  // tracks 1,000 different URLs separately and uses more memory.
  const code = CODES[Math.floor(Math.random() * CODES.length)];

  const response = http.get(`${BASE_URL}/${code}`, {
    tags: { name: '/:code' },
  });
  check(response, {
    'page is OK': (r) => r.status === 302,
  });
}
