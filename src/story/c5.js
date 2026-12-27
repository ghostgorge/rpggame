// 第五章：寒鸦岭。第五个人；以及另一条路——军营大道
const ch = '第五章　寒鸦岭', cm = '第五章　军营大道';
export const steps = {
  c5_go: { ch, t: '沿大路往西北，翻过寒鸦岭，去山上的旧堡垒', map: 'rook', at: [31, 48] },
  c5_photo: { ch, t: '看看院子里的那张桌子', map: 'rook', at: [24, 32] },
  c5_fire: { ch, t: '天黑了。在院子中间的篝火旁坐下', map: 'rook', at: [31, 31] },
  c5_hall: { ch, t: '去堡垒大厅，拿伊索德留下的东西', map: 'rookhall', at: [20, 25] },
  m_go: { ch: cm, t: '沿大路往东北，去军营大道找赫克托', map: 'camp', npc: 'hector1' },
  m_queen: { ch: cm, t: '女王在蓝色的大帐篷里等你', map: 'camp', npc: 'queen1' },
};
const no = s => () => s;
export const exit = {
  'world>pass': S => S.fl.fork3 ? null : '|雪太大了，山口走不通。', 'world>camp': S => S.fl.fork3 ? S.fl.truth ? '|营地已经空了。猎龙队散了。' : S.fl.march ? null : 'hilda|那边是赫克托的人。我们先去寒鸦岭。' : '|路口拦着猎龙队的木栅栏。卫兵说，这边是军营，闲人不能进。',
  'rook>rookhall': S => S.fl.truth && S.m !== 'c5_fire' || S.m === 'c5_hall' ? null : 'hilda|门锁着。钥匙……我记得姐姐总是把它压在院子的桌子底下。',
  'rook>ash': S => S.fl.hector ? null : '|石墙后面就是上山的路。现在还不是时候。', 'camp>ash': S => S.fl.m_ready || S.fl.hector ? null : 'hunter|没有赫克托大人的命令，谁也不能上山。',
};
export const enter = {
  pass: S => S.fl.march ? rejoin : S.m === 'c5_go' && !S.fl.p_in ? async g => { g.on('p_in'); await g.ui.chapter('第五章', '寒鸦岭', '第五个人'); await g.say(`|雪停了，风没有停。
|希尔达走在最前面。她跟你隔着十步。
barnaby|皮普，你的手在抖。
pip:smile|冷的。
barnaby|手套给你。
pip|不用。戴着手套，弹不了琴。
greta:cold|这种天，你弹什么琴。`); } : null,
  rook: S => S.m === 'c5_go' ? async g => { g.step('c5_photo'); g.cam({ at: [31, 28], dist: 27, pitch: .36, oy: 2 }); await g.wait(1.2); await g.say(`hilda|我和姐姐小时候，每年冬天都住在这儿。父亲说，莫雷家的人要学会挨冻。
hilda:sad|去年今天，他们五……他们四个，在这个院子里过的夜。
garrett|你刚才说五个？
hilda:cold|数错了。雪地里的帐篷印，有五个。`); g.camOff(); } : null,
  rookhall: S => S.m === 'c5_hall' && !S.fl.rh_in ? async g => { g.on('rh_in'); await g.say('hilda|壁炉左边第三块砖。姐姐藏东西，永远藏在那儿。'); } : null,
  camp: S => S.fl.march && !S.fl.m_in ? async g => { g.on('m_in'); await g.ui.chapter('第五章', '军营大道', '第二次屠龙'); await g.say(`|帐篷一座挨着一座。士兵们在磨刀，在写信，在喝汤。
greta|三千人。去杀一头龙。
barnaby:sad|他们里面，有多少人会走回来？`); } : null,
};
async function rejoin(g) {
  const S = g.S; await g.say(`|雪地里插着一根树枝，上面系着一条绿色的带子。
|皮普坐在树枝旁边，正往手上哈气。希尔达站在远一点的地方，背对着你。
pip:smile|三十九。
garrett|什么？
pip|我在数你多久会来。我猜的是四十。
hilda:cold|……你的军队呢？
garrett|他们要的是一头死龙。我要的是真相。
|她转过身，看了你一会儿。
hilda|走吧。`); if (S.party.includes('hector')) g.leave('hector'); S.fl.march = 0; S.fl.m_ready = 0; S.fl.fork3 = 'rook'; g.join('hilda'); g.join('pip'); g.step('c5_go');
}
export const look = {
  photo: { n: '桌上的木板画', if: S => S.fl.fork3 === 'rook', async run(g) {
    const S = g.S; if (S.m !== 'c5_photo') return g.say(S.fl.truth ? '|五个人站在雪地里。\n|有一个人的脸，是刚刚用炭笔补上去的。戴着一顶插羽毛的帽子，笑得很傻。' : '|五个人站在雪地里。有一个人的脸被刮掉了。'); g.cam({ at: [24.6, 32], dist: 12, pitch: .46 }); await g.say(`|桌上钉着一块木板，上面是一幅画。画得很粗，但是很像。
|一个拿长戟的女人。一个裹着三条毯子的女人。一个肩膀上扛着雷管的男孩。
|一个举着剑的，最小的，笑得露出了牙。
hilda:sad|姐姐……
garrett|这是我？
barnaby|这个裹成一团的，是奥尔加。
greta|布兰的靴子，左脚那只还是破的。
hilda|等一下。
hilda:cold|这里，还有一个人。`); g.sfx('beat'); await g.wait(.8); await g.say(`|画的最边上，站着第五个人。
|他的脸被人用刀刮掉了。刮得很仔细，一点颜色都没有剩下。
hilda|歌里唱的是四个人。葬礼上，念的也是四个人的名字。
garrett:shock|……我梦见过。一堆篝火，五个人。
|皮普背对着你们，在搓手。
pip|天要黑了。先生火吧。`); g.step('c5_fire'); g.camOff(); } },
  pass_graves: { n: '雪里的墓碑', run: g => g.say(`|一排没有名字的墓碑，上面只刻着日期。都是白冬那一年。
|最边上那块前面，放着一束干了的花。花茎上绑着一条绿色的带子。
|皮普从你身边走过去，没有往这边看。`) },
};
/** 篝火夜：琴里藏着的第二页 */
async function fire(g) {
  const S = g.S; await g.fade(1, .6); await g.ex.load('rook', 'fire', { quiet: 1, env: 'night' }); const P = { me: [29.6, 31.6, 'ne'], hilda: [34.6, 29.4, 'w'], barnaby: [28.6, 29.2, 'e'], greta: [31.6, 27.4, 's'], pip: [34.2, 31.8, 'nw'] }; for (const [k, p] of Object.entries(P)) { g.put(k, ...p); g.anim(k, 'sit'); } g.music('sad'); g.cam({ at: [31.6, 29.8], dist: 14.5, pitch: .36, oy: .8 }); await g.fade(0, .8);
  await g.say(`|火升起来了。五个人，围着一堆火。
barnaby|来，汤。一人一碗。
|他盛了一碗，又盛了一碗。你跟着数。
|一，二，三，四，五。`); await g.echo('fire'); g.sfx('beat'); await g.wait(.6); await g.say(`|你抬起头。
|对面，火光照着皮普的脸。他低着头，在调琴。
garrett:shock|……“等我们回去。”
|琴声停了。
garrett|“我把你们全写进歌里。”
pip:shock|……
garrett|是你。`); g.music(''); for (const k of ['hilda', 'barnaby', 'greta']) g.anim(k, 'shock'); await g.wait(1); await g.say(`pip:smile|哎。
pip:sad|我还以为，能撑到山顶呢。
hilda:angry|你在？你一直都在？！
hilda|你跟我们走了一路，听着我念那封信——
pip|信只有一页。你念完的时候，我差一点就说了。`); g.anim('pip', 'idle'); await g.say(`|他站起来，把琴从背上解下来，看了看它。
|那把琴，他从来不让别人碰。它的声音，总是有一点闷。`); g.anim('pip', 'smash', { once: 1 }); await g.wait(.35); g.sfx('fall'); g.sfx('glass'); g.winshake(.4, 8); g.shake(3, .6); g.field.parts.burst(33, 1.4, 30.6, 40, { c: ['#a86a3a', '#d8a860', '#6a3a1a'], sp: 5, up: 2, g: 8, life: .9, s: .12, shape: 3 }); await g.wait(1); await g.say(`|琴身裂成两半。
|里面，贴着一张折起来的纸。
pip:sad|第二页。我撕下来的。
|他把纸递给希尔达。他的手一直在抖。不是因为冷。`); g.face('pip', 'hilda'); g.sfx('page'); await g.ui.card(['“……因为那是我们替他编的。', '他会说自己是英雄。', '等他知道了真相，他会说自己是凶手。', '两样都别信。', '满一年的时候，带他回来。', '那把剑，要他亲手拔。”'], { cls: 'echo' }); g.give('q_letter2', 1, 1); await g.wait(.6); await g.say(`hilda:cry|……是姐姐的字。
hilda|她没有死的时候写的。她知道自己会……她写这个的时候，是活着的。
pip|上山以后写的。前一页是出发那天，这一页是第七天。
garrett|第七天，发生了什么？`); await g.say(`pip|我躲在石头后面。我是记录的，不会打架，他们让我躲好。
pip|龙倒下去的时候，岩浆涨上来了。奥尔加第一个看懂。
pip|“它在吃火。”她说，“它要是死了，这座山就醒了。”
pip:sad|剑卡在它心口上。拔出来，血会流干。不拔，它也撑不过那个晚上。
pip|所以他们三个，把自己的命，一个接一个地，放进去了。
barnaby:cry|……奥尔加。
pip|伊索德替它喘气。布兰替它跳。奥尔加负责不让他们三个散掉。
greta:sad|他说过他要还我靴子钱的。
pip|他说了。他让我记下来。二十二个银币。`); await g.say(`garrett:shock|我呢。
garrett|我在干什么？
pip:sad|你不肯走。
pip|你跪在那儿，喊了两天。奥尔加说，再这样下去你会死在这里。
pip|她拿走了你那七天。她说，“等伤口绕着剑长好，要一年。一年以后，带他回来。这一年，让他好好吃饭。”
pip|我背着你下山，走了两天。然后我写了一首歌。
pip:cry|那首歌，我改了三十多遍。怎么改，都是假的。`); await g.wait(.5); await g.say(`hilda:angry|那你为什么不早说？！已经过了一年了！它们自己下山来找他了！
pip|因为山上的人，我一个都没有救下来。
pip:cry|我就救了他一个。
pip|我不想把他送回去。
|火堆里，一根柴塌了下去。`); await g.wait(.8); await g.echo('song'); await g.say(`garrett|那段没有词的。是唱给龙听的。
pip|是哄它睡觉的。歌只有四节，第五节我一直写不出来。
garrett:sad|现在能写了吗？
pip|……还没写完。`); g.on('truth'); g.on('fifth'); g.on('rewrite'); await rewrite(g); g.note('l7'); await g.say(`|很久以后，希尔达站起来，走到你面前。
hilda|“两样都别信。”
hilda:cold|好。那我就不信你是英雄，也不信你是凶手。
hilda|明天去大厅。姐姐要是写了这封信，就一定还留了别的。`); await g.fade(1, .9); await g.ex.load('rook', 'fire', { quiet: 1 }); await g.sleepAt(0); g.camOff(); g.step('c5_hall'); }
/** 旅行日志自己划掉重写 */
async function rewrite(g) { await g.say('|他从怀里掏出一本本子，递给你。封面上写着：旅行日志。\ngarrett:shock|……这本日志，是你写的？\npip:smile|不然你以为是谁写的。你又不爱写字。\n|他拿出笔，翻到第一页，把那些话，一行一行地划掉了。'); await g.rewriteLog(); }
export const trig = {
  'rookhall:hector': { if: S => S.m === 'c5_hall', async run(g) {
    g.cam({ at: [20, 18], dist: 21, pitch: .34, oy: 2 }); await g.walk('me', [20, 21]); const H = g.add('hec', 'hector', 20, 14.6, 's', { ghost: 1 }); await g.say(`|壁炉前面站着一个人。左边第三块砖已经被抽出来了。
hector:cold|“致我的妹妹。”写得很好。我看了两遍。
hilda:angry|把它放下。
hector|火山，龙，吃火。跟陛下书房里那几页，说的是一样的。
garrett:shock|……女王知道？
hector|三百年前的书，谁都能看。有的人看完了，选择不信。`); await g.say(`hector|龙活着，山就睡着。山睡着，火晶就会一块一块地凉下去。
hector:cold|龙死了，火晶能烧一百年。一百年以后山会醒。那是一百年以后的事。
barnaby|山现在就在醒！你没看见沼泽吗！
hector|我看见过四年前的王都。四千个人，是我一车一车拉出去的。我女儿在第十九车。
|没有人说话。
hector|这个冬天，不会再有第二十车。
garrett|我可以把剑拔出来。它不会死，山也不会醒。
hector:cold|然后炉子灭了，冬天来了，你去跟他们说，英雄弄错了？
hector|铜像不会犯错。所以它得留下来。你不用。`); H.set('ready'); g.anim('hilda', 'ready'); await g.battle('hector', { bg: 'rook' }); H.set('kneel'); g.music('sad'); await g.say(`|剑掉在石板上，声音很响。
hector|……动手吧。
garrett|你女儿叫什么？
|他抬起头，好像没有听懂。
hector:sad|……莉莉。
garrett:sad|我妹妹叫内尔。
garrett|炉子灭了，就烧柴。柴不够，就挤一挤。这个冬天，我去帮你数。
|你伸出手。
|他没有握。他把那封信，放在了你的手上。`); await g.ui.card(['“希尔达：', '第三十七式，我想不出来。', '你来想吧。”'], { cls: 'echo' }); await g.say(`hilda:cry|……她一直说她想得出来。
hilda|骗子。`); g.on('hector'); if (S37(g.S)) g.quest('h_37', 1); await g.say(`hector|猎龙队已经上路了。三千人，走的是大路。
hector:sad|我去叫他们停下。……他们听不听，我不知道。
hector|你们快一点。它不是来报仇的，对吧？
pip|约好的是一年。没有人来。
pip:sad|所以，它们只好自己下山来找他了。`); await g.fadeOut('hec'); g.note('l8'); g.step('c6_go'); g.camOff(); } },
};
const S37 = S => S.q.h_37 === undefined;
async function hector1(g) {
  g.cam({ at: [37, 20], dist: 16, pitch: .36, oy: 1 }); await g.say(`hector:cold|你来了。我还以为你会先去找真相。
garrett|龙先死。别的以后再说。
hector|这句话，像铜像说的。我喜欢。
greta:cold|我不喜欢。
hector|伊索德的妹妹不在？也好。她会犹豫。
hector|今晚我跟你一起上山。先去见陛下。她等你很久了。`); g.join('hector'); g.del('hector1'); g.step('m_queen');
}
async function queen1(g) {
  g.cam({ at: [37, 18.5], dist: 13, pitch: .36, oy: 1 }); await g.say(`queen|明天，就都结束了。
queen|你最近睡得好吗？
garrett:sad|不好。我想起来的越来越多。
queen:sad|去年你下山的时候，一个字都不记得。我的医生说，那是很老的一种药。奥尔加的方子。
queen|我留了一瓶。
|她把一个小瓶子放在桌上。里面的东西是透明的。
queen|等龙死了，要是你想起来的事情太重，你可以再喝一次。
queen|没有人会怪你。每个人都会对你笑。
garrett|……我考虑一下。`); g.on('m_ready'); g.step('m_ash'); g.camOff();
}
export const npc = {
  camp: [
    { id: 'hector1', cast: 'hector', x: 36.6, z: 21.6, dir: 's', if: S => S.m === 'm_go', talk: hector1 },
    { id: 'queen1', cast: 'queen', x: 38.6, z: 19.6, dir: 's', if: S => S.fl.march, talk: g => g.S.m === 'm_queen' ? queen1(g) : g.say('queen|去吧。天亮以前回来。') },
    { id: 'hu1', if: S => !S.fl.truth, cast: 'hunter', x: 21.5, z: 22.5, dir: 'n', anim: 'sit', talk: g => g.say('hunter|赫克托大人说，打完这一仗，每个人发三块火晶。\nhunter:smile|我妈的屋子，能暖和一辈子了。') },
    { id: 'hu2', if: S => !S.fl.truth, cast: 'hunter', name: '写信的士兵', x: 15.5, z: 31.5, dir: 's', talk: g => g.say('hunter|你帮我看看，这个“归”字，是不是这么写？\n|他写的是“龟”。\ngarrett:smile|对。就是这么写。') },
    { id: 'hcook', cast: 'cook', x: 27.5, z: 37.6, dir: 'w', verb: '买东西', r: 2.2, talk: g => g.shop('iron') },
  ],
  rook: [
    { id: 'rshop', cast: 'merchant', name: '雪岭行商', x: 44.4, z: 36.2, dir: 's', r: 2.4, verb: '买东西', talk: g => g.shop('rook') },
    { id: 'rguard', cast: 'soldier', name: '守堡垒的老兵', x: 22.5, z: 24.5, dir: 's', async talk(g) { await g.say(g.S.fl.truth ? 'soldier:sad|他们不让我说。穿红斗篷的人来刮过那幅画，叫我说一直都是四个人。\nsoldier|可是那天晚上，我收了五个人的马。' : g.S.m === 'c5_photo' ? 'soldier|去年他们来的时候，是我开的门。\nsoldier:cold|……四个人。对，四个。上头让我说四个。' : 'soldier|雪停了。去年也是这么个天。'); } },
  ],
};
trig['rook:fire'] = { if: S => S.m === 'c5_fire', run: fire };
void no;
