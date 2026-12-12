// Viewports and silhouettes in each photograph's coordinates at an 800px long edge.
// All plates use the original image, which can also be viewed uncropped.
const pieces = {
  porcelain: [13, '12 35 752 740', 'M315 39C330 27 342 61 377 64C413 67 449 50 503 54Q602 55 633 150Q635 160 645 161C715 166 751 222 753 291C754 351 719 411 747 458C766 486 769 491 748 501C684 520 689 608 634 676C573 749 540 743 469 733C441 731 414 782 335 772C228 761 197 647 120 641C88 638 83 638 93 596C101 540 19 487 14 396Q11 332 72 290C85 282 75 258 79 223C95 93 268 120 301 64Z'],
  tray: [12, '30 36 758 284', 'M59 64Q55 48 71 48L748 39Q756 40 753 56Q729 111 727 145L782 188L739 179L783 233L751 207Q742 241 782 279Q792 309 771 308L44 312Q29 314 33 290Q110 277 81 126Z'],
  soy: [12, '132 423 188 185'],
  malt: [12, '414 380 230 229','M436 400Q510 398 585 382L617 406Q623 488 641 556L620 587Q531 586 466 607L430 578Q434 502 416 427Z'],
  lid: [10, '129 111 368 342'],
  cup: [2, '74 121 507 494'],
  fan: [0, '81 81 708 425','M82 209Q130 164 248 134Q280 86 355 100L407 97L435 81L460 98Q609 100 785 193L785 243L637 502Q634 506 623 502Q433 393 257 503Q247 507 242 494Z'],
  bite: [1, '3 252 196 196'],
  sticks: [0,'103 641 642 121','M104 697L132 694Q165 645 190 642Q216 640 223 686L740 674L742 694L232 704L742 700L744 722L219 721Q207 770 147 760Q129 751 129 722L103 719L104 711L131 710V701L104 700Z'],
  bream: [4, '3 105 594 594'],
  maple: [5, '2 103 596 596'],
  wagyu: [6, '0 52 599 599'],
  sear: [14, '0 154 599 599'],
  vegetables: [16, '0 67 599 599'],
  soup: [7, '290 215 250 250'],
  rice: [7, '1 205 272 272'],
  pickles: [7, '519 229 245 240', 'M542 362Q546 312 526 301Q525 227 531 232Q631 246 754 236Q760 235 757 245Q740 335 762 458Q764 468 754 467L537 461Q525 460 526 395Z'],
  jelly: [8, '8 211 294 264', 'M9 302L138 214Q144 210 160 216L263 262Q263 288 281 296Q280 336 300 371L161 471Q156 475 142 470L9 403Q32 351 9 302Z'],
  star: [8, '265 118 272 244','M308 225L310 146Q310 114 344 133L394 156C457 117 469 102 490 137L494 221Q564 262 517 281L409 357Q398 364 378 351L279 286Q246 261 308 225Z'],
  ice: [8, '539 188 218 202', 'M541 257L590 194L682 189L755 254L748 343L662 389L566 354Z'],
  cake: [18, '17 52 741 714']
}

// Each placement gives the center, width and rotation in a square composition.
const arrangements = [
  [['porcelain',60,38,65,-11],['lid',15,46,38,-14],['tray',47,76,91,-12]],
  [['fan',53,42,96,9],['bite',19,63,34,-16],['sticks',57,80,78,-9]],
  [['cup',48,47,66,0],['lid',48,47,67,0]],
  [['tray',50,39,103,-9],['soy',30,72,29,0],['malt',66,69,30,7]],
  [['bream',50,48,83,6]],
  [['porcelain',50,48,84,0]],
  [['wagyu',50,48,83,0]],
  [['rice',34,37,56,0],['pickles',78,40,36,10],['soup',57,69,45,0]],
  [['jelly',30,53,53,-12],['ice',68,69,39,6],['star',63,30,48,15]],
  [['cake',50,48,83,-4]]
]
const settings = ['maple','maple','maple','tide','tide','maple','ember','snow','snow','snow']
const choices = {
  2: ['Lift the lid','Replace lid'],
  5: ['Look closer','See the bowl'],
  6: ['Grill the beef','Grill the vegetables','Back to the platter']
}
let phase = 0
let silhouette = 0
function plate(name,x,y,width,rotation){
  const [index,box,path] = pieces[name]
  const [, ,w,h] = box.split(' ').map(Number)
  const source = shots[index]
  const button = document.createElement('button')
  button.className = 'piece ' + name
  button.dataset.pcAnchor = 'plate-' + name
  const srcSize = [1,7,17].includes(index) ? '800 600' : [3,4,5,6,10,11,14,16].includes(index) ? '600 800' : '800 800'
  const [iw,ih] = srcSize.split(' ')
  button.style.cssText = 'left:'+x+'%;top:'+y+'%;width:'+width+'%;aspect-ratio:'+w+'/'+h+';rotate:'+rotation+'deg'
  // Clip in source coordinates so the rim stays sharp at any display density.
  const id = 'edge-' + (++silhouette)
  button.innerHTML = '<svg viewBox="'+box+'" aria-hidden="true">' +
    (path ? '<clipPath id="'+id+'"><path d="'+path+'"/></clipPath>' : '') +
    '<image width="'+iw+'" height="'+ih+'" '+(path ? 'clip-path="url(#'+id+')"':'')+'/></svg>'
  button.querySelector('image').setAttribute('href',source.src)
  if (!path) button.classList.add('circular')
  const target = {porcelain:5,lid:2,tray:3}[name]
  const changes = (chapter === 2 && name === 'lid') || chapter === 5 || chapter === 6
  button.setAttribute('aria-label', !chapter ? 'Explore ' + chapters[target][1] : changes ? choices[chapter][phase] : source.alt + ', view photo')
  button.onclick = () => {
    if (!chapter) show(target)
    else if (changes) changePlate()
    else view(gallery.indexOf(index))
  }
  return button
}
function displayTable(direction){
  phase = 0
  const setting = settings[chapter]
  weather(setting)
  $('#halo').style.rotate = chapter*57 + 'deg'
  $('main').dataset.setting = setting
  Array.from($('#world').children).forEach((img,i) => img.classList.toggle('active', ['maple','tide','ember','snow'][i] === setting))
  const dishes = $('#dishes')
  const plates = arrangements[chapter].map(args => plate(...args))
  if(!motion.matches && dishes.childElementCount){
    document.querySelector('.departing')?.remove()
    const last = document.createElement('div')
    last.className = 'departing'
    last.inert = true
    last.append(...dishes.children)
    dishes.before(last)
    last.animate([{opacity:1},{opacity:0,transform:'translateX('+direction*-16+'%) rotate('+direction*-11+'deg) scale(.8)'}],{duration:330,easing:'ease-in',fill:'forwards'}).onfinish = () => last.remove()
  }
  dishes.replaceChildren(...plates)
  if(!motion.matches) plates.forEach((el,i) => {
    el.animate([{transform:'translate('+direction*35+'%,8%) rotate('+direction*22+'deg) scale(.74)',opacity:0},{transform:'none',opacity:1}],
      {delay:i*95,duration:850,fill:'backwards',easing:'cubic-bezier(.2,.8,.2,1)'})
  })
  $('#action').hidden = !choices[chapter]
  $('#action').textContent = choices[chapter]?.[0] ?? ''
  $('#table').classList.remove('open')
  $('#steam').classList.toggle('visible',chapter === 7)
}
function changePlate(){
  const options = choices[chapter]
  phase = (phase + 1) % options.length
  $('#steam').classList.toggle('visible',chapter !== 5 && !!phase)
  $('#action').textContent = options[phase]
  if(chapter === 2){
    $('#dishes .lid').setAttribute('aria-label',options[phase])
    $('#table').classList.toggle('open',!!phase)
  }else{
    const [base,...position] = arrangements[chapter][0]
    const name = (chapter === 5 ? [base,'maple'] : [base,'sear','vegetables'])[phase]
    const next = plate(name,...position)
    const active = document.activeElement === $('#dishes .piece')
    $('#dishes').replaceChildren(next)
    if(active) next.focus({preventScroll:true})
    if(!motion.matches) next.animate([{clipPath:'circle(0%)'},{clipPath:'circle(72%)'}],{duration:550,easing:'ease-out'})
  }
  cue()
}
