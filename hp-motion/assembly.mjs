// A single axonometric warehouse model, drawn at four construction milestones.
export function assembly(phase) {
  const point = ([x,y,z=0]) => [102+x*1.04-y*.88, 100+x*.32+y*.4-z].join(',');
  const draw = (pts, fill='none') => `<path pathLength="1" d="M${pts.map(point).join('L')}${fill==='none'?'':'Z'}" fill="${fill}"/>`;
  const repeat = (n,fn) => Array.from({length:n},(_,i)=>fn(i)).join('');
  const portal = y => [[0,y],[0,y,50],[50,y,68],[100,y,50],[100,y]];
  const slab = [[0,0],[100,0],[100,100],[0,100]];
  const foot = draw(slab,'#264778') + draw([[0,100],[100,100],[100,0],[100,0,-4],[100,100,-4],[0,100,-4]],'#122a51');
  const grid = repeat(5,i=>draw([[0,25*i],[100,25*i]])+draw([[i*25,0],[i*25,100]]));
  const planes = repeat(5,i=>draw(portal(i*25)) + draw([[0,i*25,50],[100,i*25,50]]));
  const ridges = repeat(5,i=>draw([[i*25,0,68-Math.abs(i-2)*9],[i*25,100,68-Math.abs(i-2)*9]]));
  const walls = draw(portal(100),'#244D88') + draw([[100,0],[100,100],[100,100,50],[100,0,50]],'#16345c')
    + draw([[26,100],[26,100,36],[74,100,36],[74,100]],'#102446')
    + repeat(5,i=>draw([[26,100,i*6+5],[74,100,i*6+5]]))
    + repeat(5,i=>draw([[100,i*19+5,18],[100,i*19+18,18],[100,i*19+18,33],[100,i*19+5,33]],'#9fc1ed'));
  const roof = draw([[50,0,68],[100,0,50],[100,100,50],[50,100,68]],'#5076a7')
    + repeat(11,i=>draw([[50,i*10,68],[100,i*10,50]]));
  const accent = [draw([[-5,112],[105,112]])+draw([[0,106],[0,118]])+draw([[100,106],[100,118]]),
    draw(portal(100)),draw([[50,0,68],[50,100,68],[100,100,50]]),draw([[26,100],[26,100,36],[74,100,36],[74,100]])][phase];
  return `<svg class="hp-build" aria-hidden="true" viewBox="0 0 220 188" stroke-linejoin="round" stroke-linecap="round" stroke="#bcdafa" fill="none">
    <g opacity=".3" stroke-dasharray="3 5">${draw([[-12,100],[112,100]])}${draw([[100,-12],[100,115]])}${draw([[0,100],[0,100,90]])}</g>
    ${foot}<g opacity=".55">${grid}</g>
    ${phase>0?planes:''}${phase>1?ridges:''}${phase===3?walls+roof:''}
    <g stroke="#ff995c" stroke-width="2.6">${accent}</g></svg>`;
}
