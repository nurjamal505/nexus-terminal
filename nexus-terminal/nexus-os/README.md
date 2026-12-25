# NEXUS OS: Build Your Own Terminal
A browser terminal over an in-memory virtual file system, for learning.

## Features
Quoted-argument parser, history, Tab completion, file explorer, stats, discoveries and secrets.

## Technologies
HTML5, CSS3, vanilla ES modules, Node.js `node:test`.

## Install, run, test
Needs Node 18+. No dependencies; `npm install` is optional.

    npm test
    npm start        # open http://localhost:8000

Without Python: `npx serve .` (use the address it prints). Opening index.html directly will not work.

## Commands
help, ls [-a], cd, pwd, cat, mkdir, touch, echo, clear, history, neofetch, tree, fortune, cowsay, coffee, hack, date, quest.
Keys: Up/Down history, Tab complete, Ctrl+L clear.

## Structure
    index.html  style.css  design.md  package.json
    src/     app (DOM), terminal (history, completion), parser, filesystem, commands, utils
    tests/   parser, filesystem, commands
    prompts/ prompt log

## Security
Output uses `textContent` only. No `eval`, no shell, no real file access. Paths cannot rise above `/`.

## Screenshots
_Placeholder: dashboard (desktop)._
_Placeholder: dashboard (mobile)._
