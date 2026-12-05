# AWS: S3 + CloudFront

1. Run `npm run build` and upload `dist/` to a private S3 bucket: `aws s3 sync dist s3://YOUR-BUCKET --delete`.
2. Create a CloudFront distribution with that bucket as origin, using Origin Access Control.
3. Set the default root object to `index.html`.
4. S3 does not resolve `/path/` to `/path/index.html`. Add a CloudFront Function on _viewer request_:

```js
function handler(event) {
  var request = event.request;
  if (request.uri.endsWith('/')) request.uri += 'index.html';
  return request;
}
```

5. Add custom error responses for 403 and 404 that return `/404.html` with status 404.
6. Under **Policies → Response headers**, create a policy and add each header below as a
   _custom header_ with "Origin override" on. Attach it to the default behaviour.

| Header                    | Value                                                                                                                                                                                              |
| ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Content-Security-Policy   | default-src 'self'; script-src 'self'; style-src 'self'; font-src 'self'; img-src 'self' data:; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none' |
| Strict-Transport-Security | max-age=31536000; includeSubDomains                                                                                                                                                                |
| X-Content-Type-Options    | nosniff                                                                                                                                                                                            |
| Referrer-Policy           | strict-origin-when-cross-origin                                                                                                                                                                    |
| Permissions-Policy        | camera=(), microphone=(), geolocation=(), payment=(), usb=()                                                                                                                                       |

7. Add a second behaviour for `/_astro/*` whose response headers policy has the same headers plus
   `Cache-Control: public, max-age=31536000, immutable`.
8. After each upload, invalidate the cache: `aws cloudfront create-invalidation --distribution-id ID --paths "/*"`.
