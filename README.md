# Rabbit's Math Quest – project layout

```
rabbit-math-quest/
├── index.html        markup only (no inline CSS/JS)
├── server.js         classroom server (static files, API, live duels)
├── css/              8 stylesheets, loaded in the order listed in index.html
├── js/               30 scripts, loaded in the order listed in index.html
├── vendor/           optional: xlsx.full.min.js for offline Excel import
└── music/            optional: reward tracks (mp3/ogg/wav)
```

## Run
- Classroom: `node server.js`, then open the printed address (Node 14+).
- Single device: open `index.html` directly (live class / server duels are then unavailable, as before).

## CSS (order matters, later files override earlier ones)
base → layout → sidebar → arena → modals → teacher → student → accessibility

## JS (order matters)
The scripts are plain (non-module) scripts that share one global scope, exactly as the old single IIFE did,
so behaviour is unchanged and it still works from file://.

| Group | Files |
|---|---|
| Core | config (state, storage keys) · assets · visuals (SVG builders) · helpers |
| Questions | senior-generators (Gr 5–7) · generators (Gr 1–5) · diagnostics · stage · scoring · controls · input |
| Teacher | assessment · asset-editor · heatmap · students · roster · reports · senior-ui |
| Game layer | core-net · rockstar · audio · network · duel · live-class · p2p-duel · reward-music |
| Learning aids | hints · question-bank · accessibility |
| Startup | main (must be last) |

When adding a script, add its `<script>` tag to index.html before `main.js`.
If `server.js` is used, the service worker precaches every file in css/ and js/ automatically.
