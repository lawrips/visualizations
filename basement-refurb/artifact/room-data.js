// All lengths in inches. NW inside corner = (0,0), +x east, +z south, y up.
// Rectangles [west,north,width,depth]. Edit these survey estimates for v2.
// Shared edges below derive from the same measurement.
window.ROOM_SPEC = (() => {
  const W=180,D=264,H=90, edge=264, landing=106, stairStart=154,
    stairWidth=36, partition=6, laundry=W+stairWidth+partition,
    bathStart=42, bathEnd=246, entry=230, wall=4,
    chimney=24, fireStart=54, fireWidth=84, mantel=fireStart+fireWidth/2,
    chase=[W-18,0,18,32], cabinet=[12,D-22,W-12,22],
    panel=(cabinet[2]-36)/6
  // Segments run toward +x or +z. Facing is the side with interior trim.
  const walls={
    tv:[0,0,W,'S'], alcove:[0,0,fireStart,'E'],
    breastN:[0,fireStart,chimney,'N'], breast:[chimney,fireStart,fireWidth,'E'],
    breastS:[0,fireStart+fireWidth,chimney,'S'],
    west:[0,fireStart+fireWidth,D-fireStart-fireWidth,'E'],
    south:[0,D,W,'N'], east:[W,0,bathStart,'W'],
    bathBack:[W,bathStart,bathEnd-W,'S'], bathSide:[bathEnd,bathStart,landing-bathStart,'W'],
    print:[W,bathStart,landing-bathStart,'W'], hall:[W,landing,edge-W,'S'],
    entry:[edge,landing,stairStart-landing,'W'], closet:[laundry,stairStart,edge-laundry,'N'],
    outer:[edge,stairStart,44,'W'], laundryBack:[laundry,stairStart+44,edge-laundry,'N'],
    storage:[W,stairStart,D-stairStart,'W'], stringer:[W+stairWidth,stairStart,D-stairStart,'E']
  }
  // Openings [segment,offset,width,sill,height,panes]
  const windows=[['tv',60,84,62,24,5],['alcove',9,36,60,26,2],
    ['west',22,64,62,24,4],['south',66,60,60,26,4]]
  // Doors [segment,offset,width,height,hinge at end,opens toward facing side]
  const doors=[['storage',54,30,54,true,true],['hall',39,30,80,false,false],
    ['closet',5,30,80,false,true],['entry',6,36,82,false,true]]
  const furniture={
    seat:[99,144,58,45], bike:[21,197,36,72], bed:[157,69,36,34],
    accent:[151,136,34,36], table:[102,89,42,22], ottoman:[102,89,36,24]
  } // centre x,z,width,depth; rotations clockwise in quarter turns
  return {
    W,D,H,wall,walls,windows,doors,chase,landing,stairStart,edge,
    chimney:[0,fireStart,chimney,fireWidth],alcove:[0,0,chimney,fireStart],
    hearth:[chimney,mantel-33,18,66], fireplace:{mantel,width:68,height:52,depth:7,opening:[40,30]},
    cabinet,panel,counterHeight:35,drawerWidth:36,
    walkway:36,stairs:{rect:[W,stairStart,stairWidth,D-stairStart],steps:11,rise:7.5,partition,runner:25},
    soffit:[W-8,landing-10,edge-W+8,14],soffitHeight:78,
    carpet:[[0,0,W,D],[W,landing,entry-W,stairStart-landing]],
    tile:[[entry,landing,edge-entry,stairStart-landing],[W,bathStart,bathEnd-W,landing-bathStart],[laundry,stairStart,edge-laundry,44]],
    tileWidth:12,toilet:[W+10,bathStart+2,17,28],
    washer:[laundry+8,stairStart+15,24,26],mat:[entry+4,landing+6,22,36],
    tv:[63,2,78,19],screen:[66,38],consoleHeight:21,
    lamp:[47,24,17,17],weights:[14,149,24,12],furniture,
    seats:[[58,45,0],[86,39,0],[94,39,68],[94,39,68],[86,39,0],[98,56,0]],
    rugs:[[0,0],[96,60],[120,96],[144,108]],rugCenter:[102,115],
    paths:[[W-36,landing,36,stairStart-landing],[W-36,stairStart,36,cabinet[1]-stairStart]],
    bikeBuffer:8, // space alongside mat
    fixtures:{sconces:[mantel-35,mantel+35],hall:[W+17,edge-9],height:70,vent:178,
      panel:[fireStart-11,46],lampOffset:48},
    cameras:{eye:42,screenTarget:40,stairs:[[W+8,62,stairStart-4],[W*.34,35,76]],
      built:[[W*.62,55,65],[W*.45,39,D]],fire:[[W-26,53,194],[chimney,40,mantel]]}
  }
})()
