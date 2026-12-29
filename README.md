# Rahul & Prachi

The wedding invitation as a web page: one painted world, drawn live, where each swipe or tap carries the camera to the next scene.

```
docs/              the website; GitHub Pages serves this folder
  index.html         opening screen, buttons, the Events sheet
  css/  fonts/
  js/
    content.js       every word, place, date and time  <- edit this one
    base.js          small helpers
    world.js         where things stand, and how the camera and the parrot move
    paint.js         draws the scenes
    parrot.js        draws the parrot
    cards.js         puts the words on the page and fits them to the screen
    moving.js        swipes, taps, wheel, keys
    pictures.js      loads pictures ahead of the camera and keeps them on the phone
    page.js          runs it all: frames, buttons, music, start
    made/            written by the tools, do not edit
  img/               pictures (img/small = tiny previews, written by the tools)
  audio/
  sw.js, wedding.ics written by the tools
source/            what the website and the film are made from; not part of the website
  pictures/          the original paintings
  photos/            family photos in the living-room frames; private, not in git
  music/             the finished soundtrack
  film/              the film's code (film.html)
tools/             build.mjs, bake.mjs, serve.mjs, sw.js (the original of docs/sw.js)
dist/              the whole page in one file, made by the build; not in git
```

## Working on it

Needs Node 22 or newer. Nothing to install.

    npm start          see the site at http://localhost:8080
    npm run build      after ANY change: without it, phones that already opened the page keep the old files
    npm run pictures   make docs/img again from source/ (Chrome and cwebp; needs source/photos), then build

The Events sheet is written in `docs/index.html`, so change a time there as well as in `content.js`. The words on the Shubh Vivah cloth are part of a picture: change them in `tools/bake.mjs`, then `node tools/bake.mjs banner` and build.

## Putting it online

Address: https://rahulmalkani.github.io/rahulxprachi/ (GitHub: Settings > Pages > Deploy from a branch > `main`, folder `/docs`). Every push to `main` updates it.

If the address ever changes, change `homepage` in `package.json` and run `npm run build`: WhatsApp needs the full address to show the picture with the link.

## The film

From `source/film/` (Chrome and ffmpeg, about 4 minutes); the result goes to `source/film/out/`, which is not in git:

    MIXED=1 bash tools/full.sh NAME 125 ../music/suwa-music.wav 0

The finished versions V1 to V8 are in the older `wedding-invites/rahul-prachi/` folder.
