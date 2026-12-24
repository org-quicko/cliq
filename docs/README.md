# Cliq documentation

The source of the Cliq documentation site, built with [Mintlify](https://mintlify.com). Pages are MDX files, and navigation and theme are set in `docs.json`.

## Structure

```text
docs/
├── index.mdx, quickstart.mdx, concepts.mdx
├── configuration/     # Environment variables and authentication
├── events/            # Webhook event reference
├── api-reference/     # API overview
├── openapi.json       # Source of every API endpoint page
└── docs.json
```

A new page appears in the site only after you add it to `navigation` in `docs.json`.

Mintlify makes the endpoint pages from `openapi.json`. When an endpoint changes, edit `openapi.json`. For a new endpoint, also add its method and path to `navigation`. Restart `mint dev` if a page does not show the change.

## Preview locally

Install the [Mintlify CLI](https://www.npmjs.com/package/mint):

```bash
npm i -g mint
```

Run it from this directory. The `--port` option avoids the Cliq API's default port, 3000.

```bash
mint dev --port 3333
```

Check for broken links before you open a pull request:

```bash
mint broken-links
```
