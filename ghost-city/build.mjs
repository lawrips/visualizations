import { build } from '../ghost-race/build/node_modules/esbuild/lib/main.js'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
const efforts=process.argv[2] ? JSON.parse(await readFile(process.argv[2],'utf8')) : null
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
await mkdir('dist',{recursive:true})
const license=await readFile('../ghost-race/LICENSE','utf8')
await build({
  absWorkingDir:process.cwd(),entryPoints:['main.js'],outfile:'dist/race.js',
  nodePaths:['../ghost-race/build/node_modules'],bundle:true,format:'iife',target:'es2020',
  banner:{js:'/*! Copyright 2010-2024 Three.js Authors\n'+license+'*/'}
})
const page=await readFile('index.html','utf8')
await writeFile('dist/index.html',page.replace('<!-- efforts -->',()=>JSON.stringify(efforts).replaceAll('<','\\u003c')))
