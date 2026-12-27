// 第六章：灰冠山。上山的路走两遍，那句话听两遍
const ch = '第六章　灰冠山';
export const steps = {
  m_ash: { ch: '第六章　第二次屠龙', t: '从军营大道的北口上山', map: 'ash', at: [44, 53] },
  m_top: { ch: '第六章　第二次屠龙', t: '到山顶去，把它杀掉', map: 'summit', at: [24, 28] },
  c6_go: { ch, t: '从寒鸦堡东侧的石墙缺口上山', map: 'ash', at: [41, 53] },
  c6_up: { ch, t: '到山顶去。它在等你', map: 'summit', at: [24, 28] },
};
const TR = S => S.party.includes('hilda') && S.party.includes('pip');
/** 三家人都信你吗 */
export const trust = S => ({ hilda: !!(S.fl.th || S.q.h_37 === 99), barnaby: S.q.b_olga === 99, greta: S.q.r_bran === 99 });
export const exit = { 'ash>rook': S => S.fl.march ? '|石墙那边是寒鸦堡。门从里面锁着。得从大路绕过去。' : null, 'ash>camp': S => S.fl.march ? null : '|下面是猎龙队的营地。火把正在一支一支地熄灭。', 'ash>summit': S => S.m === 'c6_up' || S.m === 'm_top' ? null : '|先等一等。' };
export const music = { summit: () => '' };
export const enter = {
  ash: S => S.m === 'c6_go' ? async g => { await g.ui.chapter('第六章', '灰冠山', '剑心犹在'); await queen(g); } : S.m === 'm_ash' ? async g => { g.save('fork6'); await g.ui.chapter('第六章', '第二次屠龙', ''); await g.say(`|灰落在肩膀上，像雪一样。
hector|别看两边。看脚下。
barnaby:sad|这儿的路，比奥尔加信里写的好走。
greta|有人搬过石头。你看，两短，一长。摆的。
|路边的石头，三块一组。两块小的，一块大的。一直摆到山顶。`); g.step('m_top'); } : null,
};
async function queen(g) {
  const S = g.S; g.cam({ at: [41, 53.6], dist: 15, pitch: .38, oy: .8 }); g.put('me', 43.4, 55.6, 'nw'); await g.say(`|山脚下已经生好了一堆火。火边坐着一个人，没有戴王冠。
queen|赫克托都告诉我了。
hilda:cold|陛下早就知道。
queen:sad|三百年前的书。我读过。我告诉自己，那是传说。
queen|四年前的冬天，我站在城墙上数窗户。每天早上，都少几扇。
queen|后来有人从山里挖出了一块会发热的石头。我就没有再读过那本书。`); await g.say(`garrett|剑拔出来，它就能把火重新吃回去。火晶会灭。
queen|我知道。
garrett|会很冷。
queen:sad|我知道。
|她从怀里拿出一个小瓶子。
queen|这是奥尔加的方子。去年你喝过。我原本是想，在你杀了它以后给你的。
queen|现在也可以给你。喝下去，你就还是那座铜像。没有人会怪你。
queen|也没有人会知道，那天在山顶上，你听见了什么。
|皮普猛地抬起头。
garrett:shock|……你说什么？`); g.save('fork6'); const i = await g.ask('queen|你自己选吧。我这辈子，替太多人选过了。', ['“留着吧。山上冷，生火要用油。”', '（接过瓶子，喝下去）']); if (i === 1) return winter(g); await g.say(`|她看着你，忽然笑了一下。很小的一下。
queen:smile|我这就下山，叫人去砍王家林场的树。
queen|得砍很多。得赶在下雪之前。
|她把瓶子里的东西，倒进了火堆。火苗蹿起来，是蓝色的。`); await g.fadeOut('queen6'); g.step('c6_up'); g.camOff(); await g.say(`pip|她说的那句话……
garrett|别说。让我自己上去听。
|（上山之前，还可以用路碑回到任何地方。有没有哪家人的事，还没有做完？）`);
}
async function winter(g) { await g.say(`|很甜。像小时候的蜂蜜水。
hilda:shock|加雷特！
|皮普在喊什么。你听不清了。
|没关系。
|好像……也没什么要紧的事。`); await toWinter(g); }
async function toWinter(g) { g.music(''); await g.fade(1, 1.5); await g.ui.card(['……', '一年以后。'], { cls: 'blk' }); g.S.party = ['garrett']; await g.ex.load('mill', 'inn', { quiet: 1 }); g.add('mayor9', 'mayor', 29.4, 24.2, 'w', { ghost: 1 }); g.add('kid9', 'girl', 28.4, 25.6, 'n', { ghost: 1 }); g.put('me', 27.8, 24, 's'); g.music('town'); g.cam({ at: [28.4, 24.6], dist: 14, pitch: .38 }); await g.fade(0, 1); await g.say(`mayor@镇长:laugh|屠龙日快乐！两周年了！大家鼓掌！
garrett:laugh|谢谢！谢谢大家！
|今年真暖和。人人都这么说。北边的天是红的，整夜整夜地亮着，特别好看。
girl@小女孩|加雷特哥哥，我能问你一个问题吗？
garrett:smile|当然！
girl@小女孩|龙疼吗？`); g.music(''); await g.wait(1); await g.say(`garrett:smile|……什么龙？`); await g.wait(1.4); await g.fade(1, 1.2); end(g, 'winter'); }
const end = (g, id) => { setTimeout(() => g.ending(id)); throw 'STOP'; };
export const npc = { ash: [{ id: 'queen6', cast: 'queen', x: 39.4, z: 54.8, dir: 'e', anim: 'sit', if: S => S.m === 'c6_go' }] };
// ———— 五个影子
const PAST = [['isolde', 0, 0], ['olga', -1.5, 1.1], ['bran', 1.4, 1.3], ['olof', .2, 2.4], ['pip', -.7, 3.8]];
const ghost = a => { a.u.uGhost.value = .5; a.u.uTintC.value.set(.62, .86, 1.25); a.u.uGlow.value = 3; return a; };
function shades(g, x, z, dir = 'n', L = PAST) { return L.map(([c, dx, dz]) => { const a = ghost(g.add('sh_' + c, c, x + dx, z + dz, dir, { ghost: 1 })); a.u.uDis.value = 1; g.tween(.9, k => { a.u.uDis.value = 1 - k; }, true); return 'sh_' + c; }); }
const gone = async (g, ids) => { await Promise.all(ids.map(i => g.fadeOut(i, .9))); };
export const trig = {
  'ash:ghost1': { if: S => TR(S), async run(g) { g.music('fifth'); const I = shades(g, 42.4, 38.4); g.cam({ at: [42.4, 39], dist: 16, pitch: .34, oy: 2 }); await g.wait(1); await g.say(`|有人走在你们前面。五个人，半透明的，脚下没有影子。
bran@布兰:laugh|我说，等下山了，我请大家喝酒！
olga@奥尔加:cold|用谁的钱？
bran@布兰|……先记账。
isolde@伊索德|队形。
olof@年轻的加雷特:smile|队长，我能走前面吗？
isolde@伊索德:smile|不能。你走中间。中间暖和。`); await g.say(`|希尔达伸出手。她的手，从伊索德的肩膀里穿了过去。
hilda:cry|……姐姐，你慢一点。`); await gone(g, I); g.camOff(); g.music('volcano'); } },
  'ash:ghost2': { if: S => TR(S), async run(g) { g.music('fifth'); const I = shades(g, 42.4, 5.2); g.cam({ at: [42.4, 6.4], dist: 16, pitch: .32, oy: 2 }); await g.wait(1); await g.say(`|他们又出现了。这一次，走得很慢。
olga@奥尔加:sad|你们有没有觉得，越往上，越安静？
bran@布兰|底下的火声没了。怪得很。
olga@奥尔加|不是没了。是被什么东西，咽下去了。
isolde@伊索德|加雷特。你为什么来？
olof@年轻的加雷特:angry|为了内尔。
isolde@伊索德|杀了它，内尔就会回来吗？
olof@年轻的加雷特|……不会。
isolde@伊索德|那杀完以后，你要做什么？
|年轻的加雷特没有回答。
|你站在他身后。你也没有回答过。`); await gone(g, I); g.camOff(); g.music('volcano'); } },
  'summit:final': { if: S => S.m === 'c6_up' || S.m === 'm_top', run: g => g.S.m === 'm_top' ? march(g) : summit(g) },
};
function drake(g) { const D = g.add('dragon', 'dragon', 24, 14.6, 's', { ghost: 1 }); D.set('sleep'); return D; }
// ———— 真相路线
async function summit(g) {
  const S = g.S; g.music(''); g.cam({ at: [24, 18], dist: 25, pitch: .28, oy: 3.4 }); const D = drake(g); await g.walk('me', [24, 23.6]); g.face('me', 'n'); await g.wait(.8); await g.say(`|它趴在那里。比记忆里小了一圈。
|它睁开眼睛，看了看你身后的人，一个一个地看过去。
|最后看着你。
brenna@龙|……你迟到了。小熊。
garrett:sad|嗯。我来晚了。`); g.fx.rumble = .03; g.sfx('quake'); g.shake(2, 1); await g.wait(1); await g.say('|山在脚底下响了一声。风停了。\n|然后，一年前的那一天，在你们眼前重新开始了。'); await g.tween(.8, k => { g.fx.sat = -k * .8; }, true); const I = shades(g, 24, 19.6, 'n', [['isolde', 3.4, .6], ['olga', 5, 2.2], ['bran', -4, 1.6], ['olof', -.4, .4], ['pip', -8.4, 3.4]]); g.anim('sh_pip', 'cower'); D.set('broken'); await g.wait(1.2); await g.say(`|年轻的你举着剑。龙倒在地上，喘着气。
|岩浆涨了上来。奥尔加忽然停住了。
olga@奥尔加:shock|等等。
olga@奥尔加:shock|它在吃火。它一直在吃火——`); g.anim('sh_olof', 'run'); g.sfx('beat'); g.slowmo(.3, 2.4); g.cam({ at: [24, 17.4], dist: 15, pitch: .2, oy: 2 }); await loud(g); g.anim('sh_olof', 'thrust'); g.sfx('刺'); g.sfx('crit'); g.flash(1, '#ffffff', 1.2); g.shake(4, 1); g.winshake(.8, 12); await g.wait(1.2); await g.echo('heart'); g.fx.sat = 0; await gone(g, I);
  g.cam({ at: [24, 18.4], dist: 17, pitch: .26, oy: 2.4 }); D.set('idle'); g.music('fifth'); await g.say(`|影子散了。只剩下风。
|龙低下头。从它的喉咙里，传出了一个女人的声音。
isolde@伊索德|小熊。
hilda:cry|姐姐——
isolde@伊索德|……我们喊晚了。`); await g.wait(1); await g.say(`|所有人都看着你。
|你可以点头的。点一下头，这件事就过去了。
garrett:sad|没有。`); g.sfx('beat'); await g.wait(1.4); await g.say('garrett:cry|……我听见了。'); g.sfx('beat'); await g.wait(1.6); await g.say(`garrett:cry|你们喊的时候，我听见了。我停得下来。
garrett|我不想停。我走了那么远，我想让这件事有一个结果。
garrett|是我刺下去的。我听见了，然后我刺下去了。`); await g.wait(1.4); await g.say(`isolde@伊索德|我们知道你听见了。`); g.sfx('beat'); await g.wait(1.4); await g.say(`isolde@伊索德|我们一直都知道。`); await g.wait(1.6); await g.say(`olga@奥尔加|你跪在那儿喊了两天，“我听见了，我听见了”。吵死了。
bran@布兰|我就说嘛，这小子连撒谎都不会。
isolde@伊索德|所以我们才让你忘掉。不是为了瞒你。
isolde@伊索德|是想让你先好好吃一年的饭，再回来说这句话。`); g.fx.rumble = .06; g.sfx('quake'); g.shake(3, 1.4); g.music('tense'); await g.wait(1); await g.say(`|山猛地往上顶了一下。岩浆从四面涨了起来。
brenna@龙|……疼。
|这一次，是它自己的声音。很老，很累。
olga@奥尔加:shock|它撑不住了！四个人挤在一颗心里，它分不清哪个是自己！
isolde@伊索德|剑，得有人拔。可是这具身体，不会乖乖让你靠近的。
isolde@伊索德|希尔达！看好了！我只教一遍！
hilda:angry|……你哪次不是只教一遍！`); g.on('nowarp', '山顶上，路碑的光照不到。'); const r = await g.battle('dragon', { bg: 'lair', music: 'final', quiet: 1, draw: true, stayblack: 1, nomusic: 1, canTalk, talk: talkTo(g), onPhase: (v, e) => phase(g, v, e), onFloor: v => floor(g, v) }); void r; delete S.fl.nowarp; g.del('dragon'); const t = trust(S); return t.hilda && t.barnaby && t.greta ? fifth(g) : bowl(g, t); }
/** 三句“住手”，这一次有声音 */
async function loud(g) { const r = g.ui.root, L = [['伊索德', 0], ['奥尔加', 1], ['布兰', 2]].map(([n, i]) => { const e = document.createElement('div'); e.className = 'blankline'; e.style.bottom = 9 + (2 - i) * 6.4 + 'vh'; e.innerHTML = `<b>${n}</b><em>住手！</em>`; r.append(e); return e; }); requestAnimationFrame(() => L.forEach(e => e.classList.add('on'))); g.sfx('声'); g.shake(2, .6); await g.wait(1.8); L.forEach(e => e.remove()); }
// 最终战：说话。每个阶段，对的人说一次
const WHO = ['hilda', 'greta', 'barnaby', 'garrett'];
export const canTalk = (b, u) => { const D = b.F[0], p = D.ph || 0; return WHO[p] === u.id && !(b.told ||= {})[p]; };
const TALK = [`hilda|第三十七式！我想出来了！
isolde@伊索德|哦？叫什么？
hilda:cry|叫“你给我回家”！
|龙的爪子，停在了半空中。`, `greta:angry|布兰！
bran@布兰:shock|妈？！
greta|你欠了四家人的钱，还有我一双靴子！你以为死了就不用还？！
bran@布兰:cry|……二十二个银币。我记着呢，妈。
|尾巴轻轻放在了地上。没有敲。`, `barnaby|奥尔加。汤好了。
olga@奥尔加|……放盐了吗。
barnaby:smile|没有。等你来放。
olga@奥尔加:cry|笨蛋。都一年了。
|冰霜从四周退了下去。空气里，有一点被子晒过的味道。`, `garrett|布伦娜。
|它的眼睛动了一下。很久没有人叫过它的名字了。
garrett:sad|四年前，矿营里有一个小女孩。你替她挡过火。
brenna@龙|……熊。
garrett:cry|对。她喜欢熊。
garrett|对不起。很疼吧。
|它把头，慢慢地低了下来。`];
const talkTo = g => function* (b, u) { const D = b.F[0], p = D.ph || 0; (b.told ||= {})[p] = 1; yield { e: 'script', run: () => g.say(TALK[p]) }; for (const h of b.H) if (h.hp > 0) { const d = Math.min(h.mhp - h.hp, Math.round(h.mhp * .3)); h.hp += d; if (d) yield { e: 'heal', t: h, d }; } yield* b.crack(D); };
async function phase(g, v, e) { const T = [`bran@布兰|换我了换我了！大家小心，我控制不住这条尾巴！
|尾巴敲在岩壁上：两短，一长。
greta:shock|……跑！`, `olga@奥尔加|让开。你们两个都太吵了。
|火焰变成了蓝色。空气里全是霜花，一针，一针。`, `|三个声音，都安静了。
isolde@伊索德|……我们拉不住了。小熊。剩下的，是它自己。
|剩下的，是一头又老、又累、又疼的龙。`][e.n - 1]; if (!T) return false; g.wait(0); await g.after(1.2); await g.say(T); return true; }
async function floor(g, v) { const D = v.A.get(v.b.F[0]); g.music(''); D.set('broken'); v.b.F[0].broken = 99; v.b.q = v.b.q.filter(q => q.u.side === 'h'); const G0 = v.b.H.find(h => h.id === 'garrett'); if (G0 && G0.hp <= 0) { G0.hp = Math.round(G0.mhp * .4); v.pose(G0); } v.refresh(); v.cam({ at: [16, 12.7, 1], dist: 17, pitch: .14 }, 2); await g.after(1); await g.say(`|它不动了。胸口那把剑，就在你的面前。
|剑柄是温的。像有人刚刚松开手。
pip|就是现在。小熊。
pip|这一次，是往外拔。`); g.music('fifth'); }
/** 拔剑的那一刻 */
async function pull(g) { await g.ex.load('summit', 'boss', { quiet: 1 }); const D = drake(g); g.put('me', 24, 18.2, 'n'); g.cam({ at: [24, 17], dist: 13, pitch: .2, oy: 1.8 }); g.music(''); await g.fade(0, .8); g.anim('me', 'work'); g.sfx('beat'); await g.wait(1); await g.say(`|你握住剑柄。
|它记得你的手。`); g.sfx('beat'); await g.wait(1); g.anim('me', 'cheer'); g.sfx('glass'); g.sfx('level'); g.flash(1, '#fff4d8', .6); g.winshake(1, 10); g.shake(4, 1.2); g.field.parts.burst(24, 3, 16.4, 140, { c: ['#fff4c0', '#ffd060', '#ff9040'], add: 1, k: 2.6, sp: 9, up: 3, life: 2, s: .12, shape: 3 }); await g.wait(1.6); return D; }
async function fifth(g) {
  const S = g.S, D = await pull(g); g.music('fifth'); g.anim('me', 'idle'); g.cam({ at: [24, 18.6], dist: 17, pitch: .28, oy: 2 }); await g.say(`|血没有流出来。伤口绕着那把剑，长了整整一年，长好了。
|龙深深地吸了一口气。山里的火，像潮水一样，退了下去。
|从它的胸口，走出来三个人。他们是透明的，像早晨的雾。`); const I = shades(g, 24, 19.4, 's', [['isolde', 0, 0], ['olga', -2.4, .6], ['bran', 2.4, .6]]); await g.wait(1.4); await g.walk('hilda', [24.8, 21.2]); await g.walk('barnaby', [21.4, 21.4]); await g.walk('greta', [27.2, 21.4]); await g.say(`isolde@伊索德|第三十七式。最后那一下，手腕再低一点。
hilda:cry|……嗯。
isolde@伊索德:smile|不过，比我的好看。
|她伸出手，把希尔达额前的头发拨开。这一次，碰到了。`); await g.say(`olga@奥尔加|被子晒了没有。
barnaby:cry|晒了。每个礼拜都晒。
olga@奥尔加:sad|以后，摆一只碗就行了。
barnaby|不。
barnaby:smile|万一有客人呢。
olga@奥尔加:smile|……也是。`); await g.say(`bran@布兰|妈，靴子的钱——
greta:cry|不要了。
bran@布兰|真的？
greta|你抱我一下。就算还了。
|他抱了。她的膝盖，那天没有响。`); await g.wait(.8); await g.say(`isolde@伊索德|皮普。
pip:shock|在、在！
isolde@伊索德|第五节，写完了吗？
pip:cry|……写完了。就刚刚。
isolde@伊索德:smile|那就唱吧。我们走的时候，想听着走。`); g.anim('pip', 'play'); await g.wait(1); await g.say(`pip:cry|“五个人上山去，雪落在他们肩上。”
pip|“有一个先回了家，睡了很长的一觉。”
pip|“等他醒来，再上山去，把门打开——”
pip|“然后我们，就都回家了。”`); await Promise.all([gone(g, I), g.wait(1)]); await g.wait(1); await g.say(`|风里只剩下最后一个音。
brenna@龙|……小熊。
garrett:cry|嗯。
brenna@龙|不疼了。
|它把头枕在爪子上，闭上了眼睛。
|山，也跟着睡着了。`); await g.wait(1.4); await g.fade(1, 1.6); await g.ui.card(['那天夜里，全王国的火晶，一块接一块地熄灭了。', '第二天早上，下雪了。', '人们打开门，看见路上堆着柴。一车，又一车。', '赶车的人没有穿盔甲。他挨家挨户地数窗户，一扇也没有少。'], { cls: 'blk' }); S.party = ['garrett']; await g.ex.load('mill', 'south', { quiet: 1 }); g.put('me', 25.4, 34.2, 'n'); g.add('tom9', 'tom', 25.2, 32.4, 's', { ghost: 1 }); g.del('tom'); g.music('town'); g.cam({ at: [25.2, 32], dist: 14, pitch: .36 }); await g.fade(0, 1.2); await g.say(`|屠龙日改了名字。大家还没想好叫什么。
|铜像也拆了。剩下的铜，打成了三百口锅。
tom@小汤姆|加雷特哥哥。
garrett|嗯。
tom@小汤姆|龙疼吗？`); await g.wait(1.2); await g.say(`garrett:smile|疼过。
garrett:smile|现在不疼了。`); await g.wait(1.6); await g.fade(1, 1.6); end(g, 'fifth'); }
async function bowl(g, t) {
  const S = g.S, D = await pull(g); void D; g.music('sad'); g.anim('me', 'idle'); g.cam({ at: [24, 18.6], dist: 17, pitch: .28, oy: 2 }); const n = !t.hilda ? ['希尔达', 'hilda', 'hilda:sad|姐姐，我……我还是没有办法不怪他。'] : !t.barnaby ? ['巴纳比', 'barnaby', 'barnaby:sad|奥尔加。你写的东西，我还没有读完。我还不知道，该怎么跟你说再见。'] : ['葛蕾塔', 'greta', 'greta:sad|布兰。你欠的那些账，我还没有替你问清楚。我放不下。']; await g.say(`|剑拔出来了。
|可是有一个人，松不开手。
${n[2]}
|三个影子从龙的胸口里走出来，又被轻轻地拉了回去。
olga@奥尔加:shock|不行。还有人拽着。线头没有剪断，它会跟着我们一起散掉的！
isolde@伊索德|得有人留下来。把线头，握在手里。`); await g.wait(.8); await g.say(`garrett|我来。
pip:shock|不行！说好了这次——
garrett:smile|剑认得我的手。你们都试过了。
garrett|没关系的。只是坐一会儿。
olga@奥尔加:sad|留下的人，会被山外面的人忘掉。这是规矩。
garrett|那正好。
garrett:smile|铜像也可以拆了。`); await g.fade(1, 1.8); await g.ui.card(['火山安静了。火晶熄灭了。', '三个人的家里，都做了同一个梦：有人跟他们好好地说了再见。', '醒来以后，他们总觉得，少了一点什么。'], { cls: 'blk' }); S.party = []; await g.ex.load('cottage', 'door', { quiet: 1 }); g.ex.P.obj.visible = false; g.add('b9', 'barnaby', 7.8, 5.4, 's', { ghost: 1 }); g.add('h9', 'hilda', 9.8, 9.2, 'n', { ghost: 1 }); g.add('g9', 'greta', 5.6, 9.2, 'n', { ghost: 1 }); g.add('p9', 'pip', 11.6, 7.6, 'w', { ghost: 1 }); g.cam({ at: [8, 7.6], dist: 11.5, pitch: .42 }); await g.fade(0, 1.2); await g.say(`barnaby|来，吃饭了。
|他摆了六只碗。
greta|多了两只。
barnaby|一只是奥尔加的。
greta|那另一只呢？
|巴纳比看着那只碗，想了很久。
barnaby:sad|……不知道。
barnaby|就是觉得，有个人，吃饭太快。
|皮普低着头调琴。他弹了一小段。
hilda|这是什么曲子？
pip:sad|不知道。顺手。`); await g.wait(1.4); await g.fade(1, 1.6); end(g, 'bowl'); }
// ———— 行军路线
async function march(g) {
  const S = g.S; g.music(''); g.cam({ at: [24, 18], dist: 25, pitch: .28, oy: 3.4 }); const D = drake(g); await g.walk('me', [24, 23.6]); g.face('me', 'n'); await g.say(`|龙趴在那里。它好像睡着了。
hector:cold|好机会。
|它睁开眼睛，看着你。它没有动。
brenna@龙|……小熊。
garrett:cold|别那么叫我。
brenna@龙|剑……
hector|它在说话。别听。上！`); D.set('ready'); g.on('nowarp', '山顶上，路碑的光照不到。'); await g.battle('dragon', { bg: 'lair', music: 'final', quiet: 1, stayblack: 1, nomusic: 1, onPhase: async (v, e) => { const T = [`|尾巴敲在岩壁上：两短，一长。
greta:shock|……等一下。这是布兰的——
hector:angry|别停手！`, `|火焰变成了蓝色。冰花落在巴纳比的手套上，一行一行。
barnaby:shock|这个针脚……加雷特，停一下！停一下！`, `|龙忽然不再还手了。
|它只是看着你。`][e.n - 1]; if (!T) return false; g.wait(0); await g.after(1.2); await g.say(T); return true; }, async onFloor(v) { v.b.over = 'win'; g.music(''); v.A.get(v.b.F[0]).set('broken'); await g.after(.8); await g.say(`hector|最后一下，你来。歌里是这么唱的。
|你握住剑柄，把它往里推。`); g.sfx('刺'); g.sfx('crit'); g.flash(1, '#ffffff', .8); g.shake(4, 1); g.winshake(1, 14); g.fx.fade = 0; await g.wait(1.4); } }); delete S.fl.nowarp; g.del('dragon');
  await g.echo('heart'); await g.ui.card(['你全都想起来了。', '他们喊的是“住手”。', '你听见了。上一次，你也听见了。'], { cls: 'blk' }); await g.ex.load('summit', 'boss', { quiet: 1 }); const D2 = drake(g); D2.set('die'); g.put('me', 24, 19, 'n'); g.anim('me', 'kneel'); g.fx.rumble = .04; g.cam({ at: [24, 18], dist: 16, pitch: .3, oy: 1.6 }); await g.fade(0, 1); await g.say(`|山在脚底下，动了一下。这一次，没有东西把火吃下去了。
barnaby:cry|……
greta|……
|他们都不看你。
hector|做得好。陛下会给你立第二座铜像。
|他把那个小瓶子放在你手边。`); const i = await g.ask('garrett:sad|……', ['（喝下去）', '（把瓶子扔进岩浆里）']); if (i === 0) return toWinter(g); await g.say(`|瓶子落下去，连一点声音都没有。
garrett:cold|我要记着。
garrett|等山醒的那天，得有个人告诉他们，是为什么。`); g.fx.rumble = 0; await g.fade(1, 1.6); await g.ui.card(['歌谣多了一节。写得很好听。', '不是皮普写的。', '第三年春天，山醒了。'], { cls: 'blk' }); end(g, 'second');
}
