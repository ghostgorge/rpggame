// 怪物表。数值是倍率，基准随等级走（foeBase）。mv：招式；w 权重；big 蓄力大招（提前一回合亮出来）
const M = (n, p, o = {}) => ({ n, p, w: 3, an: 'attack', tgt: 'one', ...o });
export const FOES = {
  // 一 麦田
  scarecrow: { n: '稻草人', hp: 1, atk: 1, spd: 40, sh: 2, weak: '砸火斩', rise: 1, mv: [M('甩胳膊', 1), M('草叉', 1.25, { t: '刺', w: 2 }), M('狂舞', 1.2, { tgt: 'all', big: 1, w: 1 })], d: '倒下后会爬起来一次。打成破绽再击倒，它就起不来。' },
  crow: { n: '黑麦鸦群', hp: .72, atk: .9, spd: 70, sh: 2, weak: '声刺雷', mv: [M('乱啄', .5, { hits: 2 }), M('遮眼', .7, { st: { atkdn: 2 }, w: 2 })], d: '飞得很快。最怕走调的歌声。' },
  boar: { n: '石皮野猪', hp: 1.3, atk: 1.1, spd: 45, sh: 3, weak: '声刺砸', mv: [M('拱', .95), M('冲撞', 1.9, { big: 1, w: 2 })], d: '后退的时候，就是要冲过来了。' },
  // 二 墓穴
  armor: { n: '空盔甲', hp: 1.15, atk: 1.05, spd: 38, sh: 3, weak: '砸声雷', mv: [M('劈砍', 1, { t: '斩' }), M('重劈', 1.9, { t: '斩', big: 1, w: 2 }), M('举盾', 0, { tgt: 'self', st: { defup: 2 }, an: 'cast', w: 1 })], d: '里面什么也没有。敲下去的声音是空的。' },
  gargoyle: { n: '石像鬼', hp: 1, atk: 1.05, spd: 58, sh: 2, weak: '砸声霜', mv: [M('俯冲', 1.1), M('石化目光', .6, { st: { spddn: 3 }, an: 'cast', t: '声', w: 2 })], d: '白天是石头。这里没有白天。' },
  candle: { n: '烛蜡修士', hp: .85, atk: 1, spd: 50, sh: 2, weak: '斩刺霜', mv: [M('滚烫蜡油', .9, { t: '火', st: { burn: 2 }, an: 'cast' }), M('祷告', 0, { tgt: 'ally', heal: .28, an: 'cast', w: 2 }), M('烛火齐明', .8, { t: '火', tgt: 'all', an: 'cast', w: 1 })], d: '会给同伴疗伤。先吹灭它。' },
  // 三 沼泽
  angler: { n: '灯笼鱼', hp: .95, atk: 1.05, spd: 62, sh: 2, weak: '雷刺声', mv: [M('咬', 1.1, { t: '刺' }), M('催眠灯', .4, { st: { sleep: 1 }, an: 'cast', t: '声', w: 1 }), M('甩尾', .75, { tgt: 'all', w: 2 })], d: '灯晃起来的时候，别看。' },
  mud: { n: '泥巨怪', hp: 1.45, atk: 1.12, spd: 30, sh: 3, weak: '霜火斩', regen: .09, mv: [M('泥拳', 1.1), M('泥石流', 1.15, { tgt: 'all', big: 1, w: 2 })], d: '每回合都在长回来。灼烧或者冻慢，它就长不动了。' },
  bell: { n: '溺钟人', hp: 1.05, atk: 1, spd: 44, sh: 3, weak: '砸雷霜', mv: [M('撞', 1), M('沉闷钟声', .75, { tgt: 'all', t: '声', st: { silence: 1 }, an: 'cast', w: 2 })], d: '钟声会让人发不出声音。' },
  // 四 矿谷
  beetle: { n: '火晶甲虫', hp: .9, atk: 1, spd: 56, sh: 3, weak: '霜砸刺', boom: 1, mv: [M('夹', 1), M('喷火', .9, { t: '火', st: { burn: 2 }, an: 'cast', w: 2 })], d: '死的时候会炸。站在它旁边的，不管是谁都一起炸。' },
  cart: { n: '矿车傀儡', hp: 1.3, atk: 1.1, spd: 36, sh: 4, weak: '砸雷火', mv: [M('碾', 1.1, { t: '砸' }), M('倒矿石', .85, { tgt: 'all', t: '砸', w: 2 }), M('全速', 2, { t: '砸', big: 1, w: 2 })], d: '刹车早就坏了。' },
  wisp: { n: '瓦斯灵', hp: .8, atk: 1, spd: 66, sh: 2, weak: '霜声斩', mv: [M('闷烧', .9, { t: '火', an: 'cast' }), M('毒气', .5, { tgt: 'all', st: { poison: 3 }, an: 'cast', w: 2 })], d: '碰到火会很不高兴。' },
  // 五 雪岭
  wolf: { n: '霜背狼', hp: 1, atk: 1.08, spd: 72, sh: 2, weak: '火砸声', mv: [M('撕咬', .65, { hits: 2, t: '斩' }), M('嚎叫', 0, { tgt: 'allies', st: { atkup: 2 }, an: 'cast', w: 1 })], d: '永远不止一只。' },
  icecrow: { n: '冰鸦', hp: .75, atk: .98, spd: 76, sh: 2, weak: '火雷声', veil: 1, mv: [M('冰喙', 1, { t: '霜' }), M('暴雪', .7, { tgt: 'all', t: '霜', st: { spddn: 2 }, an: 'cast', w: 2 })], d: '有它在，风雪会遮住所有敌人的意图。' },
  icearmor: { n: '冻骑兵', hp: 1.35, atk: 1.12, spd: 40, sh: 4, weak: '火砸雷', mv: [M('冻枪', 1.1, { t: '刺' }), M('寒气斩', 1.95, { t: '霜', big: 1, w: 2 }), M('列阵', 0, { tgt: 'allies', st: { defup: 2 }, an: 'cast', w: 1 })], d: '他们还在等一声号角。' },
  // 五' 军营大道
  hunter: { n: '猎龙兵', hp: 1.05, atk: 1.05, spd: 52, sh: 3, weak: '声斩火', mv: [M('突枪', 1.1, { t: '刺' }), M('齐射', .75, { tgt: 'all', t: '刺', w: 2 })], d: '奉命行事。' },
  // 六 火山
  croc: { n: '熔岩鳄', hp: 1.35, atk: 1.12, spd: 42, sh: 4, weak: '霜刺雷', mv: [M('咬住', 1.2, { t: '刺' }), M('岩浆吐息', .9, { tgt: 'all', t: '火', st: { burn: 2 }, an: 'cast', w: 2 }), M('翻滚', 2, { big: 1, w: 2 })], d: '背上的石头底下，是烧红的。' },
  ash: { n: '灰烬行者', hp: .95, atk: 1.08, spd: 60, sh: 3, weak: '霜声斩', rise: 1, mv: [M('灰爪', 1, { t: '斩' }), M('认得的脸', .7, { t: '声', st: { atkdn: 2, defdn: 2 }, an: 'cast', w: 2 })], d: '有时候，它会长成你认识的人。' },
  scale: { n: '寄生龙鳞', hp: .85, atk: 1, spd: 64, sh: 3, weak: '刺雷砸', mv: [M('弹射', 1.05, { t: '刺' }), M('共鸣', 0, { tgt: 'allies', st: { atkup: 2, defup: 2 }, an: 'cast', w: 1 }), M('热浪', .8, { tgt: 'all', t: '火', an: 'cast', w: 2 })], d: '从那头龙身上掉下来的。掉下来的地方，会疼。' },
  // 支线区域
  treant: { n: '低语树', hp: 1.5, atk: 1.05, spd: 28, sh: 4, weak: '火斩砸', regen: .06, mv: [M('抽打', 1), M('树根', .8, { tgt: 'all', t: '刺', st: { spddn: 2 }, w: 2 })], d: '它把听见的话都学了下来。' },
  crab: { n: '礁石蟹', hp: 1.2, atk: 1, spd: 40, sh: 4, weak: '雷砸声', mv: [M('钳', 1.1, { t: '斩' }), M('缩壳', 0, { tgt: 'self', st: { defup: 3 }, an: 'cast', w: 1 }), M('横扫', .8, { tgt: 'all', w: 2 })], d: '退潮的时候它就是一块石头。' },
  mimic: { n: '贪吃箱', hp: 1.2, atk: 1.25, spd: 80, sh: 3, weak: '刺火声', mv: [M('吞', 1.3, { t: '刺' }), M('吐金币', .55, { hits: 3, tgt: 'rand', t: '砸', w: 2 })], gold: 5, d: '里面真的有宝贝。' },
};
const B = (o) => ({ boss: 1, spd: 50, acts: 2, ...o });
Object.assign(FOES, {
  // 头目
  strawking: B({ n: '稻草王', m: 'strawking', sc: 1.9, hp: 5, atk: 1.6, spd: 44, sh: 5, weak: '砸声火', acts: 1, line: '整片麦田的稻草人，朝同一个方向弯下了腰。', mv: [M('横扫', .85, { tgt: 'all', t: '斩' }), M('草叉雨', .6, { hits: 3, tgt: 'rand', t: '刺' }), M('捆住', .8, { st: { spddn: 2, atkdn: 2 }, w: 2 }), M('丰收', 1.55, { tgt: 'all', t: '斩', big: 1, w: 2 })], ph: [{ at: .5, s: '稻草王把麦田里的稻草全都吸了过来！', sum: ['scarecrow'], st: { atkup: 2 }, sh: 6 }] }),
  funeral: B({ n: '送葬骑士', m: 'funeral', hp: 4.6, atk: 1.36, spd: 42, sh: 6, weak: '砸声', line: '空棺旁的盔甲自己站了起来，像是在问：该躺在这里的人呢？', mv: [M('送行', 1.1, { t: '斩' }), M('挽歌', .65, { tgt: 'all', t: '声', st: { atkdn: 2 }, an: 'cast' }), M('抬棺', 1.8, { t: '砸', big: 1, w: 2 })], ph: [{ at: .66, s: '头盔碎了，里面是空的。它换了一种打法。', weak: '斩声雷', sh: 7 }, { at: .33, s: '胸甲也碎了。它丢掉盾，双手握剑。', weak: '刺霜砸', sh: 7, st: { atkup: 99 } }] }),
  bigbell: B({ n: '沉钟', m: 'bigbell', hp: 4.7, atk: 1.25, spd: 36, sh: 7, weak: '砸雷霜', line: '沉在水底一百年的大钟，长出了腿。', mv: [M('撞钟', 1.2, { t: '砸' }), M('水漫', .75, { tgt: 'all', t: '霜', an: 'cast' }), M('溺水的回声', .5, { tgt: 'all', t: '声', st: { silence: 1 }, an: 'cast', w: 2 }), M('最后一响', 1.9, { tgt: 'all', t: '声', big: 1, an: 'cast', w: 3 })], ph: [{ at: .5, s: '钟口涌出黑水，溺钟人爬了出来。', sum: ['bell'], sh: 8 }] }),
  colossus: B({ n: '矿车巨像', m: 'colossus', hp: 4.3, atk: 1.28, spd: 32, sh: 8, weak: '砸火雷', line: '一整列空矿车，一节一节地拼成了人形。', mv: [M('车厢拳', 1.25, { t: '砸' }), M('矿石雨', .5, { hits: 4, tgt: 'rand', t: '砸' }), M('锅炉过热', .8, { tgt: 'all', t: '火', st: { burn: 2 }, an: 'cast', w: 2 }), M('脱轨', 2.1, { tgt: 'all', t: '砸', big: 1, w: 2, p: 1.45 })], ph: [{ at: .6, s: '前两节车厢炸飞了！它的手臂短了一截，炉子却更旺了。', weak: '霜雷砸', sh: 8 }, { at: .3, s: '只剩最后一节。汽笛一直在响。', weak: '砸霜刺', sh: 7, st: { atkup: 99, spdup: 99 } }] }),
  hector: B({ n: '赫克托', m: 'hector', hp: 5.5, atk: 1.34, spd: 62, sh: 7, weak: '砸声霜', line: '“铜像不会犯错。所以它得留下来，你不用。”', mv: [M('裁决', 1.2, { t: '斩' }), M('猎龙弩', .55, { hits: 3, tgt: 'rand', t: '刺', an: 'throw' }), M('烈焰旗', .85, { tgt: 'all', t: '火', st: { burn: 2 }, an: 'slash', w: 2 }), M('处决', 2.3, { t: '斩', big: 1, an: 'smash', w: 3 })], ph: [{ at: .55, s: '赫克托：“都别动！……这一战，我自己来。”', sh: 8, weak: '刺雷砸', st: { atkup: 3 } }, { at: .25, s: '他的手在抖。剑没有。', sh: 6, weak: '声斩霜', st: { spdup: 99 } }] }),
  // 最终战：同一具身体，四个意志
  dragon: B({ n: '灰冠·布伦娜', m: 'dragon', hp: 4.8, atk: 0.92, spd: 54, sh: 8, weak: '刺斩', floor: 1, line: '龙抬起头。那双眼睛里，有不止一个人在看你。', mv: [M('三十六式', .55, { hits: 4, tgt: 'rand', t: '刺' }), M('龙爪', 1.25, { t: '斩' }), M('最前面的人', 2, { t: '刺', big: 1, w: 2 })], ph: [
    { at: .75, who: 'bran', s: '尾巴敲在岩壁上：两短，一长。', weak: '砸火', sh: 8, mv: [M('两短一长', .6, { hits: 3, tgt: 'rand', t: '火', an: 'cast' }), M('塌方', .85, { tgt: 'all', t: '砸' }), M('快跑！', 1.6, { tgt: 'all', t: '火', big: 1, an: 'breath', w: 2 })] },
    { at: .5, who: 'olga', s: '火焰变成了蓝色。空气里全是霜花。', weak: '霜雷', sh: 9, mv: [M('霜墙', .8, { tgt: 'all', t: '霜', st: { spddn: 2 }, an: 'breath' }), M('针脚', .5, { hits: 4, tgt: 'rand', t: '霜', an: 'cast' }), M('睡一会儿吧', .5, { tgt: 'all', t: '声', st: { sleep: 1 }, an: 'cast', w: 1 }), M('白冬', 1.65, { tgt: 'all', t: '霜', big: 1, an: 'breath', w: 2 })] },
    { at: .25, who: 'self', s: '三个声音都安静了。剩下的，是一头又老、又累、又疼的龙。', weak: '声斩', sh: 9, st: { atkup: 99 }, mv: [M('痛', 1.3, { t: '斩' }), M('灰烬之息', .95, { tgt: 'all', t: '火', st: { burn: 2 }, an: 'breath' }), M('山要醒了', 1.75, { tgt: 'all', t: '火', big: 1, an: 'roar', w: 2 })] }] }),
  dragon0: B({ n: '灰冠', m: 'dragon', rig: { sword: false }, hp: 4.4, atk: 0.55, spd: 40, sh: 6, weak: '刺霜火斩', floor: 1, line: '灰冠山，山顶。最后一战。', mv: [M('龙爪', 1.1, { t: '斩' }), M('龙息', .8, { tgt: 'all', t: '火', an: 'breath' }), M('振翅', .7, { tgt: 'all', st: { spddn: 2 }, an: 'roar', w: 2 })], ph: [{ at: .7, s: '龙血滴进岩浆。岩浆，涨了一截。', lava: 1 }, { at: .4, s: '脚下越来越烫。岩浆又涨了一截。奥尔加忽然停了一下。', lava: 2 }] }),
  // 讨伐榜
  h_crow: B({ n: '麦田的影子', m: 'crow', sc: 1.9, hp: 4.6, atk: 1.5, spd: 88, sh: 5, weak: '声雷', acts: 1, mv: [M('万羽', .5, { hits: 4, tgt: 'rand', t: '斩' }), M('遮天', .8, { tgt: 'all', st: { atkdn: 2 } }), M('坠落', 2, { big: 1, w: 2 })] }),
  h_gold: B({ n: '黄金卫士', m: 'goldarmor', hp: 4.8, atk: 1.35, spd: 44, sh: 8, weak: '雷砸', mv: [M('金锤', 1.3, { t: '砸' }), M('王命', 0, { tgt: 'self', st: { defup: 2, atkup: 2 }, an: 'cast', w: 1 }), M('加冕', 1.6, { tgt: 'all', t: '砸', big: 1, w: 2 })], gold: 6 }),
  h_mud: B({ n: '一整座沼泽', m: 'mud', sc: 1.7, hp: 5, atk: 1.3, spd: 26, sh: 7, weak: '霜火', regen: .035, mv: [M('吞没', 1.3), M('泥潮', .85, { tgt: 'all', st: { spddn: 2 } }), M('下沉', 1.6, { tgt: 'all', big: 1, w: 2 })] }),
  h_beetle: B({ n: '晶后', m: 'beetle', sc: 1.9, hp: 4.6, atk: 1.25, spd: 60, sh: 9, weak: '霜刺', mv: [M('晶刺', .55, { hits: 3, tgt: 'rand', t: '刺' }), M('熔流', .85, { tgt: 'all', t: '火', st: { burn: 2 }, an: 'cast' }), M('孵化', 0, { tgt: 'self', sum: ['beetle'], an: 'cast', w: 1 }), M('晶爆', 1.65, { tgt: 'all', t: '火', big: 1, an: 'cast', w: 2 })] }),
  h_wolf: B({ n: '白冬', m: 'wolf', sc: 1.9, hp: 5.4, atk: 1.4, spd: 84, sh: 8, weak: '火声', mv: [M('连咬', .55, { hits: 3, t: '斩' }), M('冬天来了', .85, { tgt: 'all', t: '霜', st: { spddn: 2 }, an: 'cast' }), M('四千个夜晚', 1.7, { tgt: 'all', t: '霜', big: 1, an: 'cast', w: 2 })] }),
  h_treant: B({ n: '记得一切的树', m: 'treant', sc: 1.55, hp: 5, atk: 1.3, spd: 30, sh: 8, weak: '火斩', regen: .03, mv: [M('重复你说过的话', .8, { tgt: 'all', t: '声', st: { silence: 1 }, an: 'cast' }), M('根', 1.25, { t: '刺' }), M('年轮', 1.6, { tgt: 'all', big: 1, w: 2 })] }),
});
/** 敌人组合：名字 → 若干种站位，随机一种 */
export const GROUPS = {
  w1: [['scarecrow', 'crow'], ['scarecrow', 'scarecrow']], w2: [['crow', 'crow'], ['crow', 'boar']], w3: [['boar', 'scarecrow'], ['boar', 'crow']],
  c1: [['armor', 'candle', 'armor'], ['armor', 'gargoyle']], c2: [['gargoyle', 'gargoyle', 'candle'], ['candle', 'candle', 'armor']], c3: [['armor', 'gargoyle', 'candle']],
  f1: [['angler', 'angler', 'bell'], ['angler', 'mud']], f2: [['mud', 'bell'], ['bell', 'angler', 'bell']], f3: [['mud', 'angler', 'bell'], ['mud', 'mud']],
  m1: [['beetle', 'beetle', 'wisp'], ['beetle', 'cart']], m2: [['cart', 'wisp', 'wisp'], ['cart', 'beetle', 'beetle']], m3: [['wisp', 'beetle', 'cart'], ['cart', 'cart']],
  s1: [['wolf', 'wolf', 'wolf'], ['wolf', 'icecrow', 'wolf']], s2: [['icearmor', 'icecrow'], ['icearmor', 'wolf', 'wolf']], s3: [['icearmor', 'icearmor', 'icecrow'], ['icearmor', 'icecrow', 'wolf']],
  r1: [['scale', 'boar', 'scale'], ['ash', 'scale']], r2: [['ash', 'ash', 'scale'], ['croc', 'scale']],
  v1: [['croc', 'scale', 'scale'], ['croc', 'ash']], v2: [['ash', 'ash', 'scale'], ['ash', 'croc', 'ash']], v3: [['croc', 'croc'], ['scale', 'croc', 'ash']],
  t1: [['treant', 'crow', 'crow'], ['treant', 'wisp']], t2: [['treant', 'wisp', 'crow'], ['wisp', 'wisp', 'crow']], p1: [['crab', 'crab'], ['crab', 'angler', 'crab']], p2: [['angler', 'crab', 'angler'], ['mimic']], mim: [['mimic']],
  strawking: [['strawking']], funeral: [['funeral']], bigbell: [['bigbell']], colossus: [['colossus']], hector: [['hector']], hunters: [['hunter', 'hunter', 'hunter']], dragon: [['dragon']], dragon0: [['dragon0']],
  h_crow: [['h_crow']], h_gold: [['h_gold']], h_mud: [['h_mud']], h_beetle: [['h_beetle']], h_wolf: [['h_wolf']], h_treant: [['h_treant']],
};
// 等级 → 小怪基准 [血, 攻, 防]（由 tools/sim.mjs 校准）
export const TB = [[1, 72, 36, 9], [3, 105, 50, 13], [6, 290, 86, 20], [9, 500, 118, 27], [12, 880, 152, 34], [15, 1450, 208, 41], [18, 2050, 270, 48], [22, 2700, 330, 57]];
export function foeBase(lv) { let i = 0; while (i < TB.length - 2 && lv > TB[i + 1][0]) i++; const a = TB[i], b = TB[i + 1], t = (lv - a[0]) / (b[0] - a[0]); return { hp: a[1] + (b[1] - a[1]) * t, atk: a[2] + (b[2] - a[2]) * t, def: a[3] + (b[3] - a[3]) * t }; }
export const foeExp = lv => Math.round(9 + lv * 7.5), foeGold = lv => Math.round(8 + lv * 5);
