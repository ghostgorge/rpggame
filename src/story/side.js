// 支线、同伴线、讨伐榜、营火夜谈
export const SIDE = {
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
|你又伸手。它叹了口气，让你抱了。`); g.give('q_cat'); g.quest('cat', 3); } }],
  },
};
