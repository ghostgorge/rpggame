// 招式表。t 类型：斩 刺 砸 火 霜 雷 声；p 倍率；hits 段数；tgt 目标：one all rand ally party self dead
export const TYPES = ['斩', '刺', '砸', '火', '霜', '雷', '声'];
export const TCOL = { 斩: '#e8edf5', 刺: '#ffe08a', 砸: '#e0a068', 火: '#ff8a40', 霜: '#8adcff', 雷: '#d8a0ff', 声: '#ff9ac8' };
export const SK = {
  // 加雷特：没有剑，用盾
  g_bash: { n: '盾击', sp: 4, t: '砸', p: 1.4, tgt: 'one', an: 'bash', d: '用盾牌狠狠撞上去。' },
  g_cover: { n: '到我身后', sp: 5, tgt: 'self', st: { taunt: 2, defup: 2 }, an: 'guard', d: '两回合内，单体攻击都由他挨，并且减伤。' },
  g_charge: { n: '顶盾冲锋', sp: 9, t: '砸', p: .85, tgt: 'all', an: 'bash', d: '一路撞过去，打中所有敌人。' },
  g_counter: { n: '反击架势', sp: 7, tgt: 'self', st: { counter: 2, taunt: 2 }, an: 'guard', d: '两回合内，被单体攻击时立刻反击。' },
  g_hold: { n: '不许倒下', sp: 12, tgt: 'party', st: { guard: 2 }, an: 'cheer', d: '全队受到的伤害减少四成，持续两回合。' },
  g_breath: { n: '深呼吸', sp: 8, tgt: 'self', heal: 2.4, clean: 1, an: 'cheer', d: '回复自己的体力，并清除坏状态。' },
  g_drop: { n: '陨石盾', sp: 17, t: '砸', p: 2.7, tgt: 'one', st: { defdn: 3 }, an: 'leap', d: '跳起来，整个人砸下去。破防。' },
  // 回响：想起来一段，就会一招
  e_first: { n: '回响·第一剑', sp: 6, t: '斩', p: 1.6, tgt: 'one', an: 'slash', echo: 1, d: '手里没有剑，但手记得。' },
  e_isolde: { n: '回响·三十六式', sp: 11, t: '刺', p: .62, hits: 4, tgt: 'rand', an: 'thrust', echo: 1, d: '队长的枪法。她总说你站得太靠前。' },
  e_olga: { n: '回响·霜墙', sp: 12, t: '霜', p: .95, tgt: 'all', party: { shield: .9 }, an: 'cast', echo: 1, d: '打中所有敌人，并给全队一层护盾。' },
  e_bran: { n: '回响·两短一长', sp: 13, t: '火', p: .7, hits: 3, tgt: 'one', an: 'throw', echo: 1, d: '三声爆炸，在同一个地方。' },
  e_fire: { n: '回响·同一堆篝火', sp: 14, tgt: 'party', heal: 1.7, st: { regen: 3 }, an: 'cheer', echo: 1, d: '全队回复，之后三回合继续回复。' },
  e_song: { n: '回响·有人在唱歌', sp: 12, t: '声', p: 1.05, tgt: 'all', st: { atkdn: 2 }, an: 'cheer', echo: 1, d: '那天山顶上，确实有人在唱歌。' },
  e_heart: { n: '剑心犹在', sp: 24, t: '斩', p: 4.2, tgt: 'one', an: 'smash', echo: 1, d: '剑不在手里。剑一直都在。' },
  // 皮普：声音与鼓舞
  p_jeer: { n: '讽刺小调', sp: 3, t: '声', p: 1.05, tgt: 'one', st: { atkdn: 2 }, an: 'play', d: '唱得对方恼羞成怒，攻击下降。' },
  p_march: { n: '勇气进行曲', sp: 7, tgt: 'party', st: { atkup: 3 }, an: 'play', d: '全队攻击上升，三回合。' },
  p_lull: { n: '炉边小曲', sp: 9, tgt: 'party', heal: 1.15, an: 'play', d: '全队回复体力。' },
  p_flat: { n: '走音', sp: 8, t: '声', p: .8, tgt: 'all', an: 'play', d: '难听到所有敌人都受伤。' },
  p_allegro: { n: '快板', sp: 9, tgt: 'ally', bp: 2, st: { spdup: 3 }, an: 'play', d: '一名同伴立刻得到 2 点蓄力，并且变快。' },
  p_choir: { n: '铁壁合唱', sp: 9, tgt: 'party', st: { defup: 3 }, an: 'play', d: '全队防御上升，三回合。' },
  p_final: { n: '满堂喝彩', sp: 18, t: '声', p: 1.45, tgt: 'all', st: { defdn: 2 }, an: 'play', d: '全力演奏，所有敌人防御下降。' },
  p_fifth: { n: '第五节', sp: 20, tgt: 'party', heal: 2, revive: 1, bp: 1, st: { atkup: 3, regen: 3 }, an: 'play', d: '写完了。全队站起来，再唱一遍。', lock: '还没写完' },
  // 希尔达：长戟
  h_thrust: { n: '突刺', sp: 4, t: '刺', p: 1.5, tgt: 'one', an: 'thrust', d: '又快又准的一枪。' },
  h_sweep: { n: '横扫', sp: 7, t: '斩', p: .85, tgt: 'all', an: 'slash', d: '扫过所有敌人。' },
  h_chain: { n: '连环枪', sp: 9, t: '刺', p: .58, hits: 3, tgt: 'one', an: 'thrust', d: '连刺三下，破壳很快。' },
  h_break: { n: '破军', sp: 9, t: '斩', p: 1.35, tgt: 'one', st: { defdn: 3 }, an: 'smash', d: '劈开护甲，对方防御下降。' },
  h_cry: { n: '莫雷家的战吼', sp: 6, tgt: 'self', bp: 2, st: { atkup: 3 }, an: 'cheer', d: '自己攻击上升，并得到 2 点蓄力。' },
  h_whirl: { n: '旋风戟', sp: 14, t: '斩', p: .62, hits: 2, tgt: 'all', an: 'slash', d: '对所有敌人连扫两圈。' },
  h_37: { n: '第三十七式', sp: 18, t: '刺', p: 3.1, tgt: 'one', an: 'leap', quest: 1, d: '姐姐没教完的那一式。她自己补上了。' },
  // 巴纳比：药剂
  b_fire: { n: '火瓶', sp: 4, t: '火', p: 1.35, tgt: 'one', st: { burn: 3 }, an: 'throw', d: '点着就扔。对方会灼烧。' },
  b_ice: { n: '霜瓶', sp: 4, t: '霜', p: 1.35, tgt: 'one', st: { spddn: 3 }, an: 'throw', d: '冻慢对方的动作。' },
  b_volt: { n: '雷瓶', sp: 5, t: '雷', p: 1.45, tgt: 'one', an: 'throw', d: '摇一摇再扔。' },
  b_soup: { n: '热汤', sp: 5, tgt: 'ally', heal: 2.6, an: 'item', d: '一名同伴回复体力。' },
  b_salt: { n: '醒神盐', sp: 6, tgt: 'ally', heal: .8, clean: 1, st: { regen: 3 }, an: 'item', d: '清除坏状态，并持续回复。' },
  b_pot: { n: '一大锅', sp: 14, tgt: 'party', heal: 1.8, an: 'item', d: '人人有份。' },
  b_back: { n: '回魂酒', sp: 15, tgt: 'dead', revive: .6, an: 'item', d: '让倒下的同伴站起来。' },
  b_tri: { n: '三色爆瓶', sp: 19, t: ['火', '霜', '雷'], p: .68, hits: 3, tgt: 'all', an: 'throw', d: '火、霜、雷，各炸一次。' },
  b_olga: { n: '奥尔加的配方', sp: 18, t: '霜', p: 1.5, tgt: 'all', party: { shield: 1.2 }, an: 'cast', quest: 1, d: '最后一页写着：给总是忘记吃饭的人。' },
  // 葛蕾塔：铁锤
  r_heavy: { n: '重锤', sp: 5, t: '砸', p: 1.7, tgt: 'one', an: 'smash', d: '一锤下去。' },
  r_spark: { n: '炉火星子', sp: 8, t: '火', p: .95, tgt: 'all', an: 'slash', d: '火星溅到所有敌人身上。' },
  r_flat: { n: '敲平', sp: 9, t: '砸', p: 1.05, tgt: 'one', sh: 2, an: 'smash', d: '额外敲掉 2 层外壳。' },
  r_temper: { n: '淬火', sp: 8, tgt: 'ally', st: { atkup: 4 }, bp: 1, an: 'work', d: '一名同伴攻击上升，并得到 1 点蓄力。' },
  r_mend: { n: '补甲', sp: 8, tgt: 'ally', shield: 2.6, an: 'work', d: '给一名同伴一层护盾。' },
  r_quake: { n: '砸地', sp: 15, t: '砸', p: 1.05, tgt: 'all', st: { spddn: 3 }, an: 'smash', d: '震得所有敌人站不稳。' },
  r_bran: { n: '布兰的雷管', sp: 19, t: '火', p: .85, hits: 4, tgt: 'rand', an: 'throw', quest: 1, d: '两短，一长。还有一声，是她自己加的。' },
  // 赫克托（只在行军路线）
  x_judge: { n: '裁决', sp: 5, t: '斩', p: 1.6, tgt: 'one', an: 'slash', d: '军中标准的一刀。' },
  x_bolt: { n: '猎龙弩', sp: 6, t: '刺', p: 1.5, tgt: 'one', an: 'throw', d: '给龙准备的箭。' },
  x_order: { n: '军令', sp: 8, tgt: 'party', st: { atkup: 3, defup: 3 }, an: 'cheer', d: '全队攻防上升。' },
  x_flag: { n: '烈焰旗', sp: 11, t: '火', p: 1.05, tgt: 'all', an: 'slash', d: '烧过整片战线。' },
  x_exec: { n: '处决', sp: 16, t: '斩', p: 2.3, tgt: 'one', vsbreak: 1.4, an: 'smash', d: '对破绽中的敌人伤害更高。' },
};
export const LEARN = {
  garrett: [[1, 'g_bash'], [1, 'g_cover'], [4, 'g_charge'], [6, 'g_counter'], [9, 'g_hold'], [12, 'g_breath'], [15, 'g_drop']],
  pip: [[1, 'p_jeer'], [1, 'p_march'], [3, 'p_lull'], [5, 'p_flat'], [8, 'p_allegro'], [11, 'p_choir'], [15, 'p_final'], [1, 'p_fifth']],
  hilda: [[1, 'h_thrust'], [1, 'h_sweep'], [5, 'h_chain'], [7, 'h_break'], [10, 'h_cry'], [13, 'h_whirl']],
  barnaby: [[1, 'b_fire'], [1, 'b_ice'], [1, 'b_soup'], [1, 'b_volt'], [10, 'b_salt'], [12, 'b_pot'], [11, 'b_back'], [15, 'b_tri']],
  greta: [[1, 'r_heavy'], [1, 'r_spark'], [1, 'r_flat'], [12, 'r_temper'], [13, 'r_mend'], [15, 'r_quake']],
  hector: [[1, 'x_judge'], [1, 'x_bolt'], [1, 'x_order'], [1, 'x_flag'], [15, 'x_exec']],
  isolde: [[1, 'h_thrust'], [1, 'h_sweep'], [1, 'h_chain'], [1, 'h_break'], [1, 'h_whirl']], olga: [[1, 'b_ice'], [1, 'e_olga'], [1, 'b_soup'], [1, 'b_pot']], bran: [[1, 'b_fire'], [1, 'r_heavy'], [1, 'e_bran'], [1, 'r_quake']], olof: [[1, 'g_cover'], [1, 'e_first'], [1, 'g_hold'], [1, 'g_drop']],
};
export const HERO = {
  garrett: { n: '加雷特', hp: 1.2, sp: 1, atk: .92, def: 1.25, spd: 48, t: '砸', an: 'bash', role: '护卫' },
  pip: { n: '皮普', hp: .92, sp: 1.25, atk: .95, def: .9, spd: 60, t: '声', an: 'play', role: '诗人' },
  hilda: { n: '希尔达', hp: 1.02, sp: .95, atk: 1.15, def: 1, spd: 55, t: '斩', an: 'slash', role: '戟手' },
  barnaby: { n: '巴纳比', hp: 1, sp: 1.35, atk: 1.02, def: .88, spd: 45, t: '砸', an: 'throw', role: '药剂师' },
  greta: { n: '葛蕾塔', hp: 1.18, sp: .9, atk: 1.2, def: 1.12, spd: 38, t: '砸', an: 'smash', role: '铁匠' },
  hector: { n: '赫克托', hp: 1.15, sp: 1, atk: 1.16, def: 1.12, spd: 52, t: '斩', an: 'slash', role: '猎龙队长' },
  isolde: { n: '伊索德', hp: 1.1, sp: 1.2, atk: 1.2, def: 1.05, spd: 58, t: '斩', an: 'slash', role: '骑士队长' }, olga: { n: '奥尔加', hp: .95, sp: 1.5, atk: 1.1, def: .9, spd: 47, t: '霜', an: 'cast', role: '霜术师' }, bran: { n: '布兰', hp: 1.1, sp: 1.1, atk: 1.18, def: 1, spd: 44, t: '火', an: 'throw', role: '矿工' }, olof: { n: '加雷特', hp: 1.2, sp: 1.2, atk: 1.1, def: 1.2, spd: 53, t: '斩', an: 'slash', role: '剑士' },
};
export const base = lv => ({ hp: 130 + 26 * (lv - 1), sp: 30 + 3 * (lv - 1), atk: 26 + 4 * (lv - 1), def: 12 + 2.2 * (lv - 1) });
export const LVMAX = 24, need = lv => Math.round(24 * lv ** 1.55 + 16 * lv); // 升到下一级要的经验
export const STN = { atkup: ['攻击上升', '攻↑', 1], atkdn: ['攻击下降', '攻↓', 0], defup: ['防御上升', '防↑', 1], defdn: ['防御下降', '防↓', 0], spdup: ['速度上升', '速↑', 1], spddn: ['速度下降', '速↓', 0], burn: ['灼烧', '灼', 0], poison: ['中毒', '毒', 0], regen: ['持续回复', '愈', 1], taunt: ['吸引攻击', '挡', 1], counter: ['反击', '反', 1], guard: ['减伤', '护', 1], sleep: ['昏睡', '眠', 0], silence: ['失声', '默', 0] };
