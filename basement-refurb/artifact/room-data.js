// All lengths in inches. NW inside corner = (0,0), +x east, +z south, y up.
// Measured from owner's floorplan sketch (measurements_10.jpg) & 9 basement photos.
// Shared edges below derive from the same measurement.
window.ROOM_SPEC = (() => {
  const W=130,tvW=127,bathX=145,D=277,H=90,wall=4,
    fireStart=80,fireWidth=90,chimney=20,mantel=fireStart+fireWidth/2,
    cabDepth=25,cabinet=[0,D-cabDepth,W,cabDepth],drawerWidth=36,panel=(W-drawerWidth)/6,
    stairStart=D-cabDepth-90,landing=stairStart-71,bathStart=landing-53,
    stubWidth=17,stairX=W+stubWidth,stairWidth=34,partition=5,
    laundry=stairX+stairWidth+partition,entry=W+90,edge=entry+35,bathEnd=edge,
    chase=[tvW,0,bathX-tvW,bathStart],
    stairBlock=[W,stairStart,stubWidth,D-stairStart]
  // Segments run toward +x or +z. Facing is the side with interior trim.
  const walls={
    tv:[0,0,tvW,'S'], chaseW:[tvW,0,bathStart,'W'],chaseS:[tvW,bathStart,bathX-tvW,'S'],alcove:[0,0,fireStart,'E'],
    breastN:[0,fireStart,chimney,'N'], breast:[chimney,fireStart,fireWidth,'E'],
    breastS:[0,fireStart+fireWidth,chimney,'S'],
    west:[0,fireStart+fireWidth,D-fireStart-fireWidth,'E'],
    south:[0,D,W,'N'],
    bathBack:[bathX,bathStart,bathEnd-bathX,'S'], bathSide:[bathEnd,bathStart,landing-bathStart,'W'],
    print:[bathX,bathStart,landing-bathStart,'W'], hall:[bathX,landing,edge-bathX,'S'],
    entry:[edge,landing,stairStart-landing,'W'],
    entrySouth:[entry,stairStart,edge-entry,'N'],
    closet:[laundry,stairStart,entry-laundry,'N'],
    outer:[entry,stairStart,44,'W'], laundryBack:[laundry,stairStart+44,entry-laundry,'N'],
    stub:[W,stairStart,stubWidth,'N'],
    storage:[W,stairStart,D-stairStart,'W'], stringer:[stairX+stairWidth,stairStart,D-stairStart,'E']
  }
  // Openings [segment,offset,width,sill,height,panes]
  const windows=[['tv',54,62,62,22,4],['alcove',42,30,62,24,2],
    ['west',24,50,62,22,4],['south',42,46,60,24,3]]
  // Doors [segment,offset,width,height,hinge at end,opens toward facing side]
  const doors=[['storage',58,28,54,true,true],['hall',42,30,80,true,false],
    ['closet',2,30,80,false,true],['entry',18,36,82,false,true]]
  const tv=[46,2,68,19],lamp=[12,10,16,16],weights=[21,160,14,10],
    chimneyRect=[0,fireStart,chimney,fireWidth]
  const furniture={
    seat:[70,126,52,44], bag2:[65,190,38,50], bike:[18,207,36,72], bed:[125,62,32,30],
    accent:[82,194,32,34], table:[76,86,40,20], ottoman:[76,86,34,22]
  } // centre x,z,width,depth; rotations clockwise in quarter turns
  return {
    W,tvW,bathX,D,H,wall,walls,windows,doors,chase,landing,stairStart,bathStart,entry,edge,
    chimney:chimneyRect,alcove:[0,0,chimney,fireStart],
    solids:[chimneyRect,chase,weights,lamp,cabinet,stairBlock],
    hearth:[chimney,mantel-33,16,66], fireplace:{mantel,width:68,height:52,depth:7,opening:[40,30]},
    cabinet,panel,counterHeight:35,drawerWidth,
    walkway:36,stairs:{rect:[stairX,stairStart,stairWidth,D-stairStart],steps:11,rise:7.5,partition,runner:24},
    soffit:[bathX-8,landing-10,edge-bathX+8,14],soffitHeight:78,
    carpet:[[0,0,W,D],[W,bathStart,bathX-W,landing-bathStart],[W,landing,entry-W,stairStart-landing]],
    tile:[[entry,landing,edge-entry,stairStart-landing],[bathX,bathStart,bathEnd-bathX,landing-bathStart],[laundry,stairStart,entry-laundry,44]],
    tileWidth:12,toilet:[bathX+14,bathStart+4,17,28],
    washer:[laundry+5,stairStart+14,24,26],mat:[entry+4,landing+18,22,36],
    tv,screen:[58,34],consoleHeight:21,
    lamp,weights,furniture,
    seats:[[52,44,0],[82,37,0],[86,37,62],[86,37,62],[76,37,0],[88,50,0],[38,50,0],[80,38,0]],
    pullout:48,
    rugs:[[0,0],[84,60],[96,72],[108,84]],rugCenter:[76,108],
    paths:[[bathX-36,landing,36,stairStart-landing],[W-36,stairStart,36,cabinet[1]-stairStart]],
    bikeBuffer:8, // space alongside mat
    fixtures:{sconces:[mantel-35,mantel+35],hall:[bathX+21,edge-16],height:70,vent:192,
      panel:[fireStart-14,46],lampOffset:20},
    cameras:{eye:42,screenTarget:40,stairs:[[stairX+8,65,stairStart+6],[W*.44,33,95]],
      built:[[W*.65,58,109],[W*.46,39,238]],fire:[[bathX-30,69,44],[chimney+15,39,mantel]],
      floor:[[43,19,53],[39,6,104]]}
  }
})()
