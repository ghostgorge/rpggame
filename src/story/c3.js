// 第三章：沉钟沼。火龙吐出来的冰
import { finish } from './road.js'; import { debt, mail } from './side.js';
const ch = '第三章　沉钟沼';
export const steps = {
  c3_go: { ch, t: '往西，穿过沉钟沼泽，去芦桥村', map: 'reed', npc: 'barnaby0' },
  c3_bell: { ch, t: '穿过芦桥村，去东边的沉钟修道院，让那口钟停下来', map: 'abbey', at: [27, 23] },
  c3_bowl: { ch, t: '回芦桥村，去奥尔加的小屋', map: 'cottage', at: [8, 6] },
};
const late = S => S.fl.order === 'iron';
export const env = { fen: S => S.fl.fen_done ? 'marsh' : late(S) ? 'marshnight' : 'marsh', reed: S => S.fl.fen_done ? 'marsh' : 'marshnight', abbey: S => S.fl.fen_done ? 'marsh' : 'marshnight' };
export const exit = {
  'world>fen': S => S.fl.c2 ? null : 'hilda|先去白鹿城。', 'fen>reed': () => null,
  'reed>abbey': S => S.m === 'c3_bell' || S.fl.fen_bell ? null : '|东边的木桥上站着一个人，正对着冰墙发呆。先去问问村里发生了什么。',
};
export const enter = {
  fen: S => S.m === 'c3_go' && !S.fl.f_in ? async g => { g.on('f_in'); await g.ui.chapter('第三章', '沉钟沼', '火龙吐出来的冰'); await g.say(late(g.S) ? `|冰正在化。
|整片沼泽都是滴水的声音。水是热的，漫过了栈桥的桥脚。
hilda:sad|我们来晚了。
garrett|走快一点。` : `|整片沼泽，都冻住了一层。芦苇一根一根裹着冰，风一吹，叮叮当当的。
pip:smile|好听。要是不冷就更好听了。
hilda|冰层下面在冒热气。上面是冰，下面是热水。
garrett|有人把盖子盖上了。`); } : null,
  reed: S => S.m === 'c3_go' && !S.fl.r_in ? async g => { g.on('r_in'); g.cam({ at: [33, 24], dist: 28, pitch: .4 }); await g.wait(1.4); await g.say(late(g.S) ? `|村子的半边泡在水里。灯还亮着，照着漂过去的凳子。
fisher:sad|你们是王都来的？前天要是有人来就好了。
fisher|冰化得太快。北边那几家，什么都没剩下。` : `|村子站在水上。每一户的门口，都立着一道冰墙。
fisher:shock|别碰那个！那是……那是龙吐的。
hilda|有人受伤吗？
fisher|怪就怪在这儿。没有。
fisher|水涨上来的时候是滚烫的。冰墙一立，全挡在外头了。`); g.camOff(); } : null,
  cottage: S => S.m === 'c3_bowl' ? async g => { await bowls(g); } : null,
};
async function meet(g) {
  const S = g.S; g.cam({ at: [25.6, 7], dist: 14, pitch: .36 }); await g.say(`|一个高个子的男人蹲在冰墙前面，鼻尖快要贴上去了。
barnaby|你看这个。
garrett|……冰？
barnaby|不是冰。是针脚。
|冰面上的花纹，一行一行，左边短，右边长，每隔七针打一个小小的结。
barnaby:sad|我家床上那条被子，就是这么缝的。左撇子，手又急。我说过她多少回了。
hilda|您是……
barnaby|巴纳比。做饭的，顺便给人看病。
barnaby:cold|龙不会缝被子。这是我老婆的手艺。
|他说的是奥尔加。歌里的第二节，霜花开在火海里的那一位。`); g.face('me', 'barnaby0'); await g.say(`garrett:sad|巴纳比先生。奥尔加她，一年前……
barnaby|死了。我知道。王都来的人说的，还给了我一块牌子。
barnaby|牌子上说她是英雄。没说她怕冷。
barnaby:smile|你就是最小的那个。她信里写过你。她说，“小熊吃饭太快，教也教不会”。`); g.sfx('bell'); g.shake(1, 1); g.music('tense'); await g.wait(1.2); await g.say(`|远处，钟响了一声。
|脚下的水，跟着涨了一指高。
barnaby:cold|又来了。沉在修道院底下的那口老钟，一百年没响过。半个月前，它自己站起来了。
barnaby|它每响一次，水就热一次，涨一次。等冰墙化完，村子就没了。
garrett|它里面是空的。
barnaby|钟嘛，都是空的。`); await g.say(`barnaby|我跟你们去。
hilda|会很危险。
barnaby:smile|姑娘，你们吃饭了吗？
|没有人回答。
barnaby|你看。你们需要我。`); g.del('barnaby0'); g.join('barnaby'); g.on('t_barn'); g.step('c3_bell'); g.music('marsh');
}
export const trig = {
  'abbey:bell': { if: S => S.m === 'c3_bell', async run(g) {
    g.cam({ at: [28, 11], dist: 24, pitch: .3, oy: 3 }); g.music(''); await g.walk('me', [28, 17]); g.face('me', 'n'); const K = g.add('bb', 'bigbell', 28, 9.8, 's', { ghost: 1 }); K.set('idle'); g.sfx('bell'); g.shake(3, 1.2); g.fx.rumble = .03; await g.wait(1.3); await g.say(`|那口钟，从泥里把自己拔了出来。
barnaby|它敲三下之前，我们得让它闭嘴。
pip:cold|调子偏低了。半个音。
hilda|……现在是说这个的时候吗？
pip:smile|我是说，它紧张。`); g.fx.rumble = 0; await g.battle('bigbell', { bg: 'fen', onTurn: async (v, u) => { if (g.S.fl.t_big || u.id !== 'barnaby') return; g.on('t_big'); await g.say('barnaby|看它头顶。要敲“最后一响”的时候，它会先憋一回合。趁那会儿把壳打碎，它就敲不出来了。'); } }); g.del('bb'); await dragonIce(g); } },
};
async function dragonIce(g) {
  const S = g.S; g.music(''); g.cam({ at: [28, 13], dist: 18, pitch: .36 }); await g.say(`|钟倒了下去。红光从裂缝里涌出来，这一次不是一点，是一条河。
|水开始沸腾。
hilda:shock|水在涨！钟停了，水还在涨！
barnaby:shock|是底下的热气。一百年的热气，全被它堵在下面——`); g.fx.rumble = .05; g.shake(3, 1.5); g.sfx('quake'); await g.wait(1); await g.say('|然后，天黑了。'); g.sfx('wing'); const D = g.add('dragon', 'dragon', 28, 7.6, 's', { ghost: 1 }), d = D.obj.position, y0 = d.y; d.y = y0 + 20; D.set('fly'); for (const k of ['me', 'pip', 'hilda', 'barnaby']) if (g.who(k, 1)) g.anim(k, 'cower'); g.cam({ at: [28, 13], dist: 27, pitch: .26, oy: 4, sp: 3 }); await g.tween(1, k => { d.y = y0 + 20 * (1 - k * k); }, true); D.play('land', { back: 'idle' }); g.sfx('boom'); g.winshake(1, 12); g.shake(4, 1); await g.wait(1.2); await g.say(`|龙站在钟的残骸上。剑还插在它的胸口。
|它没有看你们。它看着水。
|它吸了一口气。左脚退半步，右手——右边的爪子，向上翻了一下，像在抖开一块布。`); g.anim('me', 'shock'); await g.say('garrett:shock|……我见过这个动作。'); D.play('breath', { back: 'idle' }); g.sfx('霜'); g.flash(.8, '#a8e0ff', 1); g.shake(3, 1.6); g.field.parts.burst(28, y0 + 2, 16, 160, { c: ['#ffffff', '#a8e0ff', '#7ac8f0'], sp: 12, up: 1, g: .4, life: 2.2, s: .2, a: .9, shape: 1, add: 1 }); await g.wait(2); g.fx.rumble = 0; await g.say(`|冰。
|整片沼泽，从它脚下开始，一圈一圈地冻住了。
|水停在了离村子最近的那根桥桩前面。一寸也没有多。`); g.anim('barnaby', 'idle'); await g.walk('barnaby', [28.6, 13.4]); await g.say(`barnaby:sad|……奥尔加？
|龙的头，慢慢地转了过来。
|它低下来，低到和他一样高。它呼出来的气是白的，很冷。
barnaby|你怕冷的呀。
barnaby:cry|你怕冷，怎么还学这个。`); g.sfx('beat'); await g.wait(1.4); await g.say(`|龙眨了一下眼睛。
|它用鼻尖，很轻地，把他的领口推了一下。那里有一颗扣子没有扣。
|然后它抬起头，飞走了。`); D.set('fly'); g.sfx('wing'); g.shake(2, .8); await g.tween(1.4, k => { d.y = y0 + 24 * k * k; }, true); g.del('dragon'); for (const k of ['me', 'pip', 'hilda']) if (g.who(k, 1)) g.anim(k, 'idle'); g.cam({ at: [28, 14], dist: 14, pitch: .38 }); await g.wait(.6); await g.echo('olga'); await g.say(`hilda:cold|它会用奥尔加的招式。
hilda|它杀了他们，然后学了他们的东西。是不是？
barnaby|姑娘。
barnaby:sad|学了本事的人，不会记得给别人扣扣子。
|没有人说话。
|巴纳比低下头，把那颗扣子扣上了。`); g.on('fen_bell'); g.step('c3_bowl'); g.camOff(); g.music('sad');
}
async function bowls(g) {
  const S = g.S; g.put('barnaby', 7.8, 5.4, 's'); g.put('me', 6.6, 9.2, 'n'); if (g.who('hilda', 1)) g.put('hilda', 9.4, 9.2, 'n'); g.put('pip', 11.6, 7.6, 'w'); g.music('sad'); g.cam({ at: [8, 7.6], dist: 11.5, pitch: .42 }); await g.say(late(S) ? `|屋子里进过水。书架倒了一半，纸页贴在地板上，字都化开了。
barnaby|她的笔记。三本，剩下两本。
barnaby:sad|还有一本顺着水漂走了。往南，出海口那边。` : `|屋子很小，很干净。架子上的药瓶，标签都是左手写的。
barnaby|她的东西我都没动。她回来要是找不到，会骂人的。`); await g.say(`|他在灶台前面转了一圈，端上来一锅汤。
|他摆了${'一二三四五六七'[S.party.length]}只碗。
hilda|……我们是${'零一二三四五六'[S.party.length]}个人。
barnaby|嗯？
|他低头数了一遍。
barnaby:smile|老毛病。
|他没有把那只碗收回去。`); await g.say(`barnaby|她走的那天，我炖了一锅肉。她说，别等我，你先吃。
barnaby|我说，那不行，汤要两个人喝才热。
barnaby:sad|后来我就一直摆两只。汤是没以前热了。
garrett:sad|……对不起。
barnaby|为什么说对不起？
garrett|因为我回来了。
|他往你碗里多舀了一勺肉。
barnaby|吃慢点。`); g.note('l4'); g.quest('b_olga', S.q.b_olga || 1); g.on('fen_done'); await finish(g, 'fen');
}
const V = (S, a, b, c) => S.fl.fen_done ? c : late(S) ? b : a;
export const npc = {
  reed: [
    { id: 'barnaby0', cast: 'barnaby', x: 25.5, z: 7.4, dir: 'n', still: 1, if: S => S.m === 'c3_go', talk: meet },
    { id: 'fisher', cast: 'fisher', x: 12.6, z: 27.5, dir: 'e', talk: async g => await debt(g, 'fisher') || g.say(V(g.S, 'fisher|冰墙底下的水还是烫的。昨天有条鱼跳上来，已经熟了。', 'fisher:sad|北边三家的屋子都塌了。人是救出来了。\nfisher|是冰墙先裂的。它好像……已经撑到最后一刻了。', 'fisher:smile|水退了。冰也慢慢化了。\nfisher|那口钟的铜，够打两百口锅。')) },
    { id: 'fenw', cast: 'fenwife', name: '船铺老板娘', x: 38.6, z: 27.4, dir: 's', r: 2.2, verb: '买东西', talk: g => g.shop('reed') },
    { id: 'innf', cast: 'oldwoman', name: '管客房的老太太', x: 40.5, z: 31.4, dir: 'w', async talk(g) { if (await g.ask('oldwoman|客房十五个金币。床会晃，习惯就好。', ['住一晚（15 金币）', '不了']) === 0) await g.sleepAt(15, 'oldwoman:smile|早。昨晚没掉下水吧？'); } },
    { id: 'fkid', cast: 'girl', name: '村里的女孩', x: 28.6, z: 31.6, dir: 'e', wander: 1.5, talk: g => g.say(V(g.S, 'girl|龙来的时候，我躲在门后面看。\ngirl|它冻完我家，又回头看了一眼。好像怕没冻好。', 'girl:cry|我的小船冲走了。\ngirl|龙后来又来了一次。它看了看水，好像很着急。', 'girl:laugh|我在冰上滑了一整天！\ngirl|你说，龙还会来吗？')) },
    { id: 'fold', cast: 'oldman', x: 34.6, z: 31.4, dir: 'n', talk: async g => await mail(g, 'reed') || g.say(g.S.fl.truth ? 'oldman|我爷爷说过，这片沼泽以前是热泉。\noldman|后来山上有了龙，就凉了。他是笑着说的。' : 'oldman|钟沉下去那年，山也冒过一次烟。\noldman|后来不冒了。都说是钟镇住的。……谁知道呢。') },
  ],
};
export const look = {
  fen_shrine: { n: '沼泽里的小神龛', run: async g => { await g.say(`|石头上刻着一行很老的字，一半泡在水里。
|“山睡着的时候，不要叫醒它。龙醒着的时候，不要让它走。”`); if (!g.has('lore2')) { g.on('lore2'); await g.say('pip:cold|……这句话的意思，好像跟歌里唱的反过来。'); } } },
};
