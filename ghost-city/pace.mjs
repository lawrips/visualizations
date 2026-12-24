// Ghosts stores elapsed seconds at equal distance intervals, including the start.
export function progress(g,seconds,km){
  if(!g.splits){
    g.fraction=Math.min(1,seconds/g.finish)
    g.pace=g.finish/km
    return
  }
  const t=g.splits,n=t.length-1
  let lo=0,hi=n
  while(hi-lo>1){
    const mid=(lo+hi)>>1
    if(t[mid]<=seconds)lo=mid
    else hi=mid
  }
  const duration=t[hi]-t[lo]
  g.fraction=Math.min(1,(lo+(seconds-t[lo])/duration)/n)
  g.pace=duration*n/km
}

export function standings(a,b){
  return b.fraction-a.fraction || a.finish-b.finish
}
