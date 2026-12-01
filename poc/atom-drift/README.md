# Atom Drift

A cinematic Three.js study of one luminous particle wandering through seven different environments: liquid light, smoke, light fields, long shadows, curved space, suspended ink, and a prism garden. Each scene gets its own ambient animation and particle path, rendered together in a responsive split view.

## Run locally

From the repository root, start a static server:

```sh
python3 -m http.server 8000
```

Open <http://localhost:8000/poc/atom-drift/>. The Three.js runtime loads from unpkg, so an internet connection is required. The page also supports direct opening from disk in browsers that allow CDN access.
