# Architecture document

## Ingestion under load
The request path stays intentionally small:
- verify API key
- enforce rate limit
- validate events
- write raw event rows
- perform lightweight normalized writes

Heavy analytics recomputation is not done in the request path.

## Query strategy
The app uses raw tables for detail views and rollup tables for trend/anomaly queries.

### What breaks first when volume doubles
1. long-window percentile trace queries
2. high-cardinality session path analysis
3. write amplification from extra indexes

## Tenant isolation
Every org-owned row carries `org_id` and RLS is enabled on org-scoped and access-control tables.

### Realistic bypass scenario
A user edits the URL or payload to point to another org. DB RLS still filters the rows out.

## Rejected decisions
- rejected app-only org filtering
- rejected raw-query-everything analytics
- rejected heavy synchronous ingestion processing
