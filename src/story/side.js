// 支线、同伴线、讨伐榜、营火夜谈
import { FOES } from '../data/foes.js'; import { QUESTS } from './quests.js'; import { ring } from './road.js'; import { ITEMS } from '../data/items.js';
/** 布兰的欠条：到了债主面前 */
export async function debt(g, k) {
  const S = g.S; if (S.q.r_bran !== 1 || S.fl['debt_' + k] || !S.party.includes('greta')) return false; await g.say({ miner: `greta|三个银币。布兰欠你的。
miner:shock|不用了不用了，我就是说说……
greta:cold|拿着。
|他接过去，数了一遍，又数了一遍。
miner:sad|他要是在，肯定会说“先还两个”。`, inn: `greta|我儿子在这儿喝过酒？
inn:shock|布兰？一年前上山那天路过。四杯麦酒，一盘土豆。他说等下山了请全镇的人喝。
greta|多少钱。
inn:sad|……我说英雄不要钱。他非要写欠条。你看，字都写错了。
greta|他从小就不会写“欠”字。`, fisher: `greta|我儿子借过你的船。
fisher:laugh|那小子！说借一个下午，还回来的时候船底多了个洞！
greta:cold|我赔。
fisher|他自己补上了。补得比原来还结实。
fisher:sad|就是没说谢谢。大概是急着走。
greta|……谢谢。` }[k]); g.on('debt_' + k); g.give('gold', -30, 1); S.gold = Math.max(0, S.gold); const n = ['miner', 'inn', 'fisher'].filter(q => S.fl['debt_' + q]).length; g.ui.toast(`布兰的欠条 ${n} / 3`, 2.6); if (n === 3) g.quest('r_bran', 2); return true;
}
/** 四年前的信 */
export async function mail(g, k) {
  const S = g.S; if (S.q.mail !== 1 || S.fl['mail_' + k]) return false; await g.say({ mill: `|信封上的字歪歪扭扭的，是小孩写的。
oldwoman|“奶奶，我们这里下雪了。哥哥堆了一个很大的雪人。等邮差来了，我们就回家。”
oldwoman:cry|……
oldwoman|堆得好。堆得真好。`, reed: `oldman|“爹，王都的活不好找。开春我就回来，跟你学撑船。”
oldman:sad|这小子，字还是这么难看。
|他把信叠好，放在胸口的口袋里，拍了拍。
oldman|开春了。早就开春了。`, iron: `farmwife|“孩子要是男孩，就叫小满。要是女孩，也叫小满。”
farmwife:cry|……是女孩。
farmwife:smile|我给她起名叫小满。我猜的。我猜对了。` }[k]); g.on('mail_' + k); const n = ['mill', 'reed', 'iron'].filter(q => S.fl['mail_' + q]).length; if (n === 3) { g.take('q_mail'); g.quest('mail', 99); g.give('c_star'); g.give('gold', 500); } else g.ui.toast(`送出的信 ${n} / 3`, 2.4); return true;
}
// ———— 讨伐榜
const HUNT = {
  h_crow: { map: 'wheat', x: 37.5, z: 5.5, cast: 'crow', sc: 1.9, lv: 7, gold: 260, re: 'c_ring', on: S => S.party.length > 1 }, h_gold: { map: 'crypt', x: 10.5, z: 28.5, cast: 'goldarmor', sc: 1.25, lv: 10, gold: 600, re: 'xpotion', n: 2, on: S => S.fl.c2 },
  h_mud: { map: 'fen', x: 74.5, z: 10.5, cast: 'mud', sc: 1.7, lv: 13, gold: 420, re: 'ether', n: 4, on: S => S.fl.fen_done }, h_beetle: { map: 'shaft', x: 64.5, z: 15.5, cast: 'beetle', sc: 1.9, lv: 14, gold: 520, re: 'c_lamp', on: S => S.fl.iron_done },
  h_wolf: { map: 'pass', x: 11.5, z: 26.5, cast: 'wolf', sc: 1.9, lv: 17, gold: 700, re: 'c_wolf', on: S => S.fl.fork3 === 'rook' }, h_treant: { map: 'wood', x: 9.5, z: 32.5, cast: 'treant', sc: 1.55, lv: 16, gold: 640, re: 'bp', n: 5, on: S => S.fl.fen_done && S.fl.iron_done },
};
const hunts = {}; for (const [k, h] of Object.entries(HUNT)) (hunts[h.map] ||= []).push({ id: k, cast: h.cast, x: h.x, z: h.z, sc: h.sc, dir: 's', h: 2.6, r: 2.6, still: 1, name: FOES[k].n, verb: '挑战', if: S => S.q[k] === 1, async talk(g) { const i = await g.ask(`|${FOES[k].n}。推荐等级 ${h.lv}。`, ['动手', '再准备一下']); if (i) return; await g.battle(k, { lv: h.lv, bg: g.ex.m.bg, noflee: false, music: 'boss' }) === 'win' && (g.quest(k, 99), g.give('gold', h.gold), g.give(h.re, h.n || 1)); } });
async function board(g) { const S = g.S, L = Object.keys(HUNT).filter(k => HUNT[k].on(S) && S.q[k] !== 99); if (!L.length) return g.say('|讨伐榜上现在没有新的告示。'); const i = await g.ask('|讨伐榜。红色的火漆印，是真正麻烦的东西。', [...L.map(k => `${FOES[k].n}<em>${S.q[k] === 1 ? '已接下' : `Lv ${HUNT[k].lv}　${HUNT[k].gold} 金币，${ITEMS[HUNT[k].re].n}`}</em>`), '离开'], { back: true }); if (i < 0 || i >= L.length) return; if (S.q[L[i]] !== 1) g.quest(L[i], 1); await g.say('|' + QUESTS[L[i]].s[1]); }
// ———— 营火夜谈：每次在路碑旁过夜，轮到下一段
const has = (S, ...k) => k.every(q => S.party.includes(q));
const CAMP = [
  ['k_song', S => has(S, 'pip', 'hilda') && !S.fl.truth, `hilda|那首歌，到底有几节？
pip|四节。队长，术师，矿工，和他。
hilda|我听过你后面还弹了一段。
pip:shock|那个啊。那个是……第五节。还没写完。
garrett|写谁的？
pip:smile|写歌的人，总得给自己留一节吧。
|他说完就笑了。火光里，只有他一个人在笑。`],
  ['k_lie', S => has(S, 'hilda') && S.fl.lied && !S.fl.th && (S.fl.fen_done || S.fl.iron_done), null],
  ['k_bowl', S => has(S, 'barnaby') && !S.fl.truth, `|锅里冒着热气。巴纳比摆碗。数一遍，多一只。他把多的那只，放在了自己旁边。
hilda|你每天都这样？
barnaby|嗯。
hilda:sad|不难过吗？
barnaby|难过啊。
barnaby:smile|可是汤会凉的。难过也得趁热吃。`],
  ['k_boot', S => has(S, 'greta') && !S.fl.truth, `greta|布兰第一次下井，穿的是他爸的靴子。大三号。
greta|他往里面塞稻草，走一步响一声。整条井都知道他来了。
garrett:smile|他还说，要还你靴子钱。
greta:shock|……你想起来了？
garrett|就这一句。他说了三遍。
|葛蕾塔用力地拨了一下火。火星子飞得很高。`],
  ['k_heat', S => has(S, 'hilda', 'barnaby', 'greta') && !S.fl.truth, `hilda|稻草人，盔甲，大钟，矿车。
hilda|全是空的。
barnaby|空的东西，才装得下别的。
greta|山里挖出来的热，总得有个地方去。
pip:cold|……人也是。
garrett|什么？
pip|没什么。我说，人也是。空着的时候，什么都会往里钻。`],
  ['k_back', S => has(S, 'pip') && S.fl.truth, `|其他人都睡了。皮普还坐着。
garrett|两天。你背着我走了两天。
pip|你重死了。
garrett|为什么救我？
pip:sad|因为我没有别的事可做。他们在山上做那么大的事。我只会写字，和背东西。
garrett|你救了我。
pip:cry|……我就救了一个。
garrett:smile|够了。我也只数得到一。`],
  ['k_count', S => has(S, 'hilda', 'barnaby', 'greta', 'pip') && S.fl.hector, `barnaby|今晚我数过了。六只碗，五个人。
hilda:smile|这次没有数错。
greta|明天上了山，你们都想说什么？
barnaby|问她盐放哪儿了。我找了一年。
hilda|让她看看，我想出来了没有。
greta:cold|要债。
|大家都看着你。
garrett:sad|我还不知道。
garrett|但是我想，我得先听他们说完。`],
  ['k_hec', S => has(S, 'hector'), `hector|你在看什么？
garrett|北边。山顶是红的。
hector:cold|别看太久。看久了，会觉得它也在看你。
greta|你有孩子吗？
|赫克托没有回答。他把剑擦了一遍，又擦了一遍。`],
];
async function confess(g) { await g.say(`|火快灭了。只有你和希尔达还醒着。
garrett|墓穴里那三口棺材。`); const i = await g.ask('hilda|……怎么了？', ['“是空的。我骗了你。”', '“……没什么。睡吧。”']); if (i) { g.S.fl.k_lie = 0; return g.say('hilda:sad|……晚安。'); } g.on('th'); await g.say(`hilda:cold|我知道。
garrett:shock|你知道？
hilda|第二天早上，我又下去了一趟。
hilda:sad|我一直在等你自己说。
garrett|……对不起。
hilda|下次，早一点说。
|她把自己的毯子分了一半，扔到你头上。
|希尔达更信任你了。`); }
export async function camp(g, T) { const S = g.S, b = { map: S.map, x: S.x, z: S.z, dir: 's' }; await g.goto('fireside', 'fire'); ring(g); g.music('sad'); await g.wait(.6); if (T) { S.fl[T[0]] = 1; T[2] ? await g.say(T[2]) : await confess(g); } else await g.say('|今晚没有人说话。火烧得很好。风从北边来，带着一点灰的味道。'); await g.goto(b.map, b); await g.sleepAt(0); g.music(g.ex.m.music); }
export const SIDE = {
  camp: S => { if (S.party.length < 2 || S.fl.nowarp || S.m === 'c1_go' || S.m === 'c1_back') return null; const T = CAMP.find(([k, c]) => !S.fl[k] && c(S)); return g => camp(g, T); },
  exit: { 'world>port': S => S.fl.c2 ? null : 'garrett|那边是海。以后再去吧。', 'world>wood': S => S.fl.c2 ? null : 'pip|低语林？晚点再去。那里面的树，嘴巴不严。', 'world>lower': S => S.m === 'c1_go' || S.fl.c2 || S.m.startsWith('c2') ? null : 'garrett|还不是时候。' },
  look: {
    board: { n: '讨伐榜', if: S => S.party.length > 1, run: board },
    olga_shelf: { n: '奥尔加的书架', if: S => S.q.b_olga === 1 && !S.bag.q_note1, async run(g) { await g.say(`|最上面一层，放着一本用蓝线缝起来的本子。
olga@奥尔加的笔记|“怕冷的人学冰，不是因为勇敢。”
olga@奥尔加的笔记|“是因为我家那口子怕热。夏天他一出汗就睡不着，他睡不着就做夜宵，做了夜宵我就得吃。”
barnaby:cry|……她每次都吃完的。`); g.give('q_note1'); await olga(g); } },
    olga_table: { n: '奥尔加的桌子', if: S => S.q.b_olga === 1 && S.bag.q_note1 && S.bag.q_note2 && S.bag.q_note3 && S.party.includes('barnaby'), run: read3 },
    anvil: { n: '铁砧', if: S => S.q.r_bran === 2 && S.party.includes('greta'), run: boots },
    marks: { n: '石像底座上的刻痕', if: S => S.q.h_37 === 1 && S.party.includes('hilda'), run: s37 },
    m17: { n: '一双靴子', if: S => S.q.m17 === 1, async run(g) { await g.say(`|石头底下，露出一双靴子。靴子里没有人。
|旁边是一块工牌：十七号。背面刻着：“替小满她爸顶一班。”
|他没有登记。他是替别人来的。`); g.quest('m17', 2); } },
    wood_shrine: { n: '树林深处的神龛', async run(g) { const S = g.S; if (S.q.tree !== 1) return g.say('|风吹过来，叶子沙沙地响。听起来很像有人在小声说话。'); await g.say(`|你把手放在树干上。
|叶子响了起来。
|“……我把那一页撕掉了。对不起。对不起。”
pip:shock|……
|“陛下，那本书上写的，是真的。”“我没有读过那本书。你也没有。”
hilda@希尔达|……这是谁的声音？
|然后，所有的叶子都停住了。只剩下一句话，很轻，说了很多遍。
|“我听见了。”
garrett:shock|……这是我的声音。`); g.quest('tree', 99); g.give('ether', 3); } },
  },
  npc: {
    mill: [
      { id: 'miller', cast: 'miller', x: 51.5, z: 24.3, dir: 'w', mark: S => S.party.length && (!S.q.cat || S.q.cat === 3), async talk(g) {
        const q = g.S.q.cat; if (!q) { await g.say(`miller:sad|你见过我的猫吗？灰的，胖的，脾气很坏。
garrett|没有。
miller:sad|它昨天晚上跑出去的。就是地晃的那一下。
miller|有人看见它往麦田去了。北边，那片高坡。`); g.quest('cat', 2); } else if (q === 2) await g.say('miller:sad|它不会应你的。它从来不应人。你得直接抱。'); else if (q === 3) { await g.say(`miller:cry|麦麸！
|猫看了看磨坊主，又看了看你，好像在比较谁更烦人。
miller:smile|这个你拿着。是我爸留下的，说戴着它，学什么都快一点。`); g.take('q_cat'); g.give('c_ring'); g.give('gold', 80); g.quest('cat', 99); } else await g.say('miller:smile|它今天抓了我三次。真好。'); } },
    ],
    wheat: [{ id: 'cat', cast: 'cat', x: 62.5, z: 7.5, if: S => S.q.cat === 2, sc: 1, verb: '抱起来', name: '猫', h: 1, async talk(g) { await g.say(`|一只灰猫蹲在草垛边上，瞪着你。
|你伸手。它挠了你一下。
|你又伸手。它叹了口气，让你抱了。`); g.give('q_cat'); g.quest('cat', 3); } }, ...hunts.wheat],
    lower: [
      { id: 'cold', cast: 'oldwoman', name: '怕冷的老妇人', x: 12.5, z: 28.4, dir: 's', mark: S => S.fl.c2 && !S.q.stove, async talk(g) { const q = g.S.q.stove; if (!q) { await g.say(`oldwoman|我炉子里那块火晶，前天夜里灭了。
garrett|我帮您去领一块新的？
oldwoman|不要。
oldwoman:sad|它灭的时候，叹了一口气。我听见的。活的东西，我不敢烧。
oldwoman|我想要一盒火柴。现在还有卖的吗？`); g.quest('stove', 1); } else if (q === 1) await g.say('oldwoman|以前巷子口有个小姑娘卖的。'); else await g.say('oldwoman:smile|她烧火烧得比我好。就是话多。真好。'); } },
      { id: 'post', cast: 'messenger', name: '邮差', x: 50.5, z: 50.4, dir: 's', mark: S => S.fl.c2 && !S.q.mail, async talk(g) { const q = g.S.q.mail; if (!q && g.S.fl.c2) { await g.say(`messenger|四年前那个冬天，邮路断了三个月。
messenger:sad|有三封信，我一直没有送到。寄信的人……都没有等到春天。
messenger|我每天都带着它们出门。每天都带回来。
garrett|给我吧。我正好要去很多地方。`); g.give('q_mail'); g.quest('mail', 1); } else await g.say(q === 99 ? 'messenger:smile|今天包里是空的。轻了好多。' : 'messenger|磨坊渡的老妇人，芦桥村的老人，铁喉镇矿工的妻子。拜托了。'); } },
    ],
    hall: [
      { id: 'maid2', cast: 'farmwife', name: '女仆', x: 44.5, z: 23.5, dir: 'e', if: S => S.fl.c2, mark: S => !S.q.armor || S.q.armor === 2, async talk(g) { const q = g.S.q.armor; if (!q) { await g.say(`farmwife:shock|您能不能帮我看看走廊上那副盔甲？
farmwife|每天早上，它都不在我擦它的地方。它在往那边走。
farmwife|也不伤人。就是……站着。`); g.quest('armor', 1); } else if (q === 1) await g.say('farmwife|就在走廊中间。你跟它说话的时候，小声一点。'); else if (q === 2) { await g.say(`farmwife|小木马？
farmwife:sad|……那间房以前住着一个小姑娘，叫莉莉。白冬那年走的。
farmwife|她怕黑。她爸爸就叫人放了一副盔甲在门口，跟她说，它会守着你的。
garrett|她爸爸是谁？
farmwife|您认识的。整天板着脸的那一位。
|你把小木马放在了门口。
|第二天早上，盔甲还在原来的地方。以后每天都在。`); g.quest('armor', 99); g.give('hipotion', 3); g.give('gold', 300); } else await g.say('farmwife:smile|我现在每天擦它的时候，都跟它说一声早。'); } },
      { id: 'walker', cast: 'armor', name: '走动的盔甲', x: 41.5, z: 20.6, dir: 'e', still: 1, if: S => S.fl.c2, async talk(g) { if (g.S.q.armor !== 1) return g.say(g.S.q.armor === 99 ? '|它站得笔直，像一个下了班的人。' : '|一副空盔甲，面朝着走廊尽头的一扇门。'); await g.say(`|盔甲没有动手。它只是看着那扇门。
|它的铁手套里，攥着一只很小的木马。
|你伸出手。它想了一会儿，把木马放在了你的手心里。`); g.quest('armor', 2); } },
    ],
    crypt: hunts.crypt, fen: hunts.fen, shaft: hunts.shaft,
    pass: [...hunts.pass, { id: 'rider', cast: 'ghost', x: 66.5, z: 28.5, dir: 's', still: 1, mark: S => S.q.relief !== 99, async talk(g) { if (g.S.q.relief === 99) return; await g.say(`|一个骑兵站在雪里。他的盔甲和雪冻在了一起。
ghost|……换岗的人来了吗？
hilda:sad|这是四年前的制服。
ghost|队长说，天亮就有人来换。天一直没有亮。
|你看了看天。太阳正挂在他头顶上。`); const i = await g.ask('ghost|……你是来换岗的吗？', ['“是。你可以回家了。”', '“……不是。”']); if (i) { g.quest('relief', 1); return g.say('ghost|那我再等等。'); } await g.say(`|你站到他旁边，面朝着同一个方向。
garrett|寒鸦岭哨位，换岗。没有异常。
ghost:smile|……没有异常。
|他把号角摘下来，交到你手里。雪从他的盔甲上滑下来，里面是空的。`); g.give('q_horn'); g.give('c_badge'); await g.fadeOut('rider'); g.quest('relief', 99); }, if: S => S.q.relief !== 99 }],
    wood: [...hunts.wood, { id: 'witch', cast: 'witch', x: 11.5, z: 39.6, dir: 's', mark: S => !S.q.tree || S.q.b_olga === 1 && !S.bag.q_note2, async talk(g) { const S = g.S; if (S.q.b_olga === 1 && !S.bag.q_note2 && S.party.includes('barnaby')) { await g.say(`witch|你是奥尔加的那口子。你身上有汤味。
barnaby:shock|您认识她？
witch|她来跟我学过一个方子。能拿走别人七天的那种。
witch|我跟她说，拿走多少，自己就得背多少。她说，她力气大。
olga@奥尔加的笔记|“忘忧方，附注：用在那种吃饭太快、又太爱怪自己的小孩身上。”
|你没有说话。`); g.give('q_note2'); return olga(g); } if (!S.q.tree) { await g.say(`witch|嘘。
witch|这片林子的树，会记住人说过的话。人走了，话还在。
witch:smile|北边神龛那棵，记得最多。你去听听。
witch:cold|听到不想听的，别怪树。`); g.quest('tree', 1); } else await g.say(S.q.tree === 99 ? 'witch|听见了？\ngarrett|听见了。\nwitch|那就好。大部分人，都说没听见。' : 'witch|神龛在林子北边。'); } }],
    port: [
      { id: 'harbor', cast: 'harbor', x: 27.6, z: 24.4, dir: 's', mark: S => S.q.b_olga === 1 && !S.bag.q_note3, async talk(g) { const S = g.S; if (S.q.b_olga === 1 && !S.bag.q_note3 && S.party.includes('barnaby')) { await g.say(S.fl.order === 'iron' ? `harbor|前几天，潮水送来一本本子。泡得发胀，可是字没有化。
harbor|冰墨写的。这种墨不怕水。` : `harbor|奥尔加女士？她一年前寄存了一本本子在我这儿。
harbor|她说，要是她丈夫来拿，就给他。要是他一直不来，就说明他过得挺好。`); await g.say(`olga@奥尔加的笔记|“被子每个礼拜晒一次。盐在左边的柜子，第二层。”
olga@奥尔加的笔记|“别老是摆两只碗。”
|下面那一行，写了又划掉，划掉又写上。
olga@奥尔加的笔记|“……算了。摆吧。”`); g.give('q_note3'); return olga(g); } await g.say('harbor|冬天到不了这儿。所以白冬那年，全国的人都往这儿跑。\nharbor:sad|码头站不下的时候，是我下令把木板抽掉的。'); } },
      { id: 'pshop', cast: 'merchant', name: '海货商', x: 34.6, z: 24.4, dir: 's', r: 2.2, verb: '买东西', talk: g => g.shop('reed') },
      { id: 'sailor', cast: 'sailor', x: 23.6, z: 34.5, dir: 's', talk: g => g.say('sailor|从海上看，灰冠山像个打呼噜的老头。\nsailor|这一年，他翻身翻得有点勤。') },
      { id: 'pgirl', cast: 'girl', name: '捡贝壳的女孩', x: 40.6, z: 29.6, dir: 's', wander: 1.4, talk: g => g.say('girl|这个贝壳里有大海的声音！\n|你听了听。\ngirl:smile|其实是你自己的声音。我爸爸说的。') },
      { id: 'pinn', cast: 'inn', name: '海边旅店', x: 28.4, z: 18.6, dir: 's', async talk(g) { if (await g.ask('inn|二十个金币，能听见海。', ['住一晚（20 金币）', '不了']) === 0) await g.sleepAt(20, 'inn:smile|早。昨晚的浪可大了。'); } },
    ],
    iron: [{ id: 'roster', cast: 'foreman', name: '点名的工头', x: 27.4, z: 14.6, dir: 'e', if: S => S.fl.iron_done, mark: S => !S.q.m17 || S.q.m17 === 2, async talk(g) { const q = g.S.q.m17; if (!q) { await g.say(`foreman|十七号竖井，名单上十六个人。
foreman:cold|我每天早上点名。一，二，三……数到十六，还有一声“到”。
foreman|我不敢数了。`); g.quest('m17', 1); } else if (q === 2) { await g.say(`|你把工牌放在他手里。
foreman:sad|……替班的。他是替班的。我骂过他，说他不懂规矩。
|他翻开名单，在最下面添了一行。写得很慢。`); g.quest('m17', 99); g.give('c_mine'); g.give('gold', 400); } else await g.say(q === 1 ? 'foreman|声音是从井底东边传上来的。' : 'foreman|十七个。齐了。'); } }],
  },
};
async function olga(g) { const n = ['q_note1', 'q_note2', 'q_note3'].filter(k => g.S.bag[k]).length; g.ui.toast(`奥尔加的笔记 ${n} / 3`, 2.6); if (n === 3) await g.say('barnaby|齐了。……回家吧。回家再读。'); }
async function read3(g) { await g.say(`|巴纳比把三本笔记并排放在桌子上，从第一页开始读。
|他读得很慢。读到好笑的地方，他就停下来，看一看旁边那把空椅子。
|最后一本的最后一页，是一张配方。
olga@奥尔加的笔记|“热汤。水，骨头，姜。盐最后放。”
olga@奥尔加的笔记|“他一个人的时候，总忘记放盐。”
barnaby:cry|……所以我说汤没有以前热。
barnaby:smile|是没有以前咸。`); g.learn('barnaby', 'b_olga'); g.on('olga3'); g.quest('b_olga', 99); if (!g.bagHas('w_bag3') && g.S.heroes.barnaby.w !== 'w_bag3') g.give('w_bag3'); await g.say('|巴纳比更信任你了。'); }
async function boots(g) { await g.say(`|铁砧后面的架子上，放着一双新靴子。没有穿过。
greta|去年做的。他上山那天，脚上那双左边是破的。
greta|我说，等一天，等我做完再走。他说来不及了。
greta:sad|他要是等一天。
|她把靴子拿下来，用袖子擦了擦灰。靴筒里掉出一张纸条。
bran@布兰的字条|“妈，靴子我看见了。太好了，舍不得穿。先欠着。”
greta:cry|……什么时候塞进去的。
greta|这个混账小子。`); g.learn('greta', 'r_bran'); g.on('bran3'); g.quest('r_bran', 99); await g.say('|葛蕾塔更信任你了。'); }
async function s37(g) { const S = g.S; g.cam({ at: [26.5, 18.6], dist: 14, pitch: .36, oy: 1 }); await g.say(`|石像底座上刻满了小人。每一个小人，都摆着不同的姿势。
|从一到三十六，刻得很漂亮。三十七的位置，刻着一个歪歪扭扭的小人，比别的都矮。
hilda:shock|……这是我六岁刻的。
hilda|姐姐说，这个不算，这个是摔跤。
|她站到雪地中间，把长戟横过来。
hilda|陪我练一次。你拿盾。别让着我。`); await g.walk('hilda', [29.4, 20.4]); g.put('me', 26.8, 20.4, 'e'); g.face('hilda', 'w'); g.anim('me', 'guard'); await g.wait(.4); for (const a of ['thrust', 'slash']) { g.anim('hilda', a, { once: 1 }); await g.wait(.3); g.sfx('hit', { k: 2 }); g.shake(2, .3); await g.wait(.4); } await g.say(`|一，二，三……三十五，三十六。
|第三十六式收回来的时候，她脚下一滑。
|她没有停。她顺着那一滑，把整个人摔了出去，戟尖从最不可能的地方，挑了上来。`); g.anim('hilda', 'leap', { once: 1 }); await g.wait(.4); g.sfx('crit'); g.shake(3, .5); g.flash(.5, '#ffffff', 3); g.anim('me', 'hurt', { once: 1 }); await g.wait(.7); await g.say(`|你的盾飞出去十步远。
garrett:shock|……这是什么？
hilda:laugh|摔跤！
|她坐在雪地里，笑了很久。笑着笑着，用手背擦了擦眼睛。
hilda:cry|姐姐早就看过了。她早就知道。`); g.learn('hilda', 'h_37'); g.on('hilda37'); g.on('th'); g.quest('h_37', 99); await g.say('|希尔达更信任你了。'); g.camOff(); }
export const names = Object.keys(HUNT);
