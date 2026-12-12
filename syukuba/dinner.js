const chapters = [
  ['A winter dinner', 'Syukuba', 'Kaiseki', '', []],
  ['01–02 · Appetizers', 'Sakizuke', '& Zensai', 'Monkfish liver with grated radish and ponzu jelly. Six bites follow, from yuzu-scented nameko to dried persimmon layered with butter.', [0,1]],
  ['03 · Steamed custard', 'Chawanmushi', '', 'A floral lid lifts to reveal steamed egg custard with cod milt.', [2,10,11]],
  ['04 · Sashimi', 'Four kinds', 'of sashimi', 'Striped jack, shrimp, flounder and tuna, with soy sauce and salted rice malt for dipping.', [3,12]],
  ['05 · From the grill', 'Sea', 'bream', 'Black sesame miso and sudachi citrus over grilled sea bream, with ginkgo nuts dressed in red shiso seasoning.', [4]],
  ['06 · Simmered dish', 'Taro in', 'white miso', 'A maple leaf in autumn colors sits among taro, mushroom, wheat gluten and chrysanthemum greens.', [13,5]],
  ['07 · Tabletop grill', 'Japanese', 'Black Wagyu', 'Beef and seasonal vegetables sear on a ceramic plate. Rock salt, wasabi, black pepper and ponzu are set out beside it.', [6,14,15,16]],
  ['08 · Rice and soup', 'Tsuyahime', 'rice', 'An iron pot of Tsuyahime rice, served with miso soup and pickled vegetables.', [7]],
  ['09 · Dessert', 'Three', 'sweets', 'Matcha jelly, homemade ice cream and folds of yuba with dark syrup and roasted soybean flour.', [8,17]],
  ['Epilogue', 'One last', 'surprise', 'A cake crowned with berries and powdered sugar. On the chocolate plaque, omedetō — “Congratulations!”', [18,9]]
]
const $ = selector => document.querySelector(selector)
const shots = [...$('#stage').children]
const gallery = chapters.flatMap(ch => ch[4])
const menu = $('#menu')
const viewer = $('#viewer')
const strip = $('#strip')
const number = n => String(n).padStart(2,'0')
const motion = matchMedia('(prefers-reduced-motion: reduce)')
let chapter = 0
let photo = 0

chapters.forEach(([label, title, subtitle, text], i) => {
  const thumb = document.createElement('button')
  const name = [title,subtitle].join(' ').trim()
  thumb.setAttribute('aria-label',name)
  thumb.dataset.pcAnchor = 'chapter-' + i
  if (i) thumb.append(shots[i].cloneNode())
  else thumb.append($('#home svg').cloneNode(true))
  thumb.onclick = () => show(i)
  strip.append(thumb)
  if (!i) return
  const row = document.createElement('button')
  row.dataset.pcAnchor = 'dish-' + i
  row.innerHTML = '<small>' + label.split(' · ')[0].replace('Epilogue','＋') + '</small>' + name + '<span>' + text + '</span>'
  row.prepend(shots[i].cloneNode())
  row.onclick = () => { menu.close(); show(i) }
  $('#items').append(row)
})
$('#items span').textContent = 'Monkfish liver, grated radish and ponzu jelly. Hida nameko with daikon and yuzu, salt-steamed shrimp, roast duck, kelp-wrapped flounder and trout, turnip with dried mullet roe, and dried persimmon with butter.'

function centerThumb(){
  const thumb = strip.children[chapter]
  strip.scrollTo({left:strip.scrollLeft + thumb.getBoundingClientRect().left - strip.getBoundingClientRect().left + (thumb.offsetWidth-strip.clientWidth)/2,behavior:motion.matches?'instant':'smooth'})
}
function show(i){
  const direction = i >= chapter ? 1 : -1
  chapter = (i + chapters.length) % chapters.length
  const [label, title, subtitle, text, images] = chapters[chapter]
  $('main').classList.toggle('cover',!chapter)
  $('main').classList.toggle('custard',chapter === 2)
  displayTable(direction)
  cue()
  Array.from(strip.children).forEach((thumb,j) => thumb.setAttribute('aria-current', j === chapter))
  $('#label').textContent = label
  $('h1').innerHTML = title + (subtitle ? '<br><em>' + subtitle + '</em>' : '') + (chapter ? '' : '<span class="seal" lang="ja">懐石</span>')
  $('p').textContent = text
  $('#begin').hidden = !!chapter
  $('#more').hidden = !chapter
  $('#more span').textContent = images.length > 1 ? 'View ' + images.length + ' photos' : 'View photo'
  $('#count b').textContent = number(chapter+1)
  centerThumb()
  if (!motion.matches) $('article').animate([{opacity:0,translate:'0 10px'},{opacity:1,translate:'0 0'}],{duration:450})
}
function view(index){
  const paper = index === -1
  photo = index
  $('#original').hidden = !paper
  $('#full').hidden = paper
  $('#glow').hidden = paper
  $('.controls').hidden = paper
  if (!paper) {
    const source = shots[gallery[index]]
    $('#full').src = $('#glow').src = source.src
    $('#full').alt = source.alt
    const i = chapters.findIndex(ch => ch[4].includes(gallery[index]))
    $('.controls strong').textContent = strip.children[i].getAttribute('aria-label')
    $('.controls span').textContent = number(index+1) + ' / ' + number(gallery.length)
    if (!motion.matches) $('#full').animate([{opacity:.25,scale:.98},{opacity:1,scale:1}],{duration:320})
  }
  if (!viewer.open) viewer.showModal()
}
function step(direction){
  if (!viewer.open) return show(chapter + direction)
  if (photo === -1) return
  view((photo + gallery.length + direction) % gallery.length)
  const current = chapters.findIndex(ch => ch[4].includes(gallery[photo]))
  if (chapter !== current) show(current)
}
$('#home').onclick = () => show(0)
$('#begin').onclick = () => show(1)
$('#action').onclick = changePlate
$('#more').onclick = () => {
  const photos = chapters[chapter][4]
  const position = chapter === 6 && phase === 2 ? 3 : phase
  view(gallery.indexOf(chapter === 2 ? (phase ? 2 : 10) : photos[position]))
}
$('#openMenu').onclick = () => menu.showModal()
$('#paper').onclick = () => view(-1)
document.querySelectorAll('.close').forEach(button => button.onclick = () => button.closest('dialog').close())
menu.onclick = event => { if(event.clientX < menu.getBoundingClientRect().left) menu.close() }
document.querySelectorAll('.prev,.next').forEach(button => button.onclick = () => step(button.matches('.next') ? 1 : -1))
document.addEventListener('keydown',event => {
  if(menu.open) return
  if(event.key === 'ArrowRight') step(1)
  if(event.key === 'ArrowLeft') step(-1)
})
let touch
document.addEventListener('touchstart',e => {
  touch = e.touches.length === 1 && !menu.open && !e.target.closest('#strip') ? e.touches[0] : null
},{passive:true})
document.addEventListener('touchend',e => {
  if(!touch) return
  const dx = touch.clientX - e.changedTouches[0].clientX
  const dy = touch.clientY - e.changedTouches[0].clientY
  if(Math.abs(dx) > Math.max(45,Math.abs(dy)*1.4)) step(Math.sign(dx))
  touch = null
})
window.addEventListener('resize',centerThumb)
startScene()
show(0)

import('/_basato/comments/v1.js').then(({comments}) => {
  const getContext = () => ({chapter,phase,menu:menu.open,photo:viewer.open ? photo : null})
  comments.setHost({
    getContext,
    applyContext(c){
      viewer.close()
      menu.close()
      show(c.chapter)
      for(let i=0;i<c.phase;i++) changePlate()
      if(c.menu) menu.showModal()
      if(c.photo !== null) view(c.photo)
    },
    describeContext:c => c.menu ? 'Menu' : chapters[c.chapter][1],
    matchesContext:c => c.chapter === chapter && (c.phase ?? 0) === phase && c.menu === menu.open && c.photo === getContext().photo,
    reveal:el => el.scrollIntoView({block:'nearest'})
  })
}).catch(()=>{})
