/** How a bid works, drawn with one pen in 15 scenes. The referee in the top hat is the bidding service, the notebook is the database,
 *  the mail carrier is the outbox job, the watchman is the polling job. */
import React from 'react';
import {Balloon, Book, C, Cap, CAST, ClockFace, Cross, cues, Draw, Envelope, film, Ink, Look, Mailbox, Megaphone, MONO, Person, ramp, Ring, Screen, Shout, Tag, through, Throw, Trophy, Txt, useNow} from 'sketch';

const say = (t: number, d = 1.2): [number, number] => [t, t + d];

let on = cues('Sunday evening');
const closes = on('closes at'), aLot = on('A lot is'), stands = on('This one stands'), watch = on('Thousands of people'), handful = on('A handful');
const CROWD: Look[] = [{hair: 'bob', top: 'plain'}, CAST.ana, {hair: 'short', top: 'dots'}, {hair: 'bob', top: 'hatch'}, {hair: 'curls', top: 'plain'}, CAST.ben, {hair: 'pony', top: 'plain'}, {hair: 'short', top: 'hatch'}];
const TheLot = () => { const t = useNow(); return <>
  <Cap text="Sunday evening" at={0.2} />
  <Draw at={0.5} d={0.9}><Ink d="M270 240 L370 240 L366 322 L274 322 Z M260 227 L380 227 L380 240 L260 240 Z" fill={C.paper} /></Draw>
  <Draw at={1.3} d={1.5}><Ink d="M304 126 L336 126 C335 136 333 141 331 144 C362 162 362 186 354 196 C348 216 340 222 334 226 L306 226 C298 220 292 214 286 196 C278 186 278 162 309 144 C307 141 305 136 304 126 Z" fill={C.hot} /><Ink d="M283 182 Q320 198 357 182" w={2.4} /></Draw>
  <Tag x={320} y={106} text="the lot" at={aLot} />
  <ClockFace x={540} y={94} r={46} time="closes 8:00" at={closes} />
  <Shout x={140} y={128} text="$100" size={54} at={stands} />
  {[46, 128, 206, 286, 368, 448, 528, 604].map((x, i) => <Person key={x} x={x} base={386} s={0.95} at={watch + i * 0.11} look={CROWD[i]} mood={i === 1 || i === 5 ? 'happy' : 'wow'} gaze={Math.sign(320 - x)} armR={i === 1 || i === 5 ? ramp(t, handful + 0.2, 0.3) : 0} />)}
</>; };

on = cues('The plainest design');
const plain = on('The plainest'), svc = on('one bidding service'), table = on('one table'), row = on('a row per lot'), bidIn = on('A bid comes'), reads = on('reads the high'), checks = on('checks the new'), writes = on('and writes it');
const Plain = () => { const t = useNow(); return <>
  <Cap text="The plainest design" at={plain} />
  <Person x={270} look={CAST.referee} hold={t > reads} gaze={t > reads ? 1 : t > bidIn ? -1 : 0} talk={[say(reads), say(checks), say(writes)]} /><Tag x={270} text="bidding service" at={svc} />
  <Book x={410} y={96} w={200} title="lots table" size={20} at={table} rows={[{text: 'lot 1  $100', at: row}, {text: t > writes + 0.4 ? 'lot 2  $45' : 'lot 2  $40', at: row + 0.4, hot: [reads, 1e9]}, {text: 'lot 3  $75', at: row + 0.8}]} />
  <Person x={90} look={CAST.guest} at={bidIn - 0.2} armR={ramp(t, bidIn, 0.3)} talk={[say(bidIn)]} /><Balloon x={96} y={84} lines={['$45 for lot 2!']} to={[92, 146]} at={bidIn} />
  <Balloon x={276} y={78} lines={['It says $40...']} to={[272, 138]} at={reads} out={checks - 0.15} />
  <Balloon x={276} y={78} lines={['Higher? Yes.']} to={[272, 138]} at={checks} out={writes - 0.15} />
  <Balloon x={276} y={78} lines={['Write it back!']} to={[272, 138]} at={writes} />
</>; };

on = cues('The same millisecond');
const ms = on('same millisecond'), anaBid = on('Ana bids'), benBid = on('Ben bids'), both = on('Both requests'), see = on('Both see'), decide = on('Both decide');
const Race = () => { const t = useNow(); return <>
  <Cap text="The same millisecond" at={ms} />
  <Person x={76} look={CAST.ana} armR={ramp(t, anaBid, 0.25)} talk={[say(anaBid)]} /><Person x={564} look={CAST.ben} armL={ramp(t, benBid, 0.25)} talk={[say(benBid)]} /><Tag x={76} text="Ana" /><Tag x={564} text="Ben" />
  <Balloon x={76} y={84} size={24} lines={['$120!']} to={[78, 146]} at={anaBid} /><Balloon x={564} y={78} size={24} lines={['$110!']} to={[562, 140]} at={benBid} />
  <Book x={255} y={56} w={130} title="lot 1" size={30} rows={[{text: '$100', hot: [both, see + 1.2]}]} />
  {[222, 418].map((x, i) => <g key={x}><Person x={x} s={0.95} look={CAST.referee} at={both + i * 0.15} talk={[say(decide)]} /><Tag x={x} text={`request ${i + 1}`} at={both + 0.3 + i * 0.15} />
    <Balloon x={x + (i ? 24 : -24)} y={136} think lines={['$100']} to={[x, 186]} at={see + i * 0.15} out={decide - 0.15} /><Balloon x={x + (i ? 22 : -22)} y={136} lines={['Higher!']} to={[x, 186]} at={decide + i * 0.1} /></g>)}
</>; };

on = cues('Two writes');
const anaW = on("Ana's write"), benW = on("Then Ben's"), shows = on('The lot now shows'), told = on('And Ana was told');
const Overwrite = () => { const t = useNow(), up = ramp(t, told, 0.25); return <>
  <Cap text="Two writes" at={anaW} />
  <Book x={215} y={72} w={210} title="lot 1" size={40} rows={[{text: '$100', strike: anaW + 0.1}, {text: '$120', at: anaW + 0.4, strike: benW + 0.3}, {text: '$110', at: benW + 0.7, hot: [shows, 1e9]}]} />
  <Person x={90} look={CAST.ana} armL={up} armR={up} talk={[say(told, 1.6)]} /><Person x={550} look={CAST.ben} mood={t > shows ? 'wow' : 'happy'} /><Tag x={90} text="Ana" /><Tag x={550} text="Ben" />
  <Shout x={536} y={96} text="$110?!" size={36} at={shows + 0.5} />
  <Balloon x={100} y={78} size={20} lines={["I'm winning!"]} to={[92, 146]} at={told} />
</>; };

on = cues('A lost update');
const lostU = on('lost update'), twoW = on('Two writes,'), fail = on("And it's the one"), unwin = on('A winner it has');
const Lost = () => { const t = useNow(), k = ramp(t, unwin + 0.2, 0.7); return <>
  <Cap text="Two writes, one old price" at={twoW} />
  <Shout x={320} y={168} text="lost update" size={86} at={lostU} out={fail - 0.2} />
  <Person x={200} look={CAST.ana} at={fail} mood={k > 0.2 ? 'sad' : 'happy'} armR={1 - k} /><Tag x={200} text="Ana" at={fail + 0.2} />
  <Person x={440} look={CAST.office} at={fail + 0.3} mood="sad" armL={k} talk={[say(unwin, 1.8)]} /><Tag x={440} text="operations" at={fail + 0.5} />
  <Trophy x={249 + (391 - 249) * k} y={142} at={fail + 0.3} />
  <Balloon x={500} y={66} lines={['Sorry.', 'You never won it.']} to={[450, 146]} at={unwin} />
</>; };

on = cues('Fix 1: one owner');
const parts = on('two parts'), first = on('First, one'), only = on('Only the bidding'), noPage = on('No page keeps');
const Owner = () => { const t = useNow(); return <>
  <Shout x={320} y={84} text="2 fixes" size={50} at={parts} out={first - 0.15} /><Cap text="Fix 1: one owner" at={first} />
  <Person x={320} look={CAST.referee} armR={ramp(t, only, 0.25)} talk={[say(only, 2.2)]} /><Tag x={320} text="bidding service" />
  <Book x={372} y={70} w={96} title="price" size={26} rows={[{text: '$100'}]} at={only + 0.1} />
  <Balloon x={244} y={74} lines={['Only I say', 'the price!']} to={[304, 142]} at={only} />
  {[95, 545].map((x, i) => <g key={x}><Screen x={x - 55} y={176} title={i ? 'page 2' : 'page 1'} steps={[[0, '$100']]} /><Tag x={x} y={284} text="own copy" /><Cross x={x} y={214} r={36} at={noPage + 0.4 + i * 0.3} /></g>)}
</>; };

on = cues('Fix 2: one step');
const second = on('Second, the check'), rd = on('read, think'), th = on('think, write'), wr = on('write back'), cond = on('one conditional'), set = on('Set the high'), open = on('the lot is open'), lower = on('is still lower'), passed = on('the closing time'), dbC = on('The database checks'), go = on('in one go');
const OneStep = () => { const t = useNow(); return <>
  <Cap text="Fix 2: one step" at={second} />
  <Person x={88} look={CAST.referee} armR={ramp(t, cond, 0.25)} talk={[say(second + 0.8, 2)]} /><Tag x={88} text="bidding service" />
  <Balloon x={268} y={112} size={24} lines={['Check and write,', 'in one step!']} to={[120, 190]} at={second + 0.8} out={rd - 0.3} />
  {([[rd, 'read', 208], [th, 'think', 370], [wr, 'write', 542]] as [number, string, number][]).map(([w, s, x], i) => <g key={s}><Draw at={w} out={cond - 0.2}><Txt x={x} y={184} size={38}>{s}</Txt></Draw>{i < 2 && <Draw at={w + 0.35} out={cond - 0.2}><Ink d={`M${x + 62} 173 L${x + 96} 173 M${x + 86} 164 L${x + 97} 173 L${x + 86} 182`} stroke={C.hot} w={4} /></Draw>}</g>)}
  <Draw at={cond - 0.6} out={cond - 0.2} d={0.3}><Ink d="M170 186 Q380 150 590 180 M180 162 Q380 190 585 164" w={5} /></Draw>
  <Book x={186} y={62} w={430} size={27} title="one conditional update" at={cond} rows={[{text: 'set high_bid = 120', at: set, hot: [dbC, 1e9]}, {text: 'only if', at: set + 1.6}, {text: '  lot is open', at: open, ok: open + 0.6}, {text: '  high_bid < 120', at: lower - 0.4, ok: lower + 0.5}, {text: '  closes_at > clock', at: passed, ok: passed + 0.9}]} />
  <Tag x={400} text="checked by the database" at={dbC} /><Ring x={520} y={152} text="one go!" at={go} size={28} />
</>; };

on = cues('Take two');
const again = on('Run the race'), anaU = on("Ana's update arrives"), low = on('is lower than'), thr = on('so it goes through'), benU = on("Ben's update is"), notL = on('is not lower'), zero = on('Zero rows'), hears = on('Ben hears'), lie = on('Nobody was told'), lock = on('And nothing held');
const TakeTwo = () => { const t = useNow(); return <>
  <Cap text="Take two" at={again} />
  <Person x={76} look={CAST.ana} armR={ramp(t, anaU, 0.25) - ramp(t, lie - 0.3, 0.25)} talk={[say(anaU)]} /><Person x={564} look={CAST.ben} armL={ramp(t, benU, 0.25) - ramp(t, zero, 0.25)} mood={t > zero ? 'sad' : 'happy'} talk={[say(benU), say(hears, 1.6)]} /><Tag x={76} text="Ana" /><Tag x={564} text="Ben" />
  <Book x={250} y={52} w={140} title="lot 1" size={28} rows={[{text: '$100', strike: thr, hot: [anaU + 1, thr]}, {text: '$120', at: thr + 0.2, hot: [benU + 1, zero]}]} />
  <Person x={320} look={CAST.referee} s={0.98} gaze={t < benU ? -1 : t < lie ? 1 : 0} armL={through(t, [[low, 0], [low + 0.2, 0.6], [benU - 0.3, 0.6], [benU, 0]])} armR={through(t, [[notL, 0], [notL + 0.2, 0.6], [hears - 0.3, 0.6], [hears, 0]])} talk={[say(low, 1.8), say(notL, 1.8), say(lie), say(lock, 1.8)]} /><Tag x={320} text="bidding service" />
  <Balloon x={76} y={84} size={24} lines={['$120!']} to={[78, 146]} at={anaU} out={lie - 0.2} />
  <Balloon x={194} y={150} size={16} lines={['Beats 100.', "You're in!"]} to={[296, 206]} at={low} out={benU - 0.2} />
  <Balloon x={564} y={78} size={24} lines={['$110!']} to={[562, 140]} at={benU} out={zero - 0.2} />
  <Balloon x={456} y={146} size={17} lines={["Doesn't", 'beat 120.']} to={[344, 206]} at={notL} out={hears - 0.2} />
  <Shout x={478} y={84} text="0 rows" size={36} at={zero} out={hears - 0.1} />
  <Balloon x={546} y={70} size={17} lines={['Lost. At least', 'I know now.']} to={[560, 140]} at={hears} />
  <Balloon x={196} y={158} size={17} lines={['No lies.']} to={[296, 206]} at={lie} out={lock - 0.15} />
  <Balloon x={183} y={152} size={14} lines={['And no lock', 'while I think.']} to={[296, 206]} at={lock} />
</>; };

on = cues('A last-second bid');
const tries = on('Ben tries again'), secs = on('seconds'), team = on('The auction team'), last = on('A bid in the last'), ext = on('extends the lot');
const LastSecond = () => { const t = useNow(), s = Math.max(48, Math.min(58, 58 - Math.ceil(secs - t))); return <>
  <Cap text="A last-second bid" at={tries} />
  <ClockFace x={320} y={130} r={58} time={`7:59:${s}`} hot={t > secs && t < secs + 0.8} />
  <Person x={100} look={CAST.ben} armR={ramp(t, tries + 0.3, 0.25)} talk={[say(tries + 0.6)]} /><Tag x={100} text="Ben" /><Balloon x={100} y={76} size={26} lines={['$130!']} to={[102, 140]} at={tries + 0.6} />
  <Person x={530} look={CAST.team} at={team} armL={ramp(t, ext, 0.25)} talk={[say(last, 4.5)]} /><Tag x={530} text="auction team" at={team + 0.2} />
  <Balloon x={516} y={62} lines={['Last two minutes?', 'Two more minutes!']} to={[526, 142]} at={last} />
</>; };

on = cues('One more line');
const inside = on('That rule goes'), plus = on('and now plus'), newC = on('So the lot now'), dbK = on("the database's clock"), runs = on('A bid that gets'), after = on('after the close'), away = on('turns it away');
const Extended = () => { const t = useNow(); return <>
  <Cap text="Same update, one more line" at={inside} />
  <ClockFace x={116} y={138} r={56} time={t > after ? '8:01:59' : t > dbK - 0.3 ? '8:01:40' : '7:59:58'} hot={(t > dbK && t < dbK + 1.2) || (t > after && t < after + 0.8)} /><Tag x={116} y={246} text="database clock" at={dbK} />
  <Book x={270} y={66} w={340} size={25} title="closes at: the later of" at={inside + 0.3} rows={[{text: 'old    8:00:00', at: inside + 0.9}, {text: '+2 min 8:01:58', at: plus, ok: newC + 0.3, hot: [newC, 1e9]}]} />
  <Person x={228} s={0.9} look={CAST.referee} hold={t > away} gaze={t > dbK - 0.3 && t < runs ? -1 : 1} armR={through(t, [[plus, 0], [plus + 0.3, 0.8], [dbK - 0.6, 0.8], [dbK - 0.3, 0]])} armL={through(t, [[dbK - 0.3, 0], [dbK, 0.6], [runs, 0.6], [runs + 0.3, 0]])} talk={[say(inside, 1.6), say(plus), say(dbK), say(away)]} /><Tag x={228} text="bidding service" />
  <Shout x={440} y={236} text="closes 8:01:58" size={40} at={newC} out={runs - 0.3} />
  <Person x={through(t, [[runs, 690], [runs + 1.5, 440]])} s={1} walk={t > runs && t < runs + 1.5} look={CAST.guest} at={runs} gaze={-1} mood={t > after ? 'sad' : 'wow'} armL={ramp(t, runs, 0.1)} talk={[say(runs + 1.5)]} />
  <Balloon x={330} y={196} size={17} lines={['Wait! $140!']} to={[412, 216]} at={runs + 1.4} /><Ring x={567} y={254} text="too late" at={away} size={32} />
</>; };

on = cues('One bid, three rows');
const acc = on('One accepted bid'), txn = on('in one transaction'), price = on("The lot's new"), bids = on('A row in the bids'), added = on('only added'), faked = on('because sellers'), outb = on('And a row in'), msg = on('a message waiting');
const ThreeRows = () => <>
  <Cap text="One bid, three rows" at={acc} />
  <Person x={84} look={CAST.referee} hold talk={[say(acc, 2)]} /><Tag x={84} text="bidding service" />
  <Draw at={txn} d={0.8}><Ink d="M166 60 L628 60 L628 222 L166 222 Z" dash="11 9" /></Draw><Tag x={397} y={60} text="one transaction" at={txn} />
  <Book x={178} y={82} w={138} title="lot 1" size={21} at={price} rows={[{text: '$130 Ben', at: price + 0.3}, {text: '8:01:58', at: price + 0.8}]} />
  <Book x={328} y={82} w={138} title="bids" size={21} at={bids} rows={[{text: '$120 Ana'}, {text: '$130 Ben', at: bids + 0.8, hot: [bids + 0.8, bids + 3]}]} />
  <Ring x={398} y={199} text="pen only" size={19} at={added} rot={-3} />
  <Book x={478} y={82} w={138} title="outbox" size={21} at={outb} rows={[{text: 'to send:', at: outb + 0.6}]} /><Envelope x={546} y={180} at={msg} />
  <Person x={300} s={0.62} look={CAST.seller} at={faked} talk={[say(faked + 0.5)]} mood="wow" /><Tag x={300} text="seller" at={faked + 0.2} /><Balloon x={430} y={244} size={17} lines={['Fake bids? Who, me?']} to={[318, 262]} at={faked + 0.5} out={outb} />
</>;

on = cues('The mail round');
const job = on('A background job'), sends = on('It sends each'), cap3 = [on('capture,'), on('track and'), on('analytics,')], cache = on('and updates the cache'), crash = on('If the job crashes'), uns = on('it finds the'), noLoss = on('No bid is lost'), tob = on("That's a transactional");
const MailRound = () => { const t = useNow(), bx = [366, 468, 570], down = through(t, [[crash + 0.5, 0], [crash + 0.8, 1], [uns - 0.3, 1], [uns + 0.1, 0]]), x = through(t, [[job, 230], [job + 0.9, 150], [sends - 0.6, 150], [sends, 240]]); return <>
  <Cap text="The mail round" at={job} out={tob - 0.2} /><Cap text="A transactional outbox" at={tob} />
  <Envelope x={66} y={256} out={sends - 0.7} /><Envelope x={66} y={256} at={crash - 0.5} out={noLoss - 0.2} hot={t > uns} />
  <Ink d="M24 266 L108 266 L100 320 L32 320 Z" fill={C.paper} /><Tag x={66} text="outbox" />
  <Ink d="M400 58 L536 58 L536 136 L400 136 Z" fill={C.paper} w={3.4} /><Txt x={468} y={79} size={16}>price board</Txt><Txt x={468} y={121} size={36} font={MONO}>{t > cache + 0.5 ? '$130' : '$120'}</Txt><Tag x={468} y={150} text="cache" /><Shout x={588} y={92} text="new!" size={28} at={cache + 0.5} out={crash - 0.3} />
  {bx.map((b, i) => <Mailbox key={b} x={b} y={206} name={['capture', 'track', 'analytics'][i]} hits={[cap3[i] + 0.5, noLoss + 0.9 + i * 0.3]} />)}
  <Person x={x} base={320 - 24 * down} rot={down * 84} look={CAST.carrier} at={job} gaze={t > job + 0.5 && t < sends - 0.6 ? -1 : 1} walk={(t > job && t < job + 0.9) || (t > sends - 0.6 && t < sends)} mood={down > 0.3 ? 'wow' : 'happy'} armR={through(t, [[sends, 0], [sends + 0.2, 0.7], [crash, 0.7], [crash + 0.4, 0], [noLoss, 0], [noLoss + 0.2, 0.7]])} talk={[say(job + 0.9), say(uns + 0.4)]} /><Tag x={240} text="background job" at={sends} />
  <Balloon x={160} y={82} size={20} lines={['Any mail?']} to={[152, 144]} at={job + 0.9} out={sends - 0.7} />
  {bx.map((b, i) => <g key={b}><Throw a={[285, 190]} b={[b, 222]} at={cap3[i]} /><Throw a={[285, 190]} b={[b, 222]} at={noLoss + 0.4 + i * 0.3} /></g>)}<Throw a={[285, 180]} b={[430, 110]} at={cache} />
  <Shout x={180} y={140} text="crash!" size={54} at={crash + 0.4} out={uns + 0.05} /><Balloon x={228} y={78} size={20} lines={["It's still here!"]} to={[240, 144]} at={uns + 0.2} out={noLoss - 0.1} />
</>; };

on = cues('Live prices');
const price2 = on('The new price is'), pushed = on('also pushed'), missed = on('A missed push');
const Live = () => { const t = useNow(); return <>
  <Cap text="Live prices" at={price2} />
  <Megaphone x={62} y={170} on={[[pushed, missed + 1.5]]} /><Tag x={92} y={240} text="live updates" />
  <Shout x={110} y={290} text="$130!" size={40} at={pushed} />
  {[[270, 66], [430, 66], [296, 196]].map(([x, y], i) => <Screen key={i} x={x} y={y} w={130} title={`watcher ${i + 1}`} steps={i === 2 ? [[0, '$120']] : [[0, '$120'], [pushed + 0.4 + i * 0.2, '$130']]} />)}
  <Person x={602} s={0.95} look={CAST.guest} mood={t > missed && t < missed + 0.8 ? 'wow' : 'happy'} talk={[say(missed + 0.8)]} /><Balloon x={506} y={206} size={16} lines={['One price', 'behind. Fine.']} to={[580, 226]} at={missed + 0.8} /><Cross x={270} y={234} r={14} at={missed} />
</>; };

on = cues("Time's up");
const eight = on('At eight'), poll = on('a polling job'), sees = on('sees the time'), cl = on('and closes the'), res = on('Only then is'), clears = on('clears it'), wins = on('and he wins');
const Sold = () => { const t = useNow(), up = ramp(t, wins, 0.25); return <>
  <Cap text="Time's up" at={eight} />
  <ClockFace x={202} y={110} r={42} time={t > sees ? '8:02:00' : '8:01:58'} hot={t > sees && t < sees + 0.8} />
  <Person x={84} look={CAST.watchman} at={poll} armR={ramp(t, sees, 0.25)} talk={[say(sees + 0.2), say(cl)]} /><Tag x={84} text="polling job" at={poll + 0.3} /><Balloon x={76} y={80} size={17} lines={['Lot closed!']} to={[86, 142]} at={cl} />
  <Book x={280} y={62} w={216} title="lot 1" size={24} rows={[{text: 'high bid $130'}, {text: 'by       Ben'}, {text: 'closed', at: cl, hot: [cl, cl + 1.6]}, {text: 'reserve $125', at: res, ok: clears}]} />
  <Person x={566} look={CAST.ben} mood={t > res && t < clears ? 'wow' : 'happy'} armL={up} armR={up} talk={[say(wins)]} /><Tag x={566} text="Ben" /><Trophy x={566} y={112} at={wins + 0.1} />
  <Ring x={384} y={280} text="sold!" size={44} at={wins} />
</>; };

on = cues('Curtain call');
const bow = on("And that's"), ref = on('The referee'), own = on('One owner'), book = on('The notebook'), one = on('One write'), mail = on('And the mail'), none = on('No bid gets');
const Bow = () => { const t = useNow(), all = ramp(t, none + 1.6, 0.3); return <>
  <Cap text="The cast" at={bow} />
  <Person x={110} look={CAST.referee} at={bow + 0.2} gaze={0} armL={all} armR={Math.max(all, ramp(t, ref, 0.3))} talk={[say(ref, 4)]} /><Tag x={110} text="bidding service" at={ref + 0.8} /><Shout x={112} y={98} text="one owner" size={31} at={own} />
  <Book x={229} y={172} w={182} title="lot 1" size={28} at={book - 0.2} rows={[{text: '$130 Ben', at: one + 0.2, ok: one + 1}]} /><Tag x={320} text="database" at={book + 0.6} /><Shout x={320} y={98} text="one write" size={31} at={one} />
  <Person x={520} look={CAST.carrier} at={bow + 0.5} gaze={0} armL={all} armR={Math.max(all, ramp(t, mail, 0.3))} talk={[say(mail, 4)]} /><Envelope x={572} y={154} at={mail + 0.2} /><Tag x={520} text="outbox job" at={mail + 0.8} /><Shout x={530} y={98} text="none lost" size={31} at={none} />
</>; };

export default film({
  'Sunday evening': TheLot,
  'The plainest design': Plain,
  'The same millisecond': Race,
  'Two writes': Overwrite,
  'A lost update': Lost,
  'Fix 1: one owner': Owner,
  'Fix 2: one step': Object.assign(OneStep, {shake: go + 0.3}),
  'Take two': TakeTwo,
  'A last-second bid': LastSecond,
  'One more line': Extended,
  'One bid, three rows': ThreeRows,
  'The mail round': Object.assign(MailRound, {shake: crash + 0.8}),
  'Live prices': Live,
  "Time's up": Object.assign(Sold, {shake: wins + 0.3}),
  'Curtain call': Bow,
});
