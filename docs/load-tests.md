# Load tests

## Stage 2: before Redis and queues

**Setup:** M2 MacBook Air with 8GB of RAM, production build, one Node process, 1,000 links, k6 on the same machine. The test is `load/redirect.js`.

| Request | Visitors | Requests per second | p95 | Errors |
|---|---|---|---|---|
| `GET` | 10 | 5,100 | 2.54 ms | 0 |
| `GET` | 50 | 5,192 | 12.15 ms | 0 |
| `HEAD` (click not saved) | 50 | 8,100 | 8.14 ms | 0 |

p95 means that 95 of 100 requests took this long or less.

**Finding:** Node uses about 108% CPU, so one core is the limit, not MongoDB.
