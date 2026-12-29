# Page-view records from the edge

Before the sites moved to Cloudflare, the origin server served every public page and recorded each
request (its host, site, path, query, status and user agent) for its dashboards: traffic by site,
crawlers by operator, the pages read most. Once a host's Cloudflare Worker serves its pages, those
requests no longer reach the origin. The Worker sends the same record to the origin instead, after
it has answered the visitor (`ctx.waitUntil`), so the dashboards keep their data. This page is the
contract of the endpoint that receives them. The Worker's half is `packages/edge/src/pageviews.ts`.

## Which requests are recorded

The same ones the origin recorded:

- `GET` and `HEAD` only;
- every security probe (`packages/edge/src/probes.ts`), with the 404 it got;
- not `/healthz`, `/__manifest`, `/api` and below, `/app` and below, `/mxdp` and below, the paths of
  the Worker variable `ORIGIN_PATHS` and below (the admin console), `/assets/` and below;
- not files ending in `.avif`, `.css`, `.gif`, `.ico`, `.jpeg`, `.jpg`, `.js`, `.map`, `.mp3`, `.png`,
  `.svg`, `.webmanifest`, `.webp`, `.woff` or `.woff2`.

Requests the Worker passes to the origin (the API, the console, the admin console, forms, One's
install script) are not recorded by the Worker: the origin answers them and records what it records
today.

## The request

```http
POST <PAGEVIEW_PATH> HTTP/1.1
Host: <the host the page was requested on: kition.ai, one.kition.ai or developer.kition.ai>
Authorization: Bearer <PAGEVIEW_SECRET>
Content-Type: application/json
User-Agent: kition-edge

{"views":[{"host":"one.kition.ai","site":"one","path":"/pricing","rawQuery":"ref=x","method":"GET","statusCode":200,"userAgent":"GPTBot/1.2","occurredAt":1733300000000}]}
```

- The Worker sends it to its own host (a same-zone request from a Worker goes to the origin, not to a
  Worker), at the path of its variable `PAGEVIEW_PATH`, with its secret `PAGEVIEW_SECRET` as a
  bearer token. Without either, it sends nothing.
- `views` is a list; the Worker sends one view per request today. A receiver must accept more.
- Each view:

| Field | Type | What |
| --- | --- | --- |
| `host` | string | The request's host, lower case, without port or trailing dot |
| `site` | string | `ai`, `one` or `dev` |
| `path` | string | The decoded path, cleaned (`//docs/./a/` is `/docs/a`), at most 512 characters; no query |
| `rawQuery` | string | The query as requested, without `?` (`""` when there is none). The origin inspected the query for probes and stored none of it; the receiver keeps that rule |
| `method` | string | `GET` or `HEAD` |
| `statusCode` | number | The status the visitor got (200, 301, 302, 304, 404, ...) |
| `userAgent` | string | The request's `User-Agent`, as sent (`""` when none). The receiver classifies crawlers from it, as the origin did |
| `occurredAt` | number | When the Worker answered, in milliseconds since the Unix epoch |

## The response

- `204 No Content` (or any 2xx) when the views were taken.
- `401` when the bearer token is missing or wrong (compare it in constant time).
- The Worker reads nothing from the response and never retries: a record that does not arrive is
  dropped. It has up to 30 seconds after answering the visitor (Cloudflare's limit for
  `waitUntil`).

## Where the endpoint lives

Put `PAGEVIEW_PATH` under `/api/` (for example `/api/edge/pageviews`): every host passes `/api/` and
below to the origin, so a visitor who requests the path reaches the origin, which refuses it without
the secret, rather than the site's 404 page. The path and the secret are set on each Worker
(docs/deploy.md); neither is in this repository.
