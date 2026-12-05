# security-headers

The Content-Security-Policy of the konomi Workers. The shared response headers, the `_headers` file and the Web Analytics beacon come from `@r_masseater/masseater-utils`.

- Add a header to masseater-utils instead of writing it in a Worker, so every Worker sends the same set.
- `contentSecurityPolicy` stays here because masseater-utils' `contentSecurityPolicy` cannot add `connect-src` sources, which the Apple Music connect page needs. Move it to masseater-utils once that accepts them.
