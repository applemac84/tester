// Writes the art brief for each comic from its script: node comics/art-brief.cjs
const fs = require('node:fs'), path = require('node:path'), dir = path.join(__dirname, '../docs/comics')
global.window = {}
for (const f of fs.readdirSync(dir).filter(f => /^issue\d+\.js$/.test(f)).sort()) require(path.join(dir, f))
const said = p => p.text.map(t => t.sfx ? `SFX ${t.sfx}` : t.cap ? `Caption: ${t.cap}` : `${t.who}: ${t.say}`).join('<br>')
const where = p => p.wide ? 'x 45–85%, y 45–85%' : p.side === 'left' ? 'x 8–42%, y 45–85%' : 'x 58–92%, y 45–85%'
for (const c of window.COMICS) {
  const row = p => `| ${p.id} | ${p.look} | ${p.art} | ${where(p)} | ${p.pet ? `${p.pet[0]}%, ${p.pet[1]}%, ${p.pet[2]}% wide` : 'no'} | ${said(p)} |`
  const head = '| Panel | Look | Draw | Faces and key action | Keep clear for his pet | Words on top |\n| --- | --- | --- | --- | --- | --- |'
  const maps = c.pages.filter(p => p.map), md = `# Issue ${c.no} art: ${c.title}

Made from \`docs/comics/issue${c.no}.js\` by \`comics/art-brief.cjs\`. Change the script, then run it again.

## Every picture
- **Square, 1024 × 1024 WebP** (the last, wide panel 1536 × 1536), saved as \`docs/comics/${c.no}/<panel>.webp\`. Aim for under 2 MB for the whole issue.
- **One square fits both ways of holding the iPad.** Side by side in landscape, the game trims about 5% off each side. Stacked in portrait, it shows only the band from about 30% to 91% of the height. Keep faces and the key action inside the box given for each panel.
- **Words go on top of the picture:** across the top in landscape, and on the half away from the character in portrait. Keep those areas simple.
- **No words, letters, bubbles or sound effects in the picture.** The game draws them so he can tap each word.
- **Never show an answer.** The notes say what to leave out.
- **Match** Skybreaker in \`docs/giant/covers.webp\` and Rivet in \`docs/giant/issue.webp\`. Draw Rivet in his classic orange. The game adds the player's own pet where a spot is listed.
- **Looks:** cinematic = a wide, lit scene. Classic = ink, flat colour and dots, calm behind the words. Living = action that breaks the frame. For those, a transparent \`<panel>-front.webp\` may also be added. It sits over the frame, 7% bigger on every side.

## Switching a picture on
Add the panel's id to \`ready\` in the script (and to \`front\` for a front layer), list the file in \`docs/sw.js\`, and raise its version. Panels without art keep their stand-in, so they can arrive one at a time. \`cover\` is also an id: portrait, 720 × 1000, with room for the title along the bottom.

## Panels
${head}
${c.pages.filter(p => p.panels).flatMap(p => p.panels).map(row).join('\n')}
${Object.values(c.ends).map(e => `\n### Ending: ${e.name}\n${head}\n${e.panels.map(row).join('\n')}`).join('\n')}

### Last page
${head}
${c.last.panels.map(row).join('\n')}
${maps.map(m => `\n## ${m.map}.webp, 1600 × 1000\n${m.art}\n\nHe taps the picture, so each place must be centred here, in a clear circle 20% wide: ${Object.entries(m.spots).map(([k, [, x, y]]) => `${k} ${x}%, ${y}%`).join(' · ')}..`).join('\n')}
`
  fs.writeFileSync(path.join(__dirname, `ISSUE-${c.no}-ART.md`), md)
  console.log('ISSUE-' + c.no + '-ART.md')
}
