// 序章、第一章：磨坊渡
import { GEAR0 } from '../state.js'; import { debt, mail } from './side.js';
const ch0 = '序章', ch = '第一章　磨坊渡';
export const steps = {
  c1_wake: { ch, t: '下楼，出门看看', map: 'mill', at: [13, 24] },
  c1_fair: { ch, t: '广场上在庆祝屠龙日，镇长在铜像旁边等你', map: 'mill', npc: 'mayor' },
  c1_wheat: { ch, t: '麦田里的稻草人都站起来了，去东边的金穗麦田看看', map: 'wheat', at: [61, 24] },
  c1_back: { ch, t: '回磨坊渡，把消息告诉大家', map: 'mill', npc: 'messenger' },
  c1_go: { ch, t: '收拾好就出发，从镇子南口走上大路，去白鹿城', map: 'lower', at: [37, 60] },
};
const H = id => ({ id, lv: 20, xp: 0, sk: [], ...GEAR0[id] });
export async function start(g) {
  const S = g.S; S.fl.prologue_live = 1; g.music(''); g.fx.fade = 0; g.busy++; await g.ui.card(['灰冠山，山顶。', '这是最后一战。'], { cls: 'blk' });
  let tip = 0; const T = async (v, u) => {
    if (tip === 0) { tip = 1; await g.say(`isolde:calm|老规矩。先看它头顶上的壳：打中弱点，壳就裂一层。
isolde|壳全裂了，它就站不住。那时候再用全力。
olga:cold|快一点。我冷。`); }
    else if (tip === 1) { tip = 2; await g.say('|蓄力：按 E 加，按 Q 减。用了蓄力，普通攻击会多打几下，技能会更强。\\每回合自动攒 1 点，刚用过的那一回合不攒。'); }
    else if (tip === 2) { tip = 3; await g.say(`bran:laugh|还有，手别慢！
|出手和挨打的时候，会有一个圈合拢。圈合上的那一下按确认：打得更重，挨得更轻。`); }
  };
  const heroes = { olof: H('olof'), isolde: H('isolde'), olga: H('olga'), bran: H('bran') };
  await g.fight({ foes: ['dragon0'], group: 'dragon0', story: 1, lv: 18, bg: 'lair', music: 'final', heroes, party: ['olof', 'isolde', 'olga', 'bran'], bag: { xpotion: 3, stew: 2, ether: 3 }, quiet: 1, noflee: true, onTurn: T,
    async onPhase(v, e) { g.wait(0); if (e.n === 1) { await g.after(1.2); await g.say(`bran:shock|喂，岩浆是不是涨上来了？
olga|别看下面。看前面。`); } else { await g.after(1.2); await g.say(`|脚下的石头在发抖。风里好像有人在唱歌。
olof|……你们听见了吗？
isolde:angry|加雷特！看前面！`); } return true; },
    async onFloor(v) { v.b.over = 'win'; g.audio.duck(.15, 4); g.music(''); const D = v.A.get(v.b.F[0]), O = v.A.get(v.b.H[0]), p = O.obj.position; for (const a of v.A.values()) if (a !== O && a !== D) a.set('shock'); D.set('broken'); v.cam({ at: [17, 12.7, 1], dist: 16, pitch: .14 }, 2); await g.after(.9); await g.say('olof:angry|就是现在！'); O.set('run'); const x0 = p.x, z0 = p.z, X = D.obj.position.x + 2.2; await g.tween(.4, k => { p.x = x0 + (X + 2.4 - x0) * k; p.z = z0 + (13 - z0) * k; }); g.slowmo(.22, 3); O.play('leap', { speed: .8, hold: true }); g.tween(.75, k => { p.x = X + 2.4 - 2.4 * k; p.y = 1 + Math.sin(Math.min(1, k * .8) * Math.PI) * 2.4; }); g.audio.sfx('beat'); await g.after(.25); const c = await blank(g); void c; g.audio.sfx('刺'); g.audio.sfx('crit'); g.flash(1, '#ffffff', .8); g.shake(4, 1); g.fx.fade = 0; await g.wait(1.2); } });
  delete S.fl.prologue_live; await g.ui.card(['……', '一年以后。'], { cls: 'blk' }); S.party = []; g.busy--; S.m = 'c1_wake';
  const { join } = await import('../state.js'); join(S, 'garrett', 1); await g.ex.load('inn', 'bed', { quiet: 1 }); g.fx.fade = 0; g.ex.P.set('sleep'); 
  await g.run(async () => {
    g.anim('me', 'sit'); g.cam({ at: [10, 7.5], dist: 13, pitch: .42, sp: 9 }); g.tween(1.2, k => { g.fx.fade = k; }, true); await g.wait(1); await g.say(`|有人在敲桌子。
inn|醒醒，大英雄。你又在我这儿趴了一夜。
garrett:sleep|……几点了？
inn|太阳都爬到风车顶上了。外面全是人，就等你一个。
garrett|等我干什么。
inn:shock|屠龙日啊！整整一年了！
garrett:cold|……哦。`); g.anim('me', 'idle'); g.face('me', 'inn'); await g.say(`inn:sad|又做那个梦了？
garrett:sad|他们三个朝我喊话。我看得见嘴在动。一个字也听不见。
inn|……
inn:smile|去露个脸。笑一笑，跟镇长握个手，天黑以前就散了。`); g.step('c1_wake'); g.note('l0');
  }); await g.ui.chapter('第一章', '磨坊渡', '屠龙一周年'); g.ui.toast('方向键走动，按住 Shift 切换快慢，Z 互动', 5);
}
/** 三个人同时喊了一句话。没有声音，字幕是空的 */
async function blank(g) { const r = g.ui.root, L = [['伊索德', 0], ['奥尔加', 1], ['布兰', 2]].map(([n, i]) => { const e = document.createElement('div'); e.className = 'blankline'; e.style.bottom = 9 + (2 - i) * 6.4 + 'vh'; e.innerHTML = `<b>${n}</b><span></span>`; r.append(e); return e; }); requestAnimationFrame(() => L.forEach(e => e.classList.add('on'))); await g.wait(2.1); L.forEach(e => e.remove()); }
const P = (S, id) => ORDER.indexOf(S.m) >= ORDER.indexOf(id) || !steps[S.m], ORDER = Object.keys(steps), before = (S, id) => !P(S, id);
const crowd = [['farmer', 20.5, 26.5, 'e'], ['farmwife', 21.6, 27.4, 'ne'], ['girl', 27.6, 26.6, 'w'], ['oldman', 30.5, 24.6, 'w'], ['merchant', 31.6, 25.8, 'w'], ['oldwoman', 19.4, 24.4, 'e'], ['noble', 28.4, 27.6, 'nw']];
const LINE = { farmer: 'farmer:laugh|屠龙日快乐！今年的麦子，好得不像话！', farmwife: 'farmwife|我家炉子里那块火晶，烧了三年了，还跟新的一样。', girl: 'girl:laugh|我今天演龙！他们打了我四次！\ngirl|……其实有点疼。', oldman: `oldman|我小时候，老人都念一句童谣：“龙在山上睡，山在龙下睡。”
oldman|现在的孩子，都不会念了。`, merchant: 'merchant|铜像小摆件，三个金币一个！少一条胳膊的，两个！', oldwoman: 'oldwoman|四年前那个冬天，我的两个孙子……唉。\noldwoman|幸好有火晶。幸好有女王。', noble: 'noble|我从王都来的。原来英雄……这么年轻。' };
const AFTER = { farmer: 'farmer:sad|我的地。我的地啊。', farmwife: 'farmwife:cry|它看都没看我们一眼。它只看着你。', girl: 'girl:sad|真的龙，比我演的大多了。', oldman: 'oldman:cold|龙在山上睡，山在龙下睡。\noldman|……它不该离开山的。', merchant: 'merchant|铜像小摆件……算了，今天不卖了。', oldwoman: 'oldwoman:sad|年轻人。它胸口上那把剑，是不是你的？', noble: 'noble:shock|它不是死了吗？歌里明明唱它死了！' };
export const env = { mill: S => P(S, 'c1_back') && !S.fl.c2 ? 'dusk' : undefined }, music = { mill: S => S.m === 'c1_wheat' ? 'tense' : null };
export const npc = {
  inn: [
    { id: 'inn', cast: 'inn', x: 12.5, z: 4.5, h: 2, r: 2.4, async talk(g) { const S = g.S; if (await debt(g, 'inn')) return; if (before(S, 'c1_fair')) return g.say('inn|门在你身后。放心，太阳不咬人。'); if (S.m === 'c1_wheat') return g.say('inn:shock|杯子全在抖！你快去看看外面！'); const i = await g.ask('inn|要住一晚吗？英雄不要钱。', ['住一晚', '不了，谢谢']); if (i === 0) await g.sleepAt(0, P(S, 'c1_go') ? 'inn:smile|早。今天没有做梦吧？' : ''); } },
    { id: 'drunk', cast: 'soldier', x: 5.6, z: 7.7, dir: 'w', anim: 'sit', still: 1, async talk(g) { await g.say(`soldier|四年前的白冬，我在王都当差。四千人。一个晚上接一个晚上。
soldier|后来有了火晶，冬天就不死人了。所以我敬女王一杯。
soldier|也敬你一杯。龙死了，矿才挖得安稳。`); } },
  ],
  mill: [
    { id: 'mayor', cast: 'mayor', x: 28.4, z: 21.7, dir: 's', async talk(g) { if (g.S.m === 'c1_fair') return fair(g); if (g.S.m === 'c1_wheat') return g.say('mayor:shock|麦田！先去看麦田！求你了！'); await g.say('mayor:sad|铜像……要不要先盖块布？'); } },
    ...crowd.map(([c, x, z, dir]) => ({ id: c, cast: c, x, z, dir, talk: async g => { if (c === 'oldwoman' && await mail(g, 'mill')) return; await g.say(P(g.S, 'c1_wheat') ? AFTER[c] : LINE[c]); } })),
    { id: 'tom', cast: 'tom', x: 24.6, z: 28.6, dir: 'n', wander: 1.4, fast: 1.6, mark: S => S.party.length > 1 && !S.q.tom || S.fl.truth && S.q.tom === 1, async talk(g) { const S = g.S; if (before(S, 'c1_wheat')) return g.say('tom:smile|我今天是勇士！你要不要演龙？\ngarrett:smile|改天。'); if (S.fl.truth && S.q.tom === 1) { await g.say(`tom|你知道了吗？
garrett|知道了。
garrett:sad|疼。很疼。疼了很多很多年。
tom:sad|……
tom|那你跟它说对不起了吗？
garrett:smile|正要去说。
|他想了很久，从口袋里掏出一颗五角星形状的石子。
tom|这个给你。疼的时候捏着，会好一点。你给它也捏一下。`); g.give('c_star'); g.quest('tom', 99); return; } if (!S.q.tom) { await g.say(`tom:sad|它看起来很疼。
garrett:sad|……
tom|你说你不记得了。那你什么时候能想起来？
garrett|我不知道。
tom|想起来了，要告诉我。`); g.quest('tom', 1); } else await g.say('tom|想起来了吗？\ngarrett|还没有。\ntom|那我再等等。'); } },
    { id: 'pip', cast: 'pip', x: 22.4, z: 29.6, dir: 's', anim: 'idle', if: S => before(S, 'c1_wheat'), async talk(g) { await g.say(`pip:laugh|哟，本人来了！我正调弦呢。别紧张，还是那四节。
garrett:cold|你能不能写点别的。
pip:smile|全国都爱听，我有什么办法。`); } },
    { id: 'messenger', cast: 'messenger', x: 25.5, z: 40.5, dir: 'n', if: S => S.m === 'c1_back' || S.m === 'c1_go', async talk(g) { if (g.S.m === 'c1_back') return letter(g); await g.say('messenger|陛下在等。沿着大路一直往北，看见白墙就是了。'); } },
    { id: 'shopk', cast: 'cook', name: '杂货铺', x: 35.1, z: 27.4, dir: 's', r: 2.4, if: S => S.party.length, async talk(g) { await g.shop('mill'); }, verb: '买东西' },
  ],
  wheat: [{ id: 'farmerw', cast: 'farmer', x: 7.5, z: 21.4, dir: 'w', if: S => S.m === 'c1_wheat', async talk(g) { await g.say('farmer:shock|它们都朝东边走了！最大的那个，站在风车底下！'); } }],
};
export const look = {
  nell_grave: { n: '一座小小的墓', if: S => S.party.length, async run(g) { const S = g.S; if (S.fl.l5) return g.say(`|“内尔·霍尔特。九岁。她喜欢熊。”
garrett:sad|不是它干的，内尔。
garrett|是它来救的你。`); await g.say(`|“内尔·霍尔特。九岁。她喜欢熊。”
garrett:sad|……哥哥给你报过仇了。
|风吹过来，草晃了一下。你总觉得，这句话说得不太对。`); } },
};
async function fair(g) {
  g.face('me', 'mayor'); g.cam({ at: [28, 23], dist: 17, pitch: .4 }); await g.say(`mayor:laugh|来了来了！温特兰的英雄！磨坊渡的孩子！大家鼓掌！
|掌声响了起来。铜像站在掌声正中间。它比你高两个头，也比你有把握得多。
mayor:smile|站过来一点。你看看，鼻子像不像？
garrett|……我没这么高。
mayor:laugh|英雄嘛，总要高一点！`); await g.walk('tom', [27, 24.4], { run: 1 }); g.face('tom', 'me'); g.face('me', 'tom'); await g.say(`tom|加雷特哥哥！我能问你一个问题吗？
mayor|小汤姆，英雄很忙——
tom|龙疼吗？`); g.music(''); await g.wait(.5); await g.say(`|掌声停了一下。
garrett:shock|……什么？
tom|你把剑插进去的时候。它疼吗？
garrett:cold|……我不记得了。
tom:sad|哦。
mayor:laugh|哈哈！好了好了！听歌，听歌！诗人呢？`); g.cam({ at: [22.4, 29], dist: 16, pitch: .36 }); g.face('pip', 's'); g.anim('pip', 'play'); g.music('fifth'); await g.wait(1); await g.say(`pip:smile|“枪尖挑开山门的雪，队长走在最前面。”
pip|“霜花开在火海里，她说她其实很怕冷。”
pip|“两声短来一声长，矿工笑着喊：快走。”
pip|“最小的那个举起剑，山，就安静了。”
|歌唱完了。他没有停手。
|他又弹了一小段。没有词。`); await g.wait(.8); g.anim('pip', 'idle'); await g.say(`garrett|最后那一段是什么？
pip:shock|啊？哦。顺手。
garrett|你每次都弹。
pip:smile|我每次都顺手。`);
  // 龙落在广场上
  g.music(''); g.sfx('quake'); g.fx.rumble = .02; g.shake(1, 2); g.cam({ at: [25, 25], dist: 13, pitch: .5 }); await g.wait(1.2); await g.say('|喷泉的水面上，起了一圈细细的波纹。'); g.fx.rumble = .05; g.shake(2, 1.4); g.sfx('wing'); await g.tween(1.2, k => { g.fx.fade = 1 - k * .55; }, true); await g.say('girl:shock|太阳没了。'); await g.walk('me', [24.5, 33.6], { run: 1 }); g.face('me', 'n'); for (const [c] of crowd) g.anim(c, 'cower'); g.anim('mayor', 'cower'); g.anim('tom', 'shock'); g.anim('pip', 'shock');
  const D = g.add('dragon', 'dragon', 24.5, 29.6, 's', { ghost: 1 }), d = D.obj.position, y0 = d.y; d.y = y0 + 20; D.set('fly'); g.cam({ at: [24.5, 30.5], dist: 27, pitch: .3, oy: 3.6, sp: 3 }); g.sfx('wing'); await g.wait(.5); g.tween(.9, k => { d.y = y0 + 20 * (1 - k * k); }, true); await g.wait(.86); D.play('land', { back: 'idle' }); g.sfx('boom'); g.sfx('fall'); g.winshake(1.3, 16); g.flash(.5, '#ffb060', 2); g.field.parts.burst(24.5, y0 + .2, 30.6, 90, { c: ['#d8c8b0', '#a89880'], sp: 9, up: 1.6, g: 1, life: 1.4, s: .34, a: .7, shape: 1 }); g.tween(1.2, k => { g.fx.fade = .45 + k * .55; }, true); g.fx.rumble = .015; await g.wait(1.7);
  await g.say(`|没有人尖叫。它太大了，大到没有人想得起来要尖叫。
|龙的胸口上，插着一把剑。
garrett:shock|……那是我的剑。`); g.cam({ at: [24.5, 31.4], dist: 15, pitch: .22, oy: 2.6, sp: 1.6 }); g.sfx('beat'); await g.wait(1.4); await g.say(`|它低下头。离你只有一步。
|它没有喷火。`); g.sfx('beat'); await g.wait(.8); await g.say('brenna@龙|……小熊。'); g.sfx('beat'); await g.wait(1.6); await g.say('|它看了你三次心跳那么久。'); g.fx.rumble = 0; D.play('roar', { back: 'fly' }); g.sfx('roar'); g.shake(3, 1.2); await g.wait(1); g.sfx('wing'); g.cam({ at: [24.5, 30], dist: 26, pitch: .3, oy: 4.2 }); await g.tween(1.5, k => { d.y = y0 + 24 * k * k; d.z = 29.6 - 8 * k; }, true); g.del('dragon'); g.shake(2, .8); await g.wait(.8);
  for (const [c] of crowd) g.anim(c, 'shock'); g.anim('mayor', 'shock'); g.cam({ at: [25.5, 30], dist: 18, pitch: .42 }); await g.say(`mayor:shock|它……它不是死了吗？
tom|它叫你什么？
garrett:shock|……没什么。
|小熊。
|全世界只有三个人这么叫过你。他们都死在山上了。`); g.add('runner', 'farmer', 34, 23.4, 'w', { ghost: 1 }); g.del('farmer'); await g.walk('runner', [27.5, 31], { run: 1 }); await g.say(`farmer:shock|麦田！东边的麦田！
farmer:shock|龙飞过去的时候，稻草人……稻草人全都站起来了！`); await g.walk('pip', [25.8, 32.8], { run: 1 }); g.face('pip', 'me'); g.face('me', 'pip'); await g.say(`pip|我跟你去。
garrett|你会打架？
pip:smile|不会。但我会走调。
pip:calm|那首歌是我写的。要是结局写错了，我得去改。`); g.del('pip'); g.del('runner'); for (const [c] of crowd) if (g.who(c, 1)) g.anim(c, 'idle'); g.anim('mayor', 'idle'); g.anim('tom', 'idle'); g.join('pip'); g.note('l1'); g.step('c1_wheat'); g.music('tense');
}
export const exit = {
  'mill>world': S => P(S, 'c1_go') ? null : S.m === 'c1_back' ? '|信使站在路口。先听听他要说什么。' : 'garrett|现在不是出远门的时候。',
  'mill>wheat': S => P(S, 'c1_wheat') ? null : 'garrett|麦田什么时候都在。先去广场露个脸吧。',
};
export const enter = {
  mill: S => S.m === 'c1_wake' ? async g => { g.step('c1_fair'); await g.say('|外面全是人。到处挂着小旗子，每一面上都画着一条死掉的龙。'); } : null,
  wheat: S => S.m === 'c1_wheat' && !S.fl.w_in ? async g => { g.on('w_in'); await g.say(`pip:shock|……它们在动。
pip|稻草人里面，不是应该没有东西吗？
garrett|是没有。所以才麻烦。
|走近怪物会被发现。先挥盾（没有东西可以互动的时候按 Z）打中它，就能抢到先手。
|从它背后撞上去，也算先手。反过来，被它从背后追上，就是它先动。`); } : null,
};
export const trig = {
  'wheat:straw': { if: S => S.m === 'c1_wheat', async run(g) {
    g.cam({ at: [63, 24], dist: 21, pitch: .3, oy: 2 }); g.music(''); await g.walk('me', [60.6, 24.4]); const D = g.add('king', 'strawking', 66, 24.4, 'w', { ghost: 1, sc: 1.7 }); D.set('idle'); g.sfx('quake'); g.shake(2, 1); await g.wait(.9); await g.say(`|整片麦田的稻草人，朝同一个方向弯下了腰。
|它们弯腰的那个方向，有东西站了起来。
pip:shock|先说好，我是来采风的。
garrett|站我后面。`); await g.battle('strawking', { lv: 3, bg: 'wheat', onTurn: async (v, u) => { if (g.S.fl.t_cover || u.id !== 'garrett') return; g.on('t_cover'); await g.say('|头目会提前一回合亮出大招。看见红色的“蓄力”，可以防御，也可以赶在它出手前打出破绽，把招式打断。'); } });
    g.del('king'); g.cam({ at: [64, 24], dist: 15, pitch: .36 }); await g.say(`|它散了一地。草还是草，布还是布。
|里面什么也没有。只有一点红光，像快要灭的炭，飘起来，往山的方向去了。
pip:cold|……是空的。
garrett|从头到尾都是空的。`); await g.walk('me', [65.4, 24.6]); g.anim('me', 'kneel'); await g.say(`|草堆里有一片龙鳞，比手掌还大。
|你把它捡起来。`); await g.echo('first'); g.anim('me', 'idle'); await g.say(`pip:shock|喂。喂！你站着不动很久了。
garrett:shock|……有人叫我小熊。
pip|谁？
garrett|伊索德。
|他没有接话。对一个靠说话吃饭的人来说，这很少见。`); g.note('l2'); g.step('c1_back'); g.camOff(); } },
};
async function letter(g) {
  const S = g.S; g.cam({ at: [25.5, 40], dist: 15, pitch: .4 }); await g.say(`messenger|加雷特·霍尔特？白鹿堡急信。女王陛下亲笔。
|信上只有一行字：“一个人来，别告诉任何人它还活着。”
pip|半个镇子都看见它了。
messenger:cold|半个镇子看见了一片云。明天早上，他们都会这么说的。`); g.save('fork0'); const i = await g.ask('messenger|请问，您什么时候动身？', ['现在就走。', '（把门关上，再来一杯。）']); if (i === 1) return drink(g); await g.say(`garrett|现在就走。
garrett:angry|它胸口那把剑是我的。它嘴里那个名字，也是我的。
garrett|我要知道为什么。
pip:smile|我去拿行李。放心，就一把琴。
garrett|信上说一个人。
pip|诗人不算人。王法里写的。`); g.give('potion', 3); g.give('gold', 120); g.step('c1_go'); g.face('messenger', 's'); await g.say('|大路从镇子南口出去，绕过山脚，一直通到白鹿城。\\走之前，可以先在镇上补给。路碑能回复体力，点亮以后，随时能传送回来。');
}
async function drink(g) { await g.say(`garrett|……你找错人了。
messenger|可是铜像——
garrett|铜像在那边。你跟它说。`); await g.goto('inn', 'bed'); g.anim('me', 'sit'); g.music('town'); g.cam({ at: [10, 7.5], dist: 12, pitch: .4 }); await g.say(`inn:shock|这就完了？
garrett:smile|完了。
inn|世界怎么办？
garrett|总会有人去的吧。
inn:laugh|那，再来一杯？
garrett:laugh|再来一杯。`); await g.fade(1, 1.4); throw await end(g); }
async function end(g) { setTimeout(() => g.ending('drink')); return 'STOP'; }
export const names = { ch0 };
