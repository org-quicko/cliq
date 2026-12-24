# Documentation project instructions

## About this project

- This is the documentation site for Cliq, a self-hosted affiliate platform, built on [Mintlify](https://mintlify.com)
- Pages are MDX files with YAML frontmatter
- Configuration lives in `docs.json`
- Endpoint pages are generated from `openapi.json`. Do not write MDX pages for endpoints
- Copy response examples in `openapi.json` from a running API. Do not invent them
- The code in `../api` and `../frontend` is the source of truth. Check behaviour there before you document it

## Terminology

- **Program**: an affiliate campaign
- **User**: a team member who manages programs. Program roles are super admin, admin, editor, and viewer
- **Promoter**: an affiliate. Do not call a promoter a "user"
- **Member**: a person on a promoter's team. Roles are admin, editor, and viewer
- **Circle**: a group of promoters. **Function**: a rule that belongs to a circle
- **Admin portal** (`/admin`) and **promoter portal** (`/`)
- **Contact**: a referred end user. **Signup** and **purchase** are conversions

## Style preferences

- Use active voice and second person ("you")
- Keep sentences concise — one idea per sentence
- Use sentence case for headings
- Bold for UI elements: Click **Settings**
- Code formatting for file names, commands, paths, and code references

## Content boundaries

- Document behaviour that exists in the code, not planned features
- Do not include real secrets, keys, or customer data in examples
