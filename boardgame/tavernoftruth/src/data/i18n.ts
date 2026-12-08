import type { BanterEvent, Faction, Keyword, Lang } from '../types';

export const FACTION_LABELS: Record<Faction, Record<Lang, string>> = {
  Mathematics: { en: 'Mathematics', zh: '数学' },
  Chemistry: { en: 'Chemistry', zh: '化学' },
  Biology: { en: 'Biology', zh: '生物' },
  Economics: { en: 'Economics', zh: '经济学' },
  Physics: { en: 'Physics', zh: '物理' },
  Philosophy: { en: 'Philosophy', zh: '哲学' },
};

export interface KeywordMeta {
  symbol: string;
  color: string;
  name: Record<Lang, string>;
  desc: Record<Lang, string>;
}

export const KEYWORD_META: Record<Keyword, KeywordMeta> = {
  absolute: {
    symbol: '|x|',
    color: '#38BDF8',
    name: { en: 'Absolute', zh: '绝对值护盾' },
    desc: {
      en: 'Negates the first instance of damage taken, then breaks.',
      zh: '抵消首次受到的伤害，随后护盾破碎。',
    },
  },
  annihilator: {
    symbol: '×0',
    color: '#34D399',
    name: { en: 'Annihilator', zh: '湮灭算符' },
    desc: {
      en: 'Any damage > 0 dealt to a minion destroys it instantly.',
      zh: '对随从造成大于 0 的伤害时直接将其消灭。',
    },
  },
  second_derivative: {
    symbol: "f''",
    color: '#C084FC',
    name: { en: '2nd Derivative', zh: '二阶导数' },
    desc: {
      en: 'Attacks twice per turn if it survives the first strike.',
      zh: '若首次攻击后存活，本轮可再攻击一次。',
    },
  },
  attractor: {
    symbol: '◎',
    color: '#FBBF24',
    name: { en: 'Attractor', zh: '吸引子' },
    desc: {
      en: 'Enemies must target units with Attractor first.',
      zh: '敌方单位必须优先攻击具有吸引子的目标。',
    },
  },
  recursion: {
    symbol: '↻',
    color: '#F59E0B',
    name: { en: 'Recursion', zh: '递归复生' },
    desc: {
      en: 'First time this dies in combat, resummon it with 1 HP (without Recursion).',
      zh: '战斗中首次阵亡时以 1 点生命值复活（失去递归复生）。',
    },
  },
  convolution: {
    symbol: '∗',
    color: '#A855F7',
    name: { en: 'Convolution', zh: '卷积顺劈' },
    desc: {
      en: 'Deals full attack damage to target AND its immediate left/right neighbors.',
      zh: '同时对目标及其左右相邻单位造成全额攻击伤害。',
    },
  },
  battlecry: {
    symbol: '⚡',
    color: '#FACC15',
    name: { en: 'Battlecry', zh: '战吼' },
    desc: {
      en: 'Triggers when played from hand onto the board.',
      zh: '从手牌置入战场时立即触发。',
    },
  },
  deathrattle: {
    symbol: '💀',
    color: '#94A3B8',
    name: { en: 'Deathrattle', zh: '亡语' },
    desc: {
      en: 'Triggers when this unit dies during combat.',
      zh: '在战斗中阵亡时触发效果。',
    },
  },
};

export const UI_TEXT: Record<string, Record<Lang, string>> = {
  titleMain: { en: 'Tavern of Truths', zh: '真理酒馆' },
  titleSub: {
    en: 'An Academic Auto-Battler of Minds, Theorems & Operators',
    zh: '群星闪耀的科学哲学自走棋 · 定理三连与算符博弈',
  },
  startBtn: { en: 'Enter the Tavern', zh: '推开酒馆大门 · Start' },
  playAgainBtn: { en: 'New Symposium', zh: '再开一局研讨会' },
  round: { en: 'Round', zh: '回合' },
  tier: { en: 'Tier', zh: '学术等级' },
  compute: { en: 'Compute', zh: '算力' },
  reputation: { en: 'Reputation', zh: '学术声望' },
  you: { en: 'You', zh: '你的席位' },
  rival: { en: 'Peer Reviewer', zh: '审稿人 AI' },
  shopLabel: { en: 'Tavern Draft (Buy: 3)', zh: '酒馆招募区（购买：3 算力）' },
  enemyBoardLabel: { en: 'Opponent Thesis Board', zh: '对手阵容' },
  playerBoardLabel: {
    en: 'Your Thesis Board (Drag to Reorder)',
    zh: '你的战场（最多 6 人，直接拖拽调整站位）',
  },
  handLabel: { en: 'Manuscript Hand', zh: '手牌区' },
  reroll: { en: 'Reroll (1)', zh: '刷新 (1)' },
  freeze: { en: 'Freeze (0)', zh: '冻结 (0)' },
  unfreeze: { en: 'Unfreeze', zh: '解冻' },
  upgrade: { en: 'Upgrade', zh: '升级酒馆' },
  maxTier: { en: 'Max Tier', zh: '已满级' },
  fight: { en: 'Debate!', zh: '开始论战！' },
  inCombat: { en: 'Debating...', zh: '激辩中...' },
  sellZone: { en: 'Sell (+1)', zh: '出售 (+1 算力)' },
  sellSelected: { en: 'Sell (+1)', zh: '出售选中 (+1)' },
  moveLeft: { en: '← Move', zh: '← 左移' },
  moveRight: { en: 'Move →', zh: '右移 →' },
  playSelected: { en: 'Deploy', zh: '上场' },
  cancelSelect: { en: 'Cancel', zh: '取消' },
  goldenTag: { en: 'GOLDEN', zh: '金色定理' },
  spellTag: { en: 'OPERATOR · 0', zh: '算符 · 0 费' },
  discoveryMinionTitle: {
    en: 'Step 1/2 · Discover a Higher-Tier Scholar!',
    zh: '步骤 1/2 · 发现一位高阶学者！',
  },
  discoveryMinionSub: {
    en: 'Golden Theorem bonus! Pick 1 of 3 higher-tier scholars to add to your hand.',
    zh: '金色三连奖励！从以下 3 位更高阶学者中任选 1 位加入手牌，助你构筑强力 Combo。',
  },
  discoveryTitle: {
    en: 'Step 2/2 · Discover an Operator Spell',
    zh: '步骤 2/2 · 发现一张算符法术',
  },
  discoverySub: {
    en: 'Choose 1 of 3 zero-cost Operator Spells to add to your hand, then cast it on any friendly scholar.',
    zh: '从以下 3 张 0 费算符中选择 1 张加入手牌，拖放或点击施加到友方学者身上永久生效。',
  },
  managerName: { en: 'Tavern Manager', zh: '酒馆经理 · 莱布' },
  guideBtn: { en: '📖 Guide', zh: '📖 说明书' },
  guideTitle: { en: 'Tavern of Truths · User Manual & Strategy', zh: '真理酒馆 · 使用说明书与进阶攻略' },
  guideTabBasics: { en: 'Core Loop', zh: '基础玩法' },
  guideTabStrategy: { en: 'Tiers & Mentors', zh: '等级与导师' },
  guideTabCombos: { en: 'Triples & Combos', zh: '三连与 Combo' },
  guideTabFeatures: { en: 'Tools & UI', zh: '功能与设置' },
  guideTabKeywords: { en: 'Keywords', zh: '关键词图鉴' },
  closeBtn: { en: 'Close', zh: '关闭' },
  musicOn: { en: '🎵 Music', zh: '🎵 背景音乐' },
  musicOff: { en: '🔇 Music', zh: '🔇 背景音乐' },
  voiceOn: { en: '🗣 Voice', zh: '🗣 酒保语音' },
  voiceOff: { en: '🔇 Voice', zh: '🔇 酒保语音' },
  musicHintOn: { en: 'Mute Tavern Music', zh: '静音背景音乐' },
  musicHintOff: { en: 'Unmute Tavern Music', zh: '开启背景音乐' },
  voiceHintOn: { en: 'Mute Bartender Voice', zh: '静音酒保语音' },
  voiceHintOff: { en: 'Unmute Bartender Voice', zh: '开启酒保语音' },
  mentorSelectTitle: { en: 'Choose Your Academic Mentor', zh: '选择你的学术导师' },
  mentorSelectSub: {
    en: 'Pick 1 of 3 legendary thinkers to guide your symposium with a unique Active or Passive skill.',
    zh: '从以下 3 位先贤中选择 1 位作为本局导师，携带专属主动或被动技能出战。',
  },
  mentorActiveTag: { en: 'ACTIVE', zh: '主动技能' },
  mentorPassiveTag: { en: 'PASSIVE', zh: '被动光环' },
  mentorUsed: { en: 'Used', zh: '已使用' },
  mentorFree: { en: 'Free', zh: '免费' },
  mentorTargetHint: {
    en: 'Tap a friendly scholar to cast Mentor Skill!',
    zh: '点击任意友方学者释放导师技能！',
  },
  mentorNoTargets: {
    en: 'Deploy a friendly scholar first!',
    zh: '请先上场至少一位友方学者！',
  },
  mentorTempShield: {
    en: 'Next Combat Shield',
    zh: '下战圣盾',
  },
  theme_chalkboard: { en: 'Chalkboard Study', zh: '复古黑板' },
  theme_observatory: { en: 'Starlight Observatory', zh: '星象观星台' },
  theme_alchemist_oak: { en: "Alchemist's Oak", zh: '炼金橡木桌' },
  theme_botanical: { en: 'Botanical Conservatory', zh: '植物温室桌' },
  themeSwitchHint: { en: 'Switch Table Theme', zh: '切换酒馆桌布主题' },
  bgModeDark: { en: '🌙 Dark', zh: '🌙 深色' },
  bgModeBeige: { en: '☀ Beige', zh: '☀ 米色' },
  bgModeSwitchHint: { en: 'Toggle Background: Warm Beige / Dark', zh: '切换背景色：米色 / 深色' },
  bgModeSwitchedDark: { en: 'Background: Dark Mode', zh: '背景色：深色模式' },
  bgModeSwitchedBeige: { en: 'Background: Warm Beige', zh: '背景色：暖米色模式' },
  blockedText: { en: 'Broken!', zh: '护盾破碎!' },
  lethalText: { en: 'Lethal!', zh: '湮灭致死!' },
  rebornText: { en: '↻ REBORN', zh: '↻ 复生!' },
  cleaveBanner: { en: 'Convolution Cleave!', zh: '卷积顺劈!' },
  victoryTitle: { en: 'Tenure Achieved!', zh: '真理桂冠 · 胜出！' },
  defeatTitle: { en: 'Paper Rejected!', zh: '论文被拒 · 败北' },
  victoryByHp: {
    en: 'You dismantled the Peer Reviewer’s thesis and claimed the Tavern crown!',
    zh: '你彻底驳倒了审稿人 AI 的全部论点，荣登真理酒馆首席！',
  },
  victoryByRounds: {
    en: 'You survived all 10 Rounds of rigorous academic combat!',
    zh: '你成功挺过 10 轮严苛的学术激辩，赢得终身教席！',
  },
  defeatByHp: {
    en: 'Your Academic Reputation fell to zero. Revise and resubmit!',
    zh: '你的学术声望归零。整理思路，修改重投吧！',
  },
  statRounds: { en: 'Rounds', zh: '坚持回合' },
  statWins: { en: 'Debates Won', zh: '胜场数' },
  statTriples: { en: 'Golden Theorems', zh: '三连金色定理' },
  statFinalHp: { en: 'Reputation Left', zh: '剩余声望' },
  buyHint: { en: 'Click or drag to buy (3 Compute)', zh: '点击或拖拽购买（3 算力）' },
  emptySlot: { en: 'Drop / Tap', zh: '拖入 / 点击' },
  selectTargetHint: { en: 'Tap a friendly unit to apply Operator!', zh: '点击任意友方单位以施加算符！' },
  tripleBanner: { en: 'THEOREM UPGRADE! GOLDEN!', zh: '三连升华！金色定理诞生！' },
  startOfCombat: { en: 'Start of Combat!', zh: '战斗开始阶段！' },
  roundWinBanner: { en: 'Debate Won! Dealt', zh: '论战胜利！造成伤害' },
  roundLossBanner: { en: 'Debate Lost! Took', zh: '论战失利！受到伤害' },
  roundTieBanner: { en: 'Stalemate! 0 Damage', zh: '学术僵局！双方 0 伤害' },
  notEnoughCompute: { en: 'Not enough Compute!', zh: '算力不足！' },
  handFull: { en: 'Hand is full (max 8)!', zh: '手牌已满（最多 8 张）！' },
  boardFull: { en: 'Board is full (max 6)!', zh: '战场已满（最多 6 人）！' },
  speedLabel: { en: 'Speed', zh: '倍速' },
  mobileMenuOpen: { en: '⚙ More', zh: '⚙ 更多' },
  mobileMenuClose: { en: '✕ Hide', zh: '✕ 收起' },
  mobileDrawerTitle: { en: 'Tavern Controls & Tips', zh: '酒馆工具与提示' },
  landscapeBtn: { en: '📱 Landscape', zh: '📱 横屏游玩' },
  landscapeExitBtn: { en: '📱 Exit Full', zh: '📱 退出横屏' },
  landscapeHint: { en: 'Switch to fullscreen landscape mode', zh: '切换全屏横屏游玩' },
  landscapeLocked: { en: 'Landscape fullscreen active!', zh: '已开启横屏全屏模式！' },
  landscapeFallback: {
    en: 'Rotate your phone sideways for landscape play!',
    zh: '请关闭竖屏锁定并将手机横置，即可横屏游玩！',
  },
  sellQuickBtn: { en: 'Sell +1', zh: '出售 +1' },
  historyBtn: { en: '📜 History', zh: '📜 战报' },
  historyTitle: {
    en: 'Battle History & Opponent Memory',
    zh: '战斗历史与对手阵容记忆',
  },
  historyTabLog: { en: '⚔ Battle Log', zh: '⚔ 谁打了谁' },
  historyTabOpponent: { en: '👁 Opponent Memory', zh: '👁 对手阵容记忆' },
  historyEmpty: {
    en: 'No debates recorded yet. Start a Debate to log every attack and memorize opponent lineups.',
    zh: '尚未进行过论战。点击「开始论战」后，这里将记录每回合的详细攻防日志与对手阵容记忆。',
  },
  historyInProgress: { en: 'In Progress', zh: '激辩中' },
  historyWin: { en: 'Victory', zh: '胜利' },
  historyLoss: { en: 'Defeat', zh: '失利' },
  historyTie: { en: 'Tie', zh: '平局' },
  historyPlayerSide: { en: 'You', zh: '我方' },
  historyEnemySide: { en: 'Rival', zh: '敌方' },
  historyLastOpponent: { en: 'Opponent Lineup This Round', zh: '本轮对手阵容' },
  historyYourLineup: { en: 'Your Lineup This Round', zh: '本轮我方阵容' },
  historyOpponentNote: {
    en: 'The Peer Reviewer drafts a fresh lineup each round. Review their past boards here to track scaling and keywords.',
    zh: '审稿人 AI 每回合都会重新组建阵容，这里为你保存了每一回合对手的完整出战名单与属性。',
  },
  historyNoEventsYet: {
    en: 'Waiting for the first strike...',
    zh: '等待首次出手……',
  },
  historyEmptyLineup: {
    en: 'No scholars fielded.',
    zh: '未派出学者。',
  },
  historyViewBtn: { en: '📜 Battle History', zh: '📜 查看战报历史' },
  statsBtn: { en: '📊 Stats', zh: '📊 战绩' },
  statsTitle: { en: 'Career Stats & Analytics', zh: '生涯战绩与数据统计' },
  statsGamesPlayed: { en: 'Games Played', zh: '完成局数' },
  statsWinRate: { en: 'Wins & Win Rate', zh: '胜场 / 胜率' },
  statsTotalDamage: { en: 'Total Damage Dealt', zh: '累计造成伤害' },
  statsMaxRoundDamage: { en: 'Best Single-Round Dmg', zh: '单回合最高伤害' },
  statsTriples: { en: 'Golden Theorems', zh: '三连金色定理' },
  statsHighestRound: { en: 'Highest Round Reached', zh: '最高抵达回合' },
  statsFavMentors: { en: 'Favorite Mentors', zh: '最常用导师' },
  statsFavCards: { en: 'Favorite Scholars', zh: '最常用学者卡牌' },
  statsNoMentorsYet: {
    en: 'No mentors selected yet. Start a symposium to record your favorites!',
    zh: '尚未选择过导师。开一局研讨会即可记录你的常用导师！',
  },
  statsNoCardsYet: {
    en: 'No scholars recruited yet. Draft cards in the tavern to track your favorites!',
    zh: '尚未招募过学者。在酒馆中购买或发现学者即可统计最爱卡牌！',
  },
  statsTimesUnit: { en: 'picks', zh: '次' },
  statsResetBtn: { en: '🗑 Reset Stats', zh: '🗑 重置战绩' },
  statsResetConfirm: { en: 'Confirm Reset?', zh: '确认清空所有战绩？' },
  statsResetYes: { en: 'Yes, Reset', zh: '确认重置' },
  statsResetDone: { en: 'Career stats have been reset.', zh: '生涯战绩已重置。' },
  statsStorageNote: {
    en: 'Saved automatically to local storage across sessions.',
    zh: '数据已自动保存至本地存储（Local Storage），刷新或下次游玩自动保留。',
  },
  rulesSummary: {
    en: 'Buy (3) • Sell (+1) • Reroll (1) • Compute resets every round • 3 Copies = Golden + Higher-Tier Scholar + Operator Spell',
    zh: '购买 3 算力 · 出售 +1 · 刷新 1 · 算力每回合重置 · 三张相同合金色并发现高阶学者 + 算符',
  },
};

export function t(key: string, lang: Lang): string {
  return UI_TEXT[key]?.[lang] ?? key;
}

export const BANTER_LINES: Record<BanterEvent, Record<Lang, string[]>> = {
  start: {
    zh: [
      '欢迎光临真理酒馆！今天谁的理论能活着走出这扇门？',
      '粉笔擦好了，算力管够——请开始你的学术军备竞赛！',
      '本店不收金币，只收硬核算力。顺便一提，牛顿刚才又在砸苹果了。',
    ],
    en: [
      'Welcome to the Tavern of Truths! Whose thesis survives tonight?',
      'Chalk is fresh, Compute is poured—let the academic arms race begin!',
      'No gold coins here, only pure Compute. Careful, Newton is throwing apples again.',
    ],
  },
  buy: {
    zh: [
      '好眼光！这位学者经费花得物超所值。',
      '签字画押！他保证绝不抄袭隔壁桌的公式。',
      '又招来一位大咖，酒馆的智商均值瞬间拉高了两个标准差！',
      '成交！希望他和旁边那位哲学家不会在板凳上吵起来。',
    ],
    en: [
      'Sharp recruitment! Grant money well spent.',
      'Signed and peer-reviewed! No plagiarism guaranteed.',
      'Another luminary joins your bench—our room IQ just jumped two sigmas!',
      'Sold! Just keep the physicists away from the philosophers’ drinks.',
    ],
  },
  sell: {
    zh: [
      '经费削减，挥泪裁员！+1 算力拿好不谢。',
      '“感谢您的贡献，但您的研究方向与本酒馆不符。”',
      '把大师换成了 1 点算力……资本主义的铁拳连亚当·斯密都看呆了。',
    ],
    en: [
      'Budget cuts! One shiny Compute refunded, no hard feelings.',
      '"Thank you for your submission, unfortunately we cannot tenure you today."',
      'Sold a genius for 1 Compute—even Adam Smith is impressed by that liquidity.',
    ],
  },
  reroll: {
    zh: [
      '换一批！这届样本的显著性不够高，再抽一次！',
      '刷新酒馆——凯恩斯在角落里高兴得直搓手！',
      '1 点算力买个重新洗牌的机会，统计学家管这叫“蒙特卡洛赌博”。',
    ],
    en: [
      'Fresh batch! Those samples weren’t statistically significant anyway.',
      'Rerolling the draft—look at Keynes rubbing his hands in the corner!',
      '1 Compute for another draw. Statisticians call this Monte Carlo optimism.',
    ],
  },
  freeze: {
    zh: [
      '零下 273.15 度保鲜！下回合原样端上来。',
      '已冻结酒馆货架！放心，没人敢偷吃你的定理。',
    ],
    en: [
      'Chilled to absolute zero! Your draft will wait right here.',
      'Shelf frozen! Nobody touches your favorite scholars till next round.',
    ],
  },
  upgrade: {
    zh: [
      '学术等级飙升！更高阶的大佬正在推门而入！',
      '酒馆扩建成功！现在黑板更大，粉笔更贵，理论更狂野！',
      '恭喜晋升！你的咖啡机终于升级成意式浓缩了。',
    ],
    en: [
      'Academic Tier upgraded! Heavyweight thinkers are walking through the door!',
      'Tavern expanded! Bigger chalkboards, bolder hypotheses!',
      'Promotion granted! More shop slots and dangerously smarter recruits.',
    ],
  },
  triple: {
    zh: [
      '三连升华！三个臭皮匠顶个金色大定理，快上场发现算符！',
      '金色传说！同款学者凑齐三位，直接发表《自然》封面论文！',
      '欧ureka！三合一定理诞生，记得把金色大佬放上场拿算符！',
    ],
    en: [
      'Triple Merge! Three minds fuse into a Golden Theorem—deploy it to discover an Operator!',
      'Pure academic gold! That paper is going straight to the front cover!',
      'Eureka! A Golden scholar is born—drop them on board for an Operator Spell!',
    ],
  },
  spell: {
    zh: [
      '算符施加成功！数学的暴力美学就是这么不讲道理。',
      '优雅！一道算符下去，对手的防御方程直接无解。',
      '完美的公式改造！这下审稿人要头疼一整晚了。',
    ],
    en: [
      'Operator applied! Nothing beats the sheer elegance of pure math.',
      'Sublime transformation! Good luck to your rival solving that equation.',
      'Clean derivation! The Peer Reviewer is going to lose sleep over this.',
    ],
  },
  combatStart: {
    zh: [
      '学术答辩正式开始！双方请亮出你们的论据（和拳头）！',
      '黑板已经擦净，灯光就位——真理越辩越痛！',
      '开战！记住，场上的损伤都是沙盘推演，打完原样还你！',
    ],
    en: [
      'Let the symposium brawl begin! Present your proofs—with force!',
      'Chalk dust flying! Truth hurts, especially at 2x speed!',
      'Debate starts! Relax, combat is sandboxed—your shop board stays intact!',
    ],
  },
  combatWin: {
    zh: [
      '漂亮！对手的假说被你锤得稀碎！',
      '完美证毕（Q.E.D.）！给审稿人上一课！',
      '赢得干脆利落，这杯真理佳酿算我请客！',
    ],
    en: [
      'Brilliant! Their hypothesis just shattered on impact!',
      'Q.E.D.! That peer review went overwhelmingly in your favor!',
      'Clean sweep! Next round of espresso is on the house!',
    ],
  },
  combatLoss: {
    zh: [
      '哎呀，论据略显单薄……别慌，调整站位下回合找回场子！',
      '声望掉了点血，但这叫“有价值的负面实验结果”！',
      '被反杀啦？没事，科学家最擅长的就是从失败里总结规律。',
    ],
    en: [
      'Ouch, minor peer-review bruising. Adjust your positioning and strike back!',
      'Think of that Reputation loss as a "valuable negative experimental result."',
      'Tough round! Remember, every great breakthrough starts with a failed trial.',
    ],
  },
  combatTie: {
    zh: [
      '势均力敌！双方同时宣布“该问题留作课后习题”。',
      '平局！谁也没掉声望，酒馆和平共处一回合。',
    ],
    en: [
      'A tie! Both sides declare the proof "left as an exercise for the reader."',
      'Stalemate! Zero Reputation lost, maximum tension gained.',
    ],
  },
  idle: {
    zh: [
      '小提示：拖拽战场上的学者可以调整站位，让吸引子顶在前面！',
      '你知道吗？把欧几里得放左侧，金色时能给右边队友套护盾哦。',
      '亚里士多德能让战吼双倍触发——配合孟德尔或高斯简直起飞！',
      '算力每回合都会重置，别忘了花光再点“开始论战”！',
      '凑齐三张同款非金色卡牌，就会自动合成超强金色定理！',
      '爱因斯坦的卷积顺劈打中中间位时，能同时掀翻三个敌人！',
    ],
    en: [
      'Tip: Drag minions on your board to reorder attacks and shield fragile combos!',
      'Psst: Aristotle doubles Battlecries—pair him with Gauss or Mendel for fireworks!',
      'Compute resets every round, so spend wisely before starting the Debate!',
      'Collect 3 identical non-golden copies to fuse a Golden Theorem and discover an Operator!',
      'Positioning matters: Einstein’s Convolution cleaves the target and both neighbors!',
      'Socrates weakens attackers before they strike—put him front and center!',
    ],
  },
  click: {
    zh: [
      '别戳我啦，我的单片眼镜都要震掉了！',
      '想要内幕消息？好吧：多买凯恩斯，多刷新，财富密码！',
      '我只是个谦逊的酒馆经理，顺便拿过三个名誉博士学位。',
      '客官，喝杯灵感浓缩吗？喝完下一抽必出爱因斯坦（概不负责）。',
    ],
    en: [
      'Hey, careful! You’ll knock my monocle right off!',
      'Want insider tips? Hire Keynes, hit Reroll, watch compound growth do magic.',
      'I’m just a humble tavern keeper—with three honorary doctorates.',
      'Care for a shot of Inspiration Espresso? Guaranteed Einstein next roll (not legally binding).',
    ],
  },
  victory: {
    zh: [
      '全场起立鼓掌！真理酒馆的新任传奇诞生了！',
      '无可辩驳的完胜！你的名字将被刻在酒馆黄铜铭牌上！',
    ],
    en: [
      'Standing ovation! A new legend of the Tavern of Truths is crowned!',
      'Irrefutable mastery! Your name belongs on our brass plaque of honor!',
    ],
  },
  defeat: {
    zh: [
      '别灰心，伟大的理论往往要经过几次拒稿才能封神！再来一局？',
      '今天的实验暂告一段落，换套流派我们卷土重来！',
    ],
    en: [
      'Chin up! Even the greatest papers face rejection before changing history. Rematch?',
      'Today’s trial concludes—tweak the variables and run the experiment again!',
    ],
  },
};

export function pickBanter(event: BanterEvent, lang: Lang): string {
  const pool = BANTER_LINES[event]?.[lang] ?? BANTER_LINES.idle[lang];
  return pool[Math.floor(Math.random() * pool.length)];
}
