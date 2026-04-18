# Performance Testing Report

## Tool Used
- `k6`

## Test Environment
- Application: `Wasel Palestine Backend`
- Base URL: `http://localhost:3000/api/v1`
- Execution method: `grafana/k6` via Docker
- Database: PostgreSQL via Docker
- Auth user used in tests: `test1@example.com`

## Workloads Required by the Project
- Read-heavy workload
- Write-heavy workload
- Mixed workload
- Spike test
- Soak test

## 1. Read-Heavy Workload

### Scenario
- 10 virtual users
- Duration: 30 seconds
- Endpoints exercised:
  - `GET /reports`
  - `GET /incidents`
  - `GET /checkpoints`
  - `GET /routes/history`

### Results
- Total HTTP requests: `1189`
- Request failure rate: `0.00%`
- Average response time: `23.23 ms`
- Median response time: `15.52 ms`
- p90 latency: `37.68 ms`
- p95 latency: `55.92 ms`
- Maximum response time: `224.66 ms`
- Throughput: `38.26 requests/sec`

### Interpretation
- The backend handled read-heavy traffic reliably with zero failures.
- The p95 latency stayed well below the configured threshold of `800 ms`.
- This indicates good performance for common read operations under moderate concurrent load.

## 2. Write-Heavy Workload

### Scenario
- Script: `k6/write-heavy.js`
- Focus: repeated `POST /reports`

### Results
- Total HTTP requests: `241`
- Request failure rate: `0.00%`
- Average response time: `16.89 ms`
- Median response time: `14.92 ms`
- p90 latency: `19.00 ms`
- p95 latency: `21.58 ms`
- Maximum response time: `109.80 ms`
- Throughput: `7.86 requests/sec`

### Interpretation
- The backend handled repeated report creation requests successfully with zero failures.
- Write operations remained stable under concurrent load.
- The p95 latency stayed far below the configured threshold of `1200 ms`.
- This indicates that report submission and database write handling performed efficiently under moderate write pressure.

## 3. Mixed Workload

### Scenario
- Script: `k6/mixed.js`
- Focus: combined read and write traffic

### Results
- Total HTTP requests: `1321`
- Request failure rate: `0.00%`
- Average response time: `13.01 ms`
- Median response time: `11.10 ms`
- p90 latency: `18.36 ms`
- p95 latency: `24.81 ms`
- Maximum response time: `126.55 ms`
- Throughput: `28.72 requests/sec`

### Interpretation
- The backend handled mixed read/write traffic successfully with zero failures.
- Combined listing and report creation operations remained stable under concurrent usage.
- The p95 latency stayed far below the configured threshold of `1000 ms`.
- These results suggest the system can support realistic day-to-day API usage with good responsiveness.

## 4. Spike Test

### Scenario
- Script: `k6/spike.js`
- Focus: sudden jump in concurrent users

### Results
- Total HTTP requests: `2464`
- Request failure rate: `0.00%`
- Average response time: `10.56 ms`
- Median response time: `10.23 ms`
- p90 latency: `12.14 ms`
- p95 latency: `12.88 ms`
- Maximum response time: `98.36 ms`
- Throughput: `49.05 requests/sec`
- Peak configured load: `40 VUs`

### Interpretation
- The backend remained stable during a sudden spike in traffic up to 40 virtual users.
- No request failures were observed during the spike scenario.
- The p95 latency remained very low and well below the configured threshold of `1500 ms`.
- This indicates strong short-burst resilience for read-heavy traffic under sudden load increases.

## 5. Soak Test

### Scenario
- Script: `k6/soak.js`
- Focus: long-running steady load

### Results
- Total HTTP requests: `1486`
- Request failure rate: `0.00%`
- Average response time: `10.63 ms`
- Median response time: `10.20 ms`
- p90 latency: `12.21 ms`
- p95 latency: `13.16 ms`
- Maximum response time: `116.42 ms`
- Throughput: `4.94 requests/sec`
- Duration: `5 minutes`
- Concurrent users: `5 VUs`

### Interpretation
- The backend remained stable during a long-running soak test with sustained traffic.
- No request failures were observed during the entire 5-minute execution.
- Response times stayed consistently low throughout the run.
- This suggests no obvious short-term degradation under prolonged steady load.

## Bottlenecks / Limitations
- No major bottlenecks were observed during the tested workloads.
- The current performance tests focused primarily on internal API/database behavior and did not heavily stress external provider dependencies such as weather or route APIs.
- Authentication is performed during test setup, so the reported workload metrics emphasize endpoint performance more than repeated login pressure.
- Long-term production performance may still depend on infrastructure capacity, database indexing, and external API availability.

## Optimizations Applied
- Added validation and type-safety cleanup.
- Fixed audit log persistence mismatch with database schema.
- Improved role-based access behavior and refresh token handling.
- Added dedicated k6 scripts for reproducible load testing.

## Conclusion
- The backend met acceptable performance expectations across read-heavy, write-heavy, mixed, spike, and soak workloads.
- All executed tests completed with `0.00%` request failure rate.
- Response times remained consistently low, and p95 latency stayed well below the configured thresholds in all scenarios.
- Based on these results, the system appears stable and responsive for the tested API workloads.
![alt text](db_wasel.png)