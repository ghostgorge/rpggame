// 第四章：铁喉谷。两短一长
import { finish } from './road.js'; import { debt, mail } from './side.js';
const ch = '第四章　铁喉谷';
export const steps = {
  c4_go: { ch, t: '往东，去铁喉镇的矿井口', map: 'iron', npc: 'greta0' },
  c4_shaft: { ch, t: '下十七号竖井，看看井底到底有什么', map: 'shaft', at: [36, 27] },
};
const late = S => S.fl.order === 'fen';
export const env = { iron: S => S.fl.iron_done ? 'canyon' : late(S) ? 'dusk' : 'canyon' };
export const exit = {
  'world>iron': S => S.fl.c2 ? null : 'hilda|先去白鹿城。',
  'iron>shaft': S => S.m === 'c4_shaft' || S.fl.iron_done ? null : 'foreman|十七号封了！要下去，先问问坐在井口的那位。',
};
export const enter = {
  iron: S => S.m === 'c4_go' && !S.fl.i_in ? async g => { g.on('i_in'); await g.ui.chapter('第四章', '铁喉谷', '两短一长'); g.cam({ at: [36, 24], dist: 30, pitch: .4, oy: 3 }); await g.wait(1); await g.say(late(g.S) ? `|镇子里没有人挖矿。所有人都在挖人。
miner:sad|十七号边上那条井，前天夜里塌了。
miner|有人听见了信号，跑出来了。可是这一次，有人没听见。
hilda:cold|赫克托的人呢？
miner|守着火晶仓库呢。` : `|地面每隔一会儿就震一下。镇上的人连杯子都不扶，早就习惯了。
pip|家家门口都停着新马车。这儿的人，比王都还有钱。
miner|龙炸了我们三条井！三条！
hilda|死了多少人？
miner|……一个都没有。怪就怪在这儿。`); g.camOff(); } : null,
  shaft: S => S.m === 'c4_shaft' && !S.fl.s_in ? async g => { g.on('s_in'); await g.say(`|越往下，越热。
greta|前面的栅门，关着蒸汽。得把两头的阀门都拧上，才能过去。
greta|一个在西边的旧矿营，一个在东边的泵房。
garrett|……旧矿营？
greta|四年前烧掉的那个。没人愿意去收拾。
|你没有说话。你知道那个地方。`); } : null,
};
async function greta(g) {
  const S = g.S; g.cam({ at: [37, 9], dist: 15, pitch: .36, oy: 5 }); await g.say(`|一个铁匠模样的女人坐在井口，锤子横放在膝盖上。
greta:cold|让开。你们挡着风了。
hilda|您是葛蕾塔？布兰的母亲。
greta|你们来听响的？那就坐下，别说话。
|你们等了很久。`); g.sfx('short'); g.shake(1, .2); await g.wait(.45); g.sfx('short'); g.shake(1, .2); await g.wait(.6); g.sfx('long'); g.shake(2, .8); await g.wait(1.3); await g.say(`|地底下，传来三声闷响。两声短，一声长。
greta|听见了？
garrett:shock|……快跑。
greta|全谷的人都知道，那是我儿子的信号。每条井塌之前，都会先响这个。
greta|三条井，四百多个人，全跑出来了。
greta:sad|布兰死了一年了。你说，是谁在下面敲？`); await g.say(late(S) ? `|她站起来。左手缠着布，血渗出来一块。
barnaby|手给我看看。
greta|前天扒石头弄的。小伤。
barnaby|小伤也得包好。坐下。
|她居然坐下了。` : '|她站起来，把锤子扛到肩上。膝盖响了一声，她假装没听见。'); g.face('me', 'greta0'); await g.say(`greta|你的剑呢？
garrett|……在龙的胸口上。
greta:cold|我知道在哪儿。那把剑是我打的。
greta|火晶打的剑，只认人。谁第一个把它握热，它就认谁。别人拔，拔一百年也拔不动。
greta|你当年站在我炉子边上，握了一整夜。跟个傻子一样。
garrett:sad|……我不记得了。
greta|我记得。
|她往井口走。
greta|走啊。不是要下去吗？`); g.del('greta0'); g.join('greta'); g.step('c4_shaft');
}
const valve = { if: S => !S.fl.steam_off, async run(g, q) { const k = 'sh_' + q.id; if (g.has(k)) return g.say('|阀门已经拧死了。'); g.on(k); g.anim('me', 'work'); g.sfx('door'); await g.wait(.7); g.anim('me', 'idle'); if (q.id === 'valve1') await camp(g); if (g.has('sh_valve1') && g.has('sh_valve2')) { await g.say('|蒸汽停了。井底的栅门，自己落了下来。'); await g.gate('steam_off'); } else await g.say('|蒸汽小了一半。还有另一头的阀门。'); } };
async function camp(g) { await g.say(`|阀门旁边，是烧黑的木墙，和两张小床。
hilda|这是……
garrett:cold|内尔的床，是左边那张。
garrett|那天晚上我去打水。回来的时候，龙就趴在这儿，满嘴是火。
garrett|她九岁。她喜欢熊，所以叫我小熊。
|没有人接话。
pip:cold|……龙头朝哪边？
garrett|什么？
pip|没什么。`); }
export const trig = {
  'shaft:valve1': valve, 'shaft:valve2': valve,
  'shaft:colossus': { if: S => S.m === 'c4_shaft', async run(g) {
    g.cam({ at: [36, 20], dist: 23, pitch: .34, oy: 2.4 }); g.music(''); await g.walk('me', [36.4, 24.6]); g.face('me', 'n'); const K = g.add('co', 'colossus', 36.6, 17.4, 's', { ghost: 1 }); K.set('broken'); await g.say(`|井底停着一列空矿车。
|汽笛响了。第一节矿车站了起来，然后是第二节，第三节。
greta:angry|那是我儿子跑的那一列！
greta|把它给我拆回零件！`); K.set('ready'); g.sfx('quake'); g.winshake(.8, 10); g.shake(3, 1); await g.wait(.8); await g.battle('colossus', { bg: 'shaft' }); g.del('co'); await truth(g); } },
};
async function truth(g) {
  const S = g.S; g.music(''); g.cam({ at: [36, 16], dist: 19, pitch: .42 }); await g.say(`|巨像塌了。它压着的那块地面，露了出来。
|地上有一个很大的洞，边缘是熔化以后又凝住的石头。洞口上，压着一个更大的印子。
hilda|这是……爪印？还有肚子的印子。
greta:shock|它在这儿趴过。趴了很久。`); await g.walk('me', [36.4, 18.4]); g.anim('me', 'kneel'); await g.say(`|你蹲下来，摸了摸石头。
|烧过的痕迹，是从洞里往外喷的。喷到爪印的地方，断了。
greta:cold|我干了四十年矿。这叫喷口。挖得太深，底下的火顺着井往上走。
greta|不是它放的火。
greta:sad|它是来堵的。`); await g.wait(.8); g.sfx('beat'); await g.say(`garrett:shock|……不对。
garrett|我看见了。它满嘴是火。
pip:sad|它在吃。
pip|它在把火往肚子里吞。`); g.sfx('beat'); await g.wait(1); await g.say(`|洞口边上，石头缝里，卡着一只布做的熊。
|一只角烧焦了。其他地方是好的。
|有什么很大的东西，用身体挡住过这一小块地方。`); g.give('q_doll'); g.anim('me', 'cower'); await g.say(`garrett:cry|我恨了它四年。
garrett|我为了这个上的山。
|葛蕾塔在你旁边坐下来，膝盖又响了一声。这一次她没有假装。
greta|哭吧。井底下，没人听见。`); g.on('l5'); await g.wait(.6); g.anim('me', 'idle'); await g.echo('bran'); g.note('l5'); g.quest('r_bran', S.q.r_bran || 1); g.on('iron_done'); await finish(g, 'iron');
}
const V = (S, a, b, c) => S.fl.iron_done ? c : late(S) ? b : a;
export const npc = {
  iron: [
    { id: 'greta0', cast: 'greta', x: 38.4, z: 8.6, dir: 's', anim: 'sit', if: S => !S.party.includes('greta') && !S.fl.iron_done && !S.heroes.greta, async talk(g) { if (g.S.m === 'c4_go') return greta(g); await g.say('greta:cold|别挡风。'); } },
    { id: 'foreman', cast: 'foreman', x: 33.4, z: 9.6, dir: 's', talk: g => g.say(V(g.S, 'foreman|女王每个月要的数，比上个月多一成。挖不够？那就再往下挖。\nforeman:sad|再往下，石头都是软的了。', 'foreman:cry|是我让他们下去的。数不够，我让他们下去的。', 'foreman:cold|十七号，我封了。上头要是问，就说是我封的。')) },
    { id: 'mshop', cast: 'merchant', name: '矿商', x: 41.4, z: 32.4, dir: 's', r: 2.2, verb: '买东西', talk: g => g.shop('iron') },
    { id: 'innm', cast: 'inn', name: '矿工旅店', x: 21.5, z: 24.6, dir: 's', async talk(g) { if (await g.ask('inn|二十五个金币。晚上会震，不用怕，震惯了反而睡不着平地。', ['住一晚（25 金币）', '不了']) === 0) await g.sleepAt(25, 'inn|早。昨晚震了七次，正常。'); } },
    { id: 'm1', cast: 'miner', x: 29.6, z: 27.5, dir: 'e', talk: g => g.say(V(g.S, 'miner|两短一长。新来的第一天就得学会。\nminer|布兰教的。他说，听见了别想，先跑。', 'miner:sad|我耳朵不好。我差一点就没听见。', 'miner:smile|现在每天早上，大家还是会敲一遍。两短一长。就当是打招呼。')) },
    { id: 'm2', cast: 'miner', name: '年轻的矿工', x: 44.6, z: 27.6, dir: 'w', talk: async g => await debt(g, 'miner') || g.say('miner|布兰欠我三个银币。\nminer|他说从山上回来就还。\nminer:sad|……不用还了。我就是说说。') },
    { id: 'm3', cast: 'farmwife', name: '矿工的妻子', x: 27.6, z: 38.6, dir: 's', talk: async g => await mail(g, 'iron') || g.say(g.S.fl.truth ? 'farmwife|我把炉子里的火晶挖出来扔了。\nfarmwife:smile|冷是冷点。心里踏实。' : 'farmwife|火晶摸着是温的，像活的一样。\nfarmwife|晚上关了灯，我总觉得它在跳。') },
  ],
};
export const look = {
  camp_ruin: { n: '烧掉的矿营', async run(g) { await g.say(g.S.fl.l5 ? 'garrett|内尔。\ngarrett:sad|我弄错了。弄错了四年。' : '|烧黑的木板上，有人用指甲划过一只熊。\n|你把手放在上面。木板是凉的。'); } },
};
