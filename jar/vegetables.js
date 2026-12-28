// Each ingredient is an independent, centred SVG fragment. The seed belongs to
// the vegetable, while the paint servers are unique even for identical seeds.
function vegetableArt(kind, variation = 0) {
  const serial = vegetableArt.serial = (vegetableArt.serial || 0) + 1;
  const id = 'ingredient' + serial + '-';
  const seed = Math.abs(Math.trunc(variation)) || 0;
  let state = 0x568b3d ^ seed;
  function rand() {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  }
  const round = x => Math.round(x * 10) / 10;
  const url = key => 'url(#' + id + key + ')';
  const paint = (key, stops, coords) => {
    const tag = coords.startsWith('cx') ? 'radialGradient' : 'linearGradient';
    const colors = stops.map(([at, color, a = 1]) =>
      `<stop offset="${at}%" stop-color="#${color}" stop-opacity="${a}"/>`).join('');
    return `<${tag} id="${id + key}" ${coords}>${colors}</${tag}>`;
  };
  const path = (d, fill, opacity = 1) =>
    `<path d="${d}" fill="${fill}" opacity="${opacity}"/>`;
  const line = (d, color, width, opacity = 1) =>
    `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" opacity="${opacity}"/>`;
  const outline = (shape, color, w) => line(shape, color, w, .97);
  const mask = d => `<clipPath id="${id}skin"><path d="${d}"/></clipPath>`;
  const dot = (x, y, size) =>
    `M${round(x)} ${round(y)}l${round(size * .31)} ${round(size * .12)}`;
  const wrap = body =>
    `<g stroke-linecap="round" stroke-linejoin="round">${body}</g>`;

  if (kind === 'garlic') {
    const shape = 'M9-21 Q12-23 11-19 C7-8 17-4 16 8 Q16 17 10 20 ' +
      'Q3 23-5 21 C-13 18-18 10-16 2 C-14-10-2-12 9-21Z';
    const cream = ['f8dca0','f5d399','f7e0ab'][seed % 3];
    const ivory = paint('base',[[0,'fffef3'],[35,'fff8dc'],[62,cream],[88,'c58e50'],[100,'e7b873']],
      'cx="31%" cy="35%" r="73%"');
    return wrap(
      `<defs>${ivory}</defs>` + path(shape,url('base')) +
      path('M10-20 C-1-8 10-2 2 17 C16-1 6-7 10-20Z','#c89054',.55) +
      path('M9-18 C-4-4 7 3-3 17 C4 3-8-4 9-18Z','#fffbea',.86) +
      path('M-15 2 Q-13 15-1 18 Q-16 7-5-8 Q-12-5-15 2Z','#f1c985',.32) +
      line('M-11 0 Q-10-5-3-9 M-11 4 L-11 6 M3-11 L6-15','#ffffff',2.1,.94) +
      line('M10-9 Q9-5 12 0 M14 6 Q15 11 12 15 M-13 11 Q-10 15-7 16','#fff1b7',1.24,.92) +
      path('M-3 19 Q5 16 11 18 Q9 22-1 21Z','#ad7341',.84) +
      line('M0 19 L3 19 M5 19 L7 18.7','#ffdb95',1.16,.83) +
      outline(shape,'#8e5a30',1.39)
    );
  }

  if (kind === 'pepper') {
    const shape = 'M-2-6.3 Q1-7 3-6 Q6-5 6-2 Q7.1 0 6 2 Q5.6 5 3 5.6 ' +
      'Q0 7.3-3 5.9 Q-5.8 5-6 2.5 Q-7.5 0-5.8-2.7 Q-5-5.4-2-6.3Z';
    const shell = paint('base', [[0,'a58866'],[31,'604736'],[63,'392b28'],[92,'1e1718'],[100,'48362a']],
      'cx="32%" cy="28%" r="72%"');
    const wrinkles = 'M-5-2 L-3.4-3 -3.1-4.1 -1-5 M-4.8 1.5 L-3.2 1 -3.3-.9 -1.5-2 0-1.6 '+
      'M.5-4.9 L1-3.2 3.2-2 3.9-3.5 M-2.3 4.3 L-1.7 2 .3 1.6 1.7-.5 4.5 .3 M.9 4.8 L.6 3.2 3.2 2.8 4 1';
    return wrap(
      `<defs>${shell}</defs>` + path(shape,url('base')) +
      `<g transform="rotate(${(seed % 7) * 51})">` +
      line(wrinkles,'#1c1514',.94,.83) +
      `<g transform="translate(-.28 -.37)">${line(wrinkles,'#b59268',.56,.7)}</g></g>` +
      line('M-4.9-.9 L-4.6-1.5 M-3.8-3.8 L-2-4.7 M-1.7-2.8 L-1.3-3 M3.1 4.6 L4 3.9','#ecd6a6',.81,.8) +
      outline(shape,'#251a17',.97)
    );
  }

  if (kind === 'pickle') {
    const shape = 'M-3-54 C5-57 14-52 15-46 Q19-42 17-38 Q20-35 17-31 ' +
      'C16-24 13-21 14-16 Q12-12 13-10 Q11-4 14 2 Q16 6 15 9 C16 15 22 22 21 28 ' +
      'Q24 32 22 37 Q22 46 17 49 C13 56 5 59-3 56 Q-9 55-12 49 ' +
      'Q-16 46-16 41 Q-20 35-19 31 C-22 25-21 20-22 17 Q-25 12-23 7 ' +
      'C-24 2-23-4-22-9 Q-24-14-21-19 C-20-26-19-33-17-37 Q-18-42-14-45 Q-10-53-3-54Z';
    const shades = [
      ['d6db4f','91b734','598a24','2a591e'],
      ['c6dc62','73aa3b','377d32','235426'],
      ['ebdc60','98b530','5f8c22','3b5b19']
    ][seed % 3];
    const defs = paint('base', [
      [0,'425917'],[8,'8f9e32'],[25,shades[0]],[41,shades[1]],
      [58,shades[2]],[82,shades[3]],[95,'355419'],[100,'a3a140']
    ], 'x1="0%" y1="58%" x2="100%" y2="48%"') +
    paint('cap', [[0,'203f20',.23],[9,'fbd74a',.19],[27,'394a15',0],[65,'122d19',.05],
      [89,'103c1c',.48],[97,'a6aa33',.41],[100,'fbd958',.73]],
    'x1="0" x2="0" y1="0" y2="1"') + mask(shape);
    // Paired strokes model the sunlit edges and occluded sides of the bumps.
    const bumps = ['', '', '', '', ''];
    for (let row = 0; row < 17; row++) {
      for (let col = 0; col < 5; col++) {
        if (rand() < .16) continue;
        const y = row * 6.05 - 47 + rand() * 3.9;
        const x = col * 7 - 17 + rand() * 4 + .0034 * y * y + .064 * y;
        const r = .8 + rand() * 1.65;
        bumps[0] += dot(x + .24, y + .66, r);
        bumps[1] += dot(x, y, r);
        bumps[2] += dot(x - .19, y - .29, r * .8);
      }
    }
    for (let i=0; i<99; i++) {
      const y = rand()*102-51;
      const x = rand()*42-25 + .0034*y*y + .05*y;
      bumps[i%2+3] += dot(x,y,.9);
    }
    const texture = line(bumps[0],'#193819',3,.37) + line(bumps[1],'#98af36',2.4,.74) +
      line(bumps[2],'#fff4a6',1.18,.88) + line(bumps[3],'#163919',.93,.44) +
      line(bumps[4],'#f3ed8b',.81,.68);
    return wrap(
      `<defs>${defs}</defs>` +
      path(shape,url('base')) +
      `<g clip-path="${url('skin')}">` +
      path('M-16-51 Q-28 1-10 42 Q-15 25-14 3 Q-17-15-6-52Z','#96b935',.53) +
      path('M0-51 Q-18-3 5 44 Q-12 3 6-48Z','#f1e771',.32) +
      path('M9-50 C1-27-8 12 16 53 C1 16-2-4 14-45Z','#113d1e',.39) +
      path('M17-49 C10-31 6-9 11 8 Q15 27 21 39 L25 35V-50Z','#92aa35',.4) +
      line('M-8-44 Q-15-32-14-22 M-16-17 Q-19-5-16 11 M-15 17 L-13 25','#fffab7',2.8,.66) +
      path(shape,url('cap')) + texture +
      line('M-7-43 Q-10-40-10-37 M-12-34 L-13-29 M-15-12 L-15-7 M-14-3 L-14 0','#fffde4',1.45,.95) +
      line('M19 29 Q23 45 10 51 M4 53 L0 53','#f5e470',1.45,.71) +
      '</g>' + outline(shape,'#243d1b',1.85) +
      path('M-6-52 Q-2-55 1-59 L4-57 2-53 5-51 1-49Z','#48451c') +
      path('M-4-53 L0-58 2-57 -1-52Z','#d4ae43') +
      line('M-5-50 L-3-51 M2-51 L6-49','#f8e882',1.23,.9) +
      path('M2 57 L7 54 11 56 7 59 3 58Z','#635321')
    );
  }

  const beefsteak = kind === 'big';
  const shape = beefsteak ?
    'M-5-23 Q-21-32-29-20 C-37-15-38-2-34 7 Q-31 23-19 26 Q-13 32-6 31 ' +
    'Q2 35 9 31 Q18 32 24 24 Q35 19 36 4 C40-11 30-28 20-25 Q14-30 6-26Z' :
    'M-4-23 C-24-30-36-16-36 0 Q-36 19-17 28 C-8 34 9 34 19 28 ' +
    'Q38 18 36-4 C34-22 21-29 5-24 Q0-22-4-23Z';
  const colors = [
    ['ff9245','ff5532','ea271c','9c1616'],
    ['ffa342','ff6d2c','ef3822','b01e13'],
    ['ff8544','ff5033','e21e23','921420']
  ][seed % 3];
  const defs = mask(shape) + paint('base',[[0,colors[0]],[23,colors[1]],[52,colors[2]],
    [86,colors[3]],[100,'7a1b18']], 'cx="34%" cy="28%" r="74%"') +
    paint('bounce',[[0,'e65e1b',0],[60,'ff901c',0],[83,'fb641a',.32],[97,'ffd25a',.81],[100,'ff8923',.49]],
    'cx="49%" cy="41%" r="61%"') +
    paint('leaf',[[0,'b9c84e'],[40,'80992d'],[73,'437329'],[100,'25451e']],
    'x1="0" y1="0" x2=".28" y2="1"');
  const lobes = beefsteak ?
    path('M-6-21 Q-34-18-21 26 Q-39-15-6-21 M1-21 Q17-5 7 33 Q24 4 1-21 M8-21 Q36-9 22 27 Q40-8 8-21','#92211b',.51) +
    path('M-6-20 Q-14-4-5 26 Q-8 1 0-19 M10-23 C28-13 30-6 30 3 Q30-13 16-23','#ffa64f',.42) +
    line('M-25-14 Q-30-8-30-3 M-9-13 L-10-8 M18-15 Q24-12 24-9','#ffe9b0',1.9,.61) : '';
  let grain='';
  for(let i=0; i<78; i++) grain+=dot(rand()*71-35,rand()*52-21,rand());
  const calyx = 'M0-24 Q-10-35-16-30 L-10-26-8-23 Q-19-26-23-17 Q-14-22-6-18 Q-6-12-14-8 '+
    'Q-3-9 1-16 Q11-15 15-9 Q15-17 8-20 Q17-23 23-18 Q18-27 8-25 L15-31 9-30Z';
  return wrap(
    `<defs>${defs}</defs>` + path(shape,url('base')) +
    `<g clip-path="${url('skin')}">` +
    path(shape,url('bounce')) + lobes +
    path('M-33-5 Q-27-24-9-20 Q-26-22-33-5 M-31 8 Q-29 19-18 25 L-22 18 Q-29 13-31 8Z','#ffba66',.68) +
    path('M-27-8 Q-22-17-14-14 Q-10-10-19-8 Q-27-3-27-8Z','#fff2c5',.84) +
    line('M-25-10 Q-22-13-18-13 M-29-3 L-29-1','#ffffec',2.4,.83) +
    line('M-13 26 Q-5 31 4 30 M11 28 L16 26 M31 11 L32 7','#ffcf69',1.7,.76) +
    line(grain,'#ffe294',.86,.34) +
    `<g transform="translate(1 3)">${path(calyx,'#781b19',.6)}</g></g>` +
    outline(shape,'#6e201e',1.83) +
    path(calyx,url('leaf')) + outline(calyx,'#32471d',1.28) +
    path('M-10-11 L1-22 12-13 2-19 0-18Z M-18-21 L-4-23 0-21 -10-22Z','#c6ce52',.91) +
    line('M-1-21 Q-4-32 6-35','#334322',5.9) +
    line('M-1-21 Q-3-32 6-35','#749033',3.65) +
    line('M-2-24 Q-3-30 3-34','#e2dd70',1.3) +
    line('M5-35 L6-34','#efd377',2.2)
  );
}
