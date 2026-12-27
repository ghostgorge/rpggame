// 第二章：白鹿城。女王的密令、三口空棺、一封只看见开头的信
const ch = '第二章　白鹿城';
export const steps = {
  c2_queen: { ch, t: '穿过下城，登上高台，去白鹿堡见女王', map: 'hall', npc: 'queen' },
  c2_crypt: { ch, t: '山图随伊索德下葬了。从大殿左侧下到王室墓穴', map: 'crypt', at: [31, 21] },
  c2_night: { ch, t: '回大殿右侧的客房过夜，天亮再说', map: 'hall', npc: 'maid' },
  c2_fork: { ch, t: '天亮了。去大殿和女王商量，先往哪边走', map: 'hall', npc: 'queen' },
};
const is = (S, ...k) => k.includes(S.m), early = S => is(S, 'c1_go', 'c2_queen'), night = S => S.m === 'c2_night';
export const env = { lower: S => early(S) ? 'dusk' : is(S, 'c2_crypt', 'c2_night') ? 'night' : S.fl.truth ? 'snow' : 'day', hall: S => is(S, 'c2_crypt', 'c2_night') ? 'crypt' : undefined };
export const music = { hall: S => night(S) ? 'sad' : null };
export const exit = {
  'hall>crypt': S => S.fl.c2 || is(S, 'c2_crypt', 'c2_night') ? null : 'guard|墓穴重地。没有陛下的口谕，谁也不能下去。',
  'hall>lower': S => night(S) ? 'hilda|天都黑了。客房在右边。\ngarrett|……嗯。' : S.m === 'c2_fork' ? '|女王还在王座前等你。' : null,
  'lower>world': S => S.fl.c2 || is(S, 'c1_go', 'c2_queen') ? null : 'garrett|事情还没办完。',
};
export const enter = {
  lower: S => S.m === 'c1_go' ? async g => { g.step('c2_queen'); await g.ui.chapter('第二章', '白鹿城', '三口棺材'); await g.say(`pip:laugh|到了到了！闻见没有？烤栗子，马粪，还有钱。
garrett|你来过？
pip:smile|我在这儿唱过一整个冬天。你看，家家窗户里都是红的，那是火晶。
|一条街，一百扇窗。每一扇窗里都有一小块红光，像一百只没有睡着的眼睛。`); g.on('been_low'); } : null,
  hall: S => S.m === 'c2_queen' && !S.fl.h_in ? async g => { g.on('h_in'); g.cam({ at: [28.5, 34], dist: 25, pitch: .32, oy: 3, sp: 1 }); await g.wait(1.2); g.cam({ at: [28.5, 14], dist: 25, pitch: .32, oy: 3, sp: .8 }); await g.wait(1.8); await g.say(`pip|没有仪仗，没有乐队。连门口的卫兵都换成了不爱说话的。
garrett|信上说别告诉任何人。
pip:smile|那我唱小声一点。`); } : null,
  crypt: S => S.m === 'c2_crypt' && S.fl.fun_won ? opened : S.m === 'c2_crypt' && !S.fl.cr_in ? async g => { g.on('cr_in'); await g.say(`hilda|这里的盔甲是历代骑士留下的。姐姐说，它们会站在自己主人旁边，一直站到生锈。
|离你们最近的一副盔甲，把头转了过来。
hilda:shock|……她没说过它们会动。
pip|稻草人，盔甲。里面都是空的。
garrett|走。图在最里面。`); await g.say('|前面的铁栅栏要拉动两边的拉杆才会打开。一根在左边的侧室，一根在右边的侧室。'); } : null,
};
const barrier = { if: S => !S.fl.crypt_open, async run(g, q) { const k = 'cr_' + q.id; if (g.has(k)) return g.say('|拉杆已经拉下来了。'); g.on(k); g.anim('me', 'attack', { once: 1 }); g.sfx('door'); g.shake(1, .3); await g.wait(.5); if (g.has('cr_lever1') && g.has('cr_lever2')) { await g.say('|两根拉杆都到底了。远处传来铁链滚动的声音。'); await g.gate('crypt_open'); } else await g.say('|铁链绷紧了一半。还差另一边的那一根。'); } };
export const trig = {
  'crypt:lever1': barrier, 'crypt:lever2': barrier,
  'crypt:funeral': { if: S => S.m === 'c2_crypt' && !S.fl.fun_won, async run(g) {
    g.cam({ at: [32, 14], dist: 22, pitch: .34, oy: 2 }); await g.walk('me', [31.5, 18.6]); g.face('me', 'n'); const K = g.add('kn', 'funeral', 32, 14.6, 's', { ghost: 1 }); K.set('sit'); await g.say(`|三口棺材并排放着。中间那口前面，跪着一副黑色的盔甲。
hilda:shock|那是守灵用的仪仗甲。它一直都是跪着的。
|它站了起来。`); K.set('ready'); g.sfx('quake'); g.shake(2, .8); await g.wait(.7); await g.say('hilda:angry|让开。那是我姐姐。'); await g.battle('funeral', { bg: 'crypt' }); g.del('kn'); g.on('fun_won'); await coffins(g); } },
};
async function coffins(g) {
  const S = g.S; g.cam({ at: [32, 13.5], dist: 15, pitch: .42 }); await g.say(`|盔甲散在地上，像一件脱下来的衣服。一点红光从领口飘出来，穿过石头，往北边去了。
hilda|……图应该在姐姐手边。
hilda:sad|你去拿吧。我在台阶下面等。我还没……我还没准备好看她。
garrett|好。`); await g.walk('hilda', [31.5, 21.4]); g.face('hilda', 's'); g.music(''); await g.walk('me', [32.5, 14.6]); await opened(g); }
async function opened(g) {
  const S = g.S; g.cam({ at: [32, 13.5], dist: 15, pitch: .42 }); g.music(''); g.put('me', 32.5, 14.6, 'n'); g.put('hilda', 31.5, 21.4, 's'); await g.say('|你推开棺盖。石头磨着石头，声音很长。'); g.sfx('quake'); g.shake(1, .5); await g.wait(1.4); await g.say(`|空的。
|没有人。没有骨头。只有一张叠好的山图，和一根长戟的木杆。
|你推开左边那口。空的。
|你推开右边那口。空的。
garrett:shock|……
|身后传来希尔达的声音，很轻。
hilda@希尔达|她……看上去还好吗？`); g.save('fork1'); const i = await g.ask('', ['“希尔达。你得过来看一下。”', '（把棺盖推回去）“……她很好。”']);
  if (i === 0) { g.on('th'); g.on('told'); await g.walk('hilda', [33.6, 14.8]); await g.say(`|她走过来。她看了很久。
hilda:shock|……没有人？
garrett|三口都没有。
hilda:cold|三万人来送葬。我抬的棺。我抬的时候就觉得，太轻了。
hilda|我跟自己说，是因为她瘦。
|她把那根木杆拿出来，握了一下，又放了回去。
hilda|谢谢你没有骗我。
|希尔达更信任你了。`); }
  else { g.on('lied'); await g.say(`|石头磨着石头。声音比刚才更长。
hilda:sad|……谢谢。
|她没有回头。你也没有。
|皮普看了你一眼，什么都没说。`); }
  g.note('l3'); await g.say('pip|地上有字。刻在台阶侧面，刀尖划的。\npip|“第三十六式，收。”是枪谱？'); await g.echo('isolde'); await g.say(`hilda:shock|你刚才……那一下，是莫雷家的起手式。
garrett|我不知道我会。
hilda:cold|当然是她教你的。她教了你，都没教完我。`); g.step('c2_night'); g.camOff();
}
async function audience(g) {
  const S = g.S; g.face('me', 'n'); g.cam({ at: [29, 9], dist: 17, pitch: .36, oy: 1.6 }); await g.say(`queen|走近一点。让我看看你。
queen:smile|你瘦了。去年给你授勋的时候，你还撑得起那件外套。
garrett|陛下。它还活着。
queen:cold|我知道。昨天夜里，它从我的窗户外面飞过去了。
hector:cold|没有第二个人知道。磨坊渡那边，我的人已经去解释过了。一片云。
pip|好大一片云。胸口还插着剑。
hector|这位是？
garrett|他是写歌的。
hector:cold|那就写。写云。`); await g.say(`queen|加雷特。这个王国的人，是靠一首歌活下来的。
queen|歌里说，龙死了，冬天就不会再来了。要是他们知道龙还活着，他们会害怕火晶，会熄掉炉子。
queen:sad|然后就会有人冻死。我数过一次。我不想再数第二次。
garrett|您要我再杀它一次。
queen|再杀它一次。这一次，不会有铜像，也不会有歌。
garrett|……它叫了我的小名。
|王座旁边的人，都没有说话。
queen:cold|龙会学人说话。书上写过。`); await g.say(`hilda|陛下。请让我随行。
queen|希尔达·莫雷。伊索德的妹妹。她的位置，本来就该是你的。
hilda:cold|（对你）希尔达。别叫我莫雷小姐，也别跟我讲我姐姐多勇敢。歌里都有。
garrett|……好。`); g.del('hilda0'); g.join('hilda'); await g.say(`queen|上山的路，只有一张图。它跟着伊索德一起下葬了。
queen|墓穴的门今晚开着。拿到图，睡一觉，天亮来见我。`); g.on('c2_met'); g.step('c2_crypt');
}
async function fork2(g) {
  const S = g.S; g.cam({ at: [29, 10], dist: 17, pitch: .36, oy: 1.6 }); await g.say(`hector|昨晚来了两份急报。
hector|西边，沉钟沼泽。龙往村子里吐了一口气。整个沼泽，冻上了。
hilda|冻上？龙吐的是火。
hector|信上写的就是冻上。
hector|东边，铁喉谷。它炸塌了三条矿井。
queen|两边都要去。我的人手，只够先稳住一边。
hector:cold|你挑一边。另一边我派人去。先说好，我的人只会守，不会救。`); g.save('fork2'); const i = await g.ask('garrett|（后去的那一边，会先出事。）', ['先去西边的沉钟沼泽', '先去东边的铁喉谷']); S.fl.order = i === 0 ? 'fen' : 'iron'; await g.say(i === 0 ? `garrett|先去沼泽。
hilda|理由？
garrett|冻上的东西，会化。` : `garrett|先去矿谷。
hilda|理由？
garrett|井底下可能还有人。`); await g.say(`queen|图上标着上山的路，可是山口现在走不通，雪太大。
queen|等你把那两个地方看完，雪也该停了。去吧。
|她叫住了你。
queen:sad|加雷特。你要是想起来了什么……先来告诉我。`); g.on('c2'); g.S.fl.c2 = 1; g.give('gold', 400); g.give('hipotion', 3); g.step(i === 0 ? 'c3_go' : 'c4_go'); await g.say('pip:smile|那边那个人，她说的是“想起来”，不是“发现”。\ngarrett|什么意思？\npip:shock|没什么。写歌的毛病，爱抠字眼。');
}
async function nightLetter(g) {
  const S = g.S; const q = await g.ask('farmwife@女仆|几位的房间都收拾好了。这就歇下吗？', ['歇下', '再等一会儿']); if (q) return; await g.fade(1, .7); g.put('me', 45.6, 19.6, 's'); g.anim('me', 'sleep'); g.put('pip', 54.4, 19.6, 's'); g.anim('pip', 'sleep'); g.put('hilda', 49.4, 17.2, 'n'); g.anim('hilda', 'sit'); g.del('maid'); g.music('sad'); g.cam({ at: [49.5, 18.6], dist: 13, pitch: .4 }); await g.wait(.6); await g.fade(0, 1); await g.say(`|夜里，壁炉快灭了。
|你睡着了。皮普也睡着了。
|希尔达没有。
|她从领口里拿出一封信。信纸折过很多次，折痕都快断了。`); g.cam({ at: [49.5, 17.8], dist: 9, pitch: .36 }); await g.wait(1); await g.ui.card(['姐姐的字。', '“希尔达。如果只有他一个人回来……”'], { cls: 'echo' }); await g.say(`|她没有往下看。后面的字，她早就会背了。
|她转过头，看了你很久。`); await g.wait(.6); await g.fade(1, .9); g.anim('me', 'idle'); g.anim('pip', 'idle'); g.anim('hilda', 'idle'); S.heroes && g.step('c2_fork'); await g.ex.load('hall', 'guest', { quiet: 1 }); g.camOff(); await g.sleepAt(0); await g.say(`pip:smile|早。做梦了吗？
garrett|还是那个。
hilda:cold|走吧。陛下在等。`);
}
export const npc = {
  hall: [
    { id: 'queen', cast: 'queen', x: 28.8, z: 7.9, dir: 's', h: 2, r: 2.2, if: S => !S.fl.truth, async talk(g) { const S = g.S; if (S.m === 'c2_queen') return audience(g); if (S.m === 'c2_fork') return fork2(g); if (S.m === 'c2_crypt') return g.say('queen|图在伊索德身边。……替我跟她说一声，对不起。'); await g.say('queen:sad|每天晚上，我都会数一遍城里亮着的窗户。\nqueen|少一扇，我就睡不着。'); } },
    { id: 'hector0', cast: 'hector', x: 25.6, z: 10.6, dir: 'e', if: S => !S.fl.c2, talk: g => g.say('hector:cold|铜像上的你，比你本人站得直。\nhector|别误会。这是在提醒你。') },
    { id: 'hilda0', cast: 'hilda', x: 31.8, z: 10.6, dir: 'w', if: S => S.m === 'c2_queen' || S.m === 'c1_go', talk: g => g.say('hilda:cold|……你就是加雷特·霍尔特。\nhilda|先去见陛下。') },
    { id: 'guard', cast: 'guard', x: 4.6, z: 36.6, dir: 's', talk: g => g.say(g.S.fl.c2 ? 'guard|自从你们下去过以后，底下安静多了。' : g.S.m === 'c2_crypt' ? 'guard|口谕收到了。小心，下面最近……有脚步声。' : 'guard|左手边是小教堂和墓穴。没有口谕，不能下去。') },
    { id: 'guard2', cast: 'guard', x: 26.4, z: 40.4, dir: 's', talk: g => g.say('guard|白冬那年，我守的就是这道门。\nguard:sad|门外面每天早上都要扫雪。扫着扫着，就不是雪了。') },
    { id: 'scholar', cast: 'scholar', x: 8.5, z: 21.5, dir: 'e', async talk(g) { const S = g.S; if (S.fl.truth) return g.say(`scholar:shock|您说得对！我查到原文了。
scholar|不是“龙在山上睡，山在龙下睡”。古语里那个字是“因为”。
scholar|“山睡着，因为龙在吃它的火。”
scholar:sad|我们抄错了三百年。`); await g.say(`scholar|您问龙的事？有一首童谣，三百年前就有了。
scholar|“龙在山上睡，山在龙下睡。”没有人知道是什么意思。
scholar:smile|我个人觉得，是当年的人不太会押韵。`); if (!S.fl.lore1) { g.on('lore1'); g.give('ether', 2); } } },
    { id: 'priest', cast: 'priest', x: 10.5, z: 36.4, dir: 's', talk: g => g.say('priest|葬礼那天，抬棺的人都说太轻。\npriest|我告诉他们，好人的灵魂没有重量。\npriest:sad|……这句话，是我临时编的。') },
    { id: 'maid', cast: 'farmwife', name: '女仆', x: 47.4, z: 22.4, dir: 's', if: S => S.m === 'c2_night', talk: nightLetter },
  ],
  lower: [
    { id: 'merch', cast: 'merchant', name: '白鹿城商行', x: 25.4, z: 50.2, dir: 's', r: 2.2, verb: '买东西', talk: g => g.shop('lower') },
    { id: 'innk', cast: 'inn', name: '旅店老板娘', x: 52.4, z: 43.4, dir: 's', async talk(g) { if (await g.ask('inn|住一晚二十个金币，被子是新的。', ['住一晚（20 金币）', '不了']) === 0) await g.sleepAt(20, 'inn:smile|早。炉子一晚上没灭，暖和吧？'); } },
    { id: 'l1', cast: 'oldman', x: 32.6, z: 28.4, dir: 's', talk: g => g.say(g.S.fl.truth ? 'oldman:sad|炉子里的火晶，这两天忽明忽暗的。\noldman|像在喘气。' : 'oldman|四年前，这条街一个早上抬走了十一个。\noldman|现在？现在我嫌屋里太热，开着窗户睡觉。') },
    { id: 'l2', cast: 'girl', name: '卖火柴的女孩', x: 40.5, z: 46.4, dir: 's', wander: 1.6, if: S => S.q.stove !== 99, async talk(g) { if (g.S.q.stove === 1) { await g.say(`garrett|有人想买你的火柴。
girl:shock|真的？！买几盒？
garrett|一盒。不过她那儿，还缺一个会点火的人。
|女孩把整个篮子都抱了起来，跑得比你还快。`); g.quest('stove', 99); g.give('stew', 2); g.give('gold', 60); return; } await g.say(g.S.fl.truth ? 'girl:laugh|今天有人买火柴了！三盒！' : 'girl:sad|没有人买火柴了。大家都用火晶。\ngirl:smile|不过我也用火晶！特别暖和！'); } },
    { id: 'l3', cast: 'noble', x: 45.5, z: 29.2, dir: 'w', talk: g => g.say('noble|我丈夫在铁喉谷有三成的股份。\nnoble:smile|他说，那座山，挖一百年也挖不完。') },
    { id: 'l4', cast: 'soldier', x: 36.4, z: 50.4, dir: 's', talk: g => g.say('soldier|赫克托大人在招人。猎龙队，管饭，发新靴子。\nsoldier|龙不是已经死了吗？还猎什么？') },
    { id: 'l5', cast: 'priest', name: '敲钟人', x: 13.5, z: 45.6, dir: 'e', talk: g => g.say('priest|从高台看北边，天好的时候能看见灰冠山。\npriest|以前山顶是黑的。这一年，晚上有一点红。') },
  ],
};
export const look = {
  coffins: { n: '三口棺材', if: S => S.fl.c2 || S.m === 'c2_night', run: g => g.say(g.S.fl.truth ? '|三口空棺材。\ngarrett|不用再给他们留地方了。' : '|三口棺材。你知道里面有什么。\n|你知道里面没有什么。') },
};
