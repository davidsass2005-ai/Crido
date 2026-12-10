// Nur im Dev-Modus unter /#gallery: alle Stufen, Stimmungen und Extras auf einen Blick.
import { Plant, ItemThumb, STAGES, type Stage, type Mood } from '../components/Plant';
import { BLOOMS, ITEMS } from '../data/shop';
import { Sym, type SymName } from '../components/icons';

const MOODS: Mood[] = ['happy', 'laugh', 'content', 'sleep', 'wow', 'sad', 'meh'];
const SYMS: SymName[] = ['leaf','drop','sun','heart','star','sprout','bike','carrot','house','bag','people','flag','shirt','hat','paw','flower','scroll','reset','lock','hand','camera','close','plus','check','right','left','moon','can','shop','glasses','sparkle','bulb','trophy','clock'];

export function Gallery() {
  const row = { display: 'flex', flexWrap: 'wrap' as const, gap: 12, alignItems: 'flex-end', padding: 12 };
  return (
    <div style={{ background: '#F8F3EC', padding: 12 }}>
      <div style={row}>{STAGES.map((s, i) => <div key={s.name}><Plant stage={i as Stage} mood={i === 0 ? 'sad' : 'happy'} size={150} animate={false} /><p>{s.name}</p></div>)}</div>
      <div style={row}>{MOODS.map((m) => <div key={m}><Plant stage={4} mood={m} size={110} animate={false} /><p>{m}</p></div>)}</div>
      <div style={row}>{BLOOMS.map((b) => <Plant key={b.id} stage={4} bloom={b.id} size={100} animate={false} />)}</div>
      <div style={row}>{ITEMS.map((it) => <div key={it.id} style={{ border: '2px solid #282828', borderRadius: 12, background: '#fff', padding: 4, textAlign: 'center', fontSize: 11 }}><ItemThumb id={it.id} slot={it.slot} /><p>{it.name}</p></div>)}</div>
      <div style={row}>
        {([0,1,2,3,4] as Stage[]).map((s) => <Plant key={s} stage={s} size={170} animate={false} equipped={{ head: 'fischerhut', neck: 'schal', body: 'latzhose', hand: 'giesskanne', pet: 'frosch', face: 'brille' }} />)}
      </div>
      <div style={row}>
        {([0,1,2,3,4] as Stage[]).map((s) => <Plant key={s} stage={s} size={170} animate={false} bloom="flieder" equipped={{ head: 'krone', back: 'fluegel', body: 'pulli', hand: 'kirschzweig', pet: 'schmetterling', neck: 'kette', face: 'sonnenbrille' }} />)}
      </div>
      <div style={row}>
        {['muetze','froschhut','strohhut','zauberhut','blumenkranz','heiligenschein','geweih'].map((h, i) => <Plant key={h} stage={(i % 4 + 1) as Stage} size={140} animate={false} equipped={{ head: h, back: ['umhang','fledermaus',undefined][i%3], body: ['regenjacke','hoodie',undefined][i%3], pet: ['vogel','pilz',undefined][i%3], hand: ['klee','monstera',undefined][i%3] }} />)}
      </div>
      <div style={row}>{SYMS.map((s) => <Sym key={s} name={s} size={36} />)}</div>
    </div>
  );
}
