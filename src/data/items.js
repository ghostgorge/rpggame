// 道具与装备。buy 买价；没有 buy 的只能找到
export const ITEMS = {
  potion: { n: '草药膏', d: '一名同伴回复 150 体力。', k: 'use', tgt: 'ally', hp: 150, buy: 20 },
  hipotion: { n: '热汤罐', d: '一名同伴回复 380 体力。', k: 'use', tgt: 'ally', hp: 380, buy: 70 },
  xpotion: { n: '白鹿圣水', d: '一名同伴体力全满。', k: 'use', tgt: 'ally', hp: 9999, buy: 260 },
  stew: { n: '一锅炖肉', d: '全队回复 260 体力。', k: 'use', tgt: 'party', hp: 260, buy: 160 },
  ether: { n: '薄荷露', d: '一名同伴回复 30 灵力。', k: 'use', tgt: 'ally', sp: 30, buy: 60 },
  salts: { n: '嗅盐', d: '让倒下的同伴站起来，体力一半。', k: 'use', tgt: 'dead', revive: .5, buy: 90 },
  tonic: { n: '清醒剂', d: '清除一名同伴的坏状态。', k: 'use', tgt: 'ally', clean: 1, buy: 25 },
  bp: { n: '战鼓糖', d: '一名同伴得到 2 点蓄力。', k: 'use', tgt: 'ally', bp: 2, buy: 110 },
  o_fire: { n: '爆炎石', d: '用火打所有敌人，削一层外壳。', k: 'use', tgt: 'all', t: '火', pow: 1, buy: 80 }, o_ice: { n: '霜心石', d: '用霜打所有敌人，削一层外壳。', k: 'use', tgt: 'all', t: '霜', pow: 1, buy: 80 }, o_volt: { n: '雷纹石', d: '用雷打所有敌人，削一层外壳。', k: 'use', tgt: 'all', t: '雷', pow: 1, buy: 80 },
  // 武器：加雷特那一栏一直是空的
  w_lute1: { n: '旧鲁特琴', k: 'w', who: 'pip', atk: 4, d: '琴声有点闷。皮普说一直都这样。' }, w_lute2: { n: '白橡琴', k: 'w', who: 'pip', atk: 16, sp: 6, buy: 380, d: '王都琴匠的手艺。' }, w_lute3: { n: '沼银琴', k: 'w', who: 'pip', atk: 30, sp: 12, buy: 900, d: '弦是沉银拉的，雾里也响。' }, w_lute4: { n: '晴空琴', k: 'w', who: 'pip', atk: 46, sp: 20, buy: 2000, d: '第一次弹出干净的声音。' },
  w_hal1: { n: '莫雷家的长戟', k: 'w', who: 'hilda', atk: 6, d: '柄上刻着三十六道细痕。' }, w_hal2: { n: '王都卫戟', k: 'w', who: 'hilda', atk: 20, buy: 420, d: '制式兵器，胜在结实。' }, w_hal3: { n: '断潮戟', k: 'w', who: 'hilda', atk: 36, buy: 1000, d: '沼泽人用它劈开水草和雾。' }, w_hal4: { n: '龙脊戟', k: 'w', who: 'hilda', atk: 54, buy: 2300, d: '铁喉谷最好的一炉钢。' },
  w_bag1: { n: '旧药箱', k: 'w', who: 'barnaby', atk: 24, d: '里面有两个杯子的凹槽。' }, w_bag2: { n: '黄铜药箱', k: 'w', who: 'barnaby', atk: 38, sp: 10, buy: 1000, d: '瓶子再也不会碰碎了。' }, w_bag3: { n: '奥尔加的药箱', k: 'w', who: 'barnaby', atk: 56, sp: 20, buy: 2200, d: '她出门前收拾好的。' },
  w_ham1: { n: '铁砧锤', k: 'w', who: 'greta', atk: 34, d: '敲了三十年。' }, w_ham2: { n: '火晶锤', k: 'w', who: 'greta', atk: 58, buy: 2300, d: '锤头里封着一小块火。' }, w_swd: { n: '猎龙剑', k: 'w', who: 'hector', atk: 50, d: '剑脊上刻着：给所有没回来的人。' },
  // 防具
  a_0: { n: '旅行外套', k: 'a', def: 2, hp: 0, d: '挡风，不挡刀。' }, a_1: { n: '皮甲', k: 'a', def: 7, hp: 20, buy: 140, d: '磨坊渡的皮匠缝的。' }, a_2: { n: '锁子甲', k: 'a', def: 14, hp: 45, buy: 420, d: '王都的铁环，一共四千个。' }, a_3: { n: '沼皮甲', k: 'a', def: 21, hp: 80, buy: 900, d: '泥巨怪的皮，水泼不进。' }, a_4: { n: '铁喉板甲', k: 'a', def: 29, hp: 120, buy: 1700, d: '矿工说，塌方都压不扁。' }, a_5: { n: '雪岭毛甲', k: 'a', def: 37, hp: 160, buy: 2600, d: '里面还缝着旧军号。' },
  // 饰品
  c_wheat: { n: '麦穗护符', k: 'c', hp: 60, d: '体力 +60。', buy: 300 }, c_ring: { n: '磨坊主的戒指', k: 'c', exp: .15, d: '得到的经验多一成五。' }, c_crypt: { n: '守墓人的钥匙圈', k: 'c', def: 8, taunt: 1, d: '防御 +8，更容易被攻击。' }, c_fen: { n: '雾灯坠子', k: 'c', spd: 10, d: '速度 +10。', buy: 800 }, c_frog: { n: '青铜小铃', k: 'c', bpstart: 1, d: '开战时多 1 点蓄力。' }, c_bell: { n: '没响的铃铛', k: 'c', nosilence: 1, sp: 20, d: '灵力 +20，不会失声。' }, c_mine: { n: '第十七号工牌', k: 'c', atk: 14, d: '攻击 +14。', buy: 1200 }, c_lamp: { n: '安全灯', k: 'c', noburn: 1, def: 10, d: '防御 +10，不会灼烧。' }, c_wolf: { n: '狼牙项链', k: 'c', crit: .12, d: '暴击率 +12%。' }, c_badge: { n: '寒鸦堡的徽章', k: 'c', hp: 200, def: 10, d: '体力 +200，防御 +10。' }, c_scale: { n: '温热的龙鳞', k: 'c', atk: 20, hp: 120, d: '攻击 +20，体力 +120。它一直是暖的。' }, c_star: { n: '五角星石子', k: 'c', time: 1, d: '准时出手的时机更宽。' },
  // 任务物品
  q_letter: { n: '半封信', k: 'q', d: '“如果只有加雷特一个人回来，不要相信他说的话。”下半页被撕掉了。' }, q_letter2: { n: '信的第二页', k: 'q', d: '“……因为那是我们替他编的。”' }, q_cat: { n: '一只不高兴的猫', k: 'q', d: '它不想回家，但它更不想待在井里。' }, q_note1: { n: '奥尔加的笔记·一', k: 'q', d: '火晶不是石头。它像血一样，离开身体就会慢慢凉。' }, q_note2: { n: '奥尔加的笔记·二', k: 'q', d: '每打伤它一次，岩浆就涨一次。它在用自己的身体堵着山。' }, q_note3: { n: '奥尔加的笔记·三', k: 'q', d: '巴纳比又没吃饭。等我回去，先骂他，再给他做饭。' }, q_bill: { n: '布兰的欠条', k: 'q', d: '欠酒馆十二杯，欠工头一双靴子，欠妈妈一句对不起。' }, q_mail: { n: '一叠没寄出的信', k: 'q', d: '收信人都住在已经没有的地方。' }, q_bellrope: { n: '钟绳', k: 'q', d: '泡了很多年水，还是很结实。' }, q_doll: { n: '烧焦一角的布熊', k: 'q', d: '肚子上绣着：给内尔。' }, q_horn: { n: '骑兵的号角', k: 'q', d: '冻住了，吹不响。' }, q_mark1: { n: '枪法刻痕·拓片', k: 'q', d: '第三十五、三十六式。旁边有一行小字：希尔达会笑我。' },
};
export const SHOPS = {
  mill: { n: '磨坊渡杂货铺', list: ['potion', 'tonic', 'salts', 'a_1', 'c_wheat'] }, lower: { n: '白鹿城商行', list: ['potion', 'hipotion', 'ether', 'salts', 'tonic', 'o_fire', 'o_ice', 'o_volt', 'a_2', 'w_lute2', 'w_hal2'] }, reed: { n: '芦桥村船铺', list: ['hipotion', 'ether', 'salts', 'tonic', 'stew', 'bp', 'a_3', 'w_lute3', 'w_hal3', 'w_bag2', 'c_fen'] }, iron: { n: '铁喉镇矿商', list: ['hipotion', 'ether', 'salts', 'tonic', 'stew', 'bp', 'o_fire', 'o_ice', 'o_volt', 'a_4', 'w_lute4', 'w_hal4', 'w_bag3', 'w_ham2', 'c_mine'] }, rook: { n: '雪岭行商', list: ['hipotion', 'xpotion', 'ether', 'salts', 'stew', 'bp', 'a_5', 'c_mine', 'c_fen'] },
};
