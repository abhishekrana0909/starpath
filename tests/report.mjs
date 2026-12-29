import * as A from '../js/astro.js';
import * as R from '../js/report.js';
const births = [[1990,5,15,10,30],[2000,8,13,4,10],[1995,3,12,8,15],[1985,11,2,18,40],[2005,1,20,23,5],[1978,7,7,6,0]];
for (const b of births) {
  const k = A.kundli(A.toUTC(b[0],b[1],b[2],b[3],b[4],5.5), 28.6139, 77.2090);
  const p = R.periods(k);
  console.log(b.slice(0,3).join('-'), '| MD', p.md.lord, 'AD', p.ad.lord, p.ad.end.toISOString().slice(0,10), 'PD', p.pd && p.pd.lord,
    '| areas', R.lifeAreas(k).map(a => a.key + ':' + a.level + '(' + a.score.toFixed(1) + ')').join(' '));
  console.log('   problems:', R.problems(k).map(x => x.key).join(',') || 'none', '| months', R.timeline(k).map(m => m.level[0]).join(''));
}
