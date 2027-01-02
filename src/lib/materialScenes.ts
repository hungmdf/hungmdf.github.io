import { asset } from './paths';

// Point coordinates use a 200 x 150 reference grid for each photograph.
// The focus column keeps the selected surface visible in portrait cards.
function scene(id: number, aspect: number, focus: number, outline: number[]) {
  const points = [];
  for (let i = 0; i < outline.length; i += 2) {
    points.push(outline[i] / 2 + '% ' + (outline[i + 1] / 1.5).toFixed(2) + '%');
  }
  const url = asset('/images/an-cuong/rooms/' + id);
  const joints: Record<number,number[]> = {
    303003341:[108],303000257:[],303003334:[],303000314:[182],
    303000172:[85,109,133],303000185:[72,134],303003460:[70,109,148],303000226:[60]
  };
  const shading = (joints[id] || []).map(x =>
    'linear-gradient(90deg,transparent '+(x/2-.32)+'%,#0004 '+x/2+'%,#fff3 '+(x/2+.14)+'%,transparent '+(x/2+.32)+'%)'
  ).concat('linear-gradient(115deg,#fff1,transparent 45%,#0001)').join(',');
  return {
    shading, url, aspect, focus,
    mask: 'polygon(' + points.join(',') + ')',
  };
}

export const scenes = [
  // Kitchen fronts, islands and pantries
  scene(303003334, .720, 49, [71,11,130,7,130,101,146,101,146,115,103,116,98,121,71,120]),
  scene(303003527, 1.777, 37, [25,96,124,96,124,142,25,142]),
  scene(303003540, 1.784, 45, [30,14,160,14,160,52,30,52]),
  scene(303003455, 1.5, 33, [24,95,99,95,99,130,20,130]),
  scene(303003460, 1.496, 53, [30,12,183,12,183,60,30,60]),
  scene(303003311, .703, 40, [8,27,136,27,136,65,8,65]),
  scene(303000185, .720, 51, [17,0,193,0,193,51,17,51]),
  scene(303003366, 1.499, 48, [1,89,148,89,148,149,1,149]),
  scene(303000172, 1.5, 55, [62,32,157,29,157,60,62,61]),
  scene(303003341, .665, 50, [0,0,200,0,200,53,0,53]),
  // Storage, sliding doors and entryways
  scene(303003314, .875, 30, [2,18,100,18,100,141,2,141]),
  scene(303000226, .875, 34, [16,32,104,32,104,135,16,135]),
  scene(303003376, 1.337, 33, [1,0,52,26,52,113,25,149,1,149]),
  scene(303000314, 1.499, 66, [155,1,200,1,200,131,155,131]),
  scene(303000257, .714, 50, [31,14,66,14,66,138,31,138,31,14,103,14,136,14,136,138,103,138,103,14]),
  scene(303000230, 1.5, 53, [65,40,143,40,143,92,135,100,135,114,65,114]),
  // Bed surrounds, wall panels, media units and children's furniture
  scene(303000114, 1.609, 48, [25,18,145,18,145,82,25,82]),
  scene(303000187, .718, 36, [15,13,111,13,111,69,15,69]),
  scene(303000162, 1.533, 48, [55,0,148,0,148,40,55,40]),
  scene(303000212, .875, 59, [22,0,199,0,199,48,105,48,104,77,22,77,22,0,53,0,53,65,78,65,78,0]),
  scene(303003337, 1.5, 56, [96,31,132,31,132,131,96,131]),
  scene(303003324, .875, 43, [0,0,136,27,136,98,118,98,107,107,80,107,70,102,30,109,30,117,0,117]),
  scene(303003303, .875, 51, [50,34,199,34,199,106,168,106,168,71,74,71,74,117,50,117]),
  scene(303003463, 1.499, 48, [37,98,145,98,145,149,37,149]),
];

export function scenePair(index: number, supplier: string, solid = false) {
  const offset = Number(supplier.slice(2)) * 7;
  if (solid) {
    // Broad, unobstructed cabinet faces. Joint positions are in the photo grid.
    const fronts = [9, 14, 0, 13, 8, 6, 4, 11];
    const start = (index + offset) % fronts.length;
    const step = 1 + (Math.floor(index / fronts.length) + offset) % (fronts.length - 1);
    return [fronts[start], fronts[(start + step) % fronts.length]];
  }
  const first = (index * 11 + offset) % scenes.length;
  const distance = 1 + (Math.floor(index / scenes.length) * 7 + first * 3 + offset) % (scenes.length - 1);
  return [first, (first + distance) % scenes.length];
}
