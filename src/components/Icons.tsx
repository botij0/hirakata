const paths = {
  gamepad: (
    <>
      <path d="M7.2 7h9.6c2.4 0 3.5 2 4.1 4.5l.8 4.4c.5 3-2.2 4.4-4.1 2.5L15 16H9l-2.6 2.4c-2 2-4.6.5-4.1-2.5l.8-4.4C3.7 9 4.8 7 7.2 7Z" />
      <path d="M6.5 11.6h4m-2-2v4" />
      <circle cx="15.3" cy="12.5" r=".7" fill="currentColor" />
      <circle cx="17.8" cy="10.5" r=".7" fill="currentColor" />
    </>
  ),
  grid: (
    <>
      <rect x="3.5" y="3.5" width="7" height="7" rx="1.5" />
      <rect x="14" y="3.5" width="6.5" height="7" rx="1.5" />
      <rect x="3.5" y="14" width="7" height="6.5" rx="1.5" />
      <rect x="14" y="14" width="6.5" height="6.5" rx="1.5" />
    </>
  ),
  stats: <path d="M4 20h16M6 16v-5m6 5V4m6 12V8" />,
  shop: <path d="M3 9 5 4h14l2 5v1a3 3 0 0 1-4.5 2.6 3.2 3.2 0 0 1-4.5 0 3.2 3.2 0 0 1-4.5 0A3 3 0 0 1 3 10zM5 13v7h14v-7M10 20v-5h4v5" />,
  sun: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42m0-14.14-1.42 1.42M6.35 17.65l-1.42 1.42" />
    </>
  ),
  moon: <path d="M20.5 15.3A8.8 8.8 0 0 1 8.7 3.5a9 9 0 1 0 11.8 11.8Z" />,
  volume: <path d="M10 5 5.5 9H2.8v6h2.7l4.5 4zm4 4c1.9 1.8 1.9 4.2 0 6m3-9c3.5 3.1 3.5 8.9 0 12" />,
  mute: <path d="M10 5 5.5 9H2.8v6h2.7l4.5 4zm5 4 6 6m0-6-6 6" />,
  deck: (
    <>
      <rect x="5" y="8" width="14" height="12" rx="2" />
      <path d="M7 5h10M9 2.5h6" />
    </>
  ),
  check: <path d="m5 12 4.5 4.5L19 7" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  keyboard: (
    <>
      <rect x="2" y="5" width="20" height="14" rx="2" />
      <path d="M5.5 9h.5m3.5 0h.5m3.5 0h.5m3.5 0h.5M6 12.5h.5m3 0h.5m3.5 0h.5m3.5 0h.5M8 16h8" />
    </>
  ),
  skip: <path d="m5 6 9 6-9 6zM18 6v12" />,
  arrow: <path d="M4 12h15m-6-6 6 6-6 6" />,
  search: (
    <>
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="m16 16 5 5" />
    </>
  ),
  target: (
    <>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="5" />
      <circle cx="12" cy="12" r="1" fill="currentColor" />
    </>
  ),
  flame: <path d="M12.5 2c1 5-2.5 6-1.6 9.5 1.4-.7 2.7-2 3.3-4.2 3.8 3.3 5.2 6.3 4.1 9.7-1.4 4.1-6.3 5.6-10 3.2-4.1-2.7-4.5-7.5.3-12.1-.1 2.7.4 3.7 1.2 4.4C8.6 8.3 12.2 5.8 12.5 2Z" fill="currentColor" stroke="none" />,
  trophy: <path d="M7 3h10v6a5 5 0 0 1-10 0zm0 2H3v2a4 4 0 0 0 4 4m10-6h4v2a4 4 0 0 1-4 4m-5 3v5m-4 2h8" />,
};

export type IconName = keyof typeof paths;

export function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[name]}
    </svg>
  );
}

// Small sprites share the squared edges of the arcade skyline.
const sprites = {
  cat: {
    palette: { d:'#42306b', p:'#9065ef', l:'#c5a5ff', f:'#ffcb9c', w:'#fff4d8', e:'#3e285c', b:'#ff998d' },
    rows:['................','..dd........dd..','..dpd......dpd..','..dppddddddppd..','.dplpppppplpppd.','.dppppppppppppd.','dpppwwwwwwwwpppd','dppwwwwwwwwwwppd','dppwwewwwwwewppd','dppwwewwwwwewppd','dppbwwwwfwwwbppd','.dpwwwwfeffffpd.','..ddwwwwwwwwdd..','....dddddddd....','................','................']
  },
  coin: {
    palette:{d:'#9a5917',g:'#ffa82d',y:'#ffda58',l:'#fff09d'},
    rows:['....dddd....','..ddyyyydd..','.dyyllyygyd.','.dyllyydgyd.','dyyllyydgygd','dyylyyydgygd','dyylyyydgygd','dyyllyydgygd','.dyylyydgyd.','.dgyyyygggd.','..ddggggdd..','....dddd....']
  },
  joystick:{
    palette:{d:'#483064',r:'#f26689',l:'#ffb1b8',p:'#9668dc',v:'#c3a2f6',w:'#faf1ff'},
    rows:['......ddd.......','.....drrrd......','.....dlrrd......','.....drrrd......','......ddd.......','.......wd.......','.......wd.......','...ddddwddddd...','..dvvvvvvvvvvd..','.dvvvvvvvvrrvvd.','dppppppppppppppd','dppppppppppppppd','.dddddddddddddd.']
  },
  onigiri: {
    palette: { d: '#3e4747', w: '#fff9e4', s: '#ded8ba', h: '#ffffff', n: '#355955', l: '#51776c', b: '#e8a08f' },
    rows: [
      '......dddd......', '.....dwhhwd.....', '....dwhwwwwd....', '...dwhwwwwwwd...',
      '...dhwwwwwwwd...', '..dwwwwwwwwwwd..', '..dwwwdwwdwwwd..', '.dwwbwwwwwwbwwd.',
      '.dwwwwddddwwwwd.', 'dwwwwdnllndwwwwd', 'dwwwwdnlnndwwwwd', 'dsswwdnlnndwwssd',
      '.dsssdnnnndsssd.', '..dddddddddddd..',
    ],
  },
  koi: {
    palette: { d: '#433448', o: '#f18541', r: '#dc583a', w: '#fff4d8', s: '#dfcfad', h: '#ffb861' },
    rows: [
      '........ddd.........', '.......dhood........', '......ddooord.......', '..dd.ddwwwoorrdd....',
      '.dwwdwwwooorwwd..dd.', 'dwwwwwwwooowwwwddwod', 'dwdwwwoowwwworrwoood', 'dwwwwwoowwwworrodord',
      '.dwswwwwwwooorrddord', '..ddsswwwwoorrd..dd.', '....ddsswwwrrd......', '......ddooodd.......',
      '........dord........', '.........dd.........',
    ],
  },
  lantern: {
    palette: { d: '#4c3145', t: '#99734b', g: '#f2bb66', r: '#c95249', o: '#f48258', l: '#ffb56e' },
    rows: [
      '......dddd......', '.....dt..td.....', '....dddddddd....', '....dtggggtd....',
      '...ddrrrrrrdd...', '..drolloollord..', '.droolloolloord.', '.drrrrrrrrrrrrd.',
      '.droolloolloord.', '.droolloolloord.', '.drrrrrrrrrrrrd.', '.droolloolloord.',
      '..drolloollord..', '...ddrrrrrrdd...', '....dtggggtd....', '....dddddddd....',
      '.......gg.......', '......dggd......', '......gttg......',
    ],
  },
};

type SpriteName = keyof typeof sprites;

interface CompiledSprite {
  width: number;
  height: number;
  layers: { color: string; d: string }[];
}

function compileSprite({ palette, rows }: { palette: Record<string, string>; rows: readonly string[] }): CompiledSprite {
  const byColor = new Map<string, string[]>();
  for (let y = 0; y < rows.length; y++) {
    const row = rows[y];
    let x = 0;
    while (x < row.length) {
      const color = palette[row[x]];
      if (!color) {
        x++;
        continue;
      }
      let end = x + 1;
      while (end < row.length && palette[row[end]] === color) end++;
      const width = end - x;
      const segments = byColor.get(color) ?? [];
      segments.push(`M${x} ${y}h${width}v1h-${width}z`);
      byColor.set(color, segments);
      x = end;
    }
  }
  return {
    width: rows[0].length,
    height: rows.length,
    layers: [...byColor.entries()].map(([color, segments]) => ({ color, d: segments.join('') })),
  };
}

const compiledSprites = Object.fromEntries(
  (Object.keys(sprites) as SpriteName[]).map(name => [name, compileSprite(sprites[name])]),
) as Record<SpriteName, CompiledSprite>;

export function Pixel({ name, size }: { name: SpriteName; size: number }) {
  const { width, height, layers } = compiledSprites[name];
  return (
    <svg width={size} height={size} viewBox={`0 0 ${width} ${height}`}
      shapeRendering="crispEdges" aria-hidden="true">
      {layers.map(({ color, d }) => (
        <path key={color} d={d} fill={color} />
      ))}
    </svg>
  );
}
