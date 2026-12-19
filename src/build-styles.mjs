import {readFile, writeFile} from 'node:fs/promises'
import {transform} from 'esbuild'

// A ordem importa para a cascata. Os caminhos de assets continuam relativos a dist/.
const dist = new URL('../dist/', import.meta.url)
const files = ['style.css', 'hero.css', 'relatos.css', 'text-entry.css', 'text-hover.css']
const styles = await Promise.all(files.map(file => readFile(new URL(file, dist), 'utf8')))
const {code} = await transform(styles.join('\n'), {loader: 'css', minify: true})
const index = new URL('index.html', dist)
const html = await readFile(index, 'utf8')
const block = /<style id="site-css">[\s\S]*?<\/style>/
if (!block.test(html)) throw new Error('Bloco site-css ausente em dist/index.html')
const result = html.replace(block, () => '<style id="site-css">' + code.trim() + '</style>')
if (result !== html) await writeFile(index, result)
