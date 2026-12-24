import { build } from '../ghost-race/build/node_modules/esbuild/lib/main.js'
import { copyFile, mkdir, readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
await mkdir('dist',{recursive:true})
const license=await readFile('../ghost-race/LICENSE','utf8')
await build({
  absWorkingDir:process.cwd(),entryPoints:['main.js'],outfile:'dist/race.js',
  nodePaths:['../ghost-race/build/node_modules'],bundle:true,format:'iife',target:'es2020',
  banner:{js:'/*! Copyright 2010-2024 Three.js Authors\n'+license+'*/'}
})
await copyFile('index.html','dist/index.html')
