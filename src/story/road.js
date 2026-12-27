// 两条路线之间的接头：先后去沼泽和矿谷、雪夜的信、岔路三
import { setting } from '../state.js';
const ch = '第四章　铁喉谷';
export const steps = {
  c4_letter: { ch: '第四章　雪夜', t: '两边都看完了。回到大路上，找个地方扎营', map: 'world' },
};
/** 一个地区做完了 */
export async function finish(g, k) {
  const S = g.S, a = k === 'fen', o = a ? 'iron' : 'fen'; if (!S.fl[o + '_done']) { await g.say(a ? `hilda|该去矿谷了。赫克托的人只会守，不会救。
barnaby|铁喉谷？我有个老病人在那儿。布兰的妈妈，葛蕾塔。
barnaby|膝盖不好，脾气更不好。` : `greta|沼泽那边，有个做饭的。奥尔加的男人。
greta|去年他给我寄过一瓶膝盖药。没收钱，附了一张纸条，叫我按时吃饭。
hilda|那就去看看他。`); g.step(a ? 'c4_go' : 'c3_go'); g.camOff(); return; }
  await g.say(`hilda|两个地方都看完了。
pip|山口的雪也停了。
hilda:cold|……今晚先扎营吧。我有话要说。`); g.step('c4_letter'); g.camOff();
}
/** 围着火坐好 */
export function ring(g, who = g.S.party) { const P = { garrett: [14.4, 16.4, 'ne'], pip: [19.8, 16.6, 'nw'], hilda: [20.4, 14.2, 'w'], barnaby: [14.2, 13.8, 'e'], greta: [17.2, 12.6, 's'], hector: [20.4, 14.2, 'w'] }; for (const k of who) { const id = k === 'garrett' ? 'me' : k; if (!g.who(id, 1)) continue; g.put(id, ...P[k]); g.anim(id, 'sit'); } g.cam({ at: [17, 14.6], dist: 14.5, pitch: .36, oy: .8 }); }
export const enter = { world: S => S.m === 'c4_letter' ? letter : null, fireside: S => S.m === 'c4_letter' && S.fl.at_fork3 ? async g => { ring(g); g.music('sad'); g.anim('hilda', 'ready'); await crossroad(g); } : null };
async function letter(g) {
  const S = g.S; await g.goto('fireside', 'fire'); ring(g); g.music('sad'); await g.wait(.8); await g.say(`|火烧得不旺。没有人去添柴。
barnaby|汤还有。
|没有人伸手。`); await g.say(`hilda:cold|加雷特。你最近，经常站着不动。
garrett|……嗯。
hilda|每次站一会儿，你就会多一招。我姐姐的，奥尔加的，布兰的。
hilda|你想起来多少了？
garrett|一点一点的。没有连起来。`); await g.wait(.4); await g.say('garrett:sad|今天又有一个。\ngarrett|我的盾上全是血。不是我的。上面有一枚领扣，刻着一只鹿。'); g.anim('hilda', 'idle'); g.music(''); await g.say(`hilda:shock|……那是姐姐的领扣。
|她站起来，很慢。`); g.face('hilda', 'me'); g.anim('hilda', 'ready'); g.sfx('斩'); g.shake(2, .3); for (const k of ['barnaby', 'greta', 'pip']) if (g.who(k, 1)) g.anim(k, 'shock'); g.cam({ at: [17.2, 15.2], dist: 11, pitch: .3, oy: .8 }); await g.say(`|长戟的尖，停在你的喉咙前面。
barnaby:shock|姑娘！
hilda:angry|别动。都别动。
hilda|我有一封信。姐姐上山前一天寄的。我每天晚上看一遍。
hilda|我一直在等一个理由，好不用念给你听。`); g.sfx('page'); await g.ui.card(['“希尔达。', '如果只有加雷特一个人回来，', '不要相信他说的话。”'], { cls: 'echo' }); await g.wait(.6); await g.say(S.fl.told ? `hilda|墓穴里，你本来可以骗我。你没有。
hilda:sad|所以我只问一遍。你杀了他们吗？
garrett:sad|……我不知道。
hilda|这是我最不想听到的答案。` : `hilda:angry|墓穴里，我问你她好不好。你说，她很好。
hilda:cry|棺材是空的。我后来自己下去看过了。
garrett:sad|……我不知道该怎么说。
hilda|你杀了他们吗？
garrett|……我不知道。`); await g.say(`pip:cold|信……只有一页吗？
hilda|只有一页。话没有写完。
|皮普低下头，把琴往怀里抱紧了一点。琴身里，有什么东西轻轻响了一声。`); await g.say(`hilda|姐姐他们上山前，在寒鸦岭住过最后一夜。那是我们家的老堡垒，她要是留下过什么，就在那儿。
hilda:cold|你把盾放下，跟我走。没查清楚之前，我不会跟你并肩，也不会跟你动手。
|远处的大路上，有火把。一长串，看不到头。
|是猎龙队。三千人，正往火山去。`); g.on('at_fork3'); g.save('fork3'); await crossroad(g); }
/** 雪夜的岔路。读档会直接回到这里 */
async function crossroad(g) {
  const i = await g.ask('garrett|……', ['把盾放下，跟希尔达去寒鸦岭。', '“真相可以等。龙不能等。”去找赫克托的军队。']); g.note('l6');
  if (i === 0) { g.on('fork3', 'rook'); g.anim('me', 'kneel'); await g.say(`|你把盾解下来，平放在地上。
garrett|我跟你去。
garrett|信里说的那句话，我自己也想知道，该不该信。`); g.anim('hilda', 'idle'); await g.say(`|戟尖垂了下来。
hilda:sad|……谁准你把盾扔在泥里的。拿起来。
hilda|雪地里会冻坏的。`); await g.goto('world', 'castle'); g.step('c5_go'); await g.say('|山口的雪停了。寒鸦岭在白鹿城西北，沿着大路往北走就到。'); return; }
  g.on('fork3', 'camp'); g.on('march'); await g.say(`garrett:cold|如果我杀了他们，那是一年前的事。龙明天就会到下一个镇子。
garrett|等它死了，你再来问我。
hilda:cold|……好。
|她收起长戟，背对着火，走进了黑暗里。`); await g.walk('hilda', [24, 21], {}); g.leave('hilda'); await g.say(`pip:sad|这首歌，我不想再唱一遍了。
garrett|你也走？
pip|你要是改主意，我们在寒鸦岭。路碑随时能用。
|他的琴声响了几个音，越来越远。还是那段没有词的。`); g.leave('pip'); await g.goto('world', 'castle'); g.step('m_go'); await g.say('|猎龙队在军营大道集结。在白鹿城东北，沿着大路走就到。\\（在登上山顶之前，任何时候都可以改变主意，去寒鸦岭找他们。）'); void setting;
}
void ch;
