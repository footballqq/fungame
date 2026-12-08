(() => {
  // src/data/cards.ts
  var TIER_CONFIG = {
    1: { shopSlots: 3, baseUpgradeCost: 0 },
    2: { shopSlots: 4, baseUpgradeCost: 4 },
    3: { shopSlots: 5, baseUpgradeCost: 6 },
    4: { shopSlots: 5, baseUpgradeCost: 8 }
  };
  var CARD_POOL = [
    {
      id: "euclid",
      name: "Euclid",
      nameZh: "\u6B27\u51E0\u91CC\u5F97",
      faction: "Mathematics",
      color: "#1E3A8A",
      tier: 1,
      atk: 2,
      hp: 3,
      keywords: ["attractor", "absolute"],
      ability: "Attractor, Absolute.",
      abilityZh: "\u5438\u5F15\u5B50\uFF0C\u7EDD\u5BF9\u503C\u62A4\u76FE\u3002",
      goldenAbility: "Attractor, Absolute. Start of Combat: Give the ally to the right Absolute.",
      goldenAbilityZh: "\u5438\u5F15\u5B50\uFF0C\u7EDD\u5BF9\u503C\u62A4\u76FE\u3002\u6218\u6597\u5F00\u59CB\u65F6\uFF1A\u4F7F\u53F3\u4FA7\u53CB\u65B9\u83B7\u5F97\u7EDD\u5BF9\u503C\u62A4\u76FE\u3002",
      svgMotif: "compass_and_triangle"
    },
    {
      id: "lavoisier",
      name: "Lavoisier",
      nameZh: "\u62C9\u74E6\u9521",
      faction: "Chemistry",
      color: "#059669",
      tier: 1,
      atk: 2,
      hp: 3,
      keywords: ["deathrattle"],
      ability: "Deathrattle: Transfer this unit's current ATK to a random living ally.",
      abilityZh: "\u4EA1\u8BED\uFF1A\u5C06\u81EA\u8EAB\u5F53\u524D\u653B\u51FB\u529B\u8F6C\u79FB\u7ED9\u4E00\u4E2A\u968F\u673A\u5B58\u6D3B\u53CB\u65B9\u3002",
      goldenAbility: "Deathrattle: Transfer DOUBLE this unit's current ATK to a random living ally.",
      goldenAbilityZh: "\u4EA1\u8BED\uFF1A\u5C06\u81EA\u8EAB\u5F53\u524D\u653B\u51FB\u529B\u7684\u4E24\u500D\u8F6C\u79FB\u7ED9\u4E00\u4E2A\u968F\u673A\u5B58\u6D3B\u53CB\u65B9\u3002",
      svgMotif: "balance_scale_flask"
    },
    {
      id: "mendel",
      name: "Mendel",
      nameZh: "\u5B5F\u5FB7\u5C14",
      faction: "Biology",
      color: "#D97706",
      tier: 1,
      atk: 1,
      hp: 3,
      keywords: ["battlecry"],
      ability: "Battlecry: Summon a 1/2 Dominant Pea token to the right.",
      abilityZh: "\u6218\u543C\uFF1A\u5728\u53F3\u4FA7\u53EC\u5524\u4E00\u4E2A 1/2 \u7684\u663E\u6027\u8C4C\u8C46\u3002",
      goldenAbility: "Battlecry: Summon two 2/4 Dominant Pea tokens to the right.",
      goldenAbilityZh: "\u6218\u543C\uFF1A\u5728\u53F3\u4FA7\u53EC\u5524\u4E24\u4E2A 2/4 \u7684\u663E\u6027\u8C4C\u8C46\u3002",
      svgMotif: "pea_pod_genetics"
    },
    {
      id: "adam_smith",
      name: "Adam Smith",
      nameZh: "\u4E9A\u5F53\xB7\u65AF\u5BC6",
      faction: "Economics",
      color: "#B45309",
      tier: 1,
      atk: 2,
      hp: 2,
      keywords: ["battlecry"],
      ability: "Battlecry: Gain +1 Compute this turn.",
      abilityZh: "\u6218\u543C\uFF1A\u672C\u56DE\u5408\u83B7\u5F97 +1 \u7B97\u529B\u3002",
      goldenAbility: "Battlecry: Gain +2 Compute this turn.",
      goldenAbilityZh: "\u6218\u543C\uFF1A\u672C\u56DE\u5408\u83B7\u5F97 +2 \u7B97\u529B\u3002",
      svgMotif: "golden_coin_hand"
    },
    {
      id: "newton",
      name: "Newton",
      nameZh: "\u725B\u987F",
      faction: "Physics",
      color: "#7C3AED",
      tier: 2,
      atk: 3,
      hp: 4,
      keywords: ["second_derivative"],
      ability: "2nd Derivative. Whenever this takes damage, deal 2 damage back to the attacker.",
      abilityZh: "\u4E8C\u9636\u5BFC\u6570\u3002\u6BCF\u5F53\u53D7\u5230\u4F24\u5BB3\u65F6\uFF0C\u5411\u653B\u51FB\u8005\u53CD\u5F39 2 \u70B9\u4F24\u5BB3\u3002",
      goldenAbility: "2nd Derivative. Whenever this takes damage, deal 4 damage back to the attacker.",
      goldenAbilityZh: "\u4E8C\u9636\u5BFC\u6570\u3002\u6BCF\u5F53\u53D7\u5230\u4F24\u5BB3\u65F6\uFF0C\u5411\u653B\u51FB\u8005\u53CD\u5F39 4 \u70B9\u4F24\u5BB3\u3002",
      svgMotif: "prism_and_apple"
    },
    {
      id: "curie",
      name: "Marie Curie",
      nameZh: "\u5C45\u91CC\u592B\u4EBA",
      faction: "Chemistry",
      color: "#059669",
      tier: 2,
      atk: 2,
      hp: 2,
      keywords: ["annihilator"],
      ability: "Annihilator. Start of Combat: Deal 1 radiation damage to a random enemy.",
      abilityZh: "\u6E6E\u706D\u7B97\u7B26\u3002\u6218\u6597\u5F00\u59CB\u65F6\uFF1A\u5BF9\u4E00\u4E2A\u968F\u673A\u654C\u4EBA\u9020\u6210 1 \u70B9\u8F90\u5C04\u4F24\u5BB3\u3002",
      goldenAbility: "Annihilator. Start of Combat: Deal 1 radiation damage to a random enemy twice.",
      goldenAbilityZh: "\u6E6E\u706D\u7B97\u7B26\u3002\u6218\u6597\u5F00\u59CB\u65F6\uFF1A\u5BF9\u968F\u673A\u654C\u4EBA\u9020\u6210 1 \u70B9\u8F90\u5C04\u4F24\u5BB3\uFF0C\u89E6\u53D1\u4E24\u6B21\u3002",
      svgMotif: "glowing_radium_vial"
    },
    {
      id: "keynes",
      name: "Keynes",
      nameZh: "\u51EF\u6069\u65AF",
      faction: "Economics",
      color: "#B45309",
      tier: 2,
      atk: 3,
      hp: 3,
      keywords: [],
      ability: "Whenever you Reroll the shop, permanently gain +1/+1.",
      abilityZh: "\u6BCF\u5F53\u4F60\u5237\u65B0\u9152\u9986\u65F6\uFF0C\u6C38\u4E45\u83B7\u5F97 +1/+1\u3002",
      goldenAbility: "Whenever you Reroll the shop, permanently gain +2/+2.",
      goldenAbilityZh: "\u6BCF\u5F53\u4F60\u5237\u65B0\u9152\u9986\u65F6\uFF0C\u6C38\u4E45\u83B7\u5F97 +2/+2\u3002",
      svgMotif: "upward_chart_bar"
    },
    {
      id: "socrates",
      name: "Socrates",
      nameZh: "\u82CF\u683C\u62C9\u5E95",
      faction: "Philosophy",
      color: "#475569",
      tier: 2,
      atk: 1,
      hp: 5,
      keywords: ["attractor"],
      ability: "Attractor. Before an enemy attacks this, reduce that attacker's ATK by 2 (min 1) for this combat.",
      abilityZh: "\u5438\u5F15\u5B50\u3002\u654C\u4EBA\u653B\u51FB\u672C\u5355\u4F4D\u524D\uFF0C\u4F7F\u5176\u672C\u573A\u6218\u6597\u653B\u51FB\u529B\u964D\u4F4E 2 \u70B9\uFF08\u6700\u4F4E\u4E3A 1\uFF09\u3002",
      goldenAbility: "Attractor. Before an enemy attacks this, reduce that attacker's ATK by 4 (min 1) for this combat.",
      goldenAbilityZh: "\u5438\u5F15\u5B50\u3002\u654C\u4EBA\u653B\u51FB\u672C\u5355\u4F4D\u524D\uFF0C\u4F7F\u5176\u672C\u573A\u6218\u6597\u653B\u51FB\u529B\u964D\u4F4E 4 \u70B9\uFF08\u6700\u4F4E\u4E3A 1\uFF09\u3002",
      svgMotif: "greek_column_scroll"
    },
    {
      id: "gauss",
      name: "Gauss",
      nameZh: "\u9AD8\u65AF",
      faction: "Mathematics",
      color: "#1E3A8A",
      tier: 3,
      atk: 4,
      hp: 4,
      keywords: ["battlecry"],
      ability: "Battlecry: For each friendly unit on board, give a random ally +1/+1.",
      abilityZh: "\u6218\u543C\uFF1A\u573A\u4E0A\u6BCF\u6709\u4E00\u4E2A\u53CB\u65B9\u5355\u4F4D\uFF0C\u968F\u673A\u4F7F\u4E00\u4E2A\u53CB\u65B9\u83B7\u5F97 +1/+1\u3002",
      goldenAbility: "Battlecry: For each friendly unit on board, give a random ally +2/+2.",
      goldenAbilityZh: "\u6218\u543C\uFF1A\u573A\u4E0A\u6BCF\u6709\u4E00\u4E2A\u53CB\u65B9\u5355\u4F4D\uFF0C\u968F\u673A\u4F7F\u4E00\u4E2A\u53CB\u65B9\u83B7\u5F97 +2/+2\u3002",
      svgMotif: "bell_curve_sigma"
    },
    {
      id: "aristotle",
      name: "Aristotle",
      nameZh: "\u4E9A\u91CC\u58EB\u591A\u5FB7",
      faction: "Philosophy",
      color: "#475569",
      tier: 3,
      atk: 3,
      hp: 5,
      keywords: [],
      ability: "Aura: Your Battlecries trigger twice.",
      abilityZh: "\u5149\u73AF\uFF1A\u4F60\u7684\u6218\u543C\u6548\u679C\u89E6\u53D1\u4E24\u6B21\u3002",
      goldenAbility: "Aura: Your Battlecries trigger three times.",
      goldenAbilityZh: "\u5149\u73AF\uFF1A\u4F60\u7684\u6218\u543C\u6548\u679C\u89E6\u53D1\u4E09\u6B21\u3002",
      svgMotif: "laurel_wreath_book"
    },
    {
      id: "einstein",
      name: "Einstein",
      nameZh: "\u7231\u56E0\u65AF\u5766",
      faction: "Physics",
      color: "#7C3AED",
      tier: 4,
      atk: 6,
      hp: 6,
      keywords: ["convolution"],
      ability: "Convolution (Cleave). Start of Combat: Immediately perform one free attack.",
      abilityZh: "\u5377\u79EF\u987A\u5288\u3002\u6218\u6597\u5F00\u59CB\u65F6\uFF1A\u7ACB\u5373\u8FDB\u884C\u4E00\u6B21\u514D\u8D39\u653B\u51FB\u3002",
      goldenAbility: "Convolution, Absolute. Start of Combat: Immediately perform one free attack.",
      goldenAbilityZh: "\u5377\u79EF\u987A\u5288\uFF0C\u7EDD\u5BF9\u503C\u62A4\u76FE\u3002\u6218\u6597\u5F00\u59CB\u65F6\uFF1A\u7ACB\u5373\u8FDB\u884C\u4E00\u6B21\u514D\u8D39\u653B\u51FB\u3002",
      svgMotif: "relativity_orbit_clock"
    },
    {
      id: "darwin",
      name: "Darwin",
      nameZh: "\u8FBE\u5C14\u6587",
      faction: "Biology",
      color: "#D97706",
      tier: 4,
      atk: 5,
      hp: 5,
      keywords: ["recursion"],
      ability: "Recursion. Whenever a friendly unit dies in combat, all living allies gain +2/+2 for this combat.",
      abilityZh: "\u9012\u5F52\u590D\u751F\u3002\u6BCF\u5F53\u53CB\u65B9\u5355\u4F4D\u9635\u4EA1\u65F6\uFF0C\u6240\u6709\u5B58\u6D3B\u53CB\u65B9\u672C\u573A\u6218\u6597\u83B7\u5F97 +2/+2\u3002",
      goldenAbility: "Recursion. Whenever a friendly unit dies in combat, all living allies gain +4/+4 for this combat.",
      goldenAbilityZh: "\u9012\u5F52\u590D\u751F\u3002\u6BCF\u5F53\u53CB\u65B9\u5355\u4F4D\u9635\u4EA1\u65F6\uFF0C\u6240\u6709\u5B58\u6D3B\u53CB\u65B9\u672C\u573A\u6218\u6597\u83B7\u5F97 +4/+4\u3002",
      svgMotif: "evolution_tree_finch"
    }
  ];
  var TOKEN_POOL = {
    dominant_pea: {
      id: "dominant_pea",
      name: "Dominant Pea",
      nameZh: "\u663E\u6027\u8C4C\u8C46",
      faction: "Biology",
      color: "#D97706",
      tier: 1,
      atk: 1,
      hp: 2,
      keywords: [],
      ability: "Genetically robust token summoned by Mendel.",
      abilityZh: "\u7531\u5B5F\u5FB7\u5C14\u53EC\u5524\u7684\u663E\u6027\u6027\u72B6\u8C4C\u8C46\u968F\u4ECE\u3002",
      goldenAbility: "Genetically robust golden token summoned by Mendel.",
      goldenAbilityZh: "\u7531\u91D1\u8272\u5B5F\u5FB7\u5C14\u53EC\u5524\u7684\u5F3A\u5316\u663E\u6027\u8C4C\u8C46\u968F\u4ECE\u3002",
      svgMotif: "pea_sprout",
      isToken: true
    }
  };
  var CARD_BY_ID = Object.fromEntries([
    ...CARD_POOL.map((c) => [c.id, c]),
    ...Object.values(TOKEN_POOL).map((c) => [c.id, c])
  ]);
  var OPERATOR_SPELLS = {
    absolute_op: {
      id: "absolute_op",
      symbol: "|x|",
      name: "Absolute Operator",
      nameZh: "\u7EDD\u5BF9\u503C\u7B97\u7B26",
      desc: "Grant a friendly unit Absolute (Divine Shield).",
      descZh: "\u4F7F\u4E00\u4E2A\u53CB\u65B9\u5355\u4F4D\u6C38\u4E45\u83B7\u5F97\u3010\u7EDD\u5BF9\u503C\u62A4\u76FE\u3011\u3002",
      color: "#38BDF8",
      grantKeyword: "absolute"
    },
    second_derivative_op: {
      id: "second_derivative_op",
      symbol: "f''",
      name: "2nd Derivative Operator",
      nameZh: "\u4E8C\u9636\u5BFC\u6570\u7B97\u7B26",
      desc: "Grant a friendly unit 2nd Derivative (Windfury).",
      descZh: "\u4F7F\u4E00\u4E2A\u53CB\u65B9\u5355\u4F4D\u6C38\u4E45\u83B7\u5F97\u3010\u4E8C\u9636\u5BFC\u6570\uFF08\u98CE\u6012\uFF09\u3011\u3002",
      color: "#A78BFA",
      grantKeyword: "second_derivative"
    },
    annihilator_op: {
      id: "annihilator_op",
      symbol: "\xD70",
      name: "Annihilator Operator",
      nameZh: "\u6E6E\u706D\u7B97\u7B26",
      desc: "Grant a friendly unit Annihilator (Poisonous).",
      descZh: "\u4F7F\u4E00\u4E2A\u53CB\u65B9\u5355\u4F4D\u6C38\u4E45\u83B7\u5F97\u3010\u6E6E\u706D\u7B97\u7B26\uFF08\u5267\u6BD2\uFF09\u3011\u3002",
      color: "#34D399",
      grantKeyword: "annihilator"
    },
    attractor_op: {
      id: "attractor_op",
      symbol: "\u25CE",
      name: "Attractor Operator",
      nameZh: "\u5438\u5F15\u5B50\u7B97\u7B26",
      desc: "Grant a friendly unit Attractor (Taunt) and +0/+3.",
      descZh: "\u4F7F\u4E00\u4E2A\u53CB\u65B9\u5355\u4F4D\u6C38\u4E45\u83B7\u5F97\u3010\u5438\u5F15\u5B50\uFF08\u5632\u8BBD\uFF09\u3011\u53CA +0/+3\u3002",
      color: "#FBBF24",
      grantKeyword: "attractor"
    },
    laplace_transform: {
      id: "laplace_transform",
      symbol: "\u2112",
      name: "Laplace Transform",
      nameZh: "\u62C9\u666E\u62C9\u65AF\u53D8\u6362",
      desc: "Swap a friendly unit's ATK and HP, then give it +2/+2.",
      descZh: "\u4EA4\u6362\u4E00\u4E2A\u53CB\u65B9\u5355\u4F4D\u7684\u653B\u51FB\u529B\u4E0E\u751F\u547D\u503C\uFF0C\u7136\u540E\u4F7F\u5176\u83B7\u5F97 +2/+2\u3002",
      color: "#F472B6"
    },
    taylor_expansion: {
      id: "taylor_expansion",
      symbol: "\u03A3",
      name: "Taylor Expansion",
      nameZh: "\u6CF0\u52D2\u5C55\u5F00",
      desc: "Permanently grant a friendly unit +3/+3.",
      descZh: "\u4F7F\u4E00\u4E2A\u53CB\u65B9\u5355\u4F4D\u6C38\u4E45\u83B7\u5F97 +3/+3\u3002",
      color: "#FB923C"
    }
  };
  var ALL_OPERATOR_SPELL_IDS = Object.keys(
    OPERATOR_SPELLS
  );

  // src/data/mentors.ts
  var MENTOR_DEFS = {
    archimedes: {
      id: "archimedes",
      name: "Archimedes",
      nameZh: "\u963F\u57FA\u7C73\u5FB7",
      title: "Syracuse Polymath",
      titleZh: "\u53D9\u62C9\u53E4\u667A\u8005",
      skillName: "Eureka!",
      skillNameZh: "\u5C24\u91CC\u5361\uFF01",
      skillDesc: "Active (1 Compute, 1/round): Give a friendly scholar +1/+1 permanently.",
      skillDescZh: "\u4E3B\u52A8\uFF081 \u7B97\u529B\uFF0C\u6BCF\u56DE\u5408\u9650 1 \u6B21\uFF09\uFF1A\u4F7F\u4E00\u4F4D\u53CB\u65B9\u5B66\u8005\u6C38\u4E45\u83B7\u5F97 +1/+1\u3002",
      kind: "active",
      cost: 1,
      needsTarget: true,
      color: "#F59E0B",
      svgMotif: "mentor_archimedes"
    },
    hypatia: {
      id: "hypatia",
      name: "Hypatia",
      nameZh: "\u5E0C\u5E15\u8482\u4E9A",
      title: "Astronomer of Alexandria",
      titleZh: "\u4E9A\u5386\u5C71\u5927\u661F\u8C61\u5BB6",
      skillName: "Alexandrian Insight",
      skillNameZh: "\u4E9A\u5386\u5C71\u5927\u4E4B\u773C",
      skillDesc: "Active (0 Compute, 1/round): Refresh the Tavern Shop for free.",
      skillDescZh: "\u4E3B\u52A8\uFF080 \u7B97\u529B\uFF0C\u6BCF\u56DE\u5408\u9650 1 \u6B21\uFF09\uFF1A\u514D\u8D39\u5237\u65B0\u4E00\u6B21\u9152\u9986\u8D27\u67B6\u3002",
      kind: "active",
      cost: 0,
      needsTarget: false,
      color: "#A855F7",
      svgMotif: "mentor_hypatia"
    },
    ada_lovelace: {
      id: "ada_lovelace",
      name: "Ada Lovelace",
      nameZh: "\u57C3\u8FBE\xB7\u6D1B\u592B\u83B1\u65AF",
      title: "First Algorithm Architect",
      titleZh: "\u7B97\u6CD5\u5148\u9A71",
      skillName: "Analytical Engine",
      skillNameZh: "\u5206\u6790\u673A",
      skillDesc: "Passive: Start every round with +1 extra Compute.",
      skillDescZh: "\u88AB\u52A8\uFF1A\u6BCF\u56DE\u5408\u5F00\u59CB\u65F6\u989D\u5916\u83B7\u5F97 +1 \u7B97\u529B\u3002",
      kind: "passive",
      cost: 0,
      needsTarget: false,
      color: "#38BDF8",
      svgMotif: "mentor_ada"
    },
    ibn_al_haytham: {
      id: "ibn_al_haytham",
      name: "Ibn al-Haytham",
      nameZh: "\u6D77\u4EC0\u6728",
      title: "Master of Optics",
      titleZh: "\u5149\u5B66\u5927\u5E08",
      skillName: "Optics",
      skillNameZh: "\u5149\u5B66\u6298\u5C04",
      skillDesc: "Active (2 Compute, 1/round): Give a friendly scholar Absolute (Divine Shield) for the next combat.",
      skillDescZh: "\u4E3B\u52A8\uFF082 \u7B97\u529B\uFF0C\u6BCF\u56DE\u5408\u9650 1 \u6B21\uFF09\uFF1A\u4F7F\u4E00\u4F4D\u53CB\u65B9\u5B66\u8005\u5728\u4E0B\u573A\u8BBA\u6218\u4E2D\u83B7\u5F97\u7EDD\u5BF9\u503C\u62A4\u76FE\uFF08\u5723\u76FE\uFF09\u3002",
      kind: "active",
      cost: 2,
      needsTarget: true,
      color: "#10B981",
      svgMotif: "mentor_haytham"
    },
    zhu_chongzhi: {
      id: "zhu_chongzhi",
      name: "Zhu Chongzhi",
      nameZh: "\u7956\u51B2\u4E4B",
      title: "Sage of Pi & Calendars",
      titleZh: "\u5706\u5468\u7387\u5B97\u5E08",
      skillName: "Infinite Precision",
      skillNameZh: "\u7F00\u672F\u7CBE\u7814",
      skillDesc: "Passive: Upgrading the Tavern Tier costs 1 less Compute.",
      skillDescZh: "\u88AB\u52A8\uFF1A\u5347\u7EA7\u9152\u9986\u5B66\u672F\u7B49\u7EA7\u6240\u9700\u7B97\u529B\u51CF\u5C11 1 \u70B9\u3002",
      kind: "passive",
      cost: 0,
      needsTarget: false,
      color: "#EF4444",
      svgMotif: "mentor_zhu"
    }
  };
  var ALL_MENTOR_IDS = Object.keys(MENTOR_DEFS);

  // src/data/i18n.ts
  var FACTION_LABELS = {
    Mathematics: { en: "Mathematics", zh: "\u6570\u5B66" },
    Chemistry: { en: "Chemistry", zh: "\u5316\u5B66" },
    Biology: { en: "Biology", zh: "\u751F\u7269" },
    Economics: { en: "Economics", zh: "\u7ECF\u6D4E\u5B66" },
    Physics: { en: "Physics", zh: "\u7269\u7406" },
    Philosophy: { en: "Philosophy", zh: "\u54F2\u5B66" }
  };
  var KEYWORD_META = {
    absolute: {
      symbol: "|x|",
      color: "#38BDF8",
      name: { en: "Absolute", zh: "\u7EDD\u5BF9\u503C\u62A4\u76FE" },
      desc: {
        en: "Negates the first instance of damage taken, then breaks.",
        zh: "\u62B5\u6D88\u9996\u6B21\u53D7\u5230\u7684\u4F24\u5BB3\uFF0C\u968F\u540E\u62A4\u76FE\u7834\u788E\u3002"
      }
    },
    annihilator: {
      symbol: "\xD70",
      color: "#34D399",
      name: { en: "Annihilator", zh: "\u6E6E\u706D\u7B97\u7B26" },
      desc: {
        en: "Any damage > 0 dealt to a minion destroys it instantly.",
        zh: "\u5BF9\u968F\u4ECE\u9020\u6210\u5927\u4E8E 0 \u7684\u4F24\u5BB3\u65F6\u76F4\u63A5\u5C06\u5176\u6D88\u706D\u3002"
      }
    },
    second_derivative: {
      symbol: "f''",
      color: "#C084FC",
      name: { en: "2nd Derivative", zh: "\u4E8C\u9636\u5BFC\u6570" },
      desc: {
        en: "Attacks twice per turn if it survives the first strike.",
        zh: "\u82E5\u9996\u6B21\u653B\u51FB\u540E\u5B58\u6D3B\uFF0C\u672C\u8F6E\u53EF\u518D\u653B\u51FB\u4E00\u6B21\u3002"
      }
    },
    attractor: {
      symbol: "\u25CE",
      color: "#FBBF24",
      name: { en: "Attractor", zh: "\u5438\u5F15\u5B50" },
      desc: {
        en: "Enemies must target units with Attractor first.",
        zh: "\u654C\u65B9\u5355\u4F4D\u5FC5\u987B\u4F18\u5148\u653B\u51FB\u5177\u6709\u5438\u5F15\u5B50\u7684\u76EE\u6807\u3002"
      }
    },
    recursion: {
      symbol: "\u21BB",
      color: "#F59E0B",
      name: { en: "Recursion", zh: "\u9012\u5F52\u590D\u751F" },
      desc: {
        en: "First time this dies in combat, resummon it with 1 HP (without Recursion).",
        zh: "\u6218\u6597\u4E2D\u9996\u6B21\u9635\u4EA1\u65F6\u4EE5 1 \u70B9\u751F\u547D\u503C\u590D\u6D3B\uFF08\u5931\u53BB\u9012\u5F52\u590D\u751F\uFF09\u3002"
      }
    },
    convolution: {
      symbol: "\u2217",
      color: "#A855F7",
      name: { en: "Convolution", zh: "\u5377\u79EF\u987A\u5288" },
      desc: {
        en: "Deals full attack damage to target AND its immediate left/right neighbors.",
        zh: "\u540C\u65F6\u5BF9\u76EE\u6807\u53CA\u5176\u5DE6\u53F3\u76F8\u90BB\u5355\u4F4D\u9020\u6210\u5168\u989D\u653B\u51FB\u4F24\u5BB3\u3002"
      }
    },
    battlecry: {
      symbol: "\u26A1",
      color: "#FACC15",
      name: { en: "Battlecry", zh: "\u6218\u543C" },
      desc: {
        en: "Triggers when played from hand onto the board.",
        zh: "\u4ECE\u624B\u724C\u7F6E\u5165\u6218\u573A\u65F6\u7ACB\u5373\u89E6\u53D1\u3002"
      }
    },
    deathrattle: {
      symbol: "\u{1F480}",
      color: "#94A3B8",
      name: { en: "Deathrattle", zh: "\u4EA1\u8BED" },
      desc: {
        en: "Triggers when this unit dies during combat.",
        zh: "\u5728\u6218\u6597\u4E2D\u9635\u4EA1\u65F6\u89E6\u53D1\u6548\u679C\u3002"
      }
    }
  };
  var UI_TEXT = {
    titleMain: { en: "Tavern of Truths", zh: "\u771F\u7406\u9152\u9986" },
    titleSub: {
      en: "An Academic Auto-Battler of Minds, Theorems & Operators",
      zh: "\u7FA4\u661F\u95EA\u8000\u7684\u79D1\u5B66\u54F2\u5B66\u81EA\u8D70\u68CB \xB7 \u5B9A\u7406\u4E09\u8FDE\u4E0E\u7B97\u7B26\u535A\u5F08"
    },
    startBtn: { en: "Enter the Tavern", zh: "\u63A8\u5F00\u9152\u9986\u5927\u95E8 \xB7 Start" },
    playAgainBtn: { en: "New Symposium", zh: "\u518D\u5F00\u4E00\u5C40\u7814\u8BA8\u4F1A" },
    round: { en: "Round", zh: "\u56DE\u5408" },
    tier: { en: "Tier", zh: "\u5B66\u672F\u7B49\u7EA7" },
    compute: { en: "Compute", zh: "\u7B97\u529B" },
    reputation: { en: "Reputation", zh: "\u5B66\u672F\u58F0\u671B" },
    you: { en: "You", zh: "\u4F60\u7684\u5E2D\u4F4D" },
    rival: { en: "Peer Reviewer", zh: "\u5BA1\u7A3F\u4EBA AI" },
    shopLabel: { en: "Tavern Draft (Buy: 3)", zh: "\u9152\u9986\u62DB\u52DF\u533A\uFF08\u8D2D\u4E70\uFF1A3 \u7B97\u529B\uFF09" },
    enemyBoardLabel: { en: "Opponent Thesis Board", zh: "\u5BF9\u624B\u9635\u5BB9" },
    playerBoardLabel: {
      en: "Your Thesis Board (Drag to Reorder)",
      zh: "\u4F60\u7684\u6218\u573A\uFF08\u6700\u591A 6 \u4EBA\uFF0C\u76F4\u63A5\u62D6\u62FD\u8C03\u6574\u7AD9\u4F4D\uFF09"
    },
    handLabel: { en: "Manuscript Hand", zh: "\u624B\u724C\u533A" },
    reroll: { en: "Reroll (1)", zh: "\u5237\u65B0 (1)" },
    freeze: { en: "Freeze (0)", zh: "\u51BB\u7ED3 (0)" },
    unfreeze: { en: "Unfreeze", zh: "\u89E3\u51BB" },
    upgrade: { en: "Upgrade", zh: "\u5347\u7EA7\u9152\u9986" },
    maxTier: { en: "Max Tier", zh: "\u5DF2\u6EE1\u7EA7" },
    fight: { en: "Debate!", zh: "\u5F00\u59CB\u8BBA\u6218\uFF01" },
    inCombat: { en: "Debating...", zh: "\u6FC0\u8FA9\u4E2D..." },
    sellZone: { en: "Sell (+1)", zh: "\u51FA\u552E (+1 \u7B97\u529B)" },
    sellSelected: { en: "Sell (+1)", zh: "\u51FA\u552E\u9009\u4E2D (+1)" },
    moveLeft: { en: "\u2190 Move", zh: "\u2190 \u5DE6\u79FB" },
    moveRight: { en: "Move \u2192", zh: "\u53F3\u79FB \u2192" },
    playSelected: { en: "Deploy", zh: "\u4E0A\u573A" },
    cancelSelect: { en: "Cancel", zh: "\u53D6\u6D88" },
    goldenTag: { en: "GOLDEN", zh: "\u91D1\u8272\u5B9A\u7406" },
    spellTag: { en: "OPERATOR \xB7 0", zh: "\u7B97\u7B26 \xB7 0 \u8D39" },
    discoveryMinionTitle: {
      en: "Step 1/2 \xB7 Discover a Higher-Tier Scholar!",
      zh: "\u6B65\u9AA4 1/2 \xB7 \u53D1\u73B0\u4E00\u4F4D\u9AD8\u9636\u5B66\u8005\uFF01"
    },
    discoveryMinionSub: {
      en: "Golden Theorem bonus! Pick 1 of 3 higher-tier scholars to add to your hand.",
      zh: "\u91D1\u8272\u4E09\u8FDE\u5956\u52B1\uFF01\u4ECE\u4EE5\u4E0B 3 \u4F4D\u66F4\u9AD8\u9636\u5B66\u8005\u4E2D\u4EFB\u9009 1 \u4F4D\u52A0\u5165\u624B\u724C\uFF0C\u52A9\u4F60\u6784\u7B51\u5F3A\u529B Combo\u3002"
    },
    discoveryTitle: {
      en: "Step 2/2 \xB7 Discover an Operator Spell",
      zh: "\u6B65\u9AA4 2/2 \xB7 \u53D1\u73B0\u4E00\u5F20\u7B97\u7B26\u6CD5\u672F"
    },
    discoverySub: {
      en: "Choose 1 of 3 zero-cost Operator Spells to add to your hand, then cast it on any friendly scholar.",
      zh: "\u4ECE\u4EE5\u4E0B 3 \u5F20 0 \u8D39\u7B97\u7B26\u4E2D\u9009\u62E9 1 \u5F20\u52A0\u5165\u624B\u724C\uFF0C\u62D6\u653E\u6216\u70B9\u51FB\u65BD\u52A0\u5230\u53CB\u65B9\u5B66\u8005\u8EAB\u4E0A\u6C38\u4E45\u751F\u6548\u3002"
    },
    managerName: { en: "Tavern Manager", zh: "\u9152\u9986\u7ECF\u7406 \xB7 \u83B1\u5E03" },
    guideBtn: { en: "\u{1F4D6} Guide", zh: "\u{1F4D6} \u8BF4\u660E\u4E66" },
    guideTitle: { en: "Tavern of Truths \xB7 User Manual & Strategy", zh: "\u771F\u7406\u9152\u9986 \xB7 \u4F7F\u7528\u8BF4\u660E\u4E66\u4E0E\u8FDB\u9636\u653B\u7565" },
    guideTabBasics: { en: "Core Loop", zh: "\u57FA\u7840\u73A9\u6CD5" },
    guideTabStrategy: { en: "Tiers & Mentors", zh: "\u7B49\u7EA7\u4E0E\u5BFC\u5E08" },
    guideTabCombos: { en: "Triples & Combos", zh: "\u4E09\u8FDE\u4E0E Combo" },
    guideTabFeatures: { en: "Tools & UI", zh: "\u529F\u80FD\u4E0E\u8BBE\u7F6E" },
    guideTabKeywords: { en: "Keywords", zh: "\u5173\u952E\u8BCD\u56FE\u9274" },
    closeBtn: { en: "Close", zh: "\u5173\u95ED" },
    musicOn: { en: "\u{1F3B5} Music", zh: "\u{1F3B5} \u80CC\u666F\u97F3\u4E50" },
    musicOff: { en: "\u{1F507} Music", zh: "\u{1F507} \u80CC\u666F\u97F3\u4E50" },
    voiceOn: { en: "\u{1F5E3} Voice", zh: "\u{1F5E3} \u9152\u4FDD\u8BED\u97F3" },
    voiceOff: { en: "\u{1F507} Voice", zh: "\u{1F507} \u9152\u4FDD\u8BED\u97F3" },
    musicHintOn: { en: "Mute Tavern Music", zh: "\u9759\u97F3\u80CC\u666F\u97F3\u4E50" },
    musicHintOff: { en: "Unmute Tavern Music", zh: "\u5F00\u542F\u80CC\u666F\u97F3\u4E50" },
    voiceHintOn: { en: "Mute Bartender Voice", zh: "\u9759\u97F3\u9152\u4FDD\u8BED\u97F3" },
    voiceHintOff: { en: "Unmute Bartender Voice", zh: "\u5F00\u542F\u9152\u4FDD\u8BED\u97F3" },
    mentorSelectTitle: { en: "Choose Your Academic Mentor", zh: "\u9009\u62E9\u4F60\u7684\u5B66\u672F\u5BFC\u5E08" },
    mentorSelectSub: {
      en: "Pick 1 of 3 legendary thinkers to guide your symposium with a unique Active or Passive skill.",
      zh: "\u4ECE\u4EE5\u4E0B 3 \u4F4D\u5148\u8D24\u4E2D\u9009\u62E9 1 \u4F4D\u4F5C\u4E3A\u672C\u5C40\u5BFC\u5E08\uFF0C\u643A\u5E26\u4E13\u5C5E\u4E3B\u52A8\u6216\u88AB\u52A8\u6280\u80FD\u51FA\u6218\u3002"
    },
    mentorActiveTag: { en: "ACTIVE", zh: "\u4E3B\u52A8\u6280\u80FD" },
    mentorPassiveTag: { en: "PASSIVE", zh: "\u88AB\u52A8\u5149\u73AF" },
    mentorUsed: { en: "Used", zh: "\u5DF2\u4F7F\u7528" },
    mentorFree: { en: "Free", zh: "\u514D\u8D39" },
    mentorTargetHint: {
      en: "Tap a friendly scholar to cast Mentor Skill!",
      zh: "\u70B9\u51FB\u4EFB\u610F\u53CB\u65B9\u5B66\u8005\u91CA\u653E\u5BFC\u5E08\u6280\u80FD\uFF01"
    },
    mentorNoTargets: {
      en: "Deploy a friendly scholar first!",
      zh: "\u8BF7\u5148\u4E0A\u573A\u81F3\u5C11\u4E00\u4F4D\u53CB\u65B9\u5B66\u8005\uFF01"
    },
    mentorTempShield: {
      en: "Next Combat Shield",
      zh: "\u4E0B\u6218\u5723\u76FE"
    },
    theme_chalkboard: { en: "Chalkboard Study", zh: "\u590D\u53E4\u9ED1\u677F" },
    theme_observatory: { en: "Starlight Observatory", zh: "\u661F\u8C61\u89C2\u661F\u53F0" },
    theme_alchemist_oak: { en: "Alchemist's Oak", zh: "\u70BC\u91D1\u6A61\u6728\u684C" },
    theme_botanical: { en: "Botanical Conservatory", zh: "\u690D\u7269\u6E29\u5BA4\u684C" },
    themeSwitchHint: { en: "Switch Table Theme", zh: "\u5207\u6362\u9152\u9986\u684C\u5E03\u4E3B\u9898" },
    bgModeDark: { en: "\u{1F319} Dark", zh: "\u{1F319} \u6DF1\u8272" },
    bgModeBeige: { en: "\u2600 Beige", zh: "\u2600 \u7C73\u8272" },
    bgModeSwitchHint: { en: "Toggle Background: Warm Beige / Dark", zh: "\u5207\u6362\u80CC\u666F\u8272\uFF1A\u7C73\u8272 / \u6DF1\u8272" },
    bgModeSwitchedDark: { en: "Background: Dark Mode", zh: "\u80CC\u666F\u8272\uFF1A\u6DF1\u8272\u6A21\u5F0F" },
    bgModeSwitchedBeige: { en: "Background: Warm Beige", zh: "\u80CC\u666F\u8272\uFF1A\u6696\u7C73\u8272\u6A21\u5F0F" },
    blockedText: { en: "Broken!", zh: "\u62A4\u76FE\u7834\u788E!" },
    lethalText: { en: "Lethal!", zh: "\u6E6E\u706D\u81F4\u6B7B!" },
    rebornText: { en: "\u21BB REBORN", zh: "\u21BB \u590D\u751F!" },
    cleaveBanner: { en: "Convolution Cleave!", zh: "\u5377\u79EF\u987A\u5288!" },
    victoryTitle: { en: "Tenure Achieved!", zh: "\u771F\u7406\u6842\u51A0 \xB7 \u80DC\u51FA\uFF01" },
    defeatTitle: { en: "Paper Rejected!", zh: "\u8BBA\u6587\u88AB\u62D2 \xB7 \u8D25\u5317" },
    victoryByHp: {
      en: "You dismantled the Peer Reviewer\u2019s thesis and claimed the Tavern crown!",
      zh: "\u4F60\u5F7B\u5E95\u9A73\u5012\u4E86\u5BA1\u7A3F\u4EBA AI \u7684\u5168\u90E8\u8BBA\u70B9\uFF0C\u8363\u767B\u771F\u7406\u9152\u9986\u9996\u5E2D\uFF01"
    },
    victoryByRounds: {
      en: "You survived all 10 Rounds of rigorous academic combat!",
      zh: "\u4F60\u6210\u529F\u633A\u8FC7 10 \u8F6E\u4E25\u82DB\u7684\u5B66\u672F\u6FC0\u8FA9\uFF0C\u8D62\u5F97\u7EC8\u8EAB\u6559\u5E2D\uFF01"
    },
    defeatByHp: {
      en: "Your Academic Reputation fell to zero. Revise and resubmit!",
      zh: "\u4F60\u7684\u5B66\u672F\u58F0\u671B\u5F52\u96F6\u3002\u6574\u7406\u601D\u8DEF\uFF0C\u4FEE\u6539\u91CD\u6295\u5427\uFF01"
    },
    statRounds: { en: "Rounds", zh: "\u575A\u6301\u56DE\u5408" },
    statWins: { en: "Debates Won", zh: "\u80DC\u573A\u6570" },
    statTriples: { en: "Golden Theorems", zh: "\u4E09\u8FDE\u91D1\u8272\u5B9A\u7406" },
    statFinalHp: { en: "Reputation Left", zh: "\u5269\u4F59\u58F0\u671B" },
    buyHint: { en: "Click or drag to buy (3 Compute)", zh: "\u70B9\u51FB\u6216\u62D6\u62FD\u8D2D\u4E70\uFF083 \u7B97\u529B\uFF09" },
    emptySlot: { en: "Drop / Tap", zh: "\u62D6\u5165 / \u70B9\u51FB" },
    selectTargetHint: { en: "Tap a friendly unit to apply Operator!", zh: "\u70B9\u51FB\u4EFB\u610F\u53CB\u65B9\u5355\u4F4D\u4EE5\u65BD\u52A0\u7B97\u7B26\uFF01" },
    tripleBanner: { en: "THEOREM UPGRADE! GOLDEN!", zh: "\u4E09\u8FDE\u5347\u534E\uFF01\u91D1\u8272\u5B9A\u7406\u8BDE\u751F\uFF01" },
    startOfCombat: { en: "Start of Combat!", zh: "\u6218\u6597\u5F00\u59CB\u9636\u6BB5\uFF01" },
    roundWinBanner: { en: "Debate Won! Dealt", zh: "\u8BBA\u6218\u80DC\u5229\uFF01\u9020\u6210\u4F24\u5BB3" },
    roundLossBanner: { en: "Debate Lost! Took", zh: "\u8BBA\u6218\u5931\u5229\uFF01\u53D7\u5230\u4F24\u5BB3" },
    roundTieBanner: { en: "Stalemate! 0 Damage", zh: "\u5B66\u672F\u50F5\u5C40\uFF01\u53CC\u65B9 0 \u4F24\u5BB3" },
    notEnoughCompute: { en: "Not enough Compute!", zh: "\u7B97\u529B\u4E0D\u8DB3\uFF01" },
    handFull: { en: "Hand is full (max 8)!", zh: "\u624B\u724C\u5DF2\u6EE1\uFF08\u6700\u591A 8 \u5F20\uFF09\uFF01" },
    boardFull: { en: "Board is full (max 6)!", zh: "\u6218\u573A\u5DF2\u6EE1\uFF08\u6700\u591A 6 \u4EBA\uFF09\uFF01" },
    speedLabel: { en: "Speed", zh: "\u500D\u901F" },
    mobileMenuOpen: { en: "\u2699 More", zh: "\u2699 \u66F4\u591A" },
    mobileMenuClose: { en: "\u2715 Hide", zh: "\u2715 \u6536\u8D77" },
    mobileDrawerTitle: { en: "Tavern Controls & Tips", zh: "\u9152\u9986\u5DE5\u5177\u4E0E\u63D0\u793A" },
    landscapeBtn: { en: "\u{1F4F1} Landscape", zh: "\u{1F4F1} \u6A2A\u5C4F\u6E38\u73A9" },
    landscapeExitBtn: { en: "\u{1F4F1} Exit Full", zh: "\u{1F4F1} \u9000\u51FA\u6A2A\u5C4F" },
    landscapeHint: { en: "Switch to fullscreen landscape mode", zh: "\u5207\u6362\u5168\u5C4F\u6A2A\u5C4F\u6E38\u73A9" },
    landscapeLocked: { en: "Landscape fullscreen active!", zh: "\u5DF2\u5F00\u542F\u6A2A\u5C4F\u5168\u5C4F\u6A21\u5F0F\uFF01" },
    landscapeFallback: {
      en: "Rotate your phone sideways for landscape play!",
      zh: "\u8BF7\u5173\u95ED\u7AD6\u5C4F\u9501\u5B9A\u5E76\u5C06\u624B\u673A\u6A2A\u7F6E\uFF0C\u5373\u53EF\u6A2A\u5C4F\u6E38\u73A9\uFF01"
    },
    sellQuickBtn: { en: "Sell +1", zh: "\u51FA\u552E +1" },
    historyBtn: { en: "\u{1F4DC} History", zh: "\u{1F4DC} \u6218\u62A5" },
    historyTitle: {
      en: "Battle History & Opponent Memory",
      zh: "\u6218\u6597\u5386\u53F2\u4E0E\u5BF9\u624B\u9635\u5BB9\u8BB0\u5FC6"
    },
    historyTabLog: { en: "\u2694 Battle Log", zh: "\u2694 \u8C01\u6253\u4E86\u8C01" },
    historyTabOpponent: { en: "\u{1F441} Opponent Memory", zh: "\u{1F441} \u5BF9\u624B\u9635\u5BB9\u8BB0\u5FC6" },
    historyEmpty: {
      en: "No debates recorded yet. Start a Debate to log every attack and memorize opponent lineups.",
      zh: "\u5C1A\u672A\u8FDB\u884C\u8FC7\u8BBA\u6218\u3002\u70B9\u51FB\u300C\u5F00\u59CB\u8BBA\u6218\u300D\u540E\uFF0C\u8FD9\u91CC\u5C06\u8BB0\u5F55\u6BCF\u56DE\u5408\u7684\u8BE6\u7EC6\u653B\u9632\u65E5\u5FD7\u4E0E\u5BF9\u624B\u9635\u5BB9\u8BB0\u5FC6\u3002"
    },
    historyInProgress: { en: "In Progress", zh: "\u6FC0\u8FA9\u4E2D" },
    historyWin: { en: "Victory", zh: "\u80DC\u5229" },
    historyLoss: { en: "Defeat", zh: "\u5931\u5229" },
    historyTie: { en: "Tie", zh: "\u5E73\u5C40" },
    historyPlayerSide: { en: "You", zh: "\u6211\u65B9" },
    historyEnemySide: { en: "Rival", zh: "\u654C\u65B9" },
    historyLastOpponent: { en: "Opponent Lineup This Round", zh: "\u672C\u8F6E\u5BF9\u624B\u9635\u5BB9" },
    historyYourLineup: { en: "Your Lineup This Round", zh: "\u672C\u8F6E\u6211\u65B9\u9635\u5BB9" },
    historyOpponentNote: {
      en: "The Peer Reviewer drafts a fresh lineup each round. Review their past boards here to track scaling and keywords.",
      zh: "\u5BA1\u7A3F\u4EBA AI \u6BCF\u56DE\u5408\u90FD\u4F1A\u91CD\u65B0\u7EC4\u5EFA\u9635\u5BB9\uFF0C\u8FD9\u91CC\u4E3A\u4F60\u4FDD\u5B58\u4E86\u6BCF\u4E00\u56DE\u5408\u5BF9\u624B\u7684\u5B8C\u6574\u51FA\u6218\u540D\u5355\u4E0E\u5C5E\u6027\u3002"
    },
    historyNoEventsYet: {
      en: "Waiting for the first strike...",
      zh: "\u7B49\u5F85\u9996\u6B21\u51FA\u624B\u2026\u2026"
    },
    historyEmptyLineup: {
      en: "No scholars fielded.",
      zh: "\u672A\u6D3E\u51FA\u5B66\u8005\u3002"
    },
    historyViewBtn: { en: "\u{1F4DC} Battle History", zh: "\u{1F4DC} \u67E5\u770B\u6218\u62A5\u5386\u53F2" },
    statsBtn: { en: "\u{1F4CA} Stats", zh: "\u{1F4CA} \u6218\u7EE9" },
    statsTitle: { en: "Career Stats & Analytics", zh: "\u751F\u6DAF\u6218\u7EE9\u4E0E\u6570\u636E\u7EDF\u8BA1" },
    statsGamesPlayed: { en: "Games Played", zh: "\u5B8C\u6210\u5C40\u6570" },
    statsWinRate: { en: "Wins & Win Rate", zh: "\u80DC\u573A / \u80DC\u7387" },
    statsTotalDamage: { en: "Total Damage Dealt", zh: "\u7D2F\u8BA1\u9020\u6210\u4F24\u5BB3" },
    statsMaxRoundDamage: { en: "Best Single-Round Dmg", zh: "\u5355\u56DE\u5408\u6700\u9AD8\u4F24\u5BB3" },
    statsTriples: { en: "Golden Theorems", zh: "\u4E09\u8FDE\u91D1\u8272\u5B9A\u7406" },
    statsHighestRound: { en: "Highest Round Reached", zh: "\u6700\u9AD8\u62B5\u8FBE\u56DE\u5408" },
    statsFavMentors: { en: "Favorite Mentors", zh: "\u6700\u5E38\u7528\u5BFC\u5E08" },
    statsFavCards: { en: "Favorite Scholars", zh: "\u6700\u5E38\u7528\u5B66\u8005\u5361\u724C" },
    statsNoMentorsYet: {
      en: "No mentors selected yet. Start a symposium to record your favorites!",
      zh: "\u5C1A\u672A\u9009\u62E9\u8FC7\u5BFC\u5E08\u3002\u5F00\u4E00\u5C40\u7814\u8BA8\u4F1A\u5373\u53EF\u8BB0\u5F55\u4F60\u7684\u5E38\u7528\u5BFC\u5E08\uFF01"
    },
    statsNoCardsYet: {
      en: "No scholars recruited yet. Draft cards in the tavern to track your favorites!",
      zh: "\u5C1A\u672A\u62DB\u52DF\u8FC7\u5B66\u8005\u3002\u5728\u9152\u9986\u4E2D\u8D2D\u4E70\u6216\u53D1\u73B0\u5B66\u8005\u5373\u53EF\u7EDF\u8BA1\u6700\u7231\u5361\u724C\uFF01"
    },
    statsTimesUnit: { en: "picks", zh: "\u6B21" },
    statsResetBtn: { en: "\u{1F5D1} Reset Stats", zh: "\u{1F5D1} \u91CD\u7F6E\u6218\u7EE9" },
    statsResetConfirm: { en: "Confirm Reset?", zh: "\u786E\u8BA4\u6E05\u7A7A\u6240\u6709\u6218\u7EE9\uFF1F" },
    statsResetYes: { en: "Yes, Reset", zh: "\u786E\u8BA4\u91CD\u7F6E" },
    statsResetDone: { en: "Career stats have been reset.", zh: "\u751F\u6DAF\u6218\u7EE9\u5DF2\u91CD\u7F6E\u3002" },
    statsStorageNote: {
      en: "Saved automatically to local storage across sessions.",
      zh: "\u6570\u636E\u5DF2\u81EA\u52A8\u4FDD\u5B58\u81F3\u672C\u5730\u5B58\u50A8\uFF08Local Storage\uFF09\uFF0C\u5237\u65B0\u6216\u4E0B\u6B21\u6E38\u73A9\u81EA\u52A8\u4FDD\u7559\u3002"
    },
    rulesSummary: {
      en: "Buy (3) \u2022 Sell (+1) \u2022 Reroll (1) \u2022 Compute resets every round \u2022 3 Copies = Golden + Higher-Tier Scholar + Operator Spell",
      zh: "\u8D2D\u4E70 3 \u7B97\u529B \xB7 \u51FA\u552E +1 \xB7 \u5237\u65B0 1 \xB7 \u7B97\u529B\u6BCF\u56DE\u5408\u91CD\u7F6E \xB7 \u4E09\u5F20\u76F8\u540C\u5408\u91D1\u8272\u5E76\u53D1\u73B0\u9AD8\u9636\u5B66\u8005 + \u7B97\u7B26"
    }
  };
  function t(key, lang) {
    return UI_TEXT[key]?.[lang] ?? key;
  }
  var BANTER_LINES = {
    start: {
      zh: [
        "\u6B22\u8FCE\u5149\u4E34\u771F\u7406\u9152\u9986\uFF01\u4ECA\u5929\u8C01\u7684\u7406\u8BBA\u80FD\u6D3B\u7740\u8D70\u51FA\u8FD9\u6247\u95E8\uFF1F",
        "\u7C89\u7B14\u64E6\u597D\u4E86\uFF0C\u7B97\u529B\u7BA1\u591F\u2014\u2014\u8BF7\u5F00\u59CB\u4F60\u7684\u5B66\u672F\u519B\u5907\u7ADE\u8D5B\uFF01",
        "\u672C\u5E97\u4E0D\u6536\u91D1\u5E01\uFF0C\u53EA\u6536\u786C\u6838\u7B97\u529B\u3002\u987A\u4FBF\u4E00\u63D0\uFF0C\u725B\u987F\u521A\u624D\u53C8\u5728\u7838\u82F9\u679C\u4E86\u3002"
      ],
      en: [
        "Welcome to the Tavern of Truths! Whose thesis survives tonight?",
        "Chalk is fresh, Compute is poured\u2014let the academic arms race begin!",
        "No gold coins here, only pure Compute. Careful, Newton is throwing apples again."
      ]
    },
    buy: {
      zh: [
        "\u597D\u773C\u5149\uFF01\u8FD9\u4F4D\u5B66\u8005\u7ECF\u8D39\u82B1\u5F97\u7269\u8D85\u6240\u503C\u3002",
        "\u7B7E\u5B57\u753B\u62BC\uFF01\u4ED6\u4FDD\u8BC1\u7EDD\u4E0D\u6284\u88AD\u9694\u58C1\u684C\u7684\u516C\u5F0F\u3002",
        "\u53C8\u62DB\u6765\u4E00\u4F4D\u5927\u5496\uFF0C\u9152\u9986\u7684\u667A\u5546\u5747\u503C\u77AC\u95F4\u62C9\u9AD8\u4E86\u4E24\u4E2A\u6807\u51C6\u5DEE\uFF01",
        "\u6210\u4EA4\uFF01\u5E0C\u671B\u4ED6\u548C\u65C1\u8FB9\u90A3\u4F4D\u54F2\u5B66\u5BB6\u4E0D\u4F1A\u5728\u677F\u51F3\u4E0A\u5435\u8D77\u6765\u3002"
      ],
      en: [
        "Sharp recruitment! Grant money well spent.",
        "Signed and peer-reviewed! No plagiarism guaranteed.",
        "Another luminary joins your bench\u2014our room IQ just jumped two sigmas!",
        "Sold! Just keep the physicists away from the philosophers\u2019 drinks."
      ]
    },
    sell: {
      zh: [
        "\u7ECF\u8D39\u524A\u51CF\uFF0C\u6325\u6CEA\u88C1\u5458\uFF01+1 \u7B97\u529B\u62FF\u597D\u4E0D\u8C22\u3002",
        "\u201C\u611F\u8C22\u60A8\u7684\u8D21\u732E\uFF0C\u4F46\u60A8\u7684\u7814\u7A76\u65B9\u5411\u4E0E\u672C\u9152\u9986\u4E0D\u7B26\u3002\u201D",
        "\u628A\u5927\u5E08\u6362\u6210\u4E86 1 \u70B9\u7B97\u529B\u2026\u2026\u8D44\u672C\u4E3B\u4E49\u7684\u94C1\u62F3\u8FDE\u4E9A\u5F53\xB7\u65AF\u5BC6\u90FD\u770B\u5446\u4E86\u3002"
      ],
      en: [
        "Budget cuts! One shiny Compute refunded, no hard feelings.",
        '"Thank you for your submission, unfortunately we cannot tenure you today."',
        "Sold a genius for 1 Compute\u2014even Adam Smith is impressed by that liquidity."
      ]
    },
    reroll: {
      zh: [
        "\u6362\u4E00\u6279\uFF01\u8FD9\u5C4A\u6837\u672C\u7684\u663E\u8457\u6027\u4E0D\u591F\u9AD8\uFF0C\u518D\u62BD\u4E00\u6B21\uFF01",
        "\u5237\u65B0\u9152\u9986\u2014\u2014\u51EF\u6069\u65AF\u5728\u89D2\u843D\u91CC\u9AD8\u5174\u5F97\u76F4\u6413\u624B\uFF01",
        "1 \u70B9\u7B97\u529B\u4E70\u4E2A\u91CD\u65B0\u6D17\u724C\u7684\u673A\u4F1A\uFF0C\u7EDF\u8BA1\u5B66\u5BB6\u7BA1\u8FD9\u53EB\u201C\u8499\u7279\u5361\u6D1B\u8D4C\u535A\u201D\u3002"
      ],
      en: [
        "Fresh batch! Those samples weren\u2019t statistically significant anyway.",
        "Rerolling the draft\u2014look at Keynes rubbing his hands in the corner!",
        "1 Compute for another draw. Statisticians call this Monte Carlo optimism."
      ]
    },
    freeze: {
      zh: [
        "\u96F6\u4E0B 273.15 \u5EA6\u4FDD\u9C9C\uFF01\u4E0B\u56DE\u5408\u539F\u6837\u7AEF\u4E0A\u6765\u3002",
        "\u5DF2\u51BB\u7ED3\u9152\u9986\u8D27\u67B6\uFF01\u653E\u5FC3\uFF0C\u6CA1\u4EBA\u6562\u5077\u5403\u4F60\u7684\u5B9A\u7406\u3002"
      ],
      en: [
        "Chilled to absolute zero! Your draft will wait right here.",
        "Shelf frozen! Nobody touches your favorite scholars till next round."
      ]
    },
    upgrade: {
      zh: [
        "\u5B66\u672F\u7B49\u7EA7\u98D9\u5347\uFF01\u66F4\u9AD8\u9636\u7684\u5927\u4F6C\u6B63\u5728\u63A8\u95E8\u800C\u5165\uFF01",
        "\u9152\u9986\u6269\u5EFA\u6210\u529F\uFF01\u73B0\u5728\u9ED1\u677F\u66F4\u5927\uFF0C\u7C89\u7B14\u66F4\u8D35\uFF0C\u7406\u8BBA\u66F4\u72C2\u91CE\uFF01",
        "\u606D\u559C\u664B\u5347\uFF01\u4F60\u7684\u5496\u5561\u673A\u7EC8\u4E8E\u5347\u7EA7\u6210\u610F\u5F0F\u6D53\u7F29\u4E86\u3002"
      ],
      en: [
        "Academic Tier upgraded! Heavyweight thinkers are walking through the door!",
        "Tavern expanded! Bigger chalkboards, bolder hypotheses!",
        "Promotion granted! More shop slots and dangerously smarter recruits."
      ]
    },
    triple: {
      zh: [
        "\u4E09\u8FDE\u5347\u534E\uFF01\u4E09\u4E2A\u81ED\u76AE\u5320\u9876\u4E2A\u91D1\u8272\u5927\u5B9A\u7406\uFF0C\u5FEB\u4E0A\u573A\u53D1\u73B0\u7B97\u7B26\uFF01",
        "\u91D1\u8272\u4F20\u8BF4\uFF01\u540C\u6B3E\u5B66\u8005\u51D1\u9F50\u4E09\u4F4D\uFF0C\u76F4\u63A5\u53D1\u8868\u300A\u81EA\u7136\u300B\u5C01\u9762\u8BBA\u6587\uFF01",
        "\u6B27ureka\uFF01\u4E09\u5408\u4E00\u5B9A\u7406\u8BDE\u751F\uFF0C\u8BB0\u5F97\u628A\u91D1\u8272\u5927\u4F6C\u653E\u4E0A\u573A\u62FF\u7B97\u7B26\uFF01"
      ],
      en: [
        "Triple Merge! Three minds fuse into a Golden Theorem\u2014deploy it to discover an Operator!",
        "Pure academic gold! That paper is going straight to the front cover!",
        "Eureka! A Golden scholar is born\u2014drop them on board for an Operator Spell!"
      ]
    },
    spell: {
      zh: [
        "\u7B97\u7B26\u65BD\u52A0\u6210\u529F\uFF01\u6570\u5B66\u7684\u66B4\u529B\u7F8E\u5B66\u5C31\u662F\u8FD9\u4E48\u4E0D\u8BB2\u9053\u7406\u3002",
        "\u4F18\u96C5\uFF01\u4E00\u9053\u7B97\u7B26\u4E0B\u53BB\uFF0C\u5BF9\u624B\u7684\u9632\u5FA1\u65B9\u7A0B\u76F4\u63A5\u65E0\u89E3\u3002",
        "\u5B8C\u7F8E\u7684\u516C\u5F0F\u6539\u9020\uFF01\u8FD9\u4E0B\u5BA1\u7A3F\u4EBA\u8981\u5934\u75BC\u4E00\u6574\u665A\u4E86\u3002"
      ],
      en: [
        "Operator applied! Nothing beats the sheer elegance of pure math.",
        "Sublime transformation! Good luck to your rival solving that equation.",
        "Clean derivation! The Peer Reviewer is going to lose sleep over this."
      ]
    },
    combatStart: {
      zh: [
        "\u5B66\u672F\u7B54\u8FA9\u6B63\u5F0F\u5F00\u59CB\uFF01\u53CC\u65B9\u8BF7\u4EAE\u51FA\u4F60\u4EEC\u7684\u8BBA\u636E\uFF08\u548C\u62F3\u5934\uFF09\uFF01",
        "\u9ED1\u677F\u5DF2\u7ECF\u64E6\u51C0\uFF0C\u706F\u5149\u5C31\u4F4D\u2014\u2014\u771F\u7406\u8D8A\u8FA9\u8D8A\u75DB\uFF01",
        "\u5F00\u6218\uFF01\u8BB0\u4F4F\uFF0C\u573A\u4E0A\u7684\u635F\u4F24\u90FD\u662F\u6C99\u76D8\u63A8\u6F14\uFF0C\u6253\u5B8C\u539F\u6837\u8FD8\u4F60\uFF01"
      ],
      en: [
        "Let the symposium brawl begin! Present your proofs\u2014with force!",
        "Chalk dust flying! Truth hurts, especially at 2x speed!",
        "Debate starts! Relax, combat is sandboxed\u2014your shop board stays intact!"
      ]
    },
    combatWin: {
      zh: [
        "\u6F02\u4EAE\uFF01\u5BF9\u624B\u7684\u5047\u8BF4\u88AB\u4F60\u9524\u5F97\u7A00\u788E\uFF01",
        "\u5B8C\u7F8E\u8BC1\u6BD5\uFF08Q.E.D.\uFF09\uFF01\u7ED9\u5BA1\u7A3F\u4EBA\u4E0A\u4E00\u8BFE\uFF01",
        "\u8D62\u5F97\u5E72\u8106\u5229\u843D\uFF0C\u8FD9\u676F\u771F\u7406\u4F73\u917F\u7B97\u6211\u8BF7\u5BA2\uFF01"
      ],
      en: [
        "Brilliant! Their hypothesis just shattered on impact!",
        "Q.E.D.! That peer review went overwhelmingly in your favor!",
        "Clean sweep! Next round of espresso is on the house!"
      ]
    },
    combatLoss: {
      zh: [
        "\u54CE\u5440\uFF0C\u8BBA\u636E\u7565\u663E\u5355\u8584\u2026\u2026\u522B\u614C\uFF0C\u8C03\u6574\u7AD9\u4F4D\u4E0B\u56DE\u5408\u627E\u56DE\u573A\u5B50\uFF01",
        "\u58F0\u671B\u6389\u4E86\u70B9\u8840\uFF0C\u4F46\u8FD9\u53EB\u201C\u6709\u4EF7\u503C\u7684\u8D1F\u9762\u5B9E\u9A8C\u7ED3\u679C\u201D\uFF01",
        "\u88AB\u53CD\u6740\u5566\uFF1F\u6CA1\u4E8B\uFF0C\u79D1\u5B66\u5BB6\u6700\u64C5\u957F\u7684\u5C31\u662F\u4ECE\u5931\u8D25\u91CC\u603B\u7ED3\u89C4\u5F8B\u3002"
      ],
      en: [
        "Ouch, minor peer-review bruising. Adjust your positioning and strike back!",
        'Think of that Reputation loss as a "valuable negative experimental result."',
        "Tough round! Remember, every great breakthrough starts with a failed trial."
      ]
    },
    combatTie: {
      zh: [
        "\u52BF\u5747\u529B\u654C\uFF01\u53CC\u65B9\u540C\u65F6\u5BA3\u5E03\u201C\u8BE5\u95EE\u9898\u7559\u4F5C\u8BFE\u540E\u4E60\u9898\u201D\u3002",
        "\u5E73\u5C40\uFF01\u8C01\u4E5F\u6CA1\u6389\u58F0\u671B\uFF0C\u9152\u9986\u548C\u5E73\u5171\u5904\u4E00\u56DE\u5408\u3002"
      ],
      en: [
        'A tie! Both sides declare the proof "left as an exercise for the reader."',
        "Stalemate! Zero Reputation lost, maximum tension gained."
      ]
    },
    idle: {
      zh: [
        "\u5C0F\u63D0\u793A\uFF1A\u62D6\u62FD\u6218\u573A\u4E0A\u7684\u5B66\u8005\u53EF\u4EE5\u8C03\u6574\u7AD9\u4F4D\uFF0C\u8BA9\u5438\u5F15\u5B50\u9876\u5728\u524D\u9762\uFF01",
        "\u4F60\u77E5\u9053\u5417\uFF1F\u628A\u6B27\u51E0\u91CC\u5F97\u653E\u5DE6\u4FA7\uFF0C\u91D1\u8272\u65F6\u80FD\u7ED9\u53F3\u8FB9\u961F\u53CB\u5957\u62A4\u76FE\u54E6\u3002",
        "\u4E9A\u91CC\u58EB\u591A\u5FB7\u80FD\u8BA9\u6218\u543C\u53CC\u500D\u89E6\u53D1\u2014\u2014\u914D\u5408\u5B5F\u5FB7\u5C14\u6216\u9AD8\u65AF\u7B80\u76F4\u8D77\u98DE\uFF01",
        "\u7B97\u529B\u6BCF\u56DE\u5408\u90FD\u4F1A\u91CD\u7F6E\uFF0C\u522B\u5FD8\u4E86\u82B1\u5149\u518D\u70B9\u201C\u5F00\u59CB\u8BBA\u6218\u201D\uFF01",
        "\u51D1\u9F50\u4E09\u5F20\u540C\u6B3E\u975E\u91D1\u8272\u5361\u724C\uFF0C\u5C31\u4F1A\u81EA\u52A8\u5408\u6210\u8D85\u5F3A\u91D1\u8272\u5B9A\u7406\uFF01",
        "\u7231\u56E0\u65AF\u5766\u7684\u5377\u79EF\u987A\u5288\u6253\u4E2D\u4E2D\u95F4\u4F4D\u65F6\uFF0C\u80FD\u540C\u65F6\u6380\u7FFB\u4E09\u4E2A\u654C\u4EBA\uFF01"
      ],
      en: [
        "Tip: Drag minions on your board to reorder attacks and shield fragile combos!",
        "Psst: Aristotle doubles Battlecries\u2014pair him with Gauss or Mendel for fireworks!",
        "Compute resets every round, so spend wisely before starting the Debate!",
        "Collect 3 identical non-golden copies to fuse a Golden Theorem and discover an Operator!",
        "Positioning matters: Einstein\u2019s Convolution cleaves the target and both neighbors!",
        "Socrates weakens attackers before they strike\u2014put him front and center!"
      ]
    },
    click: {
      zh: [
        "\u522B\u6233\u6211\u5566\uFF0C\u6211\u7684\u5355\u7247\u773C\u955C\u90FD\u8981\u9707\u6389\u4E86\uFF01",
        "\u60F3\u8981\u5185\u5E55\u6D88\u606F\uFF1F\u597D\u5427\uFF1A\u591A\u4E70\u51EF\u6069\u65AF\uFF0C\u591A\u5237\u65B0\uFF0C\u8D22\u5BCC\u5BC6\u7801\uFF01",
        "\u6211\u53EA\u662F\u4E2A\u8C26\u900A\u7684\u9152\u9986\u7ECF\u7406\uFF0C\u987A\u4FBF\u62FF\u8FC7\u4E09\u4E2A\u540D\u8A89\u535A\u58EB\u5B66\u4F4D\u3002",
        "\u5BA2\u5B98\uFF0C\u559D\u676F\u7075\u611F\u6D53\u7F29\u5417\uFF1F\u559D\u5B8C\u4E0B\u4E00\u62BD\u5FC5\u51FA\u7231\u56E0\u65AF\u5766\uFF08\u6982\u4E0D\u8D1F\u8D23\uFF09\u3002"
      ],
      en: [
        "Hey, careful! You\u2019ll knock my monocle right off!",
        "Want insider tips? Hire Keynes, hit Reroll, watch compound growth do magic.",
        "I\u2019m just a humble tavern keeper\u2014with three honorary doctorates.",
        "Care for a shot of Inspiration Espresso? Guaranteed Einstein next roll (not legally binding)."
      ]
    },
    victory: {
      zh: [
        "\u5168\u573A\u8D77\u7ACB\u9F13\u638C\uFF01\u771F\u7406\u9152\u9986\u7684\u65B0\u4EFB\u4F20\u5947\u8BDE\u751F\u4E86\uFF01",
        "\u65E0\u53EF\u8FA9\u9A73\u7684\u5B8C\u80DC\uFF01\u4F60\u7684\u540D\u5B57\u5C06\u88AB\u523B\u5728\u9152\u9986\u9EC4\u94DC\u94ED\u724C\u4E0A\uFF01"
      ],
      en: [
        "Standing ovation! A new legend of the Tavern of Truths is crowned!",
        "Irrefutable mastery! Your name belongs on our brass plaque of honor!"
      ]
    },
    defeat: {
      zh: [
        "\u522B\u7070\u5FC3\uFF0C\u4F1F\u5927\u7684\u7406\u8BBA\u5F80\u5F80\u8981\u7ECF\u8FC7\u51E0\u6B21\u62D2\u7A3F\u624D\u80FD\u5C01\u795E\uFF01\u518D\u6765\u4E00\u5C40\uFF1F",
        "\u4ECA\u5929\u7684\u5B9E\u9A8C\u6682\u544A\u4E00\u6BB5\u843D\uFF0C\u6362\u5957\u6D41\u6D3E\u6211\u4EEC\u5377\u571F\u91CD\u6765\uFF01"
      ],
      en: [
        "Chin up! Even the greatest papers face rejection before changing history. Rematch?",
        "Today\u2019s trial concludes\u2014tweak the variables and run the experiment again!"
      ]
    }
  };
  function pickBanter(event, lang) {
    const pool = BANTER_LINES[event]?.[lang] ?? BANTER_LINES.idle[lang];
    return pool[Math.floor(Math.random() * pool.length)];
  }

  // src/audio/sfx.ts
  var SoundManager = class {
    ctx = null;
    sfxEnabled = true;
    musicEnabled = true;
    voiceEnabled = true;
    unlocked = false;
    // Procedural Tavern BGM scheduler
    bgmTimer = null;
    bgmStep = 0;
    bgmMasterGain = null;
    unlock() {
      if (typeof window === "undefined") return;
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
        }
      }
      if (this.ctx && this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {
        });
      }
      if (this.ctx && !this.bgmMasterGain) {
        this.bgmMasterGain = this.ctx.createGain();
        this.bgmMasterGain.gain.value = this.musicEnabled ? 0.14 : 0;
        this.bgmMasterGain.connect(this.ctx.destination);
      }
      this.unlocked = true;
      if (this.musicEnabled) {
        this.startProceduralBgm();
      }
    }
    setSfxEnabled(enabled) {
      this.sfxEnabled = enabled;
    }
    isSfxEnabled() {
      return this.sfxEnabled;
    }
    setMusicEnabled(enabled) {
      this.musicEnabled = enabled;
      this.syncBgmState();
    }
    isMusicEnabled() {
      return this.musicEnabled;
    }
    setVoiceEnabled(enabled) {
      this.voiceEnabled = enabled;
      if (!enabled) {
        this.stopSpeech();
      }
    }
    isVoiceEnabled() {
      return this.voiceEnabled;
    }
    syncBgmState() {
      if (this.bgmMasterGain && this.ctx) {
        const target = this.musicEnabled ? 0.14 : 0;
        this.bgmMasterGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.05);
      }
      if (this.unlocked && this.musicEnabled) {
        this.startProceduralBgm();
      } else if (!this.musicEnabled) {
        this.stopProceduralBgm();
      }
    }
    /**
     * Warm acoustic tavern waltz/folk loop in D Dorian (lute plucks + soft upright bass).
     */
    startProceduralBgm() {
      if (this.bgmTimer !== null || !this.ctx || typeof window === "undefined") return;
      const chords = [
        { bass: 146.83, arp: [293.66, 349.23, 440, 523.25, 440, 349.23] },
        // Dm7
        { bass: 130.81, arp: [261.63, 329.63, 392, 523.25, 392, 329.63] },
        // C
        { bass: 196, arp: [293.66, 392, 493.88, 587.33, 493.88, 392] },
        // G
        { bass: 110, arp: [220, 277.18, 329.63, 440, 392, 329.63] },
        // A7
        { bass: 146.83, arp: [293.66, 349.23, 440, 587.33, 523.25, 440] },
        // Dm
        { bass: 174.61, arp: [261.63, 349.23, 440, 523.25, 440, 349.23] },
        // F
        { bass: 130.81, arp: [261.63, 329.63, 392, 440, 392, 329.63] },
        // C6
        { bass: 146.83, arp: [293.66, 349.23, 440, 349.23, 293.66, 220] }
        // Dm cadence
      ];
      const stepMs = 340;
      const tickNote = () => {
        if (!this.ctx || !this.bgmMasterGain || !this.musicEnabled) return;
        if (this.ctx.state !== "running") return;
        const barIdx = Math.floor(this.bgmStep / 6) % chords.length;
        const beatInBar = this.bgmStep % 6;
        const chord = chords[barIdx];
        const now = this.ctx.currentTime;
        if (beatInBar === 0 || beatInBar === 3) {
          const bassFreq = beatInBar === 0 ? chord.bass : chord.bass * 1.5;
          this.scheduleBgmVoice(bassFreq, now, 0.58, "sine", beatInBar === 0 ? 0.34 : 0.16, 420);
        }
        const noteFreq = chord.arp[beatInBar];
        if (noteFreq) {
          const accent = beatInBar === 0 ? 0.24 : beatInBar === 3 ? 0.2 : 0.15;
          this.scheduleBgmVoice(noteFreq, now, 0.42, "triangle", accent, 1400);
        }
        this.bgmStep = (this.bgmStep + 1) % (chords.length * 6);
      };
      tickNote();
      this.bgmTimer = window.setInterval(tickNote, stepMs);
    }
    stopProceduralBgm() {
      if (this.bgmTimer !== null && typeof window !== "undefined") {
        window.clearInterval(this.bgmTimer);
        this.bgmTimer = null;
      }
    }
    scheduleBgmVoice(freq, startTime, duration, type, peak, filterCutoff) {
      if (!this.ctx || !this.bgmMasterGain) return;
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, startTime);
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(filterCutoff, startTime);
      gain.gain.setValueAtTime(1e-4, startTime);
      gain.gain.linearRampToValueAtTime(peak, startTime + 0.018);
      gain.gain.exponentialRampToValueAtTime(1e-4, startTime + duration);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.bgmMasterGain);
      osc.start(startTime);
      osc.stop(startTime + duration + 0.03);
    }
    /**
     * Bartender Voice using Web Speech API (zh-CN / en-US), with gentle chime fallback.
     */
    speak(text, lang) {
      if (!this.voiceEnabled || !this.unlocked || !text) return;
      if (typeof window === "undefined") return;
      const synth = window.speechSynthesis;
      if (synth && typeof SpeechSynthesisUtterance !== "undefined") {
        try {
          synth.cancel();
          const utter = new SpeechSynthesisUtterance(text);
          const targetLang = lang === "zh" ? "zh-CN" : "en-US";
          utter.lang = targetLang;
          utter.rate = lang === "zh" ? 1.08 : 1.04;
          utter.pitch = 0.96;
          utter.volume = 0.82;
          const voices = synth.getVoices?.() ?? [];
          const prefix = lang === "zh" ? "zh" : "en";
          const match = voices.find((v) => v.lang.toLowerCase() === targetLang.toLowerCase()) || voices.find((v) => v.lang.toLowerCase().startsWith(prefix));
          if (match) {
            utter.voice = match;
          }
          synth.speak(utter);
          return;
        } catch {
        }
      }
      this.playTone(587.33, 0.09, "sine", 0.07);
      this.playTone(739.99, 0.12, "sine", 0.06, void 0, 0.06);
    }
    stopSpeech() {
      if (typeof window !== "undefined" && window.speechSynthesis) {
        try {
          window.speechSynthesis.cancel();
        } catch {
        }
      }
    }
    playTone(freq, duration, type = "triangle", gainPeak = 0.14, slideTo, delay = 0) {
      if (!this.sfxEnabled || !this.ctx) return;
      const now = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (slideTo !== void 0) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), now + duration);
      }
      gain.gain.setValueAtTime(1e-4, now);
      gain.gain.linearRampToValueAtTime(gainPeak, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(1e-4, now + duration);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    }
    buy() {
      this.playTone(523.25, 0.09, "triangle", 0.14);
      this.playTone(659.25, 0.14, "triangle", 0.15, void 0, 0.07);
    }
    sell() {
      this.playTone(784, 0.08, "sine", 0.13);
      this.playTone(1046.5, 0.14, "sine", 0.14, void 0, 0.06);
    }
    reroll() {
      this.playTone(280, 0.07, "triangle", 0.1, 420);
      this.playTone(360, 0.09, "triangle", 0.1, 540, 0.06);
    }
    freeze() {
      this.playTone(980, 0.16, "sine", 0.1, 1320);
    }
    deploy() {
      this.playTone(180, 0.11, "triangle", 0.18, 95);
      this.playTone(440, 0.08, "sine", 0.09, void 0, 0.03);
    }
    upgrade() {
      [392, 493.88, 587.33, 783.99].forEach((f, i) => {
        this.playTone(f, 0.18, "triangle", 0.14, void 0, i * 0.07);
      });
    }
    triple() {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
        this.playTone(f, 0.28, "sine", 0.16, void 0, i * 0.08);
        this.playTone(f * 1.5, 0.22, "triangle", 0.07, void 0, i * 0.08 + 0.03);
      });
    }
    spell() {
      this.playTone(440, 0.16, "sine", 0.13, 880);
      this.playTone(660, 0.2, "triangle", 0.12, 1180, 0.08);
    }
    attack() {
      this.playTone(170, 0.12, "sawtooth", 0.14, 58);
      this.playTone(110, 0.1, "triangle", 0.15, 50, 0.02);
    }
    cleave() {
      this.playTone(260, 0.18, "sawtooth", 0.14, 90);
      this.playTone(520, 0.14, "triangle", 0.12, 180, 0.03);
    }
    shieldBreak() {
      this.playTone(1240, 0.14, "sine", 0.14, 620);
      this.playTone(1680, 0.1, "triangle", 0.1, 900, 0.03);
    }
    poison() {
      this.playTone(310, 0.18, "sawtooth", 0.09, 140);
    }
    buff() {
      this.playTone(480, 0.1, "sine", 0.1, 720);
    }
    reborn() {
      this.playTone(392, 0.14, "sine", 0.12, 659.25);
      this.playTone(587.33, 0.18, "triangle", 0.11, 880, 0.07);
    }
    victory() {
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
        this.playTone(f, 0.28, "triangle", 0.15, void 0, i * 0.09);
      });
    }
    defeat() {
      [392, 349.23, 311.13, 261.63].forEach((f, i) => {
        this.playTone(f, 0.28, "sawtooth", 0.1, void 0, i * 0.12);
      });
    }
    error() {
      this.playTone(180, 0.12, "sawtooth", 0.08, 130);
    }
  };
  var sfx = new SoundManager();

  // src/platform.ts
  var CAREER_STATS_KEY = "tavern_of_truths_stats_v1";
  var memoryFallback = /* @__PURE__ */ new Map();
  function createDefaultCareerStats() {
    return {
      schemaVersion: 1,
      gamesPlayed: 0,
      wins: 0,
      totalDamageDealt: 0,
      maxRoundDamage: 0,
      highestRound: 0,
      triplesMerged: 0,
      mentorPicks: {},
      cardPicks: {}
    };
  }
  function sanitizeCountMap(raw) {
    const out = {};
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return out;
    for (const [k, v] of Object.entries(raw)) {
      if (typeof k === "string" && k.length > 0 && typeof v === "number" && Number.isFinite(v) && v > 0) {
        out[k] = Math.floor(v);
      }
    }
    return out;
  }
  function toNonNegInt(val) {
    return typeof val === "number" && Number.isFinite(val) && val > 0 ? Math.floor(val) : 0;
  }
  function normalizeCareerStats(raw) {
    const def = createDefaultCareerStats();
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return def;
    const obj = raw;
    const gamesPlayed = toNonNegInt(obj.gamesPlayed);
    const wins = Math.min(gamesPlayed > 0 ? gamesPlayed : toNonNegInt(obj.wins), toNonNegInt(obj.wins));
    return {
      schemaVersion: 1,
      gamesPlayed,
      wins,
      totalDamageDealt: toNonNegInt(obj.totalDamageDealt),
      maxRoundDamage: toNonNegInt(obj.maxRoundDamage),
      highestRound: toNonNegInt(obj.highestRound),
      triplesMerged: toNonNegInt(obj.triplesMerged),
      mentorPicks: sanitizeCountMap(obj.mentorPicks),
      cardPicks: sanitizeCountMap(obj.cardPicks)
    };
  }
  function loadCareerStatsSync() {
    try {
      const rawStr = window.localStorage.getItem(CAREER_STATS_KEY);
      if (rawStr) {
        const parsed = JSON.parse(rawStr);
        return normalizeCareerStats(parsed);
      }
    } catch {
    }
    const mem = memoryFallback.get(CAREER_STATS_KEY);
    if (mem) {
      try {
        return normalizeCareerStats(JSON.parse(mem));
      } catch {
      }
    }
    return createDefaultCareerStats();
  }
  async function loadCareerStatsAsync() {
    try {
      const pfStorage = window.pillowfort?.storage;
      if (pfStorage?.get) {
        const result = await Promise.race([
          Promise.resolve(pfStorage.get(CAREER_STATS_KEY, null)),
          new Promise((resolve) => setTimeout(() => resolve(null), 400))
        ]);
        if (result !== null && result !== void 0) {
          if (typeof result === "string") {
            try {
              return normalizeCareerStats(JSON.parse(result));
            } catch {
              return null;
            }
          }
          return normalizeCareerStats(result);
        }
      }
    } catch {
    }
    return null;
  }
  function saveCareerStats(stats) {
    const normalized = normalizeCareerStats(stats);
    const serialized = JSON.stringify(normalized);
    memoryFallback.set(CAREER_STATS_KEY, serialized);
    try {
      window.localStorage.setItem(CAREER_STATS_KEY, serialized);
    } catch {
    }
    try {
      const pfStorage = window.pillowfort?.storage;
      if (pfStorage?.set) {
        Promise.resolve(pfStorage.set(CAREER_STATS_KEY, normalized)).catch(() => {
        });
      } else if (pfStorage?.setItem) {
        Promise.resolve(pfStorage.setItem(CAREER_STATS_KEY, serialized)).catch(() => {
        });
      }
    } catch {
    }
  }
  function registerCareerStatsAutoSave(getStats) {
    try {
      const pfStorage = window.pillowfort?.storage;
      if (pfStorage?.onAutoSave) {
        return pfStorage.onAutoSave(
          () => ({ [CAREER_STATS_KEY]: normalizeCareerStats(getStats()) }),
          { intervalMs: 15e3 }
        );
      }
    } catch {
    }
    return () => {
    };
  }
  async function loadSetting(key) {
    try {
      const pfStorage = window.pillowfort?.storage;
      if (pfStorage?.get) {
        const result = await Promise.race([
          Promise.resolve(pfStorage.get(key, null)),
          new Promise((resolve) => setTimeout(() => resolve(null), 300))
        ]);
        if (result !== null && result !== void 0) {
          return String(result);
        }
      } else if (pfStorage?.getItem) {
        const result = await Promise.race([
          Promise.resolve(pfStorage.getItem(key)),
          new Promise((resolve) => setTimeout(() => resolve(null), 300))
        ]);
        if (result !== null && result !== void 0) {
          return String(result);
        }
      }
    } catch {
    }
    try {
      const val = window.localStorage.getItem(key);
      if (val !== null) return val;
    } catch {
    }
    return memoryFallback.get(key) ?? null;
  }
  function saveSetting(key, value) {
    memoryFallback.set(key, value);
    try {
      window.localStorage.setItem(key, value);
    } catch {
    }
    try {
      const pfStorage = window.pillowfort?.storage;
      if (pfStorage?.set) {
        Promise.resolve(pfStorage.set(key, value)).catch(() => {
        });
      } else if (pfStorage?.setItem) {
        Promise.resolve(pfStorage.setItem(key, value)).catch(() => {
        });
      }
    } catch {
    }
  }

  // src/engine/gameEngine.ts
  var MAX_BOARD = 6;
  var MAX_HAND = 8;
  var BUY_COST = 3;
  var SELL_GAIN = 1;
  var REROLL_COST = 1;
  var ALL_TABLE_THEMES = [
    "chalkboard",
    "observatory",
    "alchemist_oak",
    "botanical"
  ];
  var uidCounter = 1;
  function nextUid(prefix) {
    uidCounter += 1;
    return `${prefix}_${uidCounter}`;
  }
  function createMinionFromCard(cardId, isGolden = false, atkBuff = 0, hpBuff = 0, bonusKeywords = []) {
    const def = CARD_BY_ID[cardId];
    if (!def) {
      throw new Error(`Unknown cardId: ${cardId}`);
    }
    const mult = isGolden ? 2 : 1;
    const baseAtk = def.atk;
    const baseHp = def.hp;
    const atk = baseAtk * mult + atkBuff;
    const hp = baseHp * mult + hpBuff;
    const keywords = new Set(def.keywords);
    if (isGolden && cardId === "einstein") {
      keywords.add("absolute");
    }
    for (const kw of bonusKeywords) {
      keywords.add(kw);
    }
    return {
      uid: nextUid("m"),
      cardId,
      isGolden,
      tier: def.tier,
      baseAtk,
      baseHp,
      atkBuff,
      hpBuff,
      atk,
      hp,
      maxHp: hp,
      keywords: Array.from(keywords),
      bonusKeywords: Array.from(new Set(bonusKeywords)),
      shieldBroken: false,
      rebornUsed: false
    };
  }
  function deepCloneBoard(board) {
    return board.map((m) => ({
      ...m,
      keywords: [...m.keywords],
      bonusKeywords: [...m.bonusKeywords],
      shieldBroken: false,
      rebornUsed: false,
      hasAttackedThisCycle: false,
      justDamaged: 0,
      justBuffed: false
    }));
  }
  function snapshotBoard(board) {
    return board.map((m) => ({
      cardId: m.cardId,
      isGolden: m.isGolden,
      tier: m.tier,
      atk: m.atk,
      hp: m.hp,
      keywords: [...m.keywords]
    }));
  }
  var GameEngine = class {
    state;
    careerStats;
    floatingTexts = [];
    toastMessage = null;
    listeners = /* @__PURE__ */ new Set();
    combat = null;
    idleTimer = 0;
    paused = false;
    constructor(initialLang = "zh") {
      this.careerStats = loadCareerStatsSync();
      this.state = this.createInitialState(initialLang);
    }
    hydrateCareerStats(loaded) {
      const cur = this.careerStats;
      const curActivity = cur.gamesPlayed + cur.totalDamageDealt + Object.values(cur.mentorPicks).reduce((a, b) => a + b, 0) + Object.values(cur.cardPicks).reduce((a, b) => a + b, 0);
      const loadedActivity = loaded.gamesPlayed + loaded.totalDamageDealt + Object.values(loaded.mentorPicks).reduce((a, b) => a + b, 0) + Object.values(loaded.cardPicks).reduce((a, b) => a + b, 0);
      if (curActivity === 0 && loadedActivity > 0) {
        this.careerStats = loaded;
        this.emit();
      }
    }
    resetCareerStats() {
      this.careerStats = createDefaultCareerStats();
      saveCareerStats(this.careerStats);
      this.showToast("statsResetDone");
      this.emit();
    }
    drawMentorChoices() {
      return [...ALL_MENTOR_IDS].sort(() => Math.random() - 0.5).slice(0, 3);
    }
    pickRandomTheme(exclude) {
      const pool = exclude ? ALL_TABLE_THEMES.filter((id) => id !== exclude) : ALL_TABLE_THEMES;
      return pool[Math.floor(Math.random() * pool.length)];
    }
    createInitialState(lang, prevTheme, bgMode = "dark") {
      const tier1Cost = TIER_CONFIG[2].baseUpgradeCost;
      const state = {
        started: false,
        lang,
        tableTheme: this.pickRandomTheme(prevTheme),
        bgMode,
        phase: "MENTOR_SELECT",
        round: 1,
        maxRounds: 10,
        playerHp: 30,
        aiHp: 30,
        playerTier: 1,
        aiTier: 1,
        upgradeCost: tier1Cost,
        compute: 3,
        maxCompute: 3,
        shop: [],
        shopFrozen: false,
        playerBoard: [],
        playerHand: [],
        mentorChoices: this.drawMentorChoices(),
        selectedMentor: null,
        mentorSkillUsed: false,
        mentorTargeting: false,
        discoveryStep: null,
        discoveryMinionChoices: [],
        discoveryChoices: [],
        combatPlayerBoard: [],
        combatEnemyBoard: [],
        combatAnim: {
          attackerUid: null,
          defenderUids: [],
          primaryDefenderUid: null,
          attackerSide: null,
          attackType: null,
          shieldBrokenUids: [],
          rebornUids: [],
          strikeSeq: 0,
          effectBanner: null,
          lastDamageDealt: null
        },
        combatSpeed: 1,
        roundHistory: [],
        winner: null,
        gameOverReason: "",
        banterText: pickBanter("start", lang),
        banterEvent: "start",
        managerMood: "smirk",
        banterTimestamp: Date.now(),
        selectedHandUid: null,
        selectedBoardUid: null,
        triplesMerged: 0,
        battlesWon: 0,
        musicEnabled: sfx.isMusicEnabled(),
        voiceEnabled: sfx.isVoiceEnabled()
      };
      state.shop = this.rollShopSlots(1);
      return state;
    }
    subscribe(fn) {
      this.listeners.add(fn);
      return () => this.listeners.delete(fn);
    }
    emit() {
      for (const fn of this.listeners) {
        fn();
      }
    }
    setPaused(p) {
      this.paused = p;
    }
    setLanguage(lang) {
      if (this.state.lang === lang) return;
      this.state.lang = lang;
      this.state.banterText = pickBanter(this.state.banterEvent, lang);
      this.emit();
    }
    cycleTableTheme() {
      const idx = ALL_TABLE_THEMES.indexOf(this.state.tableTheme);
      const next = ALL_TABLE_THEMES[(idx + 1) % ALL_TABLE_THEMES.length];
      this.state.tableTheme = next;
      this.showToast(`theme_${next}`);
      this.emit();
      return next;
    }
    setBgMode(mode) {
      if (this.state.bgMode === mode) return;
      this.state.bgMode = mode;
      this.emit();
    }
    toggleBgMode() {
      const next = this.state.bgMode === "dark" ? "beige" : "dark";
      this.state.bgMode = next;
      this.showToast(next === "beige" ? "bgModeSwitchedBeige" : "bgModeSwitchedDark");
      this.emit();
      return next;
    }
    setMusicEnabled(enabled) {
      this.state.musicEnabled = enabled;
      sfx.setMusicEnabled(enabled);
      this.emit();
    }
    toggleMusic() {
      sfx.unlock();
      const next = !this.state.musicEnabled;
      this.state.musicEnabled = next;
      sfx.setMusicEnabled(next);
      this.emit();
      return next;
    }
    setVoiceEnabled(enabled) {
      this.state.voiceEnabled = enabled;
      sfx.setVoiceEnabled(enabled);
      this.emit();
    }
    toggleVoice() {
      sfx.unlock();
      const next = !this.state.voiceEnabled;
      this.state.voiceEnabled = next;
      sfx.setVoiceEnabled(next);
      this.emit();
      return next;
    }
    toggleCombatSpeed() {
      const order = [0.5, 1, 2, 4];
      const idx = order.indexOf(this.state.combatSpeed);
      this.state.combatSpeed = order[(idx + 1) % order.length];
      this.emit();
    }
    startGame() {
      sfx.unlock();
      this.state.started = true;
      if (!this.state.selectedMentor) {
        this.state.phase = "MENTOR_SELECT";
        if (this.state.mentorChoices.length === 0) {
          this.state.mentorChoices = this.drawMentorChoices();
        }
      }
      this.say("start", "smirk", true);
      this.emit();
    }
    restartGame() {
      sfx.unlock();
      const lang = this.state.lang;
      const prevTheme = this.state.tableTheme;
      const bgMode = this.state.bgMode;
      const musicEnabled = this.state.musicEnabled;
      const voiceEnabled = this.state.voiceEnabled;
      const speed = this.state.combatSpeed;
      this.combat = null;
      this.floatingTexts = [];
      this.toastMessage = null;
      this.idleTimer = 0;
      this.state = this.createInitialState(lang, prevTheme, bgMode);
      this.state.started = true;
      this.state.musicEnabled = musicEnabled;
      this.state.voiceEnabled = voiceEnabled;
      this.state.combatSpeed = speed;
      this.say("start", "smirk", true);
      this.emit();
    }
    // ===================== MENTOR SELECTION & SKILLS =====================
    selectMentor(mentorId) {
      if (this.state.phase !== "MENTOR_SELECT") return false;
      if (!this.state.mentorChoices.includes(mentorId)) return false;
      this.state.selectedMentor = mentorId;
      this.state.mentorChoices = [];
      this.state.mentorSkillUsed = false;
      this.state.mentorTargeting = false;
      this.careerStats.mentorPicks[mentorId] = (this.careerStats.mentorPicks[mentorId] ?? 0) + 1;
      this.careerStats.highestRound = Math.max(this.careerStats.highestRound, this.state.round);
      saveCareerStats(this.careerStats);
      if (mentorId === "ada_lovelace") {
        this.state.maxCompute = 4;
        this.state.compute = 4;
      } else if (mentorId === "zhu_chongzhi") {
        this.state.upgradeCost = Math.max(0, TIER_CONFIG[2].baseUpgradeCost - 1);
      }
      this.state.phase = "SHOP_PHASE";
      sfx.upgrade();
      const def = MENTOR_DEFS[mentorId];
      this.showToast(
        this.state.lang === "zh" ? `${def.nameZh} \xB7 ${def.skillNameZh}` : `${def.name} \xB7 ${def.skillName}`,
        false
      );
      this.emit();
      return true;
    }
    cancelMentorTargeting() {
      if (!this.state.mentorTargeting) return;
      this.state.mentorTargeting = false;
      this.emit();
    }
    activateMentorSkill() {
      if (this.state.phase !== "SHOP_PHASE") return false;
      const mentorId = this.state.selectedMentor;
      if (!mentorId) return false;
      const def = MENTOR_DEFS[mentorId];
      if (def.kind !== "active") return false;
      if (this.state.mentorTargeting) {
        this.state.mentorTargeting = false;
        this.emit();
        return true;
      }
      if (this.state.mentorSkillUsed) {
        sfx.error();
        this.emit();
        return false;
      }
      if (this.state.compute < def.cost) {
        sfx.error();
        this.showToast("notEnoughCompute");
        this.emit();
        return false;
      }
      if (!def.needsTarget) {
        if (mentorId === "hypatia") {
          this.state.compute -= def.cost;
          this.state.mentorSkillUsed = true;
          this.state.shopFrozen = false;
          this.state.shop = this.rollShopSlots(this.state.playerTier);
          let keynesTriggered = false;
          for (const m of this.state.playerBoard) {
            if (m.cardId === "keynes") {
              const gain = m.isGolden ? 2 : 1;
              this.applyPermanentBuff(m, gain, gain);
              this.pushFloat(m.uid, `+${gain}/+${gain}`, "#FBBF24");
              keynesTriggered = true;
            }
          }
          sfx.reroll();
          if (keynesTriggered) sfx.buff();
          this.showToast(
            this.state.lang === "zh" ? def.skillNameZh : def.skillName,
            false
          );
          this.say("reroll", keynesTriggered ? "amazed" : "wink");
          this.emit();
          return true;
        }
        return false;
      }
      if (this.state.playerBoard.length === 0) {
        sfx.error();
        this.showToast("mentorNoTargets");
        this.emit();
        return false;
      }
      this.state.selectedHandUid = null;
      this.state.selectedBoardUid = null;
      this.state.mentorTargeting = true;
      this.emit();
      return true;
    }
    applyMentorSkillToTarget(targetBoardUid) {
      if (this.state.phase !== "SHOP_PHASE") return false;
      if (!this.state.mentorTargeting || this.state.mentorSkillUsed) return false;
      const mentorId = this.state.selectedMentor;
      if (!mentorId) return false;
      const def = MENTOR_DEFS[mentorId];
      if (def.kind !== "active" || !def.needsTarget) return false;
      const target = this.state.playerBoard.find((m) => m.uid === targetBoardUid);
      if (!target) return false;
      if (this.state.compute < def.cost) {
        sfx.error();
        this.showToast("notEnoughCompute");
        this.state.mentorTargeting = false;
        this.emit();
        return false;
      }
      this.state.compute -= def.cost;
      this.state.mentorSkillUsed = true;
      this.state.mentorTargeting = false;
      if (mentorId === "archimedes") {
        this.applyPermanentBuff(target, 1, 1);
        this.pushFloat(target.uid, "+1/+1", "#FBBF24");
        sfx.buff();
      } else if (mentorId === "ibn_al_haytham") {
        target.tempAbsolute = true;
        this.pushFloat(target.uid, "|x|", "#38BDF8");
        sfx.spell();
      }
      this.showToast(
        this.state.lang === "zh" ? def.skillNameZh : def.skillName,
        false
      );
      this.say("spell", "wink");
      this.emit();
      return true;
    }
    say(event, mood = "neutral", speakAloud = true) {
      this.state.banterEvent = event;
      this.state.banterText = pickBanter(event, this.state.lang);
      this.state.managerMood = mood;
      this.state.banterTimestamp = Date.now();
      this.idleTimer = 0;
      if (speakAloud && this.state.started) {
        sfx.speak(this.state.banterText, this.state.lang);
      }
    }
    pokeManager() {
      sfx.unlock();
      const moods = ["wink", "smirk", "amazed"];
      const mood = moods[Math.floor(Math.random() * moods.length)];
      this.say("click", mood, true);
      sfx.buff();
      this.emit();
    }
    notifyToast(keyOrText, isKey = true) {
      this.showToast(keyOrText, isKey);
      this.emit();
    }
    showToast(keyOrText, isKey = true) {
      const text = isKey ? t(keyOrText, this.state.lang) : keyOrText;
      this.toastMessage = { text, until: Date.now() + 2100 };
    }
    pushFloat(targetUid, text, color) {
      this.floatingTexts.push({
        id: nextUid("ft"),
        targetUid,
        text,
        color,
        createdAt: Date.now()
      });
      if (this.floatingTexts.length > 24) {
        this.floatingTexts.shift();
      }
    }
    rollShopSlots(tier) {
      const eligible = CARD_POOL.filter((c) => c.tier <= tier);
      const count = TIER_CONFIG[tier].shopSlots;
      const slots = [];
      for (let i = 0; i < count; i++) {
        const pick = eligible[Math.floor(Math.random() * eligible.length)];
        slots.push({
          uid: nextUid("shop"),
          cardId: pick.id,
          frozen: false
        });
      }
      return slots;
    }
    // ===================== SHOP ACTIONS =====================
    buyFromShop(shopUid) {
      if (this.state.phase !== "SHOP_PHASE") return false;
      const idx = this.state.shop.findIndex((s) => s.uid === shopUid);
      if (idx === -1) return false;
      if (this.state.compute < BUY_COST) {
        sfx.error();
        this.showToast("notEnoughCompute");
        this.emit();
        return false;
      }
      const slot = this.state.shop[idx];
      const wouldTriple = this.countNonGoldenCopies(slot.cardId) >= 2;
      if (this.state.playerHand.length >= MAX_HAND && !wouldTriple) {
        sfx.error();
        this.showToast("handFull");
        this.emit();
        return false;
      }
      this.state.compute -= BUY_COST;
      this.state.shop.splice(idx, 1);
      const minion = createMinionFromCard(slot.cardId, false);
      this.state.playerHand.push({ kind: "minion", uid: minion.uid, minion });
      this.state.selectedHandUid = null;
      this.state.selectedBoardUid = null;
      this.careerStats.cardPicks[slot.cardId] = (this.careerStats.cardPicks[slot.cardId] ?? 0) + 1;
      saveCareerStats(this.careerStats);
      sfx.buy();
      const merged = this.checkAndPerformTripleMerge(slot.cardId);
      if (!merged) {
        this.say("buy", "smirk");
      }
      this.emit();
      return true;
    }
    rerollShop() {
      if (this.state.phase !== "SHOP_PHASE") return false;
      if (this.state.compute < REROLL_COST) {
        sfx.error();
        this.showToast("notEnoughCompute");
        this.emit();
        return false;
      }
      this.state.compute -= REROLL_COST;
      this.state.shopFrozen = false;
      this.state.shop = this.rollShopSlots(this.state.playerTier);
      let keynesTriggered = false;
      for (const m of this.state.playerBoard) {
        if (m.cardId === "keynes") {
          const gain = m.isGolden ? 2 : 1;
          this.applyPermanentBuff(m, gain, gain);
          this.pushFloat(m.uid, `+${gain}/+${gain}`, "#FBBF24");
          keynesTriggered = true;
        }
      }
      sfx.reroll();
      if (keynesTriggered) sfx.buff();
      this.say("reroll", keynesTriggered ? "amazed" : "wink");
      this.emit();
      return true;
    }
    toggleFreezeShop() {
      if (this.state.phase !== "SHOP_PHASE") return false;
      this.state.shopFrozen = !this.state.shopFrozen;
      for (const slot of this.state.shop) {
        slot.frozen = this.state.shopFrozen;
      }
      sfx.freeze();
      if (this.state.shopFrozen) {
        this.say("freeze", "wink");
      }
      this.emit();
      return true;
    }
    upgradeTier() {
      if (this.state.phase !== "SHOP_PHASE") return false;
      if (this.state.playerTier >= 4) return false;
      if (this.state.compute < this.state.upgradeCost) {
        sfx.error();
        this.showToast("notEnoughCompute");
        this.emit();
        return false;
      }
      this.state.compute -= this.state.upgradeCost;
      this.state.playerTier = this.state.playerTier + 1;
      if (this.state.playerTier < 4) {
        const nextTier = this.state.playerTier + 1;
        const discount = this.state.selectedMentor === "zhu_chongzhi" ? 1 : 0;
        this.state.upgradeCost = Math.max(0, TIER_CONFIG[nextTier].baseUpgradeCost - discount);
      } else {
        this.state.upgradeCost = 0;
      }
      sfx.upgrade();
      this.say("upgrade", "amazed");
      this.emit();
      return true;
    }
    sellBoardMinion(minionUid) {
      if (this.state.phase !== "SHOP_PHASE") return false;
      const idx = this.state.playerBoard.findIndex((m) => m.uid === minionUid);
      if (idx === -1) return false;
      this.state.playerBoard.splice(idx, 1);
      this.state.compute = Math.min(10, this.state.compute + SELL_GAIN);
      if (this.state.selectedBoardUid === minionUid) {
        this.state.selectedBoardUid = null;
      }
      sfx.sell();
      this.say("sell", "smirk");
      this.emit();
      return true;
    }
    reorderBoard(fromIndex, toIndex) {
      if (this.state.phase !== "SHOP_PHASE") return false;
      const board = this.state.playerBoard;
      if (fromIndex < 0 || fromIndex >= board.length || toIndex < 0 || toIndex >= board.length || fromIndex === toIndex) {
        return false;
      }
      const [moved] = board.splice(fromIndex, 1);
      board.splice(toIndex, 0, moved);
      sfx.deploy();
      this.emit();
      return true;
    }
    playHandMinion(handUid, insertIndex) {
      if (this.state.phase !== "SHOP_PHASE") return false;
      const handIdx = this.state.playerHand.findIndex((h) => h.uid === handUid);
      if (handIdx === -1) return false;
      const item = this.state.playerHand[handIdx];
      if (item.kind !== "minion") return false;
      if (this.state.playerBoard.length >= MAX_BOARD) {
        sfx.error();
        this.showToast("boardFull");
        this.emit();
        return false;
      }
      this.state.playerHand.splice(handIdx, 1);
      const minion = item.minion;
      const clampedIdx = insertIndex === void 0 ? this.state.playerBoard.length : Math.max(0, Math.min(this.state.playerBoard.length, insertIndex));
      this.state.playerBoard.splice(clampedIdx, 0, minion);
      this.state.selectedHandUid = null;
      this.state.selectedBoardUid = null;
      sfx.deploy();
      this.triggerBattlecry(minion, clampedIdx);
      if (minion.isGolden) {
        this.openDiscoveryModal();
      }
      this.emit();
      return true;
    }
    getBattlecryMultiplier() {
      let mult = 1;
      for (const m of this.state.playerBoard) {
        if (m.cardId === "aristotle") {
          mult = Math.max(mult, m.isGolden ? 3 : 2);
        }
      }
      return mult;
    }
    triggerBattlecry(minion, boardIdx) {
      const def = CARD_BY_ID[minion.cardId];
      if (!def || !minion.keywords.includes("battlecry")) return;
      const repeats = this.getBattlecryMultiplier();
      for (let r = 0; r < repeats; r++) {
        if (minion.cardId === "adam_smith") {
          const gain = minion.isGolden ? 2 : 1;
          this.state.compute = Math.min(12, this.state.compute + gain);
          this.pushFloat(minion.uid, `+${gain} \u26A1`, "#FACC15");
          sfx.buff();
        } else if (minion.cardId === "mendel") {
          const count = minion.isGolden ? 2 : 1;
          const peaDef = TOKEN_POOL.dominant_pea;
          for (let c = 0; c < count; c++) {
            if (this.state.playerBoard.length >= MAX_BOARD) break;
            const pea = createMinionFromCard(peaDef.id, minion.isGolden);
            const currentIdx = this.state.playerBoard.indexOf(minion);
            const targetIdx = currentIdx >= 0 ? currentIdx + 1 : boardIdx + 1;
            this.state.playerBoard.splice(targetIdx, 0, pea);
            this.pushFloat(pea.uid, `+${pea.atk}/${pea.hp}`, "#4ADE80");
          }
          sfx.buff();
        } else if (minion.cardId === "gauss") {
          const gain = minion.isGolden ? 2 : 1;
          const count = this.state.playerBoard.length;
          for (let i = 0; i < count; i++) {
            if (this.state.playerBoard.length === 0) break;
            const ally = this.state.playerBoard[Math.floor(Math.random() * this.state.playerBoard.length)];
            this.applyPermanentBuff(ally, gain, gain);
            this.pushFloat(ally.uid, `+${gain}/+${gain}`, "#60A5FA");
          }
          sfx.buff();
        }
      }
    }
    // ===================== TRIPLE MERGE & DISCOVERY =====================
    countNonGoldenCopies(cardId) {
      let count = 0;
      for (const m of this.state.playerBoard) {
        if (m.cardId === cardId && !m.isGolden) count += 1;
      }
      for (const h of this.state.playerHand) {
        if (h.kind === "minion" && h.minion.cardId === cardId && !h.minion.isGolden) {
          count += 1;
        }
      }
      return count;
    }
    checkAndPerformTripleMerge(cardId) {
      const def = CARD_BY_ID[cardId];
      if (!def || def.isToken) return false;
      if (this.countNonGoldenCopies(cardId) < 3) return false;
      const collected = [];
      for (let i = this.state.playerHand.length - 1; i >= 0 && collected.length < 3; i--) {
        const h = this.state.playerHand[i];
        if (h.kind === "minion" && h.minion.cardId === cardId && !h.minion.isGolden) {
          collected.push(h.minion);
          this.state.playerHand.splice(i, 1);
        }
      }
      for (let i = this.state.playerBoard.length - 1; i >= 0 && collected.length < 3; i--) {
        const m = this.state.playerBoard[i];
        if (m.cardId === cardId && !m.isGolden) {
          collected.push(m);
          this.state.playerBoard.splice(i, 1);
        }
      }
      const sumAtkBuff = collected.reduce((acc, m) => acc + m.atkBuff, 0);
      const sumHpBuff = collected.reduce((acc, m) => acc + m.hpBuff, 0);
      const mergedBonusKeywords = /* @__PURE__ */ new Set();
      for (const m of collected) {
        for (const kw of m.bonusKeywords) mergedBonusKeywords.add(kw);
      }
      const golden = createMinionFromCard(
        cardId,
        true,
        sumAtkBuff,
        sumHpBuff,
        Array.from(mergedBonusKeywords)
      );
      this.state.playerHand.push({ kind: "minion", uid: golden.uid, minion: golden });
      this.state.triplesMerged += 1;
      this.careerStats.triplesMerged += 1;
      saveCareerStats(this.careerStats);
      sfx.triple();
      this.showToast("tripleBanner");
      this.say("triple", "amazed");
      return true;
    }
    openDiscoveryModal() {
      const targetTier = Math.min(4, this.state.playerTier + 1);
      const primaryPool = CARD_POOL.filter((c) => c.tier === targetTier).map((c) => c.id);
      const shuffledPrimary = [...primaryPool].sort(() => Math.random() - 0.5);
      const minionChoices = [...shuffledPrimary.slice(0, 3)];
      if (minionChoices.length < 3) {
        const fallbackPool = CARD_POOL.filter(
          (c) => c.tier === Math.max(1, targetTier - 1) && !minionChoices.includes(c.id)
        ).map((c) => c.id).sort(() => Math.random() - 0.5);
        for (const id of fallbackPool) {
          if (minionChoices.length >= 3) break;
          minionChoices.push(id);
        }
      }
      const shuffledSpells = [...ALL_OPERATOR_SPELL_IDS].sort(() => Math.random() - 0.5);
      this.state.discoveryStep = "minion";
      this.state.discoveryMinionChoices = minionChoices;
      this.state.discoveryChoices = shuffledSpells.slice(0, 3);
      this.state.phase = "DISCOVERY_MODAL";
      sfx.triple();
    }
    pickDiscoveryMinion(cardId) {
      if (this.state.phase !== "DISCOVERY_MODAL" || this.state.discoveryStep !== "minion") {
        return false;
      }
      if (!this.state.discoveryMinionChoices.includes(cardId)) return false;
      const minion = createMinionFromCard(cardId, false);
      this.state.playerHand.push({
        kind: "minion",
        uid: minion.uid,
        minion
      });
      this.careerStats.cardPicks[cardId] = (this.careerStats.cardPicks[cardId] ?? 0) + 1;
      saveCareerStats(this.careerStats);
      this.checkAndPerformTripleMerge(cardId);
      this.state.discoveryMinionChoices = [];
      this.state.discoveryStep = "spell";
      sfx.buy();
      this.emit();
      return true;
    }
    pickDiscoverySpell(spellId) {
      if (this.state.phase !== "DISCOVERY_MODAL" || this.state.discoveryStep !== "spell") {
        return false;
      }
      if (!this.state.discoveryChoices.includes(spellId)) return false;
      this.state.playerHand.push({
        kind: "spell",
        uid: nextUid("sp"),
        spellId
      });
      this.state.discoveryStep = null;
      this.state.discoveryMinionChoices = [];
      this.state.discoveryChoices = [];
      this.state.phase = "SHOP_PHASE";
      sfx.spell();
      this.emit();
      return true;
    }
    applyOperatorSpell(spellHandUid, targetBoardUid) {
      if (this.state.phase !== "SHOP_PHASE") return false;
      const hIdx = this.state.playerHand.findIndex((h) => h.uid === spellHandUid);
      if (hIdx === -1) return false;
      const item = this.state.playerHand[hIdx];
      if (item.kind !== "spell") return false;
      const target = this.state.playerBoard.find((m) => m.uid === targetBoardUid);
      if (!target) return false;
      const spell = OPERATOR_SPELLS[item.spellId];
      this.state.playerHand.splice(hIdx, 1);
      this.state.selectedHandUid = null;
      switch (item.spellId) {
        case "absolute_op":
          this.grantPermanentKeyword(target, "absolute");
          this.pushFloat(target.uid, "|x|", "#38BDF8");
          break;
        case "second_derivative_op":
          this.grantPermanentKeyword(target, "second_derivative");
          this.pushFloat(target.uid, "f''", "#C084FC");
          break;
        case "annihilator_op":
          this.grantPermanentKeyword(target, "annihilator");
          this.pushFloat(target.uid, "\xD70", "#34D399");
          break;
        case "attractor_op":
          this.grantPermanentKeyword(target, "attractor");
          this.applyPermanentBuff(target, 0, 3);
          this.pushFloat(target.uid, "\u25CE +0/+3", "#FBBF24");
          break;
        case "laplace_transform": {
          const oldAtk = target.atk;
          const oldHp = target.hp;
          const newAtk = oldHp + 2;
          const newHp = oldAtk + 2;
          const mult = target.isGolden ? 2 : 1;
          target.atk = newAtk;
          target.hp = newHp;
          target.maxHp = newHp;
          target.atkBuff = newAtk - target.baseAtk * mult;
          target.hpBuff = newHp - target.baseHp * mult;
          this.pushFloat(target.uid, `\u2112 ${newAtk}/${newHp}`, "#F472B6");
          break;
        }
        case "taylor_expansion":
          this.applyPermanentBuff(target, 3, 3);
          this.pushFloat(target.uid, "+3/+3", "#FB923C");
          break;
      }
      sfx.spell();
      this.say("spell", "wink");
      this.showToast(`${this.state.lang === "zh" ? spell.nameZh : spell.name}`, false);
      this.emit();
      return true;
    }
    applyPermanentBuff(minion, dAtk, dHp) {
      minion.atk += dAtk;
      minion.hp += dHp;
      minion.maxHp += dHp;
      minion.atkBuff += dAtk;
      minion.hpBuff += dHp;
    }
    grantPermanentKeyword(minion, kw) {
      if (!minion.keywords.includes(kw)) {
        minion.keywords.push(kw);
      }
      if (!minion.bonusKeywords.includes(kw)) {
        minion.bonusKeywords.push(kw);
      }
    }
    // ===================== SELECTION HELPERS =====================
    selectHandItem(uid) {
      if (this.state.phase !== "SHOP_PHASE") return;
      this.state.mentorTargeting = false;
      this.state.selectedBoardUid = null;
      this.state.selectedHandUid = this.state.selectedHandUid === uid ? null : uid;
      this.emit();
    }
    selectBoardMinion(uid) {
      if (this.state.phase !== "SHOP_PHASE") return;
      if (this.state.mentorTargeting && uid) {
        this.applyMentorSkillToTarget(uid);
        return;
      }
      if (this.state.selectedHandUid && uid) {
        const handItem = this.state.playerHand.find((h) => h.uid === this.state.selectedHandUid);
        if (handItem?.kind === "spell") {
          this.applyOperatorSpell(handItem.uid, uid);
          return;
        }
      }
      this.state.selectedHandUid = null;
      this.state.selectedBoardUid = this.state.selectedBoardUid === uid ? null : uid;
      this.emit();
    }
    // ===================== AI BUDGET GENERATOR =====================
    generateAiBoard(round) {
      const aiTier = Math.min(4, Math.max(1, Math.ceil(round / 2.2)));
      this.state.aiTier = aiTier;
      const eligible = CARD_POOL.filter((c) => c.tier <= aiTier);
      const topTierPool = eligible.filter((c) => c.tier === aiTier);
      const highTierPool = eligible.filter((c) => c.tier >= Math.max(1, aiTier - 1));
      let budget = Math.round(round * 3.5 + 3);
      const board = [];
      while (budget >= BUY_COST && board.length < MAX_BOARD) {
        const roll = Math.random();
        let pick = eligible[Math.floor(Math.random() * eligible.length)];
        if (roll < 0.35 && topTierPool.length > 0) {
          pick = topTierPool[Math.floor(Math.random() * topTierPool.length)];
        } else if (roll < 0.7 && highTierPool.length > 0) {
          pick = highTierPool[Math.floor(Math.random() * highTierPool.length)];
        }
        const unit = createMinionFromCard(pick.id, false);
        board.push(unit);
        budget -= BUY_COST;
      }
      while (budget >= 2 && board.length > 0) {
        const target = board[Math.floor(Math.random() * board.length)];
        const bonus = round >= 6 ? 2 : 1;
        this.applyPermanentBuff(target, bonus, bonus);
        budget -= 2;
      }
      if (round >= 2 && board.length > 0) {
        const extraBuffs = Math.floor(round / 2);
        for (let i = 0; i < extraBuffs; i++) {
          const target = board[Math.floor(Math.random() * board.length)];
          const dAtk = Math.random() < 0.65 ? 1 : 2;
          const dHp = Math.random() < 0.65 ? 1 : 2;
          this.applyPermanentBuff(target, dAtk, dHp);
        }
      }
      const opKeywords = ["absolute", "second_derivative", "annihilator", "attractor"];
      if (round >= 3 && board.length > 0 && Math.random() < 0.35) {
        const idx = Math.floor(Math.random() * board.length);
        const old = board[idx];
        const extraKw = opKeywords[Math.floor(Math.random() * opKeywords.length)];
        const golden = createMinionFromCard(old.cardId, true, old.atkBuff, old.hpBuff, [extraKw]);
        board[idx] = golden;
      }
      board.sort(() => Math.random() - 0.5);
      return board;
    }
    getCurrentRoundRecord() {
      const hist = this.state.roundHistory;
      if (hist.length === 0) return null;
      const last = hist[hist.length - 1];
      return last.round === this.state.round ? last : null;
    }
    pushCombatLog(entry) {
      const rec = this.getCurrentRoundRecord();
      if (!rec) return;
      rec.logs.push({
        ...entry,
        id: nextUid("log")
      });
    }
    // ===================== COMBAT PHASE =====================
    startCombat() {
      if (this.state.phase !== "SHOP_PHASE") return false;
      sfx.unlock();
      this.state.selectedHandUid = null;
      this.state.selectedBoardUid = null;
      this.state.mentorTargeting = false;
      this.state.combatPlayerBoard = deepCloneBoard(this.state.playerBoard);
      for (const m of this.state.combatPlayerBoard) {
        if (m.tempAbsolute && !m.keywords.includes("absolute")) {
          m.keywords.push("absolute");
        }
      }
      this.state.combatEnemyBoard = this.generateAiBoard(this.state.round);
      this.state.roundHistory.push({
        round: this.state.round,
        playerTier: this.state.playerTier,
        aiTier: this.state.aiTier,
        playerLineup: snapshotBoard(this.state.combatPlayerBoard),
        enemyLineup: snapshotBoard(this.state.combatEnemyBoard),
        logs: [],
        outcome: null,
        damage: 0,
        playerHpAfter: this.state.playerHp,
        aiHpAfter: this.state.aiHp
      });
      this.state.phase = "COMBAT_PHASE";
      this.state.combatAnim = {
        attackerUid: null,
        defenderUids: [],
        primaryDefenderUid: null,
        attackerSide: null,
        attackType: null,
        shieldBrokenUids: [],
        rebornUids: [],
        strikeSeq: 0,
        effectBanner: t("startOfCombat", this.state.lang),
        lastDamageDealt: null
      };
      const pCount = this.state.combatPlayerBoard.length;
      const eCount = this.state.combatEnemyBoard.length;
      const activeSide = pCount > eCount ? "player" : eCount > pCount ? "enemy" : Math.random() < 0.5 ? "player" : "enemy";
      const startQueue = [];
      const pushStartTriggers = (side, board) => {
        for (const m of board) {
          if (m.cardId === "euclid" && m.isGolden || m.cardId === "curie" || m.cardId === "einstein") {
            startQueue.push({ side, uid: m.uid });
          }
        }
      };
      if (activeSide === "player") {
        pushStartTriggers("player", this.state.combatPlayerBoard);
        pushStartTriggers("enemy", this.state.combatEnemyBoard);
      } else {
        pushStartTriggers("enemy", this.state.combatEnemyBoard);
        pushStartTriggers("player", this.state.combatPlayerBoard);
      }
      this.combat = {
        stage: startQueue.length > 0 ? "start_of_combat" : "fighting",
        startQueue,
        activeSide,
        playerNextIdx: 0,
        enemyNextIdx: 0,
        pendingSecondAttack: null,
        timer: 0.45,
        safetyTurns: 0
      };
      this.say("combatStart", "smirk");
      sfx.attack();
      this.emit();
      return true;
    }
    tick(dt) {
      if (this.paused || !this.state.started) return;
      const now = Date.now();
      const floatLifetime = this.state.phase === "COMBAT_PHASE" ? Math.max(450, 1100 / this.state.combatSpeed) : 1100;
      if (this.floatingTexts.length > 0) {
        this.floatingTexts = this.floatingTexts.filter((f) => now - f.createdAt < floatLifetime);
      }
      if (this.toastMessage && now > this.toastMessage.until) {
        this.toastMessage = null;
        this.emit();
      }
      if (this.state.phase === "SHOP_PHASE") {
        this.idleTimer += dt;
        if (this.idleTimer >= 18) {
          this.idleTimer = 0;
          this.say("idle", "wink", false);
          this.emit();
        }
        return;
      }
      if (this.state.phase === "COMBAT_PHASE" && this.combat) {
        this.combat.timer -= dt * this.state.combatSpeed;
        if (this.combat.timer <= 0) {
          this.stepCombat();
        }
      }
    }
    stepCombat() {
      if (!this.combat) return;
      const c = this.combat;
      this.state.combatAnim.attackerUid = null;
      this.state.combatAnim.defenderUids = [];
      this.state.combatAnim.primaryDefenderUid = null;
      this.state.combatAnim.attackerSide = null;
      this.state.combatAnim.attackType = null;
      this.state.combatAnim.shieldBrokenUids = [];
      this.state.combatAnim.rebornUids = [];
      this.state.combatAnim.effectBanner = null;
      if (c.stage === "start_of_combat") {
        if (this.isCombatOver()) {
          c.stage = "resolve_round";
          c.timer = 0.55;
          this.emit();
          return;
        }
        const next = c.startQueue.shift();
        if (!next) {
          c.stage = "fighting";
          c.timer = 0.35;
          this.emit();
          return;
        }
        const myBoard = next.side === "player" ? this.state.combatPlayerBoard : this.state.combatEnemyBoard;
        const oppBoard = next.side === "player" ? this.state.combatEnemyBoard : this.state.combatPlayerBoard;
        const unitIdx = myBoard.findIndex((m) => m.uid === next.uid && m.hp > 0);
        if (unitIdx === -1) {
          c.timer = 0.05;
          return;
        }
        const unit = myBoard[unitIdx];
        if (unit.cardId === "euclid" && unit.isGolden) {
          const rightAlly = myBoard[unitIdx + 1];
          if (rightAlly && !rightAlly.keywords.includes("absolute")) {
            rightAlly.keywords.push("absolute");
            rightAlly.shieldBroken = false;
            this.state.combatAnim.attackerUid = unit.uid;
            this.state.combatAnim.defenderUids = [rightAlly.uid];
            this.state.combatAnim.primaryDefenderUid = rightAlly.uid;
            this.state.combatAnim.attackerSide = next.side;
            this.state.combatAnim.attackType = "buff";
            this.state.combatAnim.strikeSeq += 1;
            this.pushFloat(rightAlly.uid, "+|x|", "#38BDF8");
            this.pushCombatLog({
              kind: "start_buff",
              actorSide: next.side,
              actorCardId: unit.cardId,
              actorGolden: unit.isGolden,
              targetSide: next.side,
              targetCardId: rightAlly.cardId,
              targetGolden: rightAlly.isGolden
            });
            sfx.buff();
          }
          c.timer = 0.55;
        } else if (unit.cardId === "curie") {
          const shots = unit.isGolden ? 2 : 1;
          const targetSide = next.side === "player" ? "enemy" : "player";
          for (let s = 0; s < shots; s++) {
            const livingOpp = oppBoard.filter((e) => e.hp > 0);
            if (livingOpp.length === 0) break;
            const target = livingOpp[Math.floor(Math.random() * livingOpp.length)];
            this.state.combatAnim.attackerUid = unit.uid;
            this.state.combatAnim.defenderUids = [target.uid];
            this.state.combatAnim.primaryDefenderUid = target.uid;
            this.state.combatAnim.attackerSide = next.side;
            this.state.combatAnim.attackType = "radiation";
            this.state.combatAnim.strikeSeq += 1;
            const res = this.dealDamage(unit, target, 1, targetSide, true);
            this.pushCombatLog({
              kind: "start_radiation",
              actorSide: next.side,
              actorCardId: unit.cardId,
              actorGolden: unit.isGolden,
              targetSide,
              targetCardId: target.cardId,
              targetGolden: target.isGolden,
              damage: res.dealt,
              shieldBroken: res.shieldBroken,
              lethal: res.lethal
            });
            this.cleanupDeaths();
          }
          c.timer = 0.72;
        } else if (unit.cardId === "einstein") {
          if (oppBoard.some((e) => e.hp > 0)) {
            this.performSingleStrike(next.side, unit);
            this.cleanupDeaths();
          }
          c.timer = 0.78;
        } else {
          c.timer = 0.1;
        }
        if (c.startQueue.length === 0 && c.stage === "start_of_combat") {
          c.stage = "fighting";
        }
        this.emit();
        return;
      }
      if (c.stage === "fighting") {
        c.safetyTurns += 1;
        if (this.isCombatOver() || c.safetyTurns > 80) {
          c.stage = "resolve_round";
          c.timer = 0.65;
          this.emit();
          return;
        }
        if (c.pendingSecondAttack) {
          const pending = c.pendingSecondAttack;
          c.pendingSecondAttack = null;
          const board = pending.side === "player" ? this.state.combatPlayerBoard : this.state.combatEnemyBoard;
          const attacker2 = board.find((m) => m.uid === pending.uid && m.hp > 0 && m.atk > 0);
          if (attacker2 && !this.isCombatOver()) {
            this.performSingleStrike(pending.side, attacker2);
            this.cleanupDeaths();
            c.timer = 0.78;
            this.emit();
            return;
          }
        }
        let side = c.activeSide;
        let attacker = this.pickNextAttacker(side);
        if (!attacker) {
          side = side === "player" ? "enemy" : "player";
          attacker = this.pickNextAttacker(side);
        }
        if (!attacker) {
          c.stage = "resolve_round";
          c.timer = 0.6;
          this.emit();
          return;
        }
        this.performSingleStrike(side, attacker);
        this.cleanupDeaths();
        const attackerBoard = side === "player" ? this.state.combatPlayerBoard : this.state.combatEnemyBoard;
        const stillAlive = attackerBoard.find((m) => m.uid === attacker.uid && m.hp > 0);
        if (stillAlive && stillAlive.keywords.includes("second_derivative") && !this.isCombatOver()) {
          c.pendingSecondAttack = { side, uid: stillAlive.uid };
        }
        c.activeSide = side === "player" ? "enemy" : "player";
        c.timer = 0.84;
        this.emit();
        return;
      }
      if (c.stage === "resolve_round") {
        this.resolveCombatOutcome();
        c.stage = "done";
        c.timer = 1.35;
        this.emit();
        return;
      }
      if (c.stage === "done") {
        this.finishCombatAndTransition();
      }
    }
    pickNextAttacker(side) {
      if (!this.combat) return null;
      const board = side === "player" ? this.state.combatPlayerBoard : this.state.combatEnemyBoard;
      const valid = board.filter((m) => m.hp > 0 && m.atk > 0);
      if (valid.length === 0) return null;
      const idxKey = side === "player" ? "playerNextIdx" : "enemyNextIdx";
      let idx = this.combat[idxKey];
      if (idx >= board.length) idx = 0;
      for (let offset = 0; offset < board.length; offset++) {
        const i = (idx + offset) % board.length;
        if (board[i].hp > 0 && board[i].atk > 0) {
          this.combat[idxKey] = (i + 1) % Math.max(1, board.length);
          return board[i];
        }
      }
      return null;
    }
    performSingleStrike(attackerSide, attacker) {
      const defenderSide = attackerSide === "player" ? "enemy" : "player";
      const defBoard = defenderSide === "player" ? this.state.combatPlayerBoard : this.state.combatEnemyBoard;
      const livingDefs = defBoard.filter((m) => m.hp > 0);
      if (livingDefs.length === 0) return;
      const attractors = livingDefs.filter((m) => m.keywords.includes("attractor"));
      const pool = attractors.length > 0 ? attractors : livingDefs;
      const target = pool[Math.floor(Math.random() * pool.length)];
      const targetIdx = defBoard.indexOf(target);
      if (target.cardId === "socrates") {
        const reduction = target.isGolden ? 4 : 2;
        attacker.atk = Math.max(1, attacker.atk - reduction);
        this.pushFloat(attacker.uid, `-${reduction} ATK`, "#94A3B8");
        this.pushCombatLog({
          kind: "socrates",
          actorSide: defenderSide,
          actorCardId: target.cardId,
          actorGolden: target.isGolden,
          targetSide: attackerSide,
          targetCardId: attacker.cardId,
          targetGolden: attacker.isGolden,
          value: reduction
        });
      }
      const targets = [target];
      let isCleave = false;
      if (attacker.keywords.includes("convolution") && targetIdx !== -1) {
        const left = defBoard[targetIdx - 1];
        const right = defBoard[targetIdx + 1];
        if (left && left.hp > 0) targets.push(left);
        if (right && right.hp > 0) targets.push(right);
        isCleave = true;
      }
      this.state.combatAnim.attackerUid = attacker.uid;
      this.state.combatAnim.defenderUids = targets.map((m) => m.uid);
      this.state.combatAnim.primaryDefenderUid = target.uid;
      this.state.combatAnim.attackerSide = attackerSide;
      this.state.combatAnim.attackType = isCleave ? "cleave" : "melee";
      this.state.combatAnim.strikeSeq += 1;
      if (isCleave) {
        sfx.cleave();
      } else {
        sfx.attack();
      }
      for (let i = 0; i < targets.length; i++) {
        const def = targets[i];
        const res = this.dealDamage(attacker, def, attacker.atk, defenderSide, false);
        this.pushCombatLog({
          kind: isCleave ? "cleave" : "attack",
          actorSide: attackerSide,
          actorCardId: attacker.cardId,
          actorGolden: attacker.isGolden,
          targetSide: defenderSide,
          targetCardId: def.cardId,
          targetGolden: def.isGolden,
          damage: res.dealt,
          shieldBroken: res.shieldBroken,
          lethal: res.lethal
        });
      }
      if (target.atk > 0) {
        const res = this.dealDamage(target, attacker, target.atk, attackerSide, false);
        this.pushCombatLog({
          kind: "counter",
          actorSide: defenderSide,
          actorCardId: target.cardId,
          actorGolden: target.isGolden,
          targetSide: attackerSide,
          targetCardId: attacker.cardId,
          targetGolden: attacker.isGolden,
          damage: res.dealt,
          shieldBroken: res.shieldBroken,
          lethal: res.lethal
        });
      }
    }
    dealDamage(source, target, amount, targetSide, isAbilityDamage) {
      if (amount <= 0) return { dealt: 0, shieldBroken: false, lethal: false };
      if (target.keywords.includes("absolute") && !target.shieldBroken) {
        target.shieldBroken = true;
        target.keywords = target.keywords.filter((k) => k !== "absolute");
        this.state.combatAnim.shieldBrokenUids.push(target.uid);
        sfx.shieldBreak();
        this.pushFloat(target.uid, `|x| ${t("blockedText", this.state.lang)}`, "#38BDF8");
        return { dealt: 0, shieldBroken: true, lethal: false };
      }
      target.hp -= amount;
      target.justDamaged = amount;
      this.pushFloat(target.uid, `-${amount}`, "#F87171");
      let lethal = false;
      if (source.keywords.includes("annihilator")) {
        target.hp = Math.min(target.hp, 0);
        lethal = true;
        sfx.poison();
        this.pushFloat(target.uid, `\xD70 ${t("lethalText", this.state.lang)}`, "#34D399");
      }
      if (target.cardId === "newton" && !isAbilityDamage && source.hp > 0) {
        const thorns = target.isGolden ? 4 : 2;
        const sourceSide = targetSide === "player" ? "enemy" : "player";
        const thornsRes = this.dealDamage(target, source, thorns, sourceSide, true);
        this.pushCombatLog({
          kind: "thorns",
          actorSide: targetSide,
          actorCardId: target.cardId,
          actorGolden: target.isGolden,
          targetSide: sourceSide,
          targetCardId: source.cardId,
          targetGolden: source.isGolden,
          damage: thornsRes.dealt,
          shieldBroken: thornsRes.shieldBroken,
          lethal: thornsRes.lethal
        });
      }
      return { dealt: amount, shieldBroken: false, lethal };
    }
    cleanupDeaths() {
      const processSide = (side) => {
        const board = side === "player" ? this.state.combatPlayerBoard : this.state.combatEnemyBoard;
        const deadList = [];
        for (let i = board.length - 1; i >= 0; i--) {
          if (board[i].hp <= 0) {
            deadList.push({ unit: board[i], index: i });
            board.splice(i, 1);
          }
        }
        if (deadList.length === 0) return;
        for (const { unit, index } of deadList) {
          if (unit.cardId === "lavoisier") {
            const living = board.filter((m) => m.hp > 0);
            if (living.length > 0) {
              const ally = living[Math.floor(Math.random() * living.length)];
              const transfer = Math.max(0, unit.atk) * (unit.isGolden ? 2 : 1);
              if (transfer > 0) {
                ally.atk += transfer;
                this.pushFloat(ally.uid, `+${transfer} ATK`, "#34D399");
                this.pushCombatLog({
                  kind: "deathrattle",
                  actorSide: side,
                  actorCardId: "lavoisier",
                  actorGolden: unit.isGolden,
                  targetSide: side,
                  targetCardId: ally.cardId,
                  targetGolden: ally.isGolden,
                  value: transfer
                });
                sfx.buff();
              }
            }
          }
          for (const ally of board) {
            if (ally.cardId === "darwin" && ally.hp > 0) {
              const gain = ally.isGolden ? 4 : 2;
              let buffedAny = false;
              for (const recipient of board) {
                if (recipient.hp > 0) {
                  recipient.atk += gain;
                  recipient.hp += gain;
                  recipient.maxHp += gain;
                  this.pushFloat(recipient.uid, `+${gain}/+${gain}`, "#F59E0B");
                  buffedAny = true;
                }
              }
              if (buffedAny) {
                this.pushCombatLog({
                  kind: "deathrattle",
                  actorSide: side,
                  actorCardId: "darwin",
                  actorGolden: ally.isGolden,
                  value: gain
                });
              }
              sfx.buff();
            }
          }
          if (unit.keywords.includes("recursion") && !unit.rebornUsed && board.length < MAX_BOARD) {
            const reborn = createMinionFromCard(unit.cardId, unit.isGolden);
            reborn.hp = 1;
            reborn.maxHp = 1;
            reborn.keywords = reborn.keywords.filter((k) => k !== "recursion");
            reborn.rebornUsed = true;
            const insertAt = Math.min(index, board.length);
            board.splice(insertAt, 0, reborn);
            this.state.combatAnim.rebornUids.push(reborn.uid);
            this.pushFloat(reborn.uid, t("rebornText", this.state.lang), "#FBBF24");
            this.pushCombatLog({
              kind: "reborn",
              actorSide: side,
              actorCardId: unit.cardId,
              actorGolden: unit.isGolden
            });
            sfx.reborn();
          }
        }
      };
      processSide("player");
      processSide("enemy");
    }
    isCombatOver() {
      const pAlive = this.state.combatPlayerBoard.some((m) => m.hp > 0);
      const eAlive = this.state.combatEnemyBoard.some((m) => m.hp > 0);
      return !pAlive || !eAlive;
    }
    resolveCombatOutcome() {
      const pSurv = this.state.combatPlayerBoard.filter((m) => m.hp > 0);
      const eSurv = this.state.combatEnemyBoard.filter((m) => m.hp > 0);
      const rec = this.getCurrentRoundRecord();
      if (pSurv.length > 0 && eSurv.length === 0) {
        const dmg = this.state.playerTier + pSurv.reduce((sum, m) => sum + m.tier, 0);
        this.state.aiHp = Math.max(0, this.state.aiHp - dmg);
        this.state.battlesWon += 1;
        this.state.combatAnim.lastDamageDealt = { winner: "player", damage: dmg };
        this.state.combatAnim.effectBanner = `${t("roundWinBanner", this.state.lang)} -${dmg}`;
        this.careerStats.totalDamageDealt += dmg;
        this.careerStats.maxRoundDamage = Math.max(this.careerStats.maxRoundDamage, dmg);
        this.careerStats.highestRound = Math.max(this.careerStats.highestRound, this.state.round);
        saveCareerStats(this.careerStats);
        if (rec) {
          rec.outcome = "player";
          rec.damage = dmg;
          rec.playerHpAfter = this.state.playerHp;
          rec.aiHpAfter = this.state.aiHp;
        }
        this.pushCombatLog({
          kind: "outcome",
          actorSide: "system",
          outcome: "player",
          damage: dmg
        });
        this.say("combatWin", "amazed");
        sfx.victory();
      } else if (eSurv.length > 0 && pSurv.length === 0) {
        const dmg = this.state.aiTier + eSurv.reduce((sum, m) => sum + m.tier, 0);
        this.state.playerHp = Math.max(0, this.state.playerHp - dmg);
        this.state.combatAnim.lastDamageDealt = { winner: "enemy", damage: dmg };
        this.state.combatAnim.effectBanner = `${t("roundLossBanner", this.state.lang)} -${dmg}`;
        if (this.state.round > this.careerStats.highestRound) {
          this.careerStats.highestRound = this.state.round;
          saveCareerStats(this.careerStats);
        }
        if (rec) {
          rec.outcome = "enemy";
          rec.damage = dmg;
          rec.playerHpAfter = this.state.playerHp;
          rec.aiHpAfter = this.state.aiHp;
        }
        this.pushCombatLog({
          kind: "outcome",
          actorSide: "system",
          outcome: "enemy",
          damage: dmg
        });
        this.say("combatLoss", "neutral");
        sfx.defeat();
      } else {
        this.state.combatAnim.lastDamageDealt = { winner: "tie", damage: 0 };
        this.state.combatAnim.effectBanner = t("roundTieBanner", this.state.lang);
        if (this.state.round > this.careerStats.highestRound) {
          this.careerStats.highestRound = this.state.round;
          saveCareerStats(this.careerStats);
        }
        if (rec) {
          rec.outcome = "tie";
          rec.damage = 0;
          rec.playerHpAfter = this.state.playerHp;
          rec.aiHpAfter = this.state.aiHp;
        }
        this.pushCombatLog({
          kind: "outcome",
          actorSide: "system",
          outcome: "tie",
          damage: 0
        });
        this.say("combatTie", "smirk");
      }
    }
    finishCombatAndTransition() {
      this.state.combatPlayerBoard = [];
      this.state.combatEnemyBoard = [];
      this.combat = null;
      this.state.combatAnim = {
        attackerUid: null,
        defenderUids: [],
        primaryDefenderUid: null,
        attackerSide: null,
        attackType: null,
        shieldBrokenUids: [],
        rebornUids: [],
        strikeSeq: 0,
        effectBanner: null,
        lastDamageDealt: null
      };
      if (this.state.aiHp <= 0) {
        this.state.phase = "GAME_OVER";
        this.state.winner = "player";
        this.state.gameOverReason = "victoryByHp";
        this.careerStats.gamesPlayed += 1;
        this.careerStats.wins += 1;
        this.careerStats.highestRound = Math.max(this.careerStats.highestRound, this.state.round);
        saveCareerStats(this.careerStats);
        this.say("victory", "amazed");
        sfx.victory();
        this.emit();
        return;
      }
      if (this.state.playerHp <= 0) {
        this.state.phase = "GAME_OVER";
        this.state.winner = "ai";
        this.state.gameOverReason = "defeatByHp";
        this.careerStats.gamesPlayed += 1;
        this.careerStats.highestRound = Math.max(this.careerStats.highestRound, this.state.round);
        saveCareerStats(this.careerStats);
        this.say("defeat", "neutral");
        sfx.defeat();
        this.emit();
        return;
      }
      if (this.state.round >= this.state.maxRounds) {
        this.state.phase = "GAME_OVER";
        this.state.winner = "player";
        this.state.gameOverReason = "victoryByRounds";
        this.careerStats.gamesPlayed += 1;
        this.careerStats.wins += 1;
        this.careerStats.highestRound = Math.max(this.careerStats.highestRound, this.state.round);
        saveCareerStats(this.careerStats);
        this.say("victory", "amazed");
        sfx.victory();
        this.emit();
        return;
      }
      for (const m of this.state.playerBoard) {
        if (m.tempAbsolute) {
          m.tempAbsolute = false;
        }
      }
      this.state.round += 1;
      if (this.state.round > this.careerStats.highestRound) {
        this.careerStats.highestRound = this.state.round;
        saveCareerStats(this.careerStats);
      }
      this.state.mentorSkillUsed = false;
      this.state.mentorTargeting = false;
      const baseMaxCompute = Math.min(10, this.state.round + 2);
      const adaBonus = this.state.selectedMentor === "ada_lovelace" ? 1 : 0;
      this.state.maxCompute = baseMaxCompute + adaBonus;
      this.state.compute = this.state.maxCompute;
      if (this.state.playerTier < 4) {
        this.state.upgradeCost = Math.max(0, this.state.upgradeCost - 1);
      }
      if (this.state.shopFrozen) {
        const targetSlots = TIER_CONFIG[this.state.playerTier].shopSlots;
        const kept = this.state.shop.map((s) => ({ ...s, frozen: false }));
        const extraNeeded = Math.max(0, targetSlots - kept.length);
        if (extraNeeded > 0) {
          const fresh = this.rollShopSlots(this.state.playerTier).slice(0, extraNeeded);
          this.state.shop = [...kept, ...fresh];
        } else {
          this.state.shop = kept;
        }
        this.state.shopFrozen = false;
      } else {
        this.state.shop = this.rollShopSlots(this.state.playerTier);
      }
      this.state.phase = "SHOP_PHASE";
      this.emit();
    }
  };

  // src/art/svgMotifs.ts
  function renderTarotMotifSvg(motif, factionColor, isGolden) {
    const accent = isGolden ? "#FDE68A" : "#E6C88C";
    const glow = isGolden ? "#F59E0B" : factionColor;
    const bgTop = isGolden ? "#4A300A" : "#182824";
    const bgBot = isGolden ? "#1C1104" : "#0B1311";
    const uid = `${motif}-${isGolden ? "g" : "n"}`;
    let artwork = "";
    switch (motif) {
      case "compass_and_triangle":
        artwork = `
        <!-- Subtle geometric halo -->
        <polygon points="16,74 84,74 50,12" fill="${glow}" fill-opacity="0.18" stroke="${accent}" stroke-width="1" opacity="0.7"/>
        <circle cx="50" cy="44" r="29" fill="none" stroke="${accent}" stroke-width="0.8" stroke-dasharray="2 2.5" opacity="0.45"/>
        <!-- Toga shoulders -->
        <path d="M18,82 Q24,62 50,62 Q76,62 82,82 Z" fill="#1E3A8A" stroke="#93C5FD" stroke-width="1.4"/>
        <path d="M30,63 Q50,74 68,64 L62,82 L36,82 Z" fill="#F8FAFC" opacity="0.9"/>
        <!-- Curly silver back hair -->
        <circle cx="31" cy="36" r="8" fill="#CBD5E1"/>
        <circle cx="69" cy="36" r="8" fill="#CBD5E1"/>
        <circle cx="35" cy="24" r="7.5" fill="#E2E8F0"/>
        <circle cx="65" cy="24" r="7.5" fill="#E2E8F0"/>
        <circle cx="50" cy="20" r="9" fill="#E2E8F0"/>
        <!-- Head -->
        <ellipse cx="50" cy="40" rx="16.5" ry="18" fill="#F7D3AE" stroke="#92400E" stroke-width="1.2"/>
        <!-- Golden headband -->
        <path d="M34,31 Q50,26 66,31" fill="none" stroke="#FBBF24" stroke-width="3"/>
        <!-- Wise eyes & brows -->
        <path d="M40,36 Q44,34 47,36" fill="none" stroke="#64748B" stroke-width="1.6" stroke-linecap="round"/>
        <path d="M53,36 Q56,34 60,36" fill="none" stroke="#64748B" stroke-width="1.6" stroke-linecap="round"/>
        <circle cx="43.5" cy="40" r="2.2" fill="#1E293B"/><circle cx="44.3" cy="39.2" r="0.8" fill="#FFF"/>
        <circle cx="56.5" cy="40" r="2.2" fill="#1E293B"/><circle cx="57.3" cy="39.2" r="0.8" fill="#FFF"/>
        <!-- Flowing curly silver beard -->
        <path d="M34,44 Q33,62 50,67 Q67,62 66,44 Q59,51 50,50 Q41,51 34,44 Z" fill="#E2E8F0" stroke="#94A3B8" stroke-width="1.1"/>
        <path d="M44,50 Q50,54 56,50" fill="none" stroke="#78350F" stroke-width="1.5" stroke-linecap="round"/>
        <!-- Brass drafting compass prop on right -->
        <path d="M79,26 L71,62 M79,26 L88,60" stroke="#FDE68A" stroke-width="2.1" stroke-linecap="round"/>
        <circle cx="79" cy="26" r="3" fill="#F59E0B" stroke="#451A03" stroke-width="1"/>
      `;
        break;
      case "balance_scale_flask":
        artwork = `
        <!-- Brass balance beam behind -->
        <line x1="14" y1="24" x2="86" y2="24" stroke="${accent}" stroke-width="1.5" opacity="0.65"/>
        <circle cx="16" cy="34" r="5" fill="none" stroke="${accent}" stroke-width="1" opacity="0.6"/>
        <circle cx="84" cy="34" r="5" fill="none" stroke="${accent}" stroke-width="1" opacity="0.6"/>
        <!-- Emerald coat & white cravat -->
        <path d="M18,82 Q24,62 50,62 Q76,62 82,82 Z" fill="#065F46" stroke="#6EE7B7" stroke-width="1.4"/>
        <path d="M44,62 L50,76 L56,62 Z" fill="#F8FAFC"/>
        <path d="M46,66 Q50,70 54,66" fill="none" stroke="#CBD5E1" stroke-width="1.4"/>
        <!-- Powdered 18th-c periwig curls -->
        <ellipse cx="32" cy="40" rx="7" ry="12" fill="#F1F5F9" stroke="#94A3B8" stroke-width="1"/>
        <ellipse cx="68" cy="40" rx="7" ry="12" fill="#F1F5F9" stroke="#94A3B8" stroke-width="1"/>
        <path d="M33,31 Q50,15 67,31 Q58,27 50,28 Q42,27 33,31 Z" fill="#F8FAFC" stroke="#94A3B8" stroke-width="1"/>
        <!-- Face -->
        <ellipse cx="50" cy="42" rx="15" ry="17" fill="#FDE2C4" stroke="#92400E" stroke-width="1.2"/>
        <!-- Expressive eyes & clever smile -->
        <circle cx="44" cy="41" r="2.2" fill="#1E293B"/><circle cx="44.8" cy="40.2" r="0.8" fill="#FFF"/>
        <circle cx="56" cy="41" r="2.2" fill="#1E293B"/><circle cx="56.8" cy="40.2" r="0.8" fill="#FFF"/>
        <circle cx="39" cy="46" r="2.2" fill="#FDA4AF" opacity="0.45"/>
        <circle cx="61" cy="46" r="2.2" fill="#FDA4AF" opacity="0.45"/>
        <path d="M45,50 Q50,54 55,50" fill="none" stroke="#78350F" stroke-width="1.6" stroke-linecap="round"/>
        <!-- Glowing Erlenmeyer flask prop -->
        <path d="M74,48 L79,48 L85,68 Q85,72 80,72 L73,72 Q68,72 68,68 Z" fill="#10B981" stroke="#A7F3D0" stroke-width="1.3"/>
        <circle cx="76" cy="43" r="2" fill="#6EE7B7"/>
        <circle cx="80" cy="39" r="1.4" fill="#A7F3D0"/>
      `;
        break;
      case "pea_pod_genetics":
        artwork = `
        <!-- Punnett grid backdrop -->
        <rect x="14" y="12" width="24" height="24" rx="2" fill="none" stroke="${accent}" stroke-width="0.9" opacity="0.45"/>
        <line x1="26" y1="12" x2="26" y2="36" stroke="${accent}" stroke-width="0.8" opacity="0.45"/>
        <line x1="14" y1="24" x2="38" y2="24" stroke="${accent}" stroke-width="0.8" opacity="0.45"/>
        <!-- Monk robe -->
        <path d="M18,82 Q24,62 50,62 Q76,62 82,82 Z" fill="#451A03" stroke="#D97706" stroke-width="1.4"/>
        <path d="M40,62 Q50,70 60,62" fill="none" stroke="#FDE68A" stroke-width="1.5"/>
        <!-- Head & warm tonsure hair -->
        <ellipse cx="50" cy="41" rx="16.5" ry="18" fill="#FDE0B6" stroke="#92400E" stroke-width="1.2"/>
        <path d="M33,38 Q33,27 38,26 L38,35 Z M67,38 Q67,27 62,26 L62,35 Z" fill="#78350F"/>
        <!-- Round wire-rim glasses -->
        <circle cx="43" cy="41" r="5.5" fill="#FFFBEB" fill-opacity="0.22" stroke="#FBBF24" stroke-width="1.5"/>
        <circle cx="57" cy="41" r="5.5" fill="#FFFBEB" fill-opacity="0.22" stroke="#FBBF24" stroke-width="1.5"/>
        <line x1="48.5" y1="41" x2="51.5" y2="41" stroke="#FBBF24" stroke-width="1.4"/>
        <circle cx="43" cy="41" r="2.1" fill="#1C1917"/><circle cx="43.8" cy="40.2" r="0.8" fill="#FFF"/>
        <circle cx="57" cy="41" r="2.1" fill="#1C1917"/><circle cx="57.8" cy="40.2" r="0.8" fill="#FFF"/>
        <!-- Gentle smile -->
        <path d="M44,50 Q50,55 56,50" fill="none" stroke="#78350F" stroke-width="1.7" stroke-linecap="round"/>
        <!-- Pea pod held in front-right -->
        <path d="M58,69 Q74,51 90,57 Q82,76 58,69 Z" fill="#16A34A" stroke="#BBF7D0" stroke-width="1.3"/>
        <circle cx="69" cy="66" r="3.6" fill="#86EFAC"/>
        <circle cx="77" cy="63" r="3.8" fill="#FDE047"/>
        <circle cx="84" cy="61" r="3.2" fill="#86EFAC"/>
      `;
        break;
      case "pea_sprout":
        artwork = `
        <circle cx="50" cy="52" r="23" fill="#22C55E" stroke="#BBF7D0" stroke-width="2.2"/>
        <ellipse cx="42" cy="42" rx="6" ry="3.5" transform="rotate(-25 42 42)" fill="#86EFAC" opacity="0.65"/>
        <!-- Leafy sprout crown -->
        <path d="M50,29 Q50,12 67,12 Q64,26 50,29 Z" fill="#4ADE80" stroke="#14532D" stroke-width="1.4"/>
        <path d="M50,29 Q46,13 31,16 Q36,27 50,29 Z" fill="#16A34A" stroke="#14532D" stroke-width="1.4"/>
        <!-- Big shiny cartoon eyes -->
        <circle cx="42" cy="51" r="3.6" fill="#052E16"/><circle cx="43.3" cy="49.5" r="1.4" fill="#FFF"/>
        <circle cx="58" cy="51" r="3.6" fill="#052E16"/><circle cx="59.3" cy="49.5" r="1.4" fill="#FFF"/>
        <!-- Rosy cheeks & happy grin -->
        <ellipse cx="35" cy="56" rx="3.4" ry="2" fill="#FB7185" opacity="0.65"/>
        <ellipse cx="65" cy="56" rx="3.4" ry="2" fill="#FB7185" opacity="0.65"/>
        <path d="M44,58 Q50,65 56,58" fill="none" stroke="#052E16" stroke-width="2.2" stroke-linecap="round"/>
      `;
        break;
      case "golden_coin_hand":
        artwork = `
        <!-- Gleaming golden coin floating top-right -->
        <circle cx="80" cy="24" r="10.5" fill="#F59E0B" stroke="#FEF3C7" stroke-width="1.8"/>
        <text x="80" y="28.5" text-anchor="middle" fill="#451A03" font-size="12" font-weight="bold" font-family="serif">$</text>
        <!-- Burgundy coat & jabot -->
        <path d="M18,82 Q24,62 50,62 Q76,62 82,82 Z" fill="#7C2D12" stroke="#FBBF24" stroke-width="1.4"/>
        <path d="M44,62 L50,77 L56,62 Z" fill="#FFFBEB"/>
        <!-- Curled Georgian wig -->
        <circle cx="32" cy="38" r="7.5" fill="#E2E8F0" stroke="#94A3B8" stroke-width="1"/>
        <circle cx="31" cy="47" r="6" fill="#E2E8F0" stroke="#94A3B8" stroke-width="1"/>
        <circle cx="68" cy="38" r="7.5" fill="#E2E8F0" stroke="#94A3B8" stroke-width="1"/>
        <circle cx="69" cy="47" r="6" fill="#E2E8F0" stroke="#94A3B8" stroke-width="1"/>
        <path d="M34,30 Q50,15 66,30 Q50,25 34,30 Z" fill="#F8FAFC" stroke="#94A3B8" stroke-width="1"/>
        <!-- Face -->
        <ellipse cx="50" cy="42" rx="15" ry="17" fill="#FDE0B6" stroke="#92400E" stroke-width="1.2"/>
        <circle cx="44" cy="41" r="2.2" fill="#1C1917"/><circle cx="44.8" cy="40.2" r="0.8" fill="#FFF"/>
        <circle cx="56" cy="41" r="2.2" fill="#1C1917"/><circle cx="56.8" cy="40.2" r="0.8" fill="#FFF"/>
        <path d="M44,50 Q50,54 57,49" fill="none" stroke="#78350F" stroke-width="1.6" stroke-linecap="round"/>
      `;
        break;
      case "prism_and_apple":
        artwork = `
        <!-- Rainbow refraction beam -->
        <line x1="6" y1="30" x2="94" y2="18" stroke="#F87171" stroke-width="1.8" opacity="0.65"/>
        <line x1="6" y1="33" x2="94" y2="25" stroke="#FACC15" stroke-width="1.8" opacity="0.65"/>
        <line x1="6" y1="36" x2="94" y2="32" stroke="#34D399" stroke-width="1.8" opacity="0.65"/>
        <line x1="6" y1="39" x2="94" y2="39" stroke="#60A5FA" stroke-width="1.8" opacity="0.65"/>
        <!-- Scholarly coat -->
        <path d="M18,82 Q24,62 50,62 Q76,62 82,82 Z" fill="#4C1D95" stroke="#C4B5FD" stroke-width="1.4"/>
        <polygon points="43,62 50,74 57,62" fill="#F8FAFC"/>
        <!-- Long wavy Restoration hair -->
        <path d="M27,59 Q23,32 34,21 Q50,13 66,21 Q77,32 73,59 Q67,65 62,56 L62,36 Q50,27 38,36 L38,56 Q33,65 27,59 Z" fill="#D6D3D1" stroke="#78716C" stroke-width="1.2"/>
        <!-- Face -->
        <ellipse cx="50" cy="42" rx="14.5" ry="16.5" fill="#FDE2C4" stroke="#92400E" stroke-width="1.2"/>
        <!-- Intense curious eyes -->
        <path d="M40,37 L47,38.5 M60,37 L53,38.5" stroke="#57534E" stroke-width="1.5" stroke-linecap="round"/>
        <circle cx="44" cy="42" r="2.2" fill="#1E1B4B"/><circle cx="44.8" cy="41.2" r="0.8" fill="#FFF"/>
        <circle cx="56" cy="42" r="2.2" fill="#1E1B4B"/><circle cx="56.8" cy="41.2" r="0.8" fill="#FFF"/>
        <path d="M46,50 Q50,52 54,50" fill="none" stroke="#78350F" stroke-width="1.5" stroke-linecap="round"/>
        <!-- Red falling apple -->
        <circle cx="81" cy="57" r="7.5" fill="#DC2626" stroke="#FCA5A5" stroke-width="1.2"/>
        <path d="M81,49.5 Q83,44 87,46" fill="none" stroke="#86EFAC" stroke-width="1.8" stroke-linecap="round"/>
        <circle cx="78.5" cy="54.5" r="1.8" fill="#FCA5A5" opacity="0.7"/>
      `;
        break;
      case "glowing_radium_vial":
        artwork = `
        <!-- Atomic orbital aura -->
        <ellipse cx="50" cy="42" rx="34" ry="11" transform="rotate(-22 50 42)" fill="none" stroke="#34D399" stroke-width="1" opacity="0.55"/>
        <ellipse cx="50" cy="42" rx="34" ry="11" transform="rotate(22 50 42)" fill="none" stroke="#34D399" stroke-width="1" opacity="0.55"/>
        <!-- High-collar dark lab dress -->
        <path d="M18,82 Q24,62 50,62 Q76,62 82,82 Z" fill="#0F172A" stroke="#34D399" stroke-width="1.4"/>
        <rect x="44" y="57" width="12" height="8" rx="3" fill="#1E293B" stroke="#94A3B8" stroke-width="1"/>
        <!-- Top hair bun -->
        <circle cx="50" cy="17" r="8" fill="#292524" stroke="#57534E" stroke-width="1"/>
        <!-- Swept hair -->
        <path d="M32,42 Q32,20 50,20 Q68,20 68,42 Q60,30 50,30 Q40,30 32,42 Z" fill="#292524"/>
        <!-- Face -->
        <ellipse cx="50" cy="42" rx="14.5" ry="16" fill="#FDE2C4" stroke="#92400E" stroke-width="1.2"/>
        <!-- Focused eyes & confident expression -->
        <circle cx="44" cy="41" r="2.2" fill="#064E3B"/><circle cx="44.8" cy="40.2" r="0.8" fill="#FFF"/>
        <circle cx="56" cy="41" r="2.2" fill="#064E3B"/><circle cx="56.8" cy="40.2" r="0.8" fill="#FFF"/>
        <path d="M45,49 Q50,52.5 55,49" fill="none" stroke="#78350F" stroke-width="1.5" stroke-linecap="round"/>
        <!-- Glowing Radium vial -->
        <circle cx="80" cy="58" r="11" fill="#34D399" opacity="0.24"/>
        <rect x="75" y="42" width="10" height="27" rx="5" fill="#064E3B" stroke="#A7F3D0" stroke-width="1.4"/>
        <rect x="76.5" y="53" width="7" height="14.5" rx="3.5" fill="#34D399"/>
        <rect x="73.5" y="39" width="13" height="3.5" rx="1.5" fill="#FDE68A"/>
      `;
        break;
      case "upward_chart_bar":
        artwork = `
        <!-- Rising gold chart bars in background -->
        <rect x="12" y="48" width="7" height="20" fill="#B45309" opacity="0.55"/>
        <rect x="21" y="38" width="7" height="30" fill="#D97706" opacity="0.55"/>
        <rect x="73" y="28" width="7" height="40" fill="#F59E0B" opacity="0.65"/>
        <rect x="82" y="18" width="7" height="50" fill="#FDE047" opacity="0.7"/>
        <!-- Tailored suit & bow tie -->
        <path d="M18,82 Q24,62 50,62 Q76,62 82,82 Z" fill="#1E293B" stroke="#FBBF24" stroke-width="1.4"/>
        <polygon points="44,62 50,74 56,62" fill="#F8FAFC"/>
        <polygon points="43,65 50,68 43,71" fill="#D97706"/>
        <polygon points="57,65 50,68 57,71" fill="#D97706"/>
        <!-- Head & neatly parted hair -->
        <ellipse cx="50" cy="41" rx="15.5" ry="17" fill="#FDE0B6" stroke="#92400E" stroke-width="1.2"/>
        <path d="M34,36 Q35,21 50,21 Q65,21 66,36 Q59,28 50,29 Q41,28 34,36 Z" fill="#44403C"/>
        <!-- Eyes -->
        <circle cx="44" cy="40" r="2.2" fill="#1C1917"/><circle cx="44.8" cy="39.2" r="0.8" fill="#FFF"/>
        <circle cx="56" cy="40" r="2.2" fill="#1C1917"/><circle cx="56.8" cy="39.2" r="0.8" fill="#FFF"/>
        <!-- Iconic walrus mustache -->
        <path d="M39,49 Q45,45 50,48 Q55,45 61,49 Q57,54 50,51 Q43,54 39,49 Z" fill="#44403C"/>
      `;
        break;
      case "greek_column_scroll":
        artwork = `
        <!-- Parchment scroll with "?" -->
        <rect x="70" y="14" width="18" height="24" rx="3" fill="#FEF3C7" stroke="#92400E" stroke-width="1.2"/>
        <text x="79" y="31" text-anchor="middle" fill="#475569" font-size="14" font-weight="bold" font-family="serif">?</text>
        <!-- Greek himation cloak -->
        <path d="M18,82 Q24,62 50,62 Q76,62 82,82 Z" fill="#475569" stroke="#CBD5E1" stroke-width="1.4"/>
        <path d="M28,64 Q48,74 72,64 L66,82 L34,82 Z" fill="#E2E8F0" opacity="0.85"/>
        <!-- Side tufts of hair (balding top) -->
        <circle cx="33" cy="36" r="6" fill="#E2E8F0"/>
        <circle cx="67" cy="36" r="6" fill="#E2E8F0"/>
        <!-- Domed philosopher head -->
        <ellipse cx="50" cy="39" rx="16" ry="18" fill="#F7D3AE" stroke="#92400E" stroke-width="1.2"/>
        <!-- Knowing raised brow + eyes -->
        <path d="M39,34 Q43,30 47,34" fill="none" stroke="#64748B" stroke-width="1.8" stroke-linecap="round"/>
        <path d="M53,35 Q57,34 61,35" fill="none" stroke="#64748B" stroke-width="1.7" stroke-linecap="round"/>
        <circle cx="43.5" cy="39" r="2.2" fill="#1E293B"/><circle cx="44.3" cy="38.2" r="0.8" fill="#FFF"/>
        <circle cx="56.5" cy="39" r="2.2" fill="#1E293B"/><circle cx="57.3" cy="38.2" r="0.8" fill="#FFF"/>
        <!-- Snub nose -->
        <ellipse cx="50" cy="43.5" rx="3" ry="2.2" fill="#E8B88A"/>
        <!-- Full curly white beard -->
        <path d="M34,44 Q33,63 50,67 Q67,63 66,44 Q58,50 50,49 Q42,50 34,44 Z" fill="#F1F5F9" stroke="#94A3B8" stroke-width="1.1"/>
        <path d="M45,50 Q50,53 55,50" fill="none" stroke="#78350F" stroke-width="1.5" stroke-linecap="round"/>
      `;
        break;
      case "bell_curve_sigma":
        artwork = `
        <!-- Normal distribution curve behind -->
        <path d="M8,64 C24,64 32,16 50,16 C68,16 76,64 92,64" fill="none" stroke="#60A5FA" stroke-width="2" opacity="0.65"/>
        <text x="80" y="30" text-anchor="middle" fill="#93C5FD" font-size="16" font-weight="bold" font-family="serif">\u03A3</text>
        <!-- Dark academic coat -->
        <path d="M18,82 Q24,62 50,62 Q76,62 82,82 Z" fill="#1E3A8A" stroke="#93C5FD" stroke-width="1.4"/>
        <polygon points="44,62 50,74 56,62" fill="#F8FAFC"/>
        <!-- Silver side hair -->
        <ellipse cx="33" cy="41" rx="5.5" ry="9" fill="#CBD5E1"/>
        <ellipse cx="67" cy="41" rx="5.5" ry="9" fill="#CBD5E1"/>
        <!-- Head -->
        <ellipse cx="50" cy="42" rx="15.5" ry="17" fill="#FDE0B6" stroke="#92400E" stroke-width="1.2"/>
        <!-- Gauss's iconic velvet beret / skullcap -->
        <path d="M31,33 Q34,16 50,16 Q66,16 69,33 Q50,27 31,33 Z" fill="#1E293B" stroke="#93C5FD" stroke-width="1.3"/>
        <!-- Sharp intelligent eyes -->
        <circle cx="44" cy="41" r="2.2" fill="#0F172A"/><circle cx="44.8" cy="40.2" r="0.8" fill="#FFF"/>
        <circle cx="56" cy="41" r="2.2" fill="#0F172A"/><circle cx="56.8" cy="40.2" r="0.8" fill="#FFF"/>
        <path d="M44,50 Q50,53 56,50" fill="none" stroke="#78350F" stroke-width="1.6" stroke-linecap="round"/>
      `;
        break;
      case "laurel_wreath_book":
        artwork = `
        <!-- Classic toga -->
        <path d="M18,82 Q24,62 50,62 Q76,62 82,82 Z" fill="#334155" stroke="#FDE68A" stroke-width="1.4"/>
        <path d="M32,63 L50,78 L68,63 L64,82 L36,82 Z" fill="#F8FAFC"/>
        <!-- Dark curly hair -->
        <circle cx="34" cy="34" r="7" fill="#57534E"/>
        <circle cx="66" cy="34" r="7" fill="#57534E"/>
        <circle cx="50" cy="23" r="10" fill="#57534E"/>
        <!-- Head -->
        <ellipse cx="50" cy="41" rx="15.5" ry="17" fill="#F7D3AE" stroke="#92400E" stroke-width="1.2"/>
        <!-- Golden Laurel Wreath -->
        <path d="M31,32 Q50,22 69,32" fill="none" stroke="#F59E0B" stroke-width="2.2"/>
        <ellipse cx="34" cy="29" rx="4" ry="2" transform="rotate(-25 34 29)" fill="#FDE047"/>
        <ellipse cx="42" cy="25" rx="4" ry="2" transform="rotate(-10 42 25)" fill="#FDE047"/>
        <ellipse cx="58" cy="25" rx="4" ry="2" transform="rotate(10 58 25)" fill="#FDE047"/>
        <ellipse cx="66" cy="29" rx="4" ry="2" transform="rotate(25 66 29)" fill="#FDE047"/>
        <!-- Calm wise gaze -->
        <circle cx="44" cy="40" r="2.2" fill="#1C1917"/><circle cx="44.8" cy="39.2" r="0.8" fill="#FFF"/>
        <circle cx="56" cy="40" r="2.2" fill="#1C1917"/><circle cx="56.8" cy="39.2" r="0.8" fill="#FFF"/>
        <!-- Neat trimmed beard -->
        <path d="M36,46 Q38,61 50,62 Q62,61 64,46 Q57,51 50,51 Q43,51 36,46 Z" fill="#57534E"/>
        <path d="M45,51 Q50,54 55,51" fill="none" stroke="#F7D3AE" stroke-width="1.3" stroke-linecap="round"/>
        <!-- Open golden book badge bottom-right -->
        <path d="M68,62 Q75,59 80,63 Q85,59 92,62 L92,76 Q85,73 80,77 Q75,73 68,76 Z" fill="#FEF3C7" stroke="#D97706" stroke-width="1.2"/>
      `;
        break;
      case "relativity_orbit_clock":
        artwork = `
        <!-- Spacetime orbit rings -->
        <ellipse cx="50" cy="44" rx="40" ry="13" transform="rotate(-18 50 44)" fill="none" stroke="#C084FC" stroke-width="1.3" opacity="0.7"/>
        <text x="80" y="21" text-anchor="middle" fill="#FDE68A" font-size="9.5" font-weight="bold" font-family="serif">E=mc\xB2</text>
        <!-- Dark sweater -->
        <path d="M18,82 Q24,62 50,62 Q76,62 82,82 Z" fill="#3B0764" stroke="#C084FC" stroke-width="1.4"/>
        <!-- Iconic wild fluffy white hair clouds -->
        <circle cx="27" cy="38" r="10" fill="#F1F5F9"/>
        <circle cx="73" cy="38" r="10" fill="#F1F5F9"/>
        <circle cx="31" cy="24" r="9.5" fill="#F8FAFC"/>
        <circle cx="69" cy="24" r="9.5" fill="#F8FAFC"/>
        <circle cx="43" cy="18" r="9" fill="#FFFFFF"/>
        <circle cx="57" cy="18" r="9" fill="#FFFFFF"/>
        <circle cx="25" cy="48" r="7" fill="#E2E8F0"/>
        <circle cx="75" cy="48" r="7" fill="#E2E8F0"/>
        <!-- Face -->
        <ellipse cx="50" cy="43" rx="15.5" ry="17" fill="#FDE0B6" stroke="#92400E" stroke-width="1.2"/>
        <!-- Forehead wrinkle & twinkling eyes -->
        <path d="M43,32 Q50,30 57,32" fill="none" stroke="#D97706" stroke-width="0.9" opacity="0.6"/>
        <circle cx="43.5" cy="41" r="2.5" fill="#1E1B4B"/><circle cx="44.5" cy="40" r="1" fill="#FFF"/>
        <circle cx="56.5" cy="41" r="2.5" fill="#1E1B4B"/><circle cx="57.5" cy="40" r="1" fill="#FFF"/>
        <!-- Bushy white mustache & cheeky grin -->
        <path d="M36,50 Q43,45 50,49 Q57,45 64,50 Q58,56 50,53 Q42,56 36,50 Z" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="0.9"/>
        <path d="M46,54 Q50,58 54,54" fill="#FB7185" stroke="#9F1239" stroke-width="0.8"/>
      `;
        break;
      case "evolution_tree_finch":
        artwork = `
        <!-- Victorian coat -->
        <path d="M18,82 Q24,62 50,62 Q76,62 82,82 Z" fill="#451A03" stroke="#FBBF24" stroke-width="1.4"/>
        <!-- Side tufts of white hair -->
        <circle cx="32" cy="36" r="7" fill="#E2E8F0"/>
        <circle cx="68" cy="36" r="7" fill="#E2E8F0"/>
        <!-- Domed naturalist head -->
        <ellipse cx="50" cy="37" rx="16" ry="17.5" fill="#F7D3AE" stroke="#92400E" stroke-width="1.2"/>
        <!-- Thick expressive eyebrows & gentle eyes -->
        <path d="M38,34 Q43,31 48,34" fill="none" stroke="#CBD5E1" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M52,34 Q57,31 62,34" fill="none" stroke="#CBD5E1" stroke-width="2.6" stroke-linecap="round"/>
        <circle cx="43.5" cy="38.5" r="2.2" fill="#1C1917"/><circle cx="44.3" cy="37.7" r="0.8" fill="#FFF"/>
        <circle cx="56.5" cy="38.5" r="2.2" fill="#1C1917"/><circle cx="57.3" cy="37.7" r="0.8" fill="#FFF"/>
        <!-- Long flowing white beard -->
        <path d="M33,43 Q31,73 50,79 Q69,73 67,43 Q58,50 50,49 Q42,50 33,43 Z" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.2"/>
        <path d="M44,50 Q50,53 56,50" fill="none" stroke="#78350F" stroke-width="1.4" stroke-linecap="round"/>
        <!-- Cute Galapagos finch perched on right shoulder -->
        <ellipse cx="79" cy="56" rx="8" ry="6" fill="#F59E0B" stroke="#78350F" stroke-width="1.1"/>
        <polygon points="86,55 93,54 87,59" fill="#EA580C"/>
        <circle cx="82" cy="54" r="1.3" fill="#1C1917"/>
        <path d="M74,58 Q77,62 81,59" fill="none" stroke="#FEF3C7" stroke-width="1.2"/>
      `;
        break;
      default:
        artwork = `
        <circle cx="50" cy="42" r="20" fill="${glow}" fill-opacity="0.3" stroke="${accent}" stroke-width="2"/>
        <text x="50" y="49" text-anchor="middle" fill="${accent}" font-size="20" font-family="serif">\u2605</text>
      `;
    }
    return `
    <svg viewBox="0 0 100 84" class="tarot-svg" aria-hidden="true">
      <defs>
        <linearGradient id="bg-${uid}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${bgTop}"/>
          <stop offset="100%" stop-color="${bgBot}"/>
        </linearGradient>
      </defs>
      <rect x="1" y="1" width="98" height="82" rx="8" fill="url(#bg-${uid})" stroke="${accent}" stroke-width="1.3" opacity="0.96"/>
      ${artwork}
    </svg>
  `;
  }
  function renderTavernManagerSvg(mood) {
    const mouth = mood === "amazed" ? '<ellipse cx="50" cy="64" rx="5.5" ry="6.5" fill="#7C2D12" stroke="#FDE68A" stroke-width="1.2"/>' : mood === "smirk" ? '<path d="M41,63 Q51,69 61,60" fill="none" stroke="#451A03" stroke-width="2.4" stroke-linecap="round"/>' : mood === "wink" ? '<path d="M40,62 Q50,70 60,62" fill="none" stroke="#451A03" stroke-width="2.4" stroke-linecap="round"/>' : '<path d="M42,63 Q50,68 58,63" fill="none" stroke="#451A03" stroke-width="2.2" stroke-linecap="round"/>';
    const leftEye = mood === "wink" ? '<path d="M35,46 Q40,42 45,46" fill="none" stroke="#1C1917" stroke-width="2.3" stroke-linecap="round"/>' : '<circle cx="40" cy="46" r="3" fill="#1C1917"/><circle cx="41" cy="45" r="1" fill="#FFF"/>';
    const rightEye = mood === "amazed" ? '<circle cx="60" cy="46" r="4" fill="#1C1917"/><circle cx="61.2" cy="44.5" r="1.4" fill="#FFF"/>' : '<circle cx="60" cy="46" r="3" fill="#1C1917"/><circle cx="61" cy="45" r="1" fill="#FFF"/>';
    return `
    <svg viewBox="0 0 100 100" class="manager-svg" aria-hidden="true">
      <defs>
        <radialGradient id="mgr-bg" cx="50%" cy="40%" r="55%">
          <stop offset="0%" stop-color="#3F2E1A"/>
          <stop offset="100%" stop-color="#17120C"/>
        </radialGradient>
      </defs>
      <circle cx="50" cy="50" r="47" fill="url(#mgr-bg)" stroke="#D4AF37" stroke-width="3"/>
      <circle cx="50" cy="50" r="42" fill="none" stroke="#FDE68A" stroke-width="0.9" stroke-dasharray="3 3" opacity="0.6"/>
      <path d="M18,92 Q24,74 50,74 Q76,74 82,92 Z" fill="#1E293B" stroke="#D4AF37" stroke-width="1.5"/>
      <polygon points="44,74 50,86 56,74" fill="#F8FAFC"/>
      <polygon points="42,76 50,80 42,84" fill="#B91C1C"/>
      <polygon points="58,76 50,80 58,84" fill="#B91C1C"/>
      <circle cx="50" cy="80" r="2.2" fill="#FDE68A"/>
      <ellipse cx="50" cy="49" rx="21" ry="23" fill="#FDE0B6" stroke="#92400E" stroke-width="1.5"/>
      <path d="M28,44 Q28,22 50,22 Q72,22 72,44 Q64,34 50,34 Q36,34 28,44 Z" fill="#44403C"/>
      <path d="M24,33 Q50,15 76,33 L72,37 Q50,25 28,37 Z" fill="#78350F" stroke="#D4AF37" stroke-width="1.4"/>
      ${leftEye}
      ${rightEye}
      <circle cx="60" cy="46" r="8.5" fill="#38BDF8" fill-opacity="0.16" stroke="#FBBF24" stroke-width="2"/>
      <path d="M68,50 Q73,64 70,78" fill="none" stroke="#FBBF24" stroke-width="1.2" stroke-dasharray="2 1.5"/>
      <path d="M38,57 Q44,53 50,56 Q56,53 62,57 Q56,60 50,58 Q44,60 38,57 Z" fill="#57534E"/>
      ${mouth}
    </svg>
  `;
  }
  function renderMentorSvg(mentorId) {
    let ringColor = "#F59E0B";
    let bgTop = "#3B2814";
    let bgBot = "#150F09";
    let artwork = "";
    switch (mentorId) {
      case "archimedes":
        ringColor = "#F59E0B";
        bgTop = "#422B0D";
        bgBot = "#181006";
        artwork = `
        <!-- Golden lever & spiral behind -->
        <line x1="16" y1="30" x2="84" y2="20" stroke="#FDE68A" stroke-width="1.6" opacity="0.55"/>
        <polygon points="50,26 44,35 56,35" fill="#F59E0B" opacity="0.6"/>
        <!-- Toga -->
        <path d="M18,90 Q24,68 50,68 Q76,68 82,90 Z" fill="#92400E" stroke="#FDE68A" stroke-width="1.5"/>
        <path d="M32,69 Q50,80 68,69 L62,90 L38,90 Z" fill="#FEF3C7" opacity="0.9"/>
        <!-- Wild silver-white hair & laurel -->
        <circle cx="31" cy="42" r="8" fill="#E2E8F0"/>
        <circle cx="69" cy="42" r="8" fill="#E2E8F0"/>
        <circle cx="36" cy="29" r="7" fill="#F1F5F9"/>
        <circle cx="64" cy="29" r="7" fill="#F1F5F9"/>
        <!-- Head -->
        <ellipse cx="50" cy="46" rx="17" ry="19" fill="#F7D3AE" stroke="#92400E" stroke-width="1.3"/>
        <!-- Excited eureka eyes -->
        <circle cx="43.5" cy="44" r="2.5" fill="#1C1917"/><circle cx="44.4" cy="43.1" r="0.9" fill="#FFF"/>
        <circle cx="56.5" cy="44" r="2.5" fill="#1C1917"/><circle cx="57.4" cy="43.1" r="0.9" fill="#FFF"/>
        <!-- Full silver beard & happy grin -->
        <path d="M33,49 Q33,70 50,74 Q67,70 67,49 Q59,56 50,55 Q41,56 33,49 Z" fill="#E2E8F0" stroke="#94A3B8" stroke-width="1.1"/>
        <path d="M44,55 Q50,60 56,55" fill="none" stroke="#78350F" stroke-width="1.7" stroke-linecap="round"/>
        <!-- Golden crown / Eureka spark on right -->
        <polygon points="73,63 75,54 79,59 83,52 86,63" fill="#FBBF24" stroke="#FEF08A" stroke-width="1"/>
        <path d="M80,35 L80,43 M76,39 L84,39" stroke="#FDE047" stroke-width="2" stroke-linecap="round"/>
      `;
        break;
      case "hypatia":
        ringColor = "#A855F7";
        bgTop = "#2E1848";
        bgBot = "#12091E";
        artwork = `
        <!-- Celestial astrolabe rings -->
        <circle cx="50" cy="44" r="34" fill="none" stroke="#DDD6FE" stroke-width="1" stroke-dasharray="3 3" opacity="0.5"/>
        <ellipse cx="50" cy="44" rx="34" ry="13" transform="rotate(-18 50 44)" fill="none" stroke="#C084FC" stroke-width="1.1" opacity="0.55"/>
        <circle cx="22" cy="24" r="2" fill="#FDE68A"/>
        <circle cx="79" cy="22" r="1.6" fill="#E9D5FF"/>
        <!-- Flowing violet-indigo chiton -->
        <path d="M18,90 Q24,68 50,68 Q76,68 82,90 Z" fill="#4C1D95" stroke="#DDD6FE" stroke-width="1.5"/>
        <path d="M36,69 Q50,78 64,69" fill="none" stroke="#FDE68A" stroke-width="1.8"/>
        <!-- Dark classical waves hair -->
        <path d="M29,56 Q27,24 50,22 Q73,24 71,56 Q65,64 60,64 L40,64 Q35,64 29,56 Z" fill="#291D1A"/>
        <!-- Head -->
        <ellipse cx="50" cy="46" rx="15.5" ry="18" fill="#F5CFA8" stroke="#78350F" stroke-width="1.2"/>
        <!-- Golden diadem headband -->
        <path d="M34,37 Q50,29 66,37" fill="none" stroke="#FBBF24" stroke-width="2.6"/>
        <circle cx="50" cy="32.5" r="2.6" fill="#FDE047"/>
        <!-- Bright eyes & serene smile -->
        <circle cx="44" cy="46" r="2.3" fill="#1E1B4B"/><circle cx="44.8" cy="45.2" r="0.8" fill="#FFF"/>
        <circle cx="56" cy="46" r="2.3" fill="#1E1B4B"/><circle cx="56.8" cy="45.2" r="0.8" fill="#FFF"/>
        <path d="M45,54 Q50,58 55,54" fill="none" stroke="#78350F" stroke-width="1.5" stroke-linecap="round"/>
        <!-- Brass astrolabe prop -->
        <circle cx="77" cy="64" r="9.5" fill="none" stroke="#FDE68A" stroke-width="1.8"/>
        <line x1="70" y1="71" x2="84" y2="57" stroke="#FBBF24" stroke-width="1.5"/>
      `;
        break;
      case "ada_lovelace":
        ringColor = "#38BDF8";
        bgTop = "#12334A";
        bgBot = "#091622";
        artwork = `
        <!-- Analytical Engine brass gears -->
        <circle cx="24" cy="30" r="10" fill="none" stroke="#7DD3FC" stroke-width="2.2" stroke-dasharray="4 3" opacity="0.65"/>
        <circle cx="78" cy="32" r="8" fill="none" stroke="#FDE68A" stroke-width="2" stroke-dasharray="3.5 2.5" opacity="0.65"/>
        <!-- Victorian cobalt gown -->
        <path d="M18,90 Q24,67 50,67 Q76,67 82,90 Z" fill="#0369A1" stroke="#BAE6FD" stroke-width="1.5"/>
        <path d="M39,68 Q50,76 61,68" fill="none" stroke="#F8FAFC" stroke-width="2.2"/>
        <!-- Victorian ringlets hair -->
        <circle cx="31" cy="47" r="7.5" fill="#3B2314"/>
        <circle cx="69" cy="47" r="7.5" fill="#3B2314"/>
        <path d="M33,40 Q50,20 67,40 Q58,31 50,32 Q42,31 33,40 Z" fill="#3B2314"/>
        <!-- Head -->
        <ellipse cx="50" cy="46" rx="15" ry="17.5" fill="#FDE2C8" stroke="#92400E" stroke-width="1.2"/>
        <!-- Clever eyes & confident smile -->
        <circle cx="44" cy="45" r="2.3" fill="#0F172A"/><circle cx="44.8" cy="44.2" r="0.8" fill="#FFF"/>
        <circle cx="56" cy="45" r="2.3" fill="#0F172A"/><circle cx="56.8" cy="44.2" r="0.8" fill="#FFF"/>
        <path d="M45,54 Q50,57.5 55,54" fill="none" stroke="#78350F" stroke-width="1.5" stroke-linecap="round"/>
        <!-- Punch card prop -->
        <rect x="68" y="55" width="18" height="22" rx="2" fill="#FEF3C7" stroke="#F59E0B" stroke-width="1.3"/>
        <circle cx="73" cy="61" r="1.4" fill="#0369A1"/>
        <circle cx="80" cy="61" r="1.4" fill="#0369A1"/>
        <circle cx="76" cy="67" r="1.4" fill="#0369A1"/>
        <circle cx="73" cy="72" r="1.4" fill="#0369A1"/>
      `;
        break;
      case "ibn_al_haytham":
        ringColor = "#10B981";
        bgTop = "#103A2D";
        bgBot = "#071913";
        artwork = `
        <!-- Refracted light rays -->
        <line x1="12" y1="36" x2="36" y2="30" stroke="#F8FAFC" stroke-width="2" opacity="0.6"/>
        <line x1="66" y1="26" x2="88" y2="20" stroke="#38BDF8" stroke-width="1.8" opacity="0.7"/>
        <line x1="66" y1="29" x2="88" y2="27" stroke="#34D399" stroke-width="1.8" opacity="0.7"/>
        <line x1="66" y1="32" x2="88" y2="34" stroke="#FBBF24" stroke-width="1.8" opacity="0.7"/>
        <!-- Emerald robe -->
        <path d="M18,90 Q24,68 50,68 Q76,68 82,90 Z" fill="#065F46" stroke="#6EE7B7" stroke-width="1.5"/>
        <path d="M42,68 L50,82 L58,68" fill="#D1FAE5" opacity="0.85"/>
        <!-- Scholarly wrapped turban -->
        <ellipse cx="50" cy="30" rx="21" ry="13" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.4"/>
        <path d="M32,31 Q50,24 68,31" fill="none" stroke="#10B981" stroke-width="2.2"/>
        <!-- Head -->
        <ellipse cx="50" cy="48" rx="15.5" ry="17" fill="#E8B88A" stroke="#78350F" stroke-width="1.2"/>
        <!-- Sharp observant eyes -->
        <circle cx="44" cy="46" r="2.3" fill="#1C1917"/><circle cx="44.8" cy="45.2" r="0.8" fill="#FFF"/>
        <circle cx="56" cy="46" r="2.3" fill="#1C1917"/><circle cx="56.8" cy="45.2" r="0.8" fill="#FFF"/>
        <!-- Neat dark beard -->
        <path d="M36,52 Q38,67 50,69 Q62,67 64,52 Q57,57 50,56 Q43,57 36,52 Z" fill="#292524"/>
        <path d="M45,56 Q50,59 55,56" fill="none" stroke="#E8B88A" stroke-width="1.2" stroke-linecap="round"/>
        <!-- Crystal prism prop -->
        <polygon points="78,52 68,71 88,71" fill="#38BDF8" fill-opacity="0.35" stroke="#BAE6FD" stroke-width="1.6"/>
      `;
        break;
      case "zhu_chongzhi":
        ringColor = "#EF4444";
        bgTop = "#441717";
        bgBot = "#1A0909";
        artwork = `
        <!-- Inscribed circle-polygon & Pi symbol -->
        <circle cx="50" cy="44" r="33" fill="none" stroke="#FCA5A5" stroke-width="1.1" opacity="0.45"/>
        <polygon points="50,11 78,27 78,61 50,77 22,61 22,27" fill="none" stroke="#FDE68A" stroke-width="1" opacity="0.45"/>
        <text x="16" y="29" fill="#FDE68A" font-size="14" font-family="serif" font-weight="700" opacity="0.85">\u03C0</text>
        <!-- Classical crimson scholar robe -->
        <path d="M18,90 Q24,68 50,68 Q76,68 82,90 Z" fill="#991B1B" stroke="#FDE68A" stroke-width="1.5"/>
        <path d="M38,68 L50,84 L62,68" fill="none" stroke="#FDE68A" stroke-width="2.2"/>
        <!-- Classical Chinese scholar cap (Guan) -->
        <path d="M34,35 Q36,20 50,20 Q64,20 66,35 Z" fill="#1F2937" stroke="#FDE68A" stroke-width="1.4"/>
        <line x1="27" y1="30" x2="73" y2="30" stroke="#FBBF24" stroke-width="2" stroke-linecap="round"/>
        <!-- Head -->
        <ellipse cx="50" cy="47" rx="15.5" ry="17" fill="#F8D8B4" stroke="#92400E" stroke-width="1.2"/>
        <!-- Calm wise eyes & flowing scholar beard -->
        <path d="M40,44 Q44,42 47,44" fill="none" stroke="#1C1917" stroke-width="1.7" stroke-linecap="round"/>
        <path d="M53,44 Q56,42 60,44" fill="none" stroke="#1C1917" stroke-width="1.7" stroke-linecap="round"/>
        <circle cx="43.5" cy="47" r="2.1" fill="#1C1917"/>
        <circle cx="56.5" cy="47" r="2.1" fill="#1C1917"/>
        <path d="M41,56 Q50,53 59,56" fill="none" stroke="#44403C" stroke-width="1.6" stroke-linecap="round"/>
        <path d="M45,59 Q50,74 55,59 Z" fill="#44403C"/>
        <!-- Bamboo counting rods prop -->
        <line x1="74" y1="53" x2="78" y2="73" stroke="#FDE68A" stroke-width="2.2" stroke-linecap="round"/>
        <line x1="79" y1="52" x2="83" y2="72" stroke="#F59E0B" stroke-width="2.2" stroke-linecap="round"/>
        <line x1="84" y1="54" x2="87" y2="73" stroke="#FDE68A" stroke-width="2.2" stroke-linecap="round"/>
      `;
        break;
    }
    return `
    <svg viewBox="0 0 100 100" class="mentor-svg" aria-hidden="true">
      <defs>
        <radialGradient id="mentor-bg-${mentorId}" cx="50%" cy="38%" r="60%">
          <stop offset="0%" stop-color="${bgTop}"/>
          <stop offset="100%" stop-color="${bgBot}"/>
        </radialGradient>
      </defs>
      <circle cx="50" cy="50" r="47" fill="url(#mentor-bg-${mentorId})" stroke="${ringColor}" stroke-width="3"/>
      <circle cx="50" cy="50" r="42" fill="none" stroke="#FDE68A" stroke-width="0.9" stroke-dasharray="3 3" opacity="0.5"/>
      ${artwork}
    </svg>
  `;
  }

  // src/ui/renderer.ts
  var GameRenderer = class {
    root;
    engine;
    showGuide = false;
    guideTab = "basics";
    showHistory = false;
    historyTab = "log";
    selectedHistoryRound = null;
    showStats = false;
    confirmResetStats = false;
    hoveredCard = null;
    hoveredAnchorRect = null;
    dragPayload = null;
    boardDrag = null;
    suppressNextBoardClick = false;
    mobileDrawerOpen = false;
    lastAnimatedStrikeSeq = -1;
    boundPointerMove = (e) => this.handleBoardPointerMove(e);
    boundPointerUp = (e) => this.handleBoardPointerUp(e);
    constructor(root, engine) {
      this.root = root;
      this.engine = engine;
      this.engine.subscribe(() => this.render());
      document.addEventListener("fullscreenchange", () => this.render());
      this.render();
    }
    render() {
      this.cleanupBoardDrag();
      const s = this.engine.state;
      const lang = s.lang;
      this.root.style.setProperty("--anim-speed", String(s.combatSpeed));
      document.body.classList.toggle("bg-beige", s.bgMode === "beige");
      this.root.dataset.bgMode = s.bgMode;
      const selectedHandItem = s.selectedHandUid ? s.playerHand.find((h) => h.uid === s.selectedHandUid) ?? null : null;
      const isSpellSelected = selectedHandItem?.kind === "spell";
      const crystalsHtml = Array.from({ length: s.maxCompute }, (_, i) => {
        const filled = i < s.compute ? "filled" : "";
        return `<span class="crystal-dot ${filled}"></span>`;
      }).join("");
      if (!s.started) {
        this.root.innerHTML = `
        <main class="table-outer" style="padding:14px;">
          <div class="chalkboard-table theme-${s.tableTheme}">
            ${this.renderTableMotifs(s.tableTheme)}
          </div>
        </main>
        ${this.renderTitleOverlay()}
        ${this.showGuide ? this.renderGuideModal() : ""}
        ${this.showStats ? this.renderStatsModal() : ""}
      `;
        this.bindEvents();
        return;
      }
      const html = `
      <header class="top-hud">
        <div class="hud-group hud-primary-group">
          <span class="brand-pill">\u2726 ${t("titleMain", lang)}</span>
          <span class="stat-chip">${t("round", lang)} <span class="mono">${s.round}/${s.maxRounds}</span></span>
          <span class="stat-chip">${t("tier", lang)} <span class="mono">T${s.playerTier}</span></span>
          <span class="stat-chip">
            ${t("compute", lang)} <span class="mono">${s.compute}/${s.maxCompute}</span>
            <span class="compute-crystals">${crystalsHtml}</span>
          </span>
        </div>

        <div class="hp-vs-bar" aria-label="Academic Reputation">
          <div class="hp-side">
            <span>${t("you", lang)}</span>
            <span class="hp-heart player">${s.playerHp}</span>
          </div>
          <span class="vs-sep">VS</span>
          <div class="hp-side">
            <span class="hp-heart enemy">${s.aiHp}</span>
            <span>${t("rival", lang)} (T${s.aiTier})</span>
          </div>
        </div>

        <div class="hud-group hud-secondary-group">
          <button class="hud-btn stats-btn" data-action="open-stats">${t("statsBtn", lang)}</button>
          <button class="hud-btn history-btn" data-action="open-history">
            ${t("historyBtn", lang)}${s.roundHistory.length > 0 ? `<span class="history-count-badge">${s.roundHistory.length}</span>` : ""}
          </button>
          <button class="hud-btn guide-btn" data-action="open-guide">${t("guideBtn", lang)}</button>
          <button
            class="hud-btn bg-mode-btn ${s.bgMode === "beige" ? "is-beige" : "is-dark"}"
            data-action="toggle-bg"
            aria-pressed="${s.bgMode === "beige"}"
            title="${t("bgModeSwitchHint", lang)}"
          >${s.bgMode === "beige" ? t("bgModeBeige", lang) : t("bgModeDark", lang)}</button>
          <button
            class="hud-btn theme-btn"
            data-action="cycle-theme"
            title="${t("themeSwitchHint", lang)}: ${t(`theme_${s.tableTheme}`, lang)}"
          >\u{1F3A8}</button>
          <button class="hud-btn speed-btn" data-action="toggle-speed">\u26A1 ${s.combatSpeed}x</button>
          <button
            class="hud-btn audio-toggle ${s.musicEnabled ? "audio-on" : "audio-off"}"
            data-action="toggle-music"
            aria-pressed="${s.musicEnabled}"
            title="${s.musicEnabled ? t("musicHintOn", lang) : t("musicHintOff", lang)}"
          >${s.musicEnabled ? t("musicOn", lang) : t("musicOff", lang)}</button>
          <button
            class="hud-btn audio-toggle ${s.voiceEnabled ? "audio-on" : "audio-off"}"
            data-action="toggle-voice"
            aria-pressed="${s.voiceEnabled}"
            title="${s.voiceEnabled ? t("voiceHintOn", lang) : t("voiceHintOff", lang)}"
          >${s.voiceEnabled ? t("voiceOn", lang) : t("voiceOff", lang)}</button>
          <button class="hud-btn lang-btn" data-action="toggle-lang">${lang === "zh" ? "\u4E2D/EN" : "EN/\u4E2D"}</button>
        </div>

        <button
          class="hud-btn mobile-drawer-toggle ${this.mobileDrawerOpen ? "open" : ""}"
          data-action="toggle-mobile-drawer"
          aria-expanded="${this.mobileDrawerOpen}"
        >${this.mobileDrawerOpen ? t("mobileMenuClose", lang) : t("mobileMenuOpen", lang)}</button>
      </header>

      ${this.mobileDrawerOpen ? this.renderMobileDrawer() : ""}

      <main class="table-outer">
        <div class="chalkboard-table theme-${s.tableTheme}" data-stage="table" data-theme="${s.tableTheme}">
          ${this.renderTableMotifs(s.tableTheme)}
          <div class="combat-fx-layer" data-layer="combat-fx" aria-hidden="true"></div>

          <!-- Tavern Manager Banter Bar -->
          <div class="manager-bar">
            <button class="manager-avatar-btn" data-action="poke-manager" title="${t("managerName", lang)}">
              ${renderTavernManagerSvg(s.managerMood)}
            </button>
            <div class="speech-bubble">
              <span class="manager-tag">${t("managerName", lang)}:</span>
              <span class="manager-quote">${this.escapeHtml(s.banterText)}</span>
            </div>
          </div>

          <!-- Upper Arena Row: Shop (in SHOP_PHASE) OR Enemy Board (in COMBAT_PHASE) -->
          <section class="arena-row">
            <div class="zone-wrap">
              <div class="zone-header">
                <span>${s.phase === "COMBAT_PHASE" ? t("enemyBoardLabel", lang) : t("shopLabel", lang)}</span>
                <span>
                  ${s.phase === "COMBAT_PHASE" ? `<button class="inline-speed-pill" data-action="toggle-speed">\u26A1 ${t("speedLabel", lang)} ${s.combatSpeed}x</button> ${s.combatEnemyBoard.length}/${MAX_BOARD}` : s.shopFrozen ? "\u2744" : ""}
                </span>
              </div>
              <div class="cards-row ${s.phase === "COMBAT_PHASE" ? "token-row" : ""} ${s.phase === "SHOP_PHASE" && s.shopFrozen ? "frozen-shop" : ""}" data-zone="upper">
                ${s.phase === "COMBAT_PHASE" ? this.renderCombatRow(s.combatEnemyBoard, "enemy") : this.renderShopRow()}
              </div>
            </div>

            ${this.renderActionDock()}
          </section>

          <!-- Lower Arena Row: Player Board (Sleek Oval/Medallion Tokens) -->
          <section class="arena-row">
            <div class="zone-wrap">
              <div class="zone-header">
                <span>${s.mentorTargeting ? `<strong class="target-hint-highlight">${t("mentorTargetHint", lang)}</strong> <button class="mini-ctrl-btn" data-action="cancel-mentor-target">${t("cancelSelect", lang)}</button>` : isSpellSelected ? t("selectTargetHint", lang) : t("playerBoardLabel", lang)}</span>
                <span>${(s.phase === "COMBAT_PHASE" ? s.combatPlayerBoard : s.playerBoard).length}/${MAX_BOARD}</span>
              </div>
              <div class="cards-row token-row ${selectedHandItem?.kind === "minion" ? "drop-ready" : ""}" data-zone="player-board">
                ${s.phase === "COMBAT_PHASE" ? this.renderCombatRow(s.combatPlayerBoard, "player") : this.renderPlayerBoardRow(isSpellSelected || s.mentorTargeting)}
              </div>
            </div>

            ${this.renderLowerSideDock()}
          </section>

          ${s.combatAnim.effectBanner ? `<div class="center-banner">${this.escapeHtml(s.combatAnim.effectBanner)}</div>` : ""}
        </div>
      </main>

      <!-- Bottom Hand Tray -->
      <footer class="hand-tray">
        <div class="hand-header">
          <span>${t("handLabel", lang)} (${s.playerHand.length}/${MAX_HAND})</span>
          <span>${selectedHandItem?.kind === "minion" ? `<button class="mini-ctrl-btn" data-action="deploy-selected">${t("playSelected", lang)}</button> <button class="mini-ctrl-btn" data-action="cancel-select">${t("cancelSelect", lang)}</button>` : ""}</span>
        </div>
        <div class="hand-cards" data-zone="hand">
          ${this.renderHandCards()}
        </div>
      </footer>

      ${this.renderTooltip()}
      ${this.engine.toastMessage ? `<div class="toast-banner">${this.escapeHtml(this.engine.toastMessage.text)}</div>` : ""}
      ${s.phase === "MENTOR_SELECT" ? this.renderMentorSelectModal() : ""}
      ${s.phase === "DISCOVERY_MODAL" ? this.renderDiscoveryModal() : ""}
      ${s.phase === "GAME_OVER" ? this.renderGameOverModal() : ""}
      ${this.showGuide ? this.renderGuideModal() : ""}
      ${this.showHistory ? this.renderHistoryModal() : ""}
      ${this.showStats ? this.renderStatsModal() : ""}
    `;
      this.root.innerHTML = html;
      this.bindEvents();
      if (s.phase === "COMBAT_PHASE") {
        this.applyCombatMotionEffects();
      } else {
        this.lastAnimatedStrikeSeq = -1;
      }
    }
    /**
     * Computes exact vector lunge between attacker and target tokens and draws
     * collision shockwaves, attack beam, cleave arc, shield shatter, and reborn rings.
     */
    applyCombatMotionEffects() {
      const anim = this.engine.state.combatAnim;
      const stage = this.root.querySelector('[data-stage="table"]');
      const fxLayer = this.root.querySelector('[data-layer="combat-fx"]');
      if (!stage || !fxLayer) return;
      if (!anim.attackerUid || !anim.primaryDefenderUid) return;
      const stageRect = stage.getBoundingClientRect();
      const attackerEl = stage.querySelector(`[data-combat-uid="${anim.attackerUid}"]`);
      const primaryDefEl = stage.querySelector(`[data-combat-uid="${anim.primaryDefenderUid}"]`);
      const centerOf = (el) => {
        const r = el.getBoundingClientRect();
        return {
          x: r.left - stageRect.left + r.width / 2,
          y: r.top - stageRect.top + r.height / 2,
          w: r.width,
          h: r.height
        };
      };
      const isFreshStrike = anim.strikeSeq !== this.lastAnimatedStrikeSeq;
      this.lastAnimatedStrikeSeq = anim.strikeSeq;
      if (attackerEl && primaryDefEl) {
        const a = centerOf(attackerEl);
        const d = centerOf(primaryDefEl);
        const dx = (d.x - a.x) * 0.72;
        const dy = (d.y - a.y) * 0.72;
        attackerEl.style.setProperty("--lunge-x", `${dx.toFixed(1)}px`);
        attackerEl.style.setProperty("--lunge-y", `${dy.toFixed(1)}px`);
        attackerEl.classList.add("lunge-strike");
        const beamColor = anim.attackType === "cleave" ? "#c084fc" : anim.attackType === "radiation" ? "#34d399" : anim.attackType === "buff" ? "#38bdf8" : anim.attackerSide === "player" ? "#fbbf24" : "#f87171";
        const sparks = [];
        for (let i = 0; i < 10; i++) {
          const angle = Math.PI * 2 * i / 10 + 0.2;
          const r1 = 12;
          const r2 = i % 2 === 0 ? 44 : 32;
          sparks.push(
            `<line x1="${(d.x + Math.cos(angle) * r1).toFixed(1)}" y1="${(d.y + Math.sin(angle) * r1).toFixed(1)}" x2="${(d.x + Math.cos(angle) * r2).toFixed(1)}" y2="${(d.y + Math.sin(angle) * r2).toFixed(1)}" stroke="${beamColor}" stroke-width="${i % 2 === 0 ? "3" : "2"}" stroke-linecap="round" class="fx-spark"/>`
          );
        }
        const attackerRingSvg = `
        <circle cx="${a.x.toFixed(1)}" cy="${a.y.toFixed(1)}" r="42" fill="none" stroke="${beamColor}" stroke-width="3.5" class="fx-attacker-ring"/>
      `;
        const targetReticleSvg = `
        <circle cx="${d.x.toFixed(1)}" cy="${d.y.toFixed(1)}" r="44" fill="none" stroke="${beamColor}" stroke-width="2.6" stroke-dasharray="9 6" class="fx-target-reticle"/>
        <line x1="${(d.x - 24).toFixed(1)}" y1="${(d.y - 24).toFixed(1)}" x2="${(d.x + 24).toFixed(1)}" y2="${(d.y + 24).toFixed(1)}" stroke="#fff" stroke-width="3.6" stroke-linecap="round" class="fx-slash-line"/>
        <line x1="${(d.x + 24).toFixed(1)}" y1="${(d.y - 24).toFixed(1)}" x2="${(d.x - 24).toFixed(1)}" y2="${(d.y + 24).toFixed(1)}" stroke="${beamColor}" stroke-width="3.2" stroke-linecap="round" class="fx-slash-line"/>
      `;
        let cleaveSvg = "";
        if (anim.attackType === "cleave") {
          cleaveSvg = `
          <path d="M ${(d.x - 115).toFixed(1)} ${(d.y + 18).toFixed(1)} Q ${d.x.toFixed(1)} ${(d.y - 38).toFixed(1)} ${(d.x + 115).toFixed(1)} ${(d.y + 18).toFixed(1)}"
            fill="none" stroke="#c084fc" stroke-width="7" stroke-linecap="round" class="fx-cleave-arc"/>
          <path d="M ${(d.x - 105).toFixed(1)} ${(d.y + 14).toFixed(1)} Q ${d.x.toFixed(1)} ${(d.y - 28).toFixed(1)} ${(d.x + 105).toFixed(1)} ${(d.y + 14).toFixed(1)}"
            fill="none" stroke="#f5d0fe" stroke-width="2.5" stroke-linecap="round" class="fx-cleave-arc"/>
        `;
        }
        let shieldSvg = "";
        for (const uid of anim.shieldBrokenUids) {
          const el = stage.querySelector(`[data-combat-uid="${uid}"]`);
          if (el) {
            const c = centerOf(el);
            shieldSvg += `
            <circle cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="40" fill="none" stroke="#38bdf8" stroke-width="4.5" stroke-dasharray="10 6" class="fx-shield-shatter"/>
          `;
          }
        }
        let rebornSvg = "";
        for (const uid of anim.rebornUids) {
          const el = stage.querySelector(`[data-combat-uid="${uid}"]`);
          if (el) {
            const c = centerOf(el);
            rebornSvg += `
            <circle cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="36" fill="none" stroke="#fde047" stroke-width="3.8" class="fx-reborn-ring"/>
          `;
          }
        }
        if (isFreshStrike || fxLayer.innerHTML === "") {
          fxLayer.innerHTML = `
          <svg class="combat-fx-svg" viewBox="0 0 ${Math.max(1, stageRect.width)} ${Math.max(1, stageRect.height)}">
            ${attackerRingSvg}
            <line x1="${a.x.toFixed(1)}" y1="${a.y.toFixed(1)}" x2="${d.x.toFixed(1)}" y2="${d.y.toFixed(1)}"
              stroke="${beamColor}" stroke-width="5.5" stroke-linecap="round" stroke-dasharray="12 8" class="fx-beam"/>
            <circle cx="${d.x.toFixed(1)}" cy="${d.y.toFixed(1)}" r="30" fill="${beamColor}" fill-opacity="0.32" stroke="${beamColor}" stroke-width="3.2" class="fx-shockwave"/>
            ${targetReticleSvg}
            ${sparks.join("")}
            ${cleaveSvg}
            ${shieldSvg}
            ${rebornSvg}
          </svg>
        `;
        }
      }
    }
    renderTableMotifs(theme) {
      switch (theme) {
        case "observatory":
          return `
          <svg class="chalk-doodles" viewBox="0 0 1000 500" preserveAspectRatio="none" aria-hidden="true">
            <circle cx="500" cy="250" r="190" fill="none" stroke="#fde047" stroke-width="1" stroke-dasharray="5 7"/>
            <circle cx="500" cy="250" r="120" fill="none" stroke="#93c5fd" stroke-width="0.9" stroke-dasharray="3 6"/>
            <ellipse cx="500" cy="250" rx="330" ry="110" transform="rotate(-12 500 250)" fill="none" stroke="#fde68a" stroke-width="0.9" stroke-dasharray="4 8"/>
            <polyline points="85,115 155,80 225,130 280,90" fill="none" stroke="#bae6fd" stroke-width="1.2"/>
            <polyline points="740,95 815,140 885,95 935,155" fill="none" stroke="#fde68a" stroke-width="1.2"/>
            <polyline points="90,390 165,425 240,380 300,420" fill="none" stroke="#fde68a" stroke-width="1.1"/>
            <polyline points="730,415 805,375 875,425 940,385" fill="none" stroke="#bae6fd" stroke-width="1.1"/>
            <circle cx="85" cy="115" r="3" fill="#fef08a"/><circle cx="155" cy="80" r="3.8" fill="#fff"/>
            <circle cx="225" cy="130" r="2.8" fill="#bae6fd"/><circle cx="280" cy="90" r="3.2" fill="#fef08a"/>
            <circle cx="740" cy="95" r="3.5" fill="#fef08a"/><circle cx="815" cy="140" r="2.8" fill="#fff"/>
            <circle cx="885" cy="95" r="3.6" fill="#bae6fd"/><circle cx="935" cy="155" r="2.6" fill="#fef08a"/>
            <circle cx="165" cy="425" r="3.2" fill="#fef08a"/><circle cx="805" cy="375" r="3.5" fill="#fff"/>
          </svg>
        `;
        case "alchemist_oak":
          return `
          <svg class="chalk-doodles" viewBox="0 0 1000 500" preserveAspectRatio="none" aria-hidden="true">
            <circle cx="500" cy="250" r="165" fill="none" stroke="#fbbf24" stroke-width="1.3"/>
            <circle cx="500" cy="250" r="150" fill="none" stroke="#34d399" stroke-width="0.9" stroke-dasharray="6 5"/>
            <polygon points="500,90 638,330 362,330" fill="none" stroke="#fbbf24" stroke-width="1"/>
            <polygon points="500,410 638,170 362,170" fill="none" stroke="#34d399" stroke-width="0.9"/>
            <circle cx="115" cy="115" r="44" fill="none" stroke="#f59e0b" stroke-width="1" stroke-dasharray="4 5"/>
            <circle cx="885" cy="115" r="44" fill="none" stroke="#34d399" stroke-width="1" stroke-dasharray="4 5"/>
            <circle cx="115" cy="390" r="44" fill="none" stroke="#34d399" stroke-width="1" stroke-dasharray="4 5"/>
            <circle cx="885" cy="390" r="44" fill="none" stroke="#f59e0b" stroke-width="1" stroke-dasharray="4 5"/>
            <text x="95" y="122" fill="#fde68a" font-size="18" font-family="serif">\u2697 Au</text>
            <text x="862" y="122" fill="#6ee7b7" font-size="18" font-family="serif">Hg \u263F</text>
          </svg>
        `;
        case "botanical":
          return `
          <svg class="chalk-doodles" viewBox="0 0 1000 500" preserveAspectRatio="none" aria-hidden="true">
            <path d="M 40,470 Q 110,360 220,340 Q 140,420 40,470 Z" fill="#86efac" fill-opacity="0.35" stroke="#fde68a" stroke-width="1"/>
            <path d="M 960,470 Q 890,360 780,340 Q 860,420 960,470 Z" fill="#86efac" fill-opacity="0.35" stroke="#fde68a" stroke-width="1"/>
            <path d="M 40,40 Q 130,115 215,120 Q 120,165 40,40 Z" fill="#4ade80" fill-opacity="0.28" stroke="#fde68a" stroke-width="1"/>
            <path d="M 960,40 Q 870,115 785,120 Q 880,165 960,40 Z" fill="#4ade80" fill-opacity="0.28" stroke="#fde68a" stroke-width="1"/>
            <circle cx="500" cy="250" r="155" fill="none" stroke="#fde68a" stroke-width="1" stroke-dasharray="5 6"/>
            <path d="M 500,250 A 25,25 0 0,1 525,275 A 45,45 0 0,1 480,320 A 75,75 0 0,1 405,245 A 120,120 0 0,1 525,125" fill="none" stroke="#bbf7d0" stroke-width="1.2" stroke-dasharray="4 5"/>
            <text x="68" y="255" fill="#fde68a" font-size="18" font-family="serif">\u03C6 = 1.618</text>
            <text x="850" y="255" fill="#bbf7d0" font-size="18" font-family="serif">\u{1F33F} Flora</text>
          </svg>
        `;
        case "chalkboard":
        default:
          return `
          <svg class="chalk-doodles" viewBox="0 0 1000 500" preserveAspectRatio="none" aria-hidden="true">
            <text x="45" y="120" fill="#e2f1e8" font-size="22" font-family="serif">e^{i\u03C0} + 1 = 0</text>
            <text x="820" y="105" fill="#e2f1e8" font-size="20" font-family="serif">E = mc\xB2</text>
            <text x="80" y="420" fill="#e2f1e8" font-size="18" font-family="serif">F = G\xB7m\u2081m\u2082/r\xB2</text>
            <text x="790" y="425" fill="#e2f1e8" font-size="19" font-family="serif">\u222B f''(x) dx</text>
            <circle cx="500" cy="250" r="145" fill="none" stroke="#e2f1e8" stroke-width="1" stroke-dasharray="6 8"/>
            <ellipse cx="500" cy="250" rx="260" ry="92" fill="none" stroke="#e2f1e8" stroke-width="0.9" stroke-dasharray="4 7"/>
          </svg>
        `;
      }
    }
    renderShopRow() {
      const s = this.engine.state;
      const lang = s.lang;
      if (s.shop.length === 0) {
        return `<div class="empty-slot-hint">${t("reroll", lang)}</div>`;
      }
      return s.shop.map((slot) => {
        const def = CARD_BY_ID[slot.cardId];
        return this.renderCardHtml({
          def,
          atk: def.atk,
          hp: def.hp,
          isGolden: false,
          keywords: def.keywords,
          uid: slot.uid,
          context: "shop",
          costBadge: BUY_COST
        });
      }).join("");
    }
    renderPlayerBoardRow(isSpellSelected) {
      const s = this.engine.state;
      const lang = s.lang;
      if (s.playerBoard.length === 0) {
        return `<div class="empty-slot-hint" data-action="deploy-board-empty">${t("emptySlot", lang)}</div>`;
      }
      return s.playerBoard.map((m, index) => {
        const def = CARD_BY_ID[m.cardId];
        const selected = s.selectedBoardUid === m.uid;
        const displayKeywords = m.tempAbsolute && !m.keywords.includes("absolute") ? [...m.keywords, "absolute"] : m.keywords;
        return `
          <div class="board-slot-wrap" data-board-index="${index}">
            ${this.renderCardHtml({
          def,
          atk: m.atk,
          hp: m.hp,
          isGolden: m.isGolden,
          keywords: displayKeywords,
          uid: m.uid,
          context: "board",
          boardIndex: index,
          selected,
          spellTargetable: isSpellSelected,
          buffedAtk: m.atkBuff > 0,
          buffedHp: m.hpBuff > 0
        })}
            ${selected ? `<div class="inline-board-controls">
                    <button class="mini-ctrl-btn danger" data-action="sell-minion" data-uid="${m.uid}">\u2696 ${t("sellQuickBtn", lang)}</button>
                  </div>` : ""}
          </div>
        `;
      }).join("");
    }
    renderCombatRow(board, side) {
      if (board.length === 0) {
        return `<div class="empty-slot-hint">\u2014</div>`;
      }
      const anim = this.engine.state.combatAnim;
      return board.map((m) => {
        const def = CARD_BY_ID[m.cardId];
        const extraClasses = [];
        if (anim.attackerUid === m.uid) {
          extraClasses.push(side === "player" ? "attacking-up" : "attacking-down");
        }
        if (anim.defenderUids.includes(m.uid)) {
          extraClasses.push("defending-hit");
        }
        if (anim.shieldBrokenUids.includes(m.uid)) {
          extraClasses.push("shield-broken-flash");
        }
        if (anim.rebornUids.includes(m.uid)) {
          extraClasses.push("reborn-pop");
        }
        return this.renderCardHtml({
          def,
          atk: m.atk,
          hp: Math.max(0, m.hp),
          isGolden: m.isGolden,
          keywords: m.keywords,
          uid: m.uid,
          context: "combat",
          extraClass: extraClasses.join(" "),
          buffedAtk: m.atk > m.baseAtk * (m.isGolden ? 2 : 1),
          buffedHp: m.hp > m.baseHp * (m.isGolden ? 2 : 1)
        });
      }).join("");
    }
    renderHandCards() {
      const s = this.engine.state;
      const lang = s.lang;
      if (s.playerHand.length === 0) {
        return `<div class="empty-slot-hint">${t("buyHint", lang)}</div>`;
      }
      return s.playerHand.map((item) => this.renderHandItem(item)).join("");
    }
    renderHandItem(item) {
      const s = this.engine.state;
      const lang = s.lang;
      const selected = s.selectedHandUid === item.uid;
      if (item.kind === "minion") {
        const m = item.minion;
        const def = CARD_BY_ID[m.cardId];
        return this.renderCardHtml({
          def,
          atk: m.atk,
          hp: m.hp,
          isGolden: m.isGolden,
          keywords: m.keywords,
          uid: item.uid,
          context: "hand-minion",
          selected,
          buffedAtk: m.atkBuff > 0,
          buffedHp: m.hpBuff > 0
        });
      } else {
        const sp = OPERATOR_SPELLS[item.spellId];
        return `
        <div
          class="card spell-card ${selected ? "selected" : ""}"
          style="--spell-color: ${sp.color}"
          draggable="true"
          data-hand-spell="${item.uid}"
          data-spell-id="${item.spellId}"
        >
          <div class="card-top-meta">
            <span style="color:${sp.color}">${t("spellTag", lang)}</span>
          </div>
          <div class="spell-symbol-box">${sp.symbol}</div>
          <div class="card-name">${this.escapeHtml(lang === "zh" ? sp.nameZh : sp.name)}</div>
        </div>
      `;
      }
    }
    renderCardHtml(opts) {
      const lang = this.engine.state.lang;
      const name = lang === "zh" ? opts.def.nameZh : opts.def.name;
      const stars = "\u2605".repeat(opts.def.tier);
      const hasAbsolute = opts.keywords.includes("absolute");
      const hasAttractor = opts.keywords.includes("attractor");
      const isBoardToken = opts.context === "board" || opts.context === "combat";
      const classes = [
        "card",
        isBoardToken ? "board-token" : "",
        opts.isGolden ? "golden" : "",
        hasAbsolute ? "has-absolute" : "",
        hasAttractor ? "has-attractor" : "",
        opts.selected ? "selected" : "",
        opts.spellTargetable ? "spell-targetable" : "",
        opts.extraClass ?? ""
      ].filter(Boolean).join(" ");
      const kwHtml = opts.keywords.map((kw) => {
        const meta = KEYWORD_META[kw];
        return `<span class="kw-badge" style="--kw-color:${meta.color}">${meta.symbol}</span>`;
      }).join("");
      const floats = this.engine.floatingTexts.filter((f) => f.targetUid === opts.uid).map(
        (f) => `<div class="float-pop" style="color:${f.color}">${this.escapeHtml(f.text)}</div>`
      ).join("");
      const draggable = opts.context === "shop" || opts.context === "hand-minion" ? 'draggable="true"' : "";
      const dataAttrs = opts.context === "shop" ? `data-shop-uid="${opts.uid}"` : opts.context === "board" ? `data-board-uid="${opts.uid}" data-board-index="${opts.boardIndex ?? 0}"` : opts.context === "hand-minion" ? `data-hand-minion="${opts.uid}"` : `data-combat-uid="${opts.uid}"`;
      if (isBoardToken) {
        return `
        <div
          class="${classes}"
          style="--faction-color:${opts.def.color}"
          ${draggable}
          ${dataAttrs}
          data-card-id="${opts.def.id}"
          data-is-golden="${opts.isGolden ? "1" : "0"}"
          data-kws="${opts.keywords.join(",")}"
        >
          <div class="token-rim">
            <div class="token-portrait">
              ${renderTarotMotifSvg(opts.def.svgMotif, opts.def.color, opts.isGolden)}
            </div>
            <div class="token-tier-pill">${opts.isGolden ? "\u2726 " : ""}${stars}</div>
            <div class="token-name-plate">${this.escapeHtml(name)}</div>
          </div>
          ${kwHtml ? `<div class="token-kw-strip">${kwHtml}</div>` : ""}
          <span class="stat-orb atk token-stat-atk ${opts.buffedAtk ? "buffed" : ""}">${opts.atk}</span>
          <span class="stat-orb hp token-stat-hp ${opts.buffedHp ? "buffed" : ""}">${opts.hp}</span>
          ${floats}
        </div>
      `;
      }
      return `
      <div
        class="${classes}"
        style="--faction-color:${opts.def.color}"
        ${draggable}
        ${dataAttrs}
        data-card-id="${opts.def.id}"
        data-is-golden="${opts.isGolden ? "1" : "0"}"
        data-kws="${opts.keywords.join(",")}"
      >
        <div class="card-top-meta">
          <span class="tier-stars">${stars}</span>
          ${opts.costBadge !== void 0 ? `<span class="cost-badge">${opts.costBadge}</span>` : opts.isGolden ? `<span class="golden-crown">\u2726 ${t("goldenTag", lang)}</span>` : ""}
        </div>
        <div class="card-art">
          ${renderTarotMotifSvg(opts.def.svgMotif, opts.def.color, opts.isGolden)}
        </div>
        <div class="card-name">${this.escapeHtml(name)}</div>
        <div class="card-keywords">${kwHtml}</div>
        <div class="card-stats">
          <span class="stat-orb atk ${opts.buffedAtk ? "buffed" : ""}">${opts.atk}</span>
          <span class="stat-orb hp ${opts.buffedHp ? "buffed" : ""}">${opts.hp}</span>
        </div>
        ${floats}
      </div>
    `;
    }
    renderActionDock() {
      const s = this.engine.state;
      const lang = s.lang;
      const inShop = s.phase === "SHOP_PHASE";
      const canUpgrade = inShop && s.playerTier < 4 && s.compute >= s.upgradeCost;
      return `
      <aside class="action-dock">
        <button class="dock-btn" data-action="reroll" ${!inShop || s.compute < 1 ? "disabled" : ""}>
          <span>\u21BB ${t("reroll", lang)}</span>
        </button>
        <button class="dock-btn ${s.shopFrozen ? "freeze-active" : ""}" data-action="freeze" ${!inShop ? "disabled" : ""}>
          <span>\u2744 ${s.shopFrozen ? t("unfreeze", lang) : t("freeze", lang)}</span>
        </button>
        <button class="dock-btn" data-action="upgrade" ${!canUpgrade ? "disabled" : ""}>
          <span>\u25B2 ${s.playerTier >= 4 ? t("maxTier", lang) : `${t("upgrade", lang)} (${s.upgradeCost})`}</span>
        </button>
        <button class="dock-btn primary-fight" data-action="start-combat" ${!inShop ? "disabled" : ""}>
          <span>\u2694 ${inShop ? t("fight", lang) : t("inCombat", lang)}</span>
        </button>
      </aside>
    `;
    }
    renderLowerSideDock() {
      return `
      <aside class="lower-side-dock">
        ${this.renderMentorHudWidget()}
        ${this.renderSellZone()}
      </aside>
    `;
    }
    renderMentorHudWidget() {
      const s = this.engine.state;
      const lang = s.lang;
      if (!s.selectedMentor) return "";
      const m = MENTOR_DEFS[s.selectedMentor];
      const inShop = s.phase === "SHOP_PHASE";
      const name = lang === "zh" ? m.nameZh : m.name;
      const skillName = lang === "zh" ? m.skillNameZh : m.skillName;
      const skillDesc = lang === "zh" ? m.skillDescZh : m.skillDesc;
      if (m.kind === "passive") {
        return `
        <div
          class="mentor-hud-widget passive"
          style="--mentor-color:${m.color}"
          data-mentor-id="${m.id}"
          title="${this.escapeHtml(skillDesc)}"
        >
          <div class="mentor-hud-avatar">${renderMentorSvg(m.id)}</div>
          <div class="mentor-hud-info">
            <div class="mentor-hud-name">${this.escapeHtml(name)}</div>
            <div class="mentor-hud-skill">${this.escapeHtml(skillName)}</div>
            <span class="mentor-status-pill passive-pill">${t("mentorPassiveTag", lang)}</span>
          </div>
        </div>
      `;
      }
      const canUse = inShop && !s.mentorSkillUsed && s.compute >= m.cost && (!m.needsTarget || s.playerBoard.length > 0);
      const costLabel = m.cost === 0 ? t("mentorFree", lang) : `\u26A1${m.cost}`;
      const btnClasses = [
        "mentor-hud-widget",
        "active-skill",
        s.mentorTargeting ? "targeting" : "",
        s.mentorSkillUsed ? "used" : "",
        canUse ? "ready" : ""
      ].filter(Boolean).join(" ");
      return `
      <button
        class="${btnClasses}"
        style="--mentor-color:${m.color}"
        data-action="activate-mentor-skill"
        data-mentor-id="${m.id}"
        title="${this.escapeHtml(skillDesc)}"
        ${!inShop || s.mentorSkillUsed ? "disabled" : ""}
      >
        <div class="mentor-hud-avatar">${renderMentorSvg(m.id)}</div>
        <div class="mentor-hud-info">
          <div class="mentor-hud-name">${this.escapeHtml(name)}</div>
          <div class="mentor-hud-skill">${this.escapeHtml(skillName)}</div>
          <span class="mentor-status-pill ${s.mentorSkillUsed ? "used-pill" : s.mentorTargeting ? "target-pill" : "cost-pill"}">
            ${s.mentorSkillUsed ? t("mentorUsed", lang) : s.mentorTargeting ? t("cancelSelect", lang) : costLabel}
          </span>
        </div>
      </button>
    `;
    }
    renderSellZone() {
      const s = this.engine.state;
      const lang = s.lang;
      const active = Boolean(s.selectedBoardUid) && s.phase === "SHOP_PHASE";
      return `
      <div class="sell-dropzone ${active ? "active" : ""}" data-zone="sell-zone">
        <span class="sell-icon">\u2696</span>
        <span>${t("sellZone", lang)}</span>
        ${active ? `<button class="mini-ctrl-btn danger" data-action="sell-selected">${t("sellSelected", lang)}</button>` : ""}
      </div>
    `;
    }
    renderMobileDrawer() {
      const s = this.engine.state;
      const lang = s.lang;
      const isFullscreen = Boolean(document.fullscreenElement);
      return `
      <div class="mobile-drawer-backdrop" data-action="close-mobile-drawer"></div>
      <aside class="mobile-drawer" role="dialog" aria-label="${t("mobileDrawerTitle", lang)}">
        <div class="mobile-drawer-header">
          <span class="mobile-drawer-title">${t("mobileDrawerTitle", lang)}</span>
          <button class="hud-btn mobile-drawer-close" data-action="close-mobile-drawer">\u2715</button>
        </div>

        <div class="mobile-drawer-banter">
          <button class="manager-avatar-btn" data-action="poke-manager" title="${t("managerName", lang)}">
            ${renderTavernManagerSvg(s.managerMood)}
          </button>
          <div class="mobile-drawer-quote">
            <span class="manager-tag">${t("managerName", lang)}</span>
            <div>${this.escapeHtml(s.banterText)}</div>
          </div>
        </div>

        <div class="mobile-drawer-grid">
          <button class="hud-btn stats-btn" data-action="open-stats">${t("statsBtn", lang)}</button>
          <button class="hud-btn history-btn" data-action="open-history">
            ${t("historyBtn", lang)}${s.roundHistory.length > 0 ? ` (${s.roundHistory.length})` : ""}
          </button>
          <button class="hud-btn guide-btn" data-action="open-guide">${t("guideBtn", lang)}</button>
          <button class="hud-btn landscape-btn ${isFullscreen ? "active" : ""}" data-action="toggle-landscape" title="${t("landscapeHint", lang)}">
            ${isFullscreen ? t("landscapeExitBtn", lang) : t("landscapeBtn", lang)}
          </button>
          <button
            class="hud-btn bg-mode-btn ${s.bgMode === "beige" ? "is-beige" : "is-dark"}"
            data-action="toggle-bg"
            aria-pressed="${s.bgMode === "beige"}"
          >${s.bgMode === "beige" ? t("bgModeBeige", lang) : t("bgModeDark", lang)}</button>
          <button class="hud-btn theme-btn" data-action="cycle-theme">
            \u{1F3A8} ${t(`theme_${s.tableTheme}`, lang)}
          </button>
          <button class="hud-btn speed-btn" data-action="toggle-speed">\u26A1 ${t("speedLabel", lang)} ${s.combatSpeed}x</button>
          <button class="hud-btn lang-btn" data-action="toggle-lang">${lang === "zh" ? "\u{1F310} \u4E2D / EN" : "\u{1F310} EN / \u4E2D"}</button>
          <button
            class="hud-btn audio-toggle ${s.musicEnabled ? "audio-on" : "audio-off"}"
            data-action="toggle-music"
            aria-pressed="${s.musicEnabled}"
          >${s.musicEnabled ? t("musicOn", lang) : t("musicOff", lang)}</button>
          <button
            class="hud-btn audio-toggle ${s.voiceEnabled ? "audio-on" : "audio-off"}"
            data-action="toggle-voice"
            aria-pressed="${s.voiceEnabled}"
          >${s.voiceEnabled ? t("voiceOn", lang) : t("voiceOff", lang)}</button>
        </div>
      </aside>
    `;
    }
    renderMentorSelectModal() {
      const s = this.engine.state;
      const lang = s.lang;
      return `
      <div class="modal-backdrop" data-overlay="mentor-select">
        <div class="modal-panel discovery-panel mentor-select-panel">
          <h2 class="title-emblem" style="font-size:24px">${t("mentorSelectTitle", lang)}</h2>
          <p class="title-sub" style="margin-bottom:10px">${t("mentorSelectSub", lang)}</p>
          <div class="discovery-grid mentor-grid">
            ${s.mentorChoices.map((mentorId) => {
        const m = MENTOR_DEFS[mentorId];
        const badgeText = m.kind === "passive" ? t("mentorPassiveTag", lang) : `${t("mentorActiveTag", lang)} \xB7 ${m.cost === 0 ? t("mentorFree", lang) : `\u26A1${m.cost}`}`;
        return `
                  <button class="discovery-card mentor-choice" style="--spell-color:${m.color}" data-pick-mentor="${m.id}">
                    <div class="mentor-choice-badge ${m.kind}">${badgeText}</div>
                    <div class="mentor-choice-portrait">
                      ${renderMentorSvg(m.id)}
                    </div>
                    <div class="discovery-name">${this.escapeHtml(lang === "zh" ? m.nameZh : m.name)}</div>
                    <div class="mentor-choice-title">${this.escapeHtml(lang === "zh" ? m.titleZh : m.title)}</div>
                    <div class="mentor-choice-skill" style="color:${m.color}">${this.escapeHtml(lang === "zh" ? m.skillNameZh : m.skillName)}</div>
                    <div class="discovery-desc">${this.escapeHtml(lang === "zh" ? m.skillDescZh : m.skillDesc)}</div>
                  </button>
                `;
      }).join("")}
          </div>
        </div>
      </div>
    `;
    }
    renderTooltip() {
      if (!this.hoveredCard) return "";
      const lang = this.engine.state.lang;
      if (this.hoveredCard.mentorId) {
        const m = MENTOR_DEFS[this.hoveredCard.mentorId];
        return `
        <div class="card-tooltip">
          <div class="tt-title">
            <span>${this.escapeHtml(lang === "zh" ? m.nameZh : m.name)}</span>
            <span style="color:${m.color}">${m.kind === "passive" ? t("mentorPassiveTag", lang) : m.cost === 0 ? t("mentorFree", lang) : `\u26A1${m.cost}`}</span>
          </div>
          <div class="tt-faction">${this.escapeHtml(lang === "zh" ? m.titleZh : m.title)} \xB7 ${this.escapeHtml(lang === "zh" ? m.skillNameZh : m.skillName)}</div>
          <div class="tt-ability">${this.escapeHtml(lang === "zh" ? m.skillDescZh : m.skillDesc)}</div>
        </div>
      `;
      }
      if (this.hoveredCard.spellId) {
        const sp = OPERATOR_SPELLS[this.hoveredCard.spellId];
        return `
        <div class="card-tooltip">
          <div class="tt-title">
            <span>${this.escapeHtml(lang === "zh" ? sp.nameZh : sp.name)}</span>
            <span style="color:${sp.color}">${sp.symbol}</span>
          </div>
          <div class="tt-faction">${t("spellTag", lang)}</div>
          <div class="tt-ability">${this.escapeHtml(lang === "zh" ? sp.descZh : sp.desc)}</div>
        </div>
      `;
      }
      if (!this.hoveredCard.cardId) return "";
      const def = CARD_BY_ID[this.hoveredCard.cardId];
      if (!def) return "";
      const isGolden = Boolean(this.hoveredCard.isGolden);
      const ability = isGolden ? lang === "zh" ? def.goldenAbilityZh : def.goldenAbility : lang === "zh" ? def.abilityZh : def.ability;
      const kws = this.hoveredCard.keywords ?? def.keywords;
      return `
      <div class="card-tooltip">
        <div class="tt-title">
          <span>${this.escapeHtml(lang === "zh" ? def.nameZh : def.name)}</span>
          <span>${"\u2605".repeat(def.tier)}</span>
        </div>
        <div class="tt-faction">${FACTION_LABELS[def.faction][lang]}${isGolden ? ` \xB7 ${t("goldenTag", lang)}` : ""}</div>
        <div class="tt-ability">${this.escapeHtml(ability)}</div>
        ${kws.length > 0 ? `<div class="tt-kw-list">
                ${kws.map((k) => {
        const meta = KEYWORD_META[k];
        return `<div class="tt-kw-item"><strong style="color:${meta.color}">${meta.symbol} ${meta.name[lang]}:</strong> ${meta.desc[lang]}</div>`;
      }).join("")}
              </div>` : ""}
      </div>
    `;
    }
    renderTitleOverlay() {
      const s = this.engine.state;
      const lang = s.lang;
      return `
      <div class="modal-backdrop" data-overlay="title">
        <div class="modal-panel">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;flex-wrap:wrap;">
            <div style="display:flex;align-items:center;gap:6px;">
              <button class="hud-btn guide-btn" data-action="open-guide">${t("guideBtn", lang)}</button>
              <button class="hud-btn stats-btn" data-action="open-stats">${t("statsBtn", lang)}</button>
            </div>
            <div style="display:flex;align-items:center;gap:6px;">
              <button
                class="hud-btn bg-mode-btn ${s.bgMode === "beige" ? "is-beige" : "is-dark"}"
                data-action="toggle-bg"
                aria-pressed="${s.bgMode === "beige"}"
                title="${t("bgModeSwitchHint", lang)}"
              >${s.bgMode === "beige" ? t("bgModeBeige", lang) : t("bgModeDark", lang)}</button>
              <button class="hud-btn lang-btn" data-action="toggle-lang">${lang === "zh" ? "\u4E2D\u6587 / EN" : "EN / \u4E2D\u6587"}</button>
            </div>
          </div>
          <div style="width:74px;height:74px;margin:0 auto 10px;">
            ${renderTavernManagerSvg("smirk")}
          </div>
          <h1 class="title-emblem">${t("titleMain", lang)}</h1>
          <p class="title-sub">${t("titleSub", lang)}</p>
          <div class="title-rules-box">${t("rulesSummary", lang)}</div>
          <button id="start-btn" aria-label="Start Game" class="cta-primary" data-action="start-game">${t("startBtn", lang)}</button>
        </div>
      </div>
    `;
    }
    renderDiscoveryModal() {
      const s = this.engine.state;
      const lang = s.lang;
      if (s.discoveryStep === "minion") {
        return `
        <div class="modal-backdrop" data-overlay="discovery">
          <div class="modal-panel discovery-panel">
            <div class="discovery-step-badge">1 / 2</div>
            <h2 class="title-emblem" style="font-size:24px">${t("discoveryMinionTitle", lang)}</h2>
            <p class="title-sub" style="margin-bottom:8px">${t("discoveryMinionSub", lang)}</p>
            <div class="discovery-grid">
              ${s.discoveryMinionChoices.map((cardId) => {
          const def = CARD_BY_ID[cardId];
          const kwBadges = def.keywords.map((kw) => {
            const meta = KEYWORD_META[kw];
            return `<span class="kw-badge" style="--kw-color:${meta.color}">${meta.symbol} ${meta.name[lang]}</span>`;
          }).join("");
          return `
                    <button class="discovery-card scholar-choice" style="--spell-color:${def.color}" data-pick-minion="${cardId}">
                      <div class="discovery-tier-row">
                        <span class="tier-stars">${"\u2605".repeat(def.tier)}</span>
                        <span class="discovery-faction">${FACTION_LABELS[def.faction][lang]}</span>
                      </div>
                      <div class="discovery-portrait">
                        ${renderTarotMotifSvg(def.svgMotif, def.color, false)}
                      </div>
                      <div class="discovery-name">${this.escapeHtml(lang === "zh" ? def.nameZh : def.name)}</div>
                      <div class="discovery-stats-row">
                        <span class="stat-orb atk">${def.atk}</span>
                        <span class="stat-orb hp">${def.hp}</span>
                      </div>
                      ${kwBadges ? `<div class="card-keywords">${kwBadges}</div>` : ""}
                      <div class="discovery-desc">${this.escapeHtml(lang === "zh" ? def.abilityZh : def.ability)}</div>
                    </button>
                  `;
        }).join("")}
            </div>
          </div>
        </div>
      `;
      }
      return `
      <div class="modal-backdrop" data-overlay="discovery">
        <div class="modal-panel discovery-panel">
          <div class="discovery-step-badge">2 / 2</div>
          <h2 class="title-emblem" style="font-size:24px">${t("discoveryTitle", lang)}</h2>
          <p class="title-sub" style="margin-bottom:8px">${t("discoverySub", lang)}</p>
          <div class="discovery-grid">
            ${s.discoveryChoices.map((id) => {
        const sp = OPERATOR_SPELLS[id];
        return `
                  <button class="discovery-card" style="--spell-color:${sp.color}" data-pick-spell="${id}">
                    <div class="discovery-symbol">${sp.symbol}</div>
                    <div class="discovery-name">${this.escapeHtml(lang === "zh" ? sp.nameZh : sp.name)}</div>
                    <div class="discovery-desc">${this.escapeHtml(lang === "zh" ? sp.descZh : sp.desc)}</div>
                  </button>
                `;
      }).join("")}
          </div>
        </div>
      </div>
    `;
    }
    renderGameOverModal() {
      const s = this.engine.state;
      const lang = s.lang;
      const won = s.winner === "player";
      const titleColor = s.bgMode === "beige" ? won ? "#9a5b08" : "#b91c1c" : won ? "#fde047" : "#f87171";
      return `
      <div class="modal-backdrop" data-overlay="gameover">
        <div class="modal-panel">
          <h2 class="title-emblem" style="color:${titleColor}">
            ${won ? t("victoryTitle", lang) : t("defeatTitle", lang)}
          </h2>
          <p class="title-sub">${t(s.gameOverReason || (won ? "victoryByHp" : "defeatByHp"), lang)}</p>
          <div class="stats-grid">
            <div class="stat-card">
              <div class="stat-card-label">${t("statRounds", lang)}</div>
              <div class="stat-card-val">${s.round}/${s.maxRounds}</div>
            </div>
            <div class="stat-card">
              <div class="stat-card-label">${t("statWins", lang)}</div>
              <div class="stat-card-val">${s.battlesWon}</div>
            </div>
            <div class="stat-card">
              <div class="stat-card-label">${t("statTriples", lang)}</div>
              <div class="stat-card-val">${s.triplesMerged}</div>
            </div>
            <div class="stat-card">
              <div class="stat-card-label">${t("statFinalHp", lang)}</div>
              <div class="stat-card-val">${s.playerHp}</div>
            </div>
          </div>
          <div class="gameover-actions-row">
            <button class="cta-primary" data-action="restart-game">${t("playAgainBtn", lang)}</button>
            <button class="hud-btn stats-btn" style="padding:10px 16px;font-size:14px;" data-action="open-stats">${t("statsBtn", lang)}</button>
            ${s.roundHistory.length > 0 ? `<button class="hud-btn history-btn" style="padding:10px 16px;font-size:14px;" data-action="open-history">${t("historyViewBtn", lang)}</button>` : ""}
          </div>
        </div>
      </div>
    `;
    }
    renderGuideModal() {
      const lang = this.engine.state.lang;
      const tab = this.guideTab;
      const allKeys = Object.keys(KEYWORD_META);
      let bodyHtml = "";
      if (tab === "basics") {
        bodyHtml = lang === "zh" ? `
            <div class="guide-section">
              <h3>\u{1F3AF} \u6E38\u620F\u76EE\u6807\u4E0E\u6C99\u76D8\u8BBA\u6218</h3>
              <p>\u4F60\u5C06\u5728 <strong>10 \u4E2A\u56DE\u5408</strong>\u5185\u7EC4\u5EFA\u79D1\u5B66\u54F2\u5B66\u5BB6\u6218\u961F\uFF0C\u4E0E\u5BA1\u7A3F\u4EBA AI \u81EA\u52A8\u8BBA\u6218\u3002\u5C06\u5BF9\u624B\u5B66\u672F\u58F0\u671B\u964D\u81F3 0\uFF0C\u6216\u575A\u6301\u6491\u8FC7 10 \u56DE\u5408\u5373\u53EF\u83B7\u80DC\uFF01\u6218\u6597\u9636\u6BB5\u91C7\u7528<strong>\u6DF1\u62F7\u8D1D\u6C99\u76D8\u9694\u79BB</strong>\uFF0C\u6218\u540E\u4F60\u7684\u9635\u5BB9\u4F1A\u5B8C\u597D\u65E0\u635F\u5730\u8FD4\u56DE\u62DB\u52DF\u9636\u6BB5\u3002</p>
            </div>
            <div class="guide-section">
              <h3>\u26A1 \u7B97\u529B\u4E0E\u9152\u9986\u7ECF\u6D4E\uFF08\u91CD\u8981\uFF01\uFF09</h3>
              <p><strong>\u7B97\u529B\u6BCF\u56DE\u5408\u81EA\u52A8\u91CD\u7F6E\uFF0C\u4E0D\u4F1A\u7ED3\u8F6C\uFF01</strong>\u7B2C 1 \u56DE\u5408\u57FA\u7840 3 \u70B9\u7B97\u529B\uFF0C\u6B64\u540E\u6BCF\u56DE\u5408\u4E0A\u9650 +1\uFF08\u57FA\u7840\u6700\u9AD8 10 \u70B9\uFF1B\u82E5\u9009\u62E9\u5BFC\u5E08<strong>\u57C3\u8FBE\xB7\u6D1B\u592B\u83B1\u65AF</strong>\u5219\u6BCF\u56DE\u5408\u989D\u5916 +1 \u7B97\u529B\uFF09\u3002\u8BF7\u5C3D\u91CF\u5728\u70B9\u51FB\u300C\u5F00\u59CB\u8BBA\u6218\u300D\u524D\u82B1\u5149\u7B97\u529B\uFF01</p>
              <ul class="guide-list">
                <li><strong>\u62DB\u52DF\u5B66\u8005\uFF1A3 \u7B97\u529B</strong> \u2014 \u70B9\u51FB\u6216\u62D6\u62FD\u9152\u9986\u8D27\u67B6\u5361\u724C\u5373\u53EF\u8D2D\u5165\u624B\u724C\uFF08\u624B\u724C\u4E0A\u9650 8 \u5F20\uFF09\u3002</li>
                <li><strong>\u5237\u65B0\u9152\u9986\uFF1A1 \u7B97\u529B</strong>\uFF08\u5FEB\u6377\u952E <code>R</code>\uFF09\u2014 \u66F4\u6362\u4E00\u6279\u65B0\u5B66\u8005\u3002</li>
                <li><strong>\u51BB\u7ED3\u9152\u9986\uFF1A0 \u7B97\u529B</strong>\uFF08\u5FEB\u6377\u952E <code>F</code>\uFF09\u2014 \u9501\u5B9A\u5F53\u524D\u8D27\u67B6\u7559\u5230\u4E0B\u56DE\u5408\u3002</li>
                <li><strong>\u5347\u7EA7\u9152\u9986</strong>\uFF08\u5FEB\u6377\u952E <code>U</code>\uFF09\u2014 \u63D0\u5347\u5B66\u672F\u7B49\u7EA7\uFF08T1~T4\uFF09\uFF0C\u89E3\u9501\u66F4\u9AD8\u9636\u5B66\u8005\u4E0E\u66F4\u591A\u8D27\u67B6\u683C\u4F4D\u3002</li>
              </ul>
            </div>
            <div class="guide-section">
              <h3>\u270B \u62D6\u62FD\u6362\u4F4D\u4E0E\u51FA\u552E</h3>
              <ul class="guide-list">
                <li><strong>\u81EA\u7531\u62D6\u62FD\u6362\u4F4D\uFF1A</strong>\u6309\u4F4F\u5E76\u5DE6\u53F3\u62D6\u52A8\u6218\u573A\u4E0A\u7684\u5706\u5F62\u5B66\u8005\u5FBD\u7AE0\u5373\u53EF\u5B9E\u65F6\u8C03\u6574\u7AD9\u4F4D\uFF08\u652F\u6301\u9F20\u6807\u4E0E\u89E6\u5C4F\uFF09\u3002<strong>\u8BBA\u6218\u6309\u4ECE\u5DE6\u5230\u53F3\u987A\u5E8F\u4F9D\u6B21\u51FA\u624B\uFF01</strong></li>
                <li><strong>\u51FA\u552E\u5B66\u8005\uFF08+1 \u7B97\u529B\uFF09\uFF1A</strong>\u76F4\u63A5\u628A\u6218\u573A\u4E0A\u7684\u5B66\u8005\u62D6\u5230\u53F3\u4FA7<strong>\u300C\u51FA\u552E\u533A\u300D</strong>\u677E\u624B\uFF0C\u6216\u70B9\u51FB\u9009\u4E2D\u540E\u70B9 <code>\u51FA\u552E +1</code> \u6309\u94AE\u5373\u53EF\u56DE\u6536 1 \u70B9\u7B97\u529B\u3002</li>
              </ul>
            </div>
          ` : `
            <div class="guide-section">
              <h3>\u{1F3AF} Objective &amp; Sandboxed Combat</h3>
              <p>Build a roster of legendary scholars over <strong>10 Rounds</strong> of automated debates against the Peer Reviewer AI. Drop the rival's Reputation to 0 or survive all 10 Rounds to win! Combat runs on a <strong>deep-cloned sandbox</strong>\u2014your shop board always returns intact afterward.</p>
            </div>
            <div class="guide-section">
              <h3>\u26A1 Compute Economy (Important!)</h3>
              <p><strong>Unused Compute resets every round and does NOT carry over!</strong> Round 1 starts with 3 Compute and increases by +1 per round (up to 10 base; <strong>Ada Lovelace</strong> grants +1 extra every round). Spend wisely before clicking Debate!</p>
              <ul class="guide-list">
                <li><strong>Buy Scholar (3 Compute):</strong> Click or drag a Tavern Draft card into your hand (max 8 cards).</li>
                <li><strong>Reroll (1 Compute, key <code>R</code>):</strong> Refresh the shop with a new batch of scholars.</li>
                <li><strong>Freeze (0 Compute, key <code>F</code>):</strong> Lock the current shop slots for next round.</li>
                <li><strong>Upgrade Tier (key <code>U</code>):</strong> Advance Academic Tiers (T1\u2013T4) for stronger scholars and more shop slots.</li>
              </ul>
            </div>
            <div class="guide-section">
              <h3>\u270B Drag-and-Drop Positioning &amp; Selling</h3>
              <ul class="guide-list">
                <li><strong>Reorder Attack Sequence:</strong> Press and drag any board medallion left or right to reorder (mouse &amp; touch supported). <strong>Units attack from Left to Right!</strong></li>
                <li><strong>Sell Scholar (+1 Compute):</strong> Drag a friendly board unit directly onto the right-side <strong>Sell Zone</strong>, or tap to select and click <code>Sell +1</code>.</li>
              </ul>
            </div>
          `;
      } else if (tab === "strategy") {
        bodyHtml = lang === "zh" ? `
            <div class="guide-section">
              <h3>\u{1F9D9} \u5F00\u5C40\u5BFC\u5E08\u4E09\u9009\u4E00</h3>
              <p>\u6BCF\u5C40\u5F00\u5C40\u4F1A\u968F\u673A\u5C55\u793A <strong>3 \u4F4D\u5B66\u672F\u5BFC\u5E08</strong>\u4F9B\u4F60\u4EFB\u9009 1 \u4F4D\uFF0C\u5E26\u6765\u4E13\u5C5E<strong>\u4E3B\u52A8\u6280\u80FD</strong>\uFF08\u62DB\u52DF\u9636\u6BB5\u6BCF\u56DE\u5408\u9650\u7528 1 \u6B21\uFF0C\u4F4D\u4E8E\u6218\u573A\u53F3\u4FA7\uFF09\u6216<strong>\u88AB\u52A8\u5149\u73AF</strong>\uFF1A</p>
              <ul class="guide-list">
                <li><strong>\u963F\u57FA\u7C73\u5FB7\uFF08\u4E3B\u52A8 \xB7 1 \u7B97\u529B\uFF09\uFF1A</strong>\u4F7F\u4E00\u4F4D\u53CB\u65B9\u5B66\u8005\u6C38\u4E45\u83B7\u5F97 +1/+1\u3002</li>
                <li><strong>\u5E0C\u5E15\u8482\u4E9A\uFF08\u4E3B\u52A8 \xB7 0 \u7B97\u529B\uFF09\uFF1A</strong>\u6BCF\u56DE\u5408\u514D\u8D39\u5237\u65B0\u4E00\u6B21\u9152\u9986\u8D27\u67B6\uFF08\u53EF\u89E6\u53D1\u51EF\u6069\u65AF\u6210\u957F\uFF09\u3002</li>
                <li><strong>\u6D77\u4EC0\u6728\uFF08\u4E3B\u52A8 \xB7 2 \u7B97\u529B\uFF09\uFF1A</strong>\u4F7F\u4E00\u4F4D\u53CB\u65B9\u5B66\u8005\u5728\u4E0B\u573A\u8BBA\u6218\u4E2D\u83B7\u5F97<strong>\u7EDD\u5BF9\u503C\u62A4\u76FE |x|</strong>\u3002</li>
                <li><strong>\u57C3\u8FBE\xB7\u6D1B\u592B\u83B1\u65AF\uFF08\u88AB\u52A8\uFF09\uFF1A</strong>\u6BCF\u56DE\u5408\u5F00\u59CB\u65F6\u989D\u5916\u83B7\u5F97 +1 \u7B97\u529B\u3002</li>
                <li><strong>\u7956\u51B2\u4E4B\uFF08\u88AB\u52A8\uFF09\uFF1A</strong>\u5347\u7EA7\u9152\u9986\u5B66\u672F\u7B49\u7EA7\u6240\u9700\u7B97\u529B\u51CF\u5C11 1 \u70B9\u3002</li>
              </ul>
            </div>
            <div class="guide-section">
              <h3>\u{1F4C8} \u9152\u9986\u7B49\u7EA7\uFF08T1~T4\uFF09\u4E0E\u5347\u7EA7\u8282\u594F</h3>
              <p>\u5347\u7EA7\u57FA\u7840\u8D39\u7528\uFF1A<strong>2 \u7EA7 = 4 \u7B97\u529B\u30013 \u7EA7 = 6 \u7B97\u529B\u30014 \u7EA7 = 8 \u7B97\u529B</strong>\uFF0C\u4E14<strong>\u6BCF\u56DE\u5408\u81EA\u52A8\u51CF\u5C11 1 \u70B9</strong>\uFF08\u6700\u4F4E\u964D\u4E3A 0\uFF09\uFF1A</p>
              <ul class="guide-list">
                <li><strong>\u7B2C 1 \u56DE\u5408\uFF083 \u7B97\u529B\uFF09\uFF1A</strong>\u4E70 1 \u4F4D 1 \u661F\u5B66\u8005\u4E0A\u573A\uFF08\u6B27\u51E0\u91CC\u5F97\u3001\u5B5F\u5FB7\u5C14\u3001\u4E9A\u5F53\xB7\u65AF\u5BC6\u5747\u4E3A\u4F18\u8D28\u5F00\u5C40\uFF09\u3002</li>
                <li><strong>\u7B2C 2 \u56DE\u5408\uFF084 \u7B97\u529B\uFF0C\u5347 2 \u7EA7\u964D\u4E3A 3 \u8D39\uFF09\uFF1A</strong>\u7ECF\u5178<strong>\u901F\u5347 2 \u672C</strong>\u65F6\u673A\uFF0C\u4E0B\u56DE\u5408\u89E3\u9501\u725B\u987F\u3001\u5C45\u91CC\u592B\u4EBA\u3001\u51EF\u6069\u65AF\u4E0E\u82CF\u683C\u62C9\u5E95\u3002</li>
                <li><strong>\u7B2C 3~7 \u56DE\u5408\uFF1A</strong>\u5148\u586B\u6EE1 4~6 \u4E2A\u7AD9\u4F4D\u7A33\u4F4F\u6218\u529B\uFF0C\u5F85\u5347\u7EA7\u8D39\u7528\u964D\u81F3 <strong>2~4 \u7B97\u529B</strong>\u65F6\u679C\u65AD\u5347\u7EA7\uFF0C\u62A2\u5148\u62FF\u5230 T3/T4 \u6838\u5FC3\u5927\u5496\u3002</li>
              </ul>
            </div>
          ` : `
            <div class="guide-section">
              <h3>\u{1F9D9} Starting Mentor Selection (Pick 1 of 3)</h3>
              <p>At the start of every run, pick <strong>1 of 3 random Mentors</strong> to grant a unique <strong>Active Skill</strong> (usable once per round in the Shop Phase via the right dock) or <strong>Passive Aura</strong>:</p>
              <ul class="guide-list">
                <li><strong>Archimedes (Active \xB7 1 Compute):</strong> Give a friendly scholar +1/+1 permanently.</li>
                <li><strong>Hypatia (Active \xB7 0 Compute):</strong> Refresh the Tavern Shop for free (also triggers Keynes!).</li>
                <li><strong>Ibn al-Haytham (Active \xB7 2 Compute):</strong> Grant a friendly scholar <strong>Absolute (|x|)</strong> for the next combat.</li>
                <li><strong>Ada Lovelace (Passive):</strong> Start every round with +1 extra Compute.</li>
                <li><strong>Zhu Chongzhi (Passive):</strong> Upgrading the Tavern Tier costs 1 less Compute.</li>
              </ul>
            </div>
            <div class="guide-section">
              <h3>\u{1F4C8} Academic Tiers (T1\u2013T4) &amp; Upgrade Tempo</h3>
              <p>Base upgrade costs are <strong>Tier 2 = 4, Tier 3 = 6, Tier 4 = 8</strong>, decreasing by <strong>1 each round</strong> (min 0):</p>
              <ul class="guide-list">
                <li><strong>Round 1 (3 Compute):</strong> Buy and deploy 1 scholar (Euclid, Mendel, or Adam Smith are strong openers).</li>
                <li><strong>Round 2 (4 Compute, Tier 2 costs 3):</strong> Classic <strong>Level on 2</strong> to unlock Newton, Marie Curie, Keynes, and Socrates early.</li>
                <li><strong>Rounds 3\u20137:</strong> Fill 4\u20136 board slots for tempo, then upgrade whenever the cost drops to <strong>2\u20134 Compute</strong> to reach T3/T4 powerhouses.</li>
              </ul>
            </div>
          `;
      } else if (tab === "combos") {
        bodyHtml = lang === "zh" ? `
            <div class="guide-section">
              <h3>\u2728 \u4E09\u8FDE\u91D1\u8272\u5B9A\u7406 &amp; \u53CC\u91CD\u7B97\u5B50\u53D1\u73B0</h3>
              <p>\u51D1\u9F50 <strong>3 \u5F20\u76F8\u540C\u975E\u91D1\u8272\u5B66\u8005</strong>\uFF08\u6218\u573A + \u624B\u724C\u5408\u8BA1\uFF09\u4F1A\u81EA\u52A8\u5408\u6210\u4E3A 1 \u5F20<strong>\u91D1\u8272\u5B9A\u7406</strong>\uFF08\u57FA\u7840\u5C5E\u6027\u7FFB\u500D + \u5B8C\u6574\u4FDD\u7559\u6240\u6709\u6C38\u4E45\u589E\u76CA\u4E0E\u7B97\u7B26\uFF09\uFF0C\u5E76\u653E\u5165\u624B\u724C\u3002</p>
              <p>\u5C06\u91D1\u8272\u5B9A\u7406\u7F6E\u5165\u6218\u573A\u65F6\uFF0C\u4F1A\u8FDE\u7EED\u89E6\u53D1<strong>\u4E24\u6B65\u53D1\u73B0\u5956\u52B1</strong>\uFF1A</p>
              <ul class="guide-list">
                <li><strong>\u6B65\u9AA4 1\uFF08\u9AD8\u9636\u5B66\u8005\u53D1\u73B0\uFF09\uFF1A</strong>\u514D\u8D39\u4ECE 3 \u4F4D<strong>\u66F4\u9AD8\u4E00\u9636\uFF08T+1\uFF0C\u6700\u9AD8 4 \u9636\uFF09</strong>\u7684\u5B66\u8005\u4E2D\u4EFB\u9009 1 \u4F4D\u52A0\u5165\u624B\u724C\uFF01</li>
                <li><strong>\u6B65\u9AA4 2\uFF08\u7B97\u5B50\u6CD5\u672F\u53D1\u73B0\uFF09\uFF1A</strong>\u514D\u8D39\u4ECE 3 \u5F20 <strong>0 \u8D39\u7B97\u7B26\u6CD5\u672F</strong>\u4E2D\u4EFB\u9009 1 \u5F20\u52A0\u5165\u624B\u724C\uFF0C\u62D6\u653E\u6216\u70B9\u51FB\u65BD\u52A0\u5230\u53CB\u65B9\u5B66\u8005\u6C38\u4E45\u751F\u6548\uFF08\u5982\u62A4\u76FE <code>|x|</code>\u3001\u98CE\u6012 <code>f''</code>\u3001\u6E6E\u706D <code>\xD70</code>\u3001\u62C9\u666E\u62C9\u65AF\u53D8\u6362\u7B49\uFF09\u3002</li>
              </ul>
            </div>
            <div class="guide-section">
              <h3>\u{1F525} \u63A8\u8350\u5F3A\u529B\u6D41\u6D3E\u4E0E\u7AD9\u4F4D</h3>
              <ul class="guide-list">
                <li><strong>\u6218\u543C\u6838\u7206\u6D41\uFF08\u4E9A\u91CC\u58EB\u591A\u5FB7 + \u9AD8\u65AF / \u5B5F\u5FB7\u5C14\uFF09\uFF1A</strong>\u4E9A\u91CC\u58EB\u591A\u5FB7\u4EE4\u6218\u543C\u89E6\u53D1 2~3 \u6B21\uFF0C\u9AD8\u65AF\u77AC\u95F4\u5237\u51FA\u5168\u573A\u5DE8\u989D\u589E\u76CA\uFF01</li>
                <li><strong>\u5B8F\u89C2\u7ECF\u6D4E\u6D41\uFF08\u51EF\u6069\u65AF + \u4E9A\u5F53\xB7\u65AF\u5BC6 / \u5E0C\u5E15\u8482\u4E9A\uFF09\uFF1A</strong>\u989D\u5916\u7B97\u529B\u4E0E\u514D\u8D39\u5237\u65B0\u9A71\u52A8\u51EF\u6069\u65AF\u6BCF\u5237\u4E00\u6B21\u6C38\u4E45 +1/+1\uFF08\u91D1\u8272 +2/+2\uFF09\u3002</li>
                <li><strong>\u8FDB\u5316\u4EA1\u8BED\u6D41\uFF08\u8FBE\u5C14\u6587 + \u5B5F\u5FB7\u5C14 / \u62C9\u74E6\u9521\uFF09\uFF1A</strong>\u53CB\u65B9\u5355\u4F4D\u9635\u4EA1\u4E3A\u5168\u961F\u53E0\u52A0 +2/+2\uFF0C\u540C\u65F6\u62C9\u74E6\u9521\u4F20\u9012\u653B\u51FB\u529B\u3002</li>
                <li><strong>\u7AD9\u4F4D\u6CD5\u5219\uFF1A</strong>\u5C06\u9AD8\u653B\u6216<strong>\u5377\u79EF\u987A\u5288\uFF08\u7231\u56E0\u65AF\u5766\uFF09</strong>\u653E\u6700\u5DE6\u4FA7\u62A2\u5148\u624B\uFF1B\u628A<strong>\u5438\u5F15\u5B50\uFF08\u6B27\u51E0\u91CC\u5F97\u3001\u82CF\u683C\u62C9\u5E95\uFF09</strong>\u653E\u53F3\u4FA7\u4FDD\u62A4\u540E\u6392\u6838\u5FC3\u3002</li>
              </ul>
            </div>
          ` : `
            <div class="guide-section">
              <h3>\u2728 Triple Merge &amp; 2-Step Discovery</h3>
              <p>Collecting <strong>3 identical non-golden scholars</strong> (board + hand) automatically fuses them into 1 <strong>Golden Scholar</strong> in your hand (2\xD7 base stats + all permanent buffs &amp; Operators preserved).</p>
              <p>Deploying a Golden Scholar triggers a <strong>2-Step Discovery</strong>:</p>
              <ul class="guide-list">
                <li><strong>Step 1 (Higher-Tier Scholar):</strong> Discover 1 of 3 <strong>Higher-Tier Scholars (Tier + 1, max 4)</strong> straight into your hand!</li>
                <li><strong>Step 2 (Operator Spell):</strong> Discover 1 of 3 <strong>0-Cost Operator Spells</strong> to permanently grant Absolute <code>|x|</code>, 2nd Derivative <code>f''</code>, Annihilator <code>\xD70</code>, Laplace Transform, or +3/+3!</li>
              </ul>
            </div>
            <div class="guide-section">
              <h3>\u{1F525} Signature Combos &amp; Positioning</h3>
              <ul class="guide-list">
                <li><strong>Battlecry Engine (Aristotle + Gauss / Mendel):</strong> Aristotle triggers Battlecries 2\xD7\u20133\xD7 for massive board scaling.</li>
                <li><strong>Stimulus Reroll (Keynes + Adam Smith / Hypatia):</strong> Extra Compute &amp; free refreshes pump Keynes (+1/+1 or +2/+2 Golden) every roll.</li>
                <li><strong>Evolution Swarm (Darwin + Mendel / Lavoisier):</strong> Dying units buff your whole team +2/+2 while Lavoisier transfers ATK.</li>
                <li><strong>Positioning:</strong> Put high-ATK or <strong>Convolution (Einstein)</strong> on the far left to strike first; use <strong>Attractors (Euclid, Socrates)</strong> to shield engines.</li>
              </ul>
            </div>
          `;
      } else if (tab === "features") {
        bodyHtml = lang === "zh" ? `
            <div class="guide-section">
              <h3>\u26A1 \u6218\u6597\u52A8\u753B\u4E0E\u500D\u901F\u63A7\u5236</h3>
              <p>\u70B9\u51FB\u9876\u90E8\u6216\u6218\u573A\u4E2D\u7684 <strong>\u26A1 0.5x / 1x / 2x / 4x</strong> \u6309\u94AE\uFF0C\u53EF\u968F\u65F6\u5207\u6362<strong>0.5x \u6162\u52A8\u4F5C\u7EC6\u8282\u56DE\u653E</strong>\u3001\u6807\u51C6 1x\u30012x \u6216 4x \u6781\u901F\u8BBA\u6218\uFF0C\u6D41\u7545\u89C2\u5BDF\u6BCF\u4E00\u6B21\u62A4\u76FE\u7834\u788E\u3001\u5377\u79EF\u987A\u5288\u4E0E\u590D\u751F\u3002</p>
            </div>
            <div class="guide-section">
              <h3>\u{1F4DC} \u6218\u62A5\u5386\u53F2\u4E0E\u5BF9\u624B\u9635\u5BB9\u8BB0\u5FC6</h3>
              <p>\u70B9\u51FB\u9876\u90E8 <strong>\u{1F4DC} \u6218\u62A5</strong> \u53EF\u968F\u65F6\u590D\u76D8\u4EFB\u610F\u56DE\u5408\uFF1A</p>
              <ul class="guide-list">
                <li><strong>\u2694 \u8C01\u6253\u4E86\u8C01\uFF08\u6218\u62A5\u65E5\u5FD7\uFF09\uFF1A</strong>\u6309\u51FA\u624B\u987A\u5E8F\u5B8C\u6574\u8BB0\u5F55\u5F00\u6218\u6280\u3001\u653B\u51FB\u3001\u53CD\u51FB\u3001\u987A\u5288\u3001\u62A4\u76FE\u7834\u788E\u3001\u6E6E\u706D\u4E0E\u4EA1\u8BED\u3002</li>
                <li><strong>\u{1F441} \u5BF9\u624B\u9635\u5BB9\u8BB0\u5FC6\uFF1A</strong>\u5B8C\u6574\u4FDD\u5B58\u6BCF\u4E00\u56DE\u5408\u5BA1\u7A3F\u4EBA AI \u7684\u51FA\u6218\u5B66\u8005\u3001\u661F\u7EA7\u3001\u653B\u8840\u5C5E\u6027\u4E0E\u5173\u952E\u8BCD\uFF0C\u4FBF\u4E8E\u590D\u76D8\u5F3A\u5EA6\u53D8\u5316\u3002</li>
              </ul>
            </div>
            <div class="guide-section">
              <h3>\u{1F4CA} \u751F\u6DAF\u6218\u7EE9\uFF08\u672C\u5730\u5B58\u50A8\uFF09</h3>
              <p>\u70B9\u51FB\u9876\u90E8\u6216\u83DC\u5355\u4E2D\u7684 <strong>\u{1F4CA} \u6218\u7EE9</strong> \u67E5\u770B\u81EA\u52A8\u4FDD\u5B58\u81F3\u6D4F\u89C8\u5668\u672C\u5730\u5B58\u50A8\uFF08Local Storage\uFF09\u7684\u751F\u6DAF\u6570\u636E\uFF1A\u603B\u5C40\u6570\u3001\u80DC\u7387\u3001\u7D2F\u8BA1\u9020\u6210\u4F24\u5BB3\u3001\u5355\u56DE\u5408\u6700\u9AD8\u4F24\u5BB3\u3001\u4E09\u8FDE\u91D1\u8272\u6B21\u6570\u3001\u6700\u9AD8\u62B5\u8FBE\u56DE\u5408\uFF0C\u4EE5\u53CA<strong>\u6700\u5E38\u7528\u5BFC\u5E08</strong>\u4E0E<strong>\u6700\u5E38\u7528\u5B66\u8005</strong>\u6392\u884C\u699C\uFF0C\u5E76\u652F\u6301\u4E00\u952E\u91CD\u7F6E\u3002</p>
            </div>
            <div class="guide-section">
              <h3>\u{1F3A8} \u97F3\u6548\u3001\u4E3B\u9898\u4E0E\u79FB\u52A8\u7AEF\u9002\u914D</h3>
              <ul class="guide-list">
                <li><strong>\u72EC\u7ACB\u97F3\u6548\u5F00\u5173\uFF1A</strong>\u9876\u90E8\u63D0\u4F9B\u72EC\u7ACB\u7684 <strong>\u{1F3B5} \u80CC\u666F\u97F3\u4E50</strong> \u4E0E <strong>\u{1F5E3} \u9152\u4FDD\u8BED\u97F3</strong> \u9759\u97F3\u6309\u94AE\uFF0C\u4E92\u4E0D\u5E72\u6270\u3002</li>
                <li><strong>4 \u6B3E\u684C\u5E03 + \u53CC\u80CC\u666F\u6A21\u5F0F\uFF1A</strong>\u70B9\u51FB <strong>\u{1F3A8}</strong> \u5207\u6362\u590D\u53E4\u9ED1\u677F\u3001\u661F\u8C61\u89C2\u661F\u53F0\u3001\u70BC\u91D1\u6A61\u6728\u684C\u3001\u690D\u7269\u6E29\u5BA4\u684C\uFF1B\u70B9\u51FB <strong>\u2600 \u7C73\u8272 / \u{1F319} \u6DF1\u8272</strong> \u5207\u6362\u62A4\u773C\u6696\u7C73\u8272\u4E0E\u6DF1\u8272\u9152\u9986\u6C1B\u56F4\u3002</li>
                <li><strong>\u79FB\u52A8\u7AEF\u4F18\u5316\uFF1A</strong>\u624B\u673A\u7AEF\u70B9\u51FB\u53F3\u4E0A\u89D2 <strong>\u2699 \u66F4\u591A</strong> \u5C55\u5F00\u5DE5\u5177\u62BD\u5C49\uFF0C\u5185\u542B\u5168\u90E8\u8BBE\u7F6E\u3001\u9152\u4FDD\u64AD\u62A5\u4E0E <strong>\u{1F4F1} \u6A2A\u5C4F\u6E38\u73A9</strong> \u5168\u5C4F\u5207\u6362\u6309\u94AE\u3002</li>
              </ul>
            </div>
          ` : `
            <div class="guide-section">
              <h3>\u26A1 Combat Speed Controls</h3>
              <p>Tap <strong>\u26A1 0.5x / 1x / 2x / 4x</strong> in the top bar or combat header anytime to switch between <strong>0.5x slow-motion</strong>, 1x normal, 2x brisk, and 4x turbo debates.</p>
            </div>
            <div class="guide-section">
              <h3>\u{1F4DC} Battle History &amp; Opponent Memory</h3>
              <p>Open <strong>\u{1F4DC} History</strong> anytime to inspect any previous or active round:</p>
              <ul class="guide-list">
                <li><strong>\u2694 Battle Log:</strong> Step-by-step feed of start-of-combat abilities, strikes, counters, cleaves, shield breaks, lethals, and deathrattles.</li>
                <li><strong>\u{1F441} Opponent Memory:</strong> Saved snapshots of every past AI lineup (scholars, golden status, stats, and keywords) so you can track rival scaling.</li>
              </ul>
            </div>
            <div class="guide-section">
              <h3>\u{1F4CA} Career Stats (Local Storage)</h3>
              <p>Open <strong>\u{1F4CA} Stats</strong> to view persistent lifetime analytics automatically saved across sessions: games played, win rate, total &amp; best single-round damage dealt, golden merges, highest round reached, plus your <strong>Favorite Mentors</strong> and <strong>Favorite Scholars</strong> rankings (with a Reset option).</p>
            </div>
            <div class="guide-section">
              <h3>\u{1F3A8} Audio, Themes &amp; Mobile Controls</h3>
              <ul class="guide-list">
                <li><strong>Separate Audio Toggles:</strong> Independently mute or unmute <strong>\u{1F3B5} Music</strong> and <strong>\u{1F5E3} Voice</strong> (bartender banter).</li>
                <li><strong>4 Table Themes + Background Mode:</strong> Click <strong>\u{1F3A8}</strong> to cycle Chalkboard, Starlight Observatory, Alchemist's Oak, and Botanical Conservatory; toggle <strong>\u2600 Beige / \u{1F319} Dark</strong> for warm parchment or dark tavern ambiance.</li>
                <li><strong>Mobile Layout:</strong> On phones, tap <strong>\u2699 More</strong> to open the collapsible drawer with all controls, Stats, History, Guide, and <strong>\u{1F4F1} Landscape</strong> fullscreen mode.</li>
              </ul>
            </div>
          `;
      } else {
        bodyHtml = `
        <div class="codex-grid">
          ${allKeys.map((k) => {
          const m = KEYWORD_META[k];
          return `
                <div class="codex-item">
                  <strong style="color:${m.color}">${m.symbol} ${m.name[lang]}</strong><br/>
                  <span>${m.desc[lang]}</span>
                </div>
              `;
        }).join("")}
        </div>
      `;
      }
      return `
      <div class="modal-backdrop" data-overlay="guide">
        <div class="modal-panel guide-panel">
          <div class="guide-header-row">
            <h2 class="title-emblem" style="font-size:22px;margin:0">${t("guideTitle", lang)}</h2>
            <button class="hud-btn" data-action="close-guide">\u2715</button>
          </div>
          <div class="guide-tabs">
            <button class="guide-tab-btn ${tab === "basics" ? "active" : ""}" data-guide-tab="basics">${t("guideTabBasics", lang)}</button>
            <button class="guide-tab-btn ${tab === "strategy" ? "active" : ""}" data-guide-tab="strategy">${t("guideTabStrategy", lang)}</button>
            <button class="guide-tab-btn ${tab === "combos" ? "active" : ""}" data-guide-tab="combos">${t("guideTabCombos", lang)}</button>
            <button class="guide-tab-btn ${tab === "features" ? "active" : ""}" data-guide-tab="features">${t("guideTabFeatures", lang)}</button>
            <button class="guide-tab-btn ${tab === "keywords" ? "active" : ""}" data-guide-tab="keywords">${t("guideTabKeywords", lang)}</button>
          </div>
          <div class="guide-body">
            ${bodyHtml}
          </div>
          <button class="cta-primary" style="padding:8px 24px;font-size:15px;margin-top:12px" data-action="close-guide">${t("closeBtn", lang)}</button>
        </div>
      </div>
    `;
    }
    renderHistoryModal() {
      const s = this.engine.state;
      const lang = s.lang;
      const history = s.roundHistory;
      const tab = this.historyTab;
      let activeRec = null;
      if (history.length > 0) {
        if (this.selectedHistoryRound !== null) {
          activeRec = history.find((r) => r.round === this.selectedHistoryRound) ?? null;
        }
        if (!activeRec) {
          activeRec = history[history.length - 1];
        }
      }
      const roundPillsHtml = history.length > 0 ? `<div class="history-round-bar">
            ${history.map((rec) => {
        const isActive = activeRec?.round === rec.round;
        const dotClass = rec.outcome === "player" ? "win" : rec.outcome === "enemy" ? "loss" : rec.outcome === "tie" ? "tie" : "live";
        const label = lang === "zh" ? `\u7B2C${rec.round}\u8F6E` : `R${rec.round}`;
        return `
                  <button
                    class="history-round-pill ${isActive ? "active" : ""}"
                    data-history-round="${rec.round}"
                  >
                    <span class="round-dot ${dotClass}"></span>
                    <span>${label}</span>
                  </button>
                `;
      }).join("")}
          </div>` : "";
      let bodyHtml = "";
      if (!activeRec) {
        bodyHtml = `<div class="history-empty-state">${t("historyEmpty", lang)}</div>`;
      } else {
        const outcomeClass = activeRec.outcome === "player" ? "win" : activeRec.outcome === "enemy" ? "loss" : activeRec.outcome === "tie" ? "tie" : "live";
        const outcomeLabel = activeRec.outcome === "player" ? `${t("historyWin", lang)} (-${activeRec.damage})` : activeRec.outcome === "enemy" ? `${t("historyLoss", lang)} (-${activeRec.damage})` : activeRec.outcome === "tie" ? `${t("historyTie", lang)} (0)` : t("historyInProgress", lang);
        const summaryHtml = `
        <div class="history-summary-card">
          <span class="history-outcome-pill ${outcomeClass}">${outcomeLabel}</span>
          <div class="history-summary-meta">
            <span>${t("round", lang)} ${activeRec.round}</span>
            <span>T${activeRec.playerTier} vs T${activeRec.aiTier}</span>
            <span>\u2665 ${activeRec.playerHpAfter} : ${activeRec.aiHpAfter}</span>
          </div>
        </div>
      `;
        if (tab === "log") {
          const oppMiniChips = activeRec.enemyLineup.length > 0 ? activeRec.enemyLineup.map((m) => {
            const def = CARD_BY_ID[m.cardId];
            const name = def ? lang === "zh" ? def.nameZh : def.name : m.cardId;
            const kwSymbols = m.keywords.map((k) => KEYWORD_META[k].symbol).join(" ");
            return `
                    <span class="memory-mini-chip ${m.isGolden ? "golden" : ""}" style="--faction-color:${def?.color ?? "#c89b3c"}">
                      ${m.isGolden ? "\u2726 " : ""}${this.escapeHtml(name)}
                      <span class="memory-mini-stats">${m.atk}/${m.hp}${kwSymbols ? ` ${kwSymbols}` : ""}</span>
                    </span>
                  `;
          }).join("") : `<span class="memory-note">${t("historyEmptyLineup", lang)}</span>`;
          const logRowsHtml = activeRec.logs.length > 0 ? `<div class="history-log-list">
                ${activeRec.logs.map((entry, idx) => this.renderHistoryLogEntry(entry, idx + 1, lang)).join("")}
              </div>` : `<div class="history-empty-state">${t("historyNoEventsYet", lang)}</div>`;
          bodyHtml = `
          ${summaryHtml}
          <div class="history-peek-box">
            <div class="history-peek-header">
              <span>\u{1F441} ${t("historyLastOpponent", lang)} (T${activeRec.aiTier})</span>
              <button class="mini-ctrl-btn" data-history-tab="opponent">${t("historyTabOpponent", lang)} \u2192</button>
            </div>
            <div class="history-peek-chips">${oppMiniChips}</div>
          </div>
          ${logRowsHtml}
        `;
        } else {
          bodyHtml = `
          ${summaryHtml}
          <p class="memory-note">${t("historyOpponentNote", lang)}</p>
          <div class="history-peek-box">
            <div class="history-peek-header">
              <span>\u{1F441} ${t("historyLastOpponent", lang)} (T${activeRec.aiTier} \xB7 ${activeRec.enemyLineup.length}/${MAX_BOARD})</span>
            </div>
            ${this.renderMemoryLineupCards(activeRec.enemyLineup, lang)}
          </div>
          <div class="history-peek-box">
            <div class="history-peek-header">
              <span>\u{1F6E1} ${t("historyYourLineup", lang)} (T${activeRec.playerTier} \xB7 ${activeRec.playerLineup.length}/${MAX_BOARD})</span>
            </div>
            ${this.renderMemoryLineupCards(activeRec.playerLineup, lang)}
          </div>
        `;
        }
      }
      return `
      <div class="modal-backdrop" data-overlay="history">
        <div class="modal-panel guide-panel history-panel">
          <div class="guide-header-row">
            <h2 class="title-emblem" style="font-size:21px;margin:0">\u{1F4DC} ${t("historyTitle", lang)}</h2>
            <button class="hud-btn" data-action="close-history">\u2715</button>
          </div>
          <div class="guide-tabs">
            <button class="guide-tab-btn ${tab === "log" ? "active" : ""}" data-history-tab="log">${t("historyTabLog", lang)}</button>
            <button class="guide-tab-btn ${tab === "opponent" ? "active" : ""}" data-history-tab="opponent">${t("historyTabOpponent", lang)}</button>
          </div>
          ${roundPillsHtml}
          <div class="guide-body">
            ${bodyHtml}
          </div>
          <div class="history-modal-footer">
            <button class="cta-primary" style="padding:8px 24px;font-size:15px;" data-action="close-history">${t("closeBtn", lang)}</button>
          </div>
        </div>
      </div>
    `;
    }
    renderMemoryLineupCards(lineup, lang) {
      if (lineup.length === 0) {
        return `<div class="memory-note">${t("historyEmptyLineup", lang)}</div>`;
      }
      return `
      <div class="memory-lineup-grid">
        ${lineup.map((m) => {
        const def = CARD_BY_ID[m.cardId];
        if (!def) return "";
        const name = lang === "zh" ? def.nameZh : def.name;
        const stars = "\u2605".repeat(m.tier);
        const kwHtml = m.keywords.map((kw) => {
          const meta = KEYWORD_META[kw];
          return `<span class="kw-badge" style="--kw-color:${meta.color}">${meta.symbol}</span>`;
        }).join("");
        return `
              <div
                class="memory-card ${m.isGolden ? "golden" : ""}"
                style="--faction-color:${def.color}"
                data-card-id="${def.id}"
                data-is-golden="${m.isGolden ? "1" : "0"}"
                data-kws="${m.keywords.join(",")}"
              >
                <div class="memory-card-top">
                  <span class="tier-stars">${stars}</span>
                  ${m.isGolden ? `<span class="golden-crown">\u2726</span>` : ""}
                </div>
                <div class="memory-card-art">
                  ${renderTarotMotifSvg(def.svgMotif, def.color, m.isGolden)}
                </div>
                <div class="memory-card-name">${this.escapeHtml(name)}</div>
                <div class="memory-card-kws">${kwHtml}</div>
                <div class="memory-card-stats">
                  <span class="stat-orb atk">${m.atk}</span>
                  <span class="stat-orb hp">${m.hp}</span>
                </div>
              </div>
            `;
      }).join("")}
      </div>
    `;
    }
    renderHistoryLogEntry(entry, step, lang) {
      const sideTag = (side) => {
        if (!side) return "";
        const txt = side === "player" ? t("historyPlayerSide", lang) : t("historyEnemySide", lang);
        return `<span class="log-side-tag ${side}">${txt}</span>`;
      };
      const unitLabel = (cardId, isGolden) => {
        if (!cardId) return "";
        const def = CARD_BY_ID[cardId];
        const name = def ? lang === "zh" ? def.nameZh : def.name : cardId;
        return `<span class="log-unit-name ${isGolden ? "golden" : ""}">${isGolden ? "\u2726" : ""}${this.escapeHtml(name)}</span>`;
      };
      const resultBadges = () => {
        const parts = [];
        if (entry.shieldBroken) {
          parts.push(`<span class="log-badge shield">|x| ${t("blockedText", lang)}</span>`);
        } else if (entry.damage !== void 0 && entry.damage > 0) {
          parts.push(`<span class="log-badge dmg">-${entry.damage}</span>`);
        }
        if (entry.lethal) {
          parts.push(`<span class="log-badge lethal">\xD70 ${t("lethalText", lang)}</span>`);
        }
        return parts.join("");
      };
      const actor = `${sideTag(entry.actorSide === "system" ? void 0 : entry.actorSide)}${unitLabel(entry.actorCardId, entry.actorGolden)}`;
      const target = `${sideTag(entry.targetSide)}${unitLabel(entry.targetCardId, entry.targetGolden)}`;
      let icon = "\u2694";
      let text = "";
      switch (entry.kind) {
        case "start_buff":
          icon = "\u2728";
          text = lang === "zh" ? `${actor} \u5F00\u6218\u8D4B\u4E88 ${target} <span class="log-badge shield">+|x| \u62A4\u76FE</span>` : `${actor} granted ${target} <span class="log-badge shield">+|x| Shield</span>`;
          break;
        case "start_radiation":
          icon = "\u2622";
          text = lang === "zh" ? `${actor} \u5F00\u6218\u8F90\u5C04\u547D\u4E2D ${target} ${resultBadges()}` : `${actor} radiated ${target} ${resultBadges()}`;
          break;
        case "socrates":
          icon = "\u{1F4AC}";
          text = lang === "zh" ? `${actor} \u53CD\u8BD8\u524A\u5F31 ${target} <span class="log-badge dmg">-${entry.value ?? 2} ATK</span>` : `${actor} questioned ${target} <span class="log-badge dmg">-${entry.value ?? 2} ATK</span>`;
          break;
        case "cleave":
          icon = "\u2217";
          text = lang === "zh" ? `${actor} <span class="log-badge cleave">\u987A\u5288</span> ${target} ${resultBadges()}` : `${actor} <span class="log-badge cleave">cleaved</span> ${target} ${resultBadges()}`;
          break;
        case "attack":
          icon = "\u2694";
          text = lang === "zh" ? `${actor} \u653B\u51FB ${target} ${resultBadges()}` : `${actor} struck ${target} ${resultBadges()}`;
          break;
        case "counter":
          icon = "\u21A9";
          text = lang === "zh" ? `${actor} \u53CD\u51FB ${target} ${resultBadges()}` : `${actor} countered ${target} ${resultBadges()}`;
          break;
        case "thorns":
          icon = "\u26A1";
          text = lang === "zh" ? `${actor} \u4F5C\u7528\u529B\u53CD\u4F24 ${target} ${resultBadges()}` : `${actor} thorns hit ${target} ${resultBadges()}`;
          break;
        case "reborn":
          icon = "\u21BB";
          text = lang === "zh" ? `${actor} \u89E6\u53D1 <span class="log-badge reborn">\u21BB \u9012\u5F52\u590D\u751F (1 HP)</span>` : `${actor} triggered <span class="log-badge reborn">\u21BB Recursion (1 HP)</span>`;
          break;
        case "deathrattle":
          icon = "\u{1F480}";
          if (entry.actorCardId === "lavoisier") {
            text = lang === "zh" ? `${actor} \u4EA1\u8BED\u4F20\u9012 <span class="log-badge lethal">+${entry.value ?? 0} ATK</span> \u7ED9 ${target}` : `${actor} transferred <span class="log-badge lethal">+${entry.value ?? 0} ATK</span> to ${target}`;
          } else {
            text = lang === "zh" ? `${actor} \u8FDB\u5316\u6FC0\u52B1\u5168\u961F <span class="log-badge reborn">+${entry.value ?? 2}/+${entry.value ?? 2}</span>` : `${actor} evolved all allies <span class="log-badge reborn">+${entry.value ?? 2}/+${entry.value ?? 2}</span>`;
          }
          break;
        case "outcome":
          icon = entry.outcome === "player" ? "\u{1F3C6}" : entry.outcome === "enemy" ? "\u{1F494}" : "\u2696";
          if (entry.outcome === "player") {
            text = `${t("roundWinBanner", lang)} -${entry.damage ?? 0}`;
          } else if (entry.outcome === "enemy") {
            text = `${t("roundLossBanner", lang)} -${entry.damage ?? 0}`;
          } else {
            text = t("roundTieBanner", lang);
          }
          break;
      }
      return `
      <div class="history-log-row side-${entry.actorSide}">
        <span class="history-step-num">#${step}</span>
        <span class="history-log-icon">${icon}</span>
        <div class="history-log-text">${text}</div>
      </div>
    `;
    }
    renderStatsModal() {
      const lang = this.engine.state.lang;
      const stats = this.engine.careerStats;
      const winRate = stats.gamesPlayed > 0 ? Math.round(stats.wins / stats.gamesPlayed * 100) : 0;
      const topMentors = Object.entries(stats.mentorPicks).filter(([id, count]) => count > 0 && Boolean(MENTOR_DEFS[id])).sort((a, b) => b[1] - a[1]).slice(0, 3);
      const maxMentorCount = topMentors.length > 0 ? topMentors[0][1] : 1;
      const mentorListHtml = topMentors.length > 0 ? `<div class="career-rank-list">
            ${topMentors.map(([id, count]) => {
        const m = MENTOR_DEFS[id];
        const name = lang === "zh" ? m.nameZh : m.name;
        const pct = Math.max(12, Math.round(count / maxMentorCount * 100));
        return `
                  <div class="career-rank-item" style="--rank-color:${m.color}">
                    <div class="career-rank-avatar">${renderMentorSvg(m.id)}</div>
                    <div class="career-rank-meta">
                      <div class="career-rank-top">
                        <span class="career-rank-name">${this.escapeHtml(name)}</span>
                        <span class="career-rank-count">${count} ${t("statsTimesUnit", lang)}</span>
                      </div>
                      <div class="career-rank-bar-track">
                        <div class="career-rank-bar-fill" style="width:${pct}%"></div>
                      </div>
                    </div>
                  </div>
                `;
      }).join("")}
          </div>` : `<div class="career-rank-empty">${t("statsNoMentorsYet", lang)}</div>`;
      const topCards = Object.entries(stats.cardPicks).filter(([id, count]) => count > 0 && Boolean(CARD_BY_ID[id])).sort((a, b) => b[1] - a[1]).slice(0, 5);
      const maxCardCount = topCards.length > 0 ? topCards[0][1] : 1;
      const cardListHtml = topCards.length > 0 ? `<div class="career-rank-list">
            ${topCards.map(([id, count]) => {
        const def = CARD_BY_ID[id];
        const name = lang === "zh" ? def.nameZh : def.name;
        const pct = Math.max(12, Math.round(count / maxCardCount * 100));
        return `
                  <div class="career-rank-item" style="--rank-color:${def.color}">
                    <div class="career-rank-avatar">${renderTarotMotifSvg(def.svgMotif, def.color, false)}</div>
                    <div class="career-rank-meta">
                      <div class="career-rank-top">
                        <span class="career-rank-name">${"\u2605".repeat(def.tier)} ${this.escapeHtml(name)}</span>
                        <span class="career-rank-count">${count} ${t("statsTimesUnit", lang)}</span>
                      </div>
                      <div class="career-rank-bar-track">
                        <div class="career-rank-bar-fill" style="width:${pct}%"></div>
                      </div>
                    </div>
                  </div>
                `;
      }).join("")}
          </div>` : `<div class="career-rank-empty">${t("statsNoCardsYet", lang)}</div>`;
      const resetHtml = this.confirmResetStats ? `
        <div class="stats-reset-group">
          <span class="stats-reset-warn">${t("statsResetConfirm", lang)}</span>
          <button class="hud-btn danger-btn" data-action="confirm-reset-stats">${t("statsResetYes", lang)}</button>
          <button class="hud-btn" data-action="cancel-reset-stats">${t("cancelSelect", lang)}</button>
        </div>
      ` : `<button class="hud-btn danger-btn" data-action="request-reset-stats">${t("statsResetBtn", lang)}</button>`;
      return `
      <div class="modal-backdrop" data-overlay="stats">
        <div class="modal-panel guide-panel stats-modal-panel">
          <div class="guide-header-row">
            <h2 class="title-emblem" style="font-size:21px;margin:0">\u{1F4CA} ${t("statsTitle", lang)}</h2>
            <button class="hud-btn" data-action="close-stats">\u2715</button>
          </div>
          <div class="guide-body">
            <div class="career-kpi-grid">
              <div class="career-kpi-card">
                <div class="career-kpi-label">${t("statsGamesPlayed", lang)}</div>
                <div class="career-kpi-val">${stats.gamesPlayed}</div>
              </div>
              <div class="career-kpi-card">
                <div class="career-kpi-label">${t("statsWinRate", lang)}</div>
                <div class="career-kpi-val">${winRate}%</div>
                <div class="career-kpi-sub">${stats.wins} / ${stats.gamesPlayed}</div>
              </div>
              <div class="career-kpi-card">
                <div class="career-kpi-label">${t("statsTotalDamage", lang)}</div>
                <div class="career-kpi-val">${stats.totalDamageDealt}</div>
              </div>
              <div class="career-kpi-card">
                <div class="career-kpi-label">${t("statsMaxRoundDamage", lang)}</div>
                <div class="career-kpi-val">${stats.maxRoundDamage}</div>
              </div>
              <div class="career-kpi-card">
                <div class="career-kpi-label">${t("statsTriples", lang)}</div>
                <div class="career-kpi-val">${stats.triplesMerged}</div>
              </div>
              <div class="career-kpi-card">
                <div class="career-kpi-label">${t("statsHighestRound", lang)}</div>
                <div class="career-kpi-val">${stats.highestRound > 0 ? `R${stats.highestRound}` : "\u2014"}</div>
              </div>
            </div>

            <div class="career-ranks-grid">
              <div class="career-rank-box">
                <h3 class="career-rank-title">\u{1F9D9} ${t("statsFavMentors", lang)}</h3>
                ${mentorListHtml}
              </div>
              <div class="career-rank-box">
                <h3 class="career-rank-title">\u{1F0CF} ${t("statsFavCards", lang)}</h3>
                ${cardListHtml}
              </div>
            </div>

            <div class="career-storage-note">${t("statsStorageNote", lang)}</div>
          </div>
          <div class="stats-modal-footer">
            ${resetHtml}
            <button class="cta-primary" style="padding:8px 24px;font-size:15px;" data-action="close-stats">${t("closeBtn", lang)}</button>
          </div>
        </div>
      </div>
    `;
    }
    bindEvents() {
      this.root.querySelectorAll("[data-action]").forEach((el) => {
        el.addEventListener("click", (e) => {
          e.stopPropagation();
          const act = el.dataset.action;
          switch (act) {
            case "start-game":
              this.engine.startGame();
              break;
            case "restart-game":
              this.showHistory = false;
              this.showStats = false;
              this.confirmResetStats = false;
              this.selectedHistoryRound = null;
              this.engine.restartGame();
              break;
            case "toggle-lang": {
              const next = this.engine.state.lang === "zh" ? "en" : "zh";
              saveSetting("tot_lang", next);
              this.engine.setLanguage(next);
              break;
            }
            case "toggle-bg": {
              const next = this.engine.toggleBgMode();
              saveSetting("tot_bg_mode", next);
              break;
            }
            case "cycle-theme":
              this.engine.cycleTableTheme();
              break;
            case "toggle-speed":
              this.engine.toggleCombatSpeed();
              break;
            case "toggle-music": {
              const next = this.engine.toggleMusic();
              saveSetting("tot_music", next ? "1" : "0");
              break;
            }
            case "toggle-voice": {
              const next = this.engine.toggleVoice();
              saveSetting("tot_voice", next ? "1" : "0");
              break;
            }
            case "activate-mentor-skill":
              this.engine.activateMentorSkill();
              break;
            case "cancel-mentor-target":
              this.engine.cancelMentorTargeting();
              break;
            case "open-guide":
              this.mobileDrawerOpen = false;
              this.showHistory = false;
              this.showStats = false;
              this.confirmResetStats = false;
              this.showGuide = true;
              this.render();
              break;
            case "close-guide":
              this.showGuide = false;
              this.render();
              break;
            case "open-history": {
              this.mobileDrawerOpen = false;
              this.showGuide = false;
              this.showStats = false;
              this.confirmResetStats = false;
              this.showHistory = true;
              const hist = this.engine.state.roundHistory;
              if (hist.length > 0) {
                this.selectedHistoryRound = hist[hist.length - 1].round;
              }
              this.render();
              break;
            }
            case "close-history":
              this.showHistory = false;
              this.render();
              break;
            case "open-stats":
              this.mobileDrawerOpen = false;
              this.showGuide = false;
              this.showHistory = false;
              this.confirmResetStats = false;
              this.showStats = true;
              this.render();
              break;
            case "close-stats":
              this.showStats = false;
              this.confirmResetStats = false;
              this.render();
              break;
            case "request-reset-stats":
              this.confirmResetStats = true;
              this.render();
              break;
            case "cancel-reset-stats":
              this.confirmResetStats = false;
              this.render();
              break;
            case "confirm-reset-stats":
              this.confirmResetStats = false;
              this.engine.resetCareerStats();
              break;
            case "toggle-mobile-drawer":
              this.mobileDrawerOpen = !this.mobileDrawerOpen;
              this.render();
              break;
            case "close-mobile-drawer":
              if (this.mobileDrawerOpen) {
                this.mobileDrawerOpen = false;
                this.render();
              }
              break;
            case "toggle-landscape":
              this.toggleLandscapeMode();
              break;
            case "poke-manager":
              this.engine.pokeManager();
              break;
            case "reroll":
              this.engine.rerollShop();
              break;
            case "freeze":
              this.engine.toggleFreezeShop();
              break;
            case "upgrade":
              this.engine.upgradeTier();
              break;
            case "start-combat":
              this.mobileDrawerOpen = false;
              this.showHistory = false;
              this.showStats = false;
              this.confirmResetStats = false;
              this.engine.startCombat();
              break;
            case "sell-selected":
              if (this.engine.state.selectedBoardUid) {
                this.engine.sellBoardMinion(this.engine.state.selectedBoardUid);
              }
              break;
            case "sell-minion":
              if (el.dataset.uid) {
                this.engine.sellBoardMinion(el.dataset.uid);
              }
              break;
            case "deploy-selected":
              if (this.engine.state.selectedHandUid) {
                this.engine.playHandMinion(this.engine.state.selectedHandUid);
              }
              break;
            case "deploy-board-empty":
              if (this.engine.state.selectedHandUid) {
                this.engine.playHandMinion(this.engine.state.selectedHandUid);
              }
              break;
            case "cancel-select":
              this.engine.selectHandItem(null);
              break;
          }
        });
      });
      this.root.querySelectorAll("[data-pick-mentor]").forEach((el) => {
        el.addEventListener("click", () => {
          const mentorId = el.dataset.pickMentor;
          this.engine.selectMentor(mentorId);
        });
      });
      this.root.querySelectorAll("[data-guide-tab]").forEach((el) => {
        el.addEventListener("click", (e) => {
          e.stopPropagation();
          this.guideTab = el.dataset.guideTab;
          this.render();
        });
      });
      this.root.querySelectorAll("[data-history-tab]").forEach((el) => {
        el.addEventListener("click", (e) => {
          e.stopPropagation();
          this.historyTab = el.dataset.historyTab;
          this.render();
        });
      });
      this.root.querySelectorAll("[data-history-round]").forEach((el) => {
        el.addEventListener("click", (e) => {
          e.stopPropagation();
          const r = Number(el.dataset.historyRound);
          if (!Number.isNaN(r)) {
            this.selectedHistoryRound = r;
            this.render();
          }
        });
      });
      const historyOverlay = this.root.querySelector('[data-overlay="history"]');
      if (historyOverlay) {
        historyOverlay.addEventListener("click", (e) => {
          if (e.target === historyOverlay) {
            this.showHistory = false;
            this.render();
          }
        });
      }
      const guideOverlay = this.root.querySelector('[data-overlay="guide"]');
      if (guideOverlay) {
        guideOverlay.addEventListener("click", (e) => {
          if (e.target === guideOverlay) {
            this.showGuide = false;
            this.render();
          }
        });
      }
      const statsOverlay = this.root.querySelector('[data-overlay="stats"]');
      if (statsOverlay) {
        statsOverlay.addEventListener("click", (e) => {
          if (e.target === statsOverlay) {
            this.showStats = false;
            this.confirmResetStats = false;
            this.render();
          }
        });
      }
      this.root.querySelectorAll("[data-pick-minion]").forEach((el) => {
        el.addEventListener("click", () => {
          const cardId = el.dataset.pickMinion;
          this.engine.pickDiscoveryMinion(cardId);
        });
      });
      this.root.querySelectorAll("[data-pick-spell]").forEach((el) => {
        el.addEventListener("click", () => {
          const id = el.dataset.pickSpell;
          this.engine.pickDiscoverySpell(id);
        });
      });
      this.root.querySelectorAll("[data-shop-uid]").forEach((el) => {
        const uid = el.dataset.shopUid;
        el.addEventListener("click", () => {
          this.engine.buyFromShop(uid);
        });
        el.addEventListener("dragstart", () => {
          this.dragPayload = { source: "shop", uid };
        });
      });
      this.root.querySelectorAll("[data-hand-minion]").forEach((el) => {
        const uid = el.dataset.handMinion;
        el.addEventListener("click", () => {
          if (this.engine.state.selectedHandUid === uid) {
            this.engine.playHandMinion(uid);
          } else {
            this.engine.selectHandItem(uid);
          }
        });
        el.addEventListener("dragstart", () => {
          this.dragPayload = { source: "hand-minion", uid };
        });
      });
      this.root.querySelectorAll("[data-hand-spell]").forEach((el) => {
        const uid = el.dataset.handSpell;
        el.addEventListener("click", () => {
          this.engine.selectHandItem(uid);
        });
        el.addEventListener("dragstart", () => {
          this.dragPayload = { source: "hand-spell", uid };
        });
      });
      this.root.querySelectorAll("[data-board-uid]").forEach((el) => {
        const uid = el.dataset.boardUid;
        const idx = Number(el.dataset.boardIndex ?? 0);
        el.addEventListener("pointerdown", (e) => {
          this.startBoardPointerDrag(e, el, uid, idx);
        });
        el.addEventListener("click", (e) => {
          e.stopPropagation();
          if (this.suppressNextBoardClick) {
            this.suppressNextBoardClick = false;
            return;
          }
          if (this.engine.state.selectedHandUid) {
            const item = this.engine.state.playerHand.find(
              (h) => h.uid === this.engine.state.selectedHandUid
            );
            if (item?.kind === "minion") {
              this.engine.playHandMinion(item.uid, idx);
              return;
            }
          }
          this.engine.selectBoardMinion(uid);
        });
        el.addEventListener("dragover", (e) => e.preventDefault());
        el.addEventListener("drop", (e) => {
          e.preventDefault();
          e.stopPropagation();
          if (!this.dragPayload) return;
          const payload = this.dragPayload;
          this.dragPayload = null;
          if (payload.source === "hand-minion") {
            this.engine.playHandMinion(payload.uid, idx);
          } else if (payload.source === "hand-spell") {
            this.engine.applyOperatorSpell(payload.uid, uid);
          }
        });
      });
      const boardZone = this.root.querySelector('[data-zone="player-board"]');
      if (boardZone) {
        boardZone.addEventListener("dragover", (e) => e.preventDefault());
        boardZone.addEventListener("drop", (e) => {
          e.preventDefault();
          if (!this.dragPayload) return;
          const payload = this.dragPayload;
          this.dragPayload = null;
          if (payload.source === "hand-minion") {
            this.engine.playHandMinion(payload.uid);
          } else if (payload.source === "shop") {
            this.engine.buyFromShop(payload.uid);
          }
        });
        boardZone.addEventListener("click", (e) => {
          if (e.target === boardZone && this.engine.state.selectedHandUid) {
            const item = this.engine.state.playerHand.find(
              (h) => h.uid === this.engine.state.selectedHandUid
            );
            if (item?.kind === "minion") {
              this.engine.playHandMinion(item.uid);
            }
          }
        });
      }
      const handZone = this.root.querySelector('[data-zone="hand"]');
      if (handZone) {
        handZone.addEventListener("dragover", (e) => e.preventDefault());
        handZone.addEventListener("drop", (e) => {
          e.preventDefault();
          if (this.dragPayload?.source === "shop") {
            const uid = this.dragPayload.uid;
            this.dragPayload = null;
            this.engine.buyFromShop(uid);
          }
        });
      }
      const sellZone = this.root.querySelector('[data-zone="sell-zone"]');
      if (sellZone) {
        sellZone.addEventListener("dragover", (e) => e.preventDefault());
        sellZone.addEventListener("drop", (e) => {
          e.preventDefault();
          if (this.dragPayload?.source === "board") {
            const uid = this.dragPayload.uid;
            this.dragPayload = null;
            this.engine.sellBoardMinion(uid);
          }
        });
      }
      this.root.querySelectorAll("[data-card-id], [data-spell-id], [data-mentor-id]").forEach((el) => {
        el.addEventListener("mouseenter", () => {
          if (this.boardDrag?.active) return;
          if (el.dataset.mentorId) {
            this.hoveredCard = { mentorId: el.dataset.mentorId };
          } else if (el.dataset.spellId) {
            this.hoveredCard = { spellId: el.dataset.spellId };
          } else if (el.dataset.cardId) {
            const kws = (el.dataset.kws || "").split(",").filter(Boolean);
            this.hoveredCard = {
              cardId: el.dataset.cardId,
              isGolden: el.dataset.isGolden === "1",
              keywords: kws
            };
          }
          this.hoveredAnchorRect = el.getBoundingClientRect();
          this.updateTooltipDom();
        });
        el.addEventListener("mouseleave", () => {
          this.hoveredCard = null;
          this.hoveredAnchorRect = null;
          this.updateTooltipDom();
        });
      });
      if (this.hoveredCard && this.hoveredAnchorRect) {
        this.positionTooltip();
      }
    }
    // ===================== SMOOTH POINTER DRAG-AND-DROP FOR BOARD =====================
    startBoardPointerDrag(e, cardEl, uid, fromIndex) {
      const s = this.engine.state;
      if (s.phase !== "SHOP_PHASE") return;
      if (e.pointerType === "mouse" && e.button !== 0) return;
      if (s.mentorTargeting) return;
      if (s.selectedHandUid) {
        const selectedItem = s.playerHand.find((h) => h.uid === s.selectedHandUid);
        if (selectedItem?.kind === "spell") return;
      }
      const wrapEl = cardEl.closest(".board-slot-wrap");
      if (!wrapEl) return;
      const rect = cardEl.getBoundingClientRect();
      this.cleanupBoardDrag();
      this.boardDrag = {
        pointerId: e.pointerId,
        uid,
        fromIndex,
        startX: e.clientX,
        startY: e.clientY,
        offsetX: e.clientX - rect.left,
        offsetY: e.clientY - rect.top,
        lastX: e.clientX,
        active: false,
        sourceWrapEl: wrapEl,
        sourceCardEl: cardEl,
        ghostEl: null,
        indicatorEl: null,
        slotMetrics: [],
        targetIndex: fromIndex,
        overSellZone: false
      };
      window.addEventListener("pointermove", this.boundPointerMove, { passive: false });
      window.addEventListener("pointerup", this.boundPointerUp);
      window.addEventListener("pointercancel", this.boundPointerUp);
    }
    handleBoardPointerMove(e) {
      const drag = this.boardDrag;
      if (!drag || e.pointerId !== drag.pointerId) return;
      const dist = Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY);
      if (!drag.active) {
        if (dist < 7) return;
        drag.active = true;
        this.suppressNextBoardClick = true;
        this.hoveredCard = null;
        this.hoveredAnchorRect = null;
        this.updateTooltipDom();
        const cardRect = drag.sourceCardEl.getBoundingClientRect();
        const ghost = drag.sourceCardEl.cloneNode(true);
        ghost.classList.remove("selected");
        ghost.classList.add("board-drag-ghost");
        ghost.style.width = `${cardRect.width}px`;
        ghost.style.height = `${cardRect.height}px`;
        document.body.appendChild(ghost);
        drag.ghostEl = ghost;
        drag.sourceWrapEl.classList.add("is-drag-source");
        const boardZone2 = this.root.querySelector('[data-zone="player-board"]');
        if (boardZone2) {
          boardZone2.classList.add("is-reordering");
          const wraps = Array.from(boardZone2.querySelectorAll(".board-slot-wrap"));
          drag.slotMetrics = wraps.filter((w) => Number(w.dataset.boardIndex ?? -1) !== drag.fromIndex).map((w) => {
            const r = w.getBoundingClientRect();
            return {
              wrapEl: w,
              left: r.left,
              right: r.right,
              centerX: r.left + r.width / 2
            };
          });
          const indicator = document.createElement("div");
          indicator.className = "board-drop-indicator";
          indicator.style.display = "none";
          boardZone2.appendChild(indicator);
          drag.indicatorEl = indicator;
        }
        const sellZone2 = this.root.querySelector('[data-zone="sell-zone"]');
        sellZone2?.classList.add("drag-sell-ready");
      }
      if (e.cancelable) e.preventDefault();
      if (drag.ghostEl) {
        const vx = Math.max(-12, Math.min(12, (e.clientX - drag.lastX) * 0.7));
        drag.lastX = e.clientX;
        const gx = e.clientX - drag.offsetX;
        const gy = e.clientY - drag.offsetY;
        drag.ghostEl.style.transform = `translate3d(${gx.toFixed(1)}px, ${gy.toFixed(1)}px, 0) scale(1.08) rotate(${vx.toFixed(1)}deg)`;
      }
      const sellZone = this.root.querySelector('[data-zone="sell-zone"]');
      let isOverSell = false;
      if (sellZone) {
        const sr = sellZone.getBoundingClientRect();
        const pad = 8;
        isOverSell = e.clientX >= sr.left - pad && e.clientX <= sr.right + pad && e.clientY >= sr.top - pad && e.clientY <= sr.bottom + pad;
        sellZone.classList.toggle("drag-hover", isOverSell);
      }
      drag.overSellZone = isOverSell;
      drag.ghostEl?.classList.toggle("over-sell", isOverSell);
      if (isOverSell) {
        if (drag.indicatorEl) drag.indicatorEl.style.display = "none";
        for (const m of drag.slotMetrics) {
          m.wrapEl.classList.remove("shift-left", "shift-right");
        }
        return;
      }
      const boardZone = this.root.querySelector('[data-zone="player-board"]');
      if (!boardZone || drag.slotMetrics.length === 0) {
        drag.targetIndex = 0;
        if (drag.indicatorEl) drag.indicatorEl.style.display = "none";
        return;
      }
      let insertPos = drag.slotMetrics.length;
      for (let i = 0; i < drag.slotMetrics.length; i++) {
        if (e.clientX < drag.slotMetrics[i].centerX) {
          insertPos = i;
          break;
        }
      }
      drag.targetIndex = insertPos;
      if (drag.indicatorEl) {
        const boardRect = boardZone.getBoundingClientRect();
        let indicatorX = 0;
        if (insertPos === 0) {
          indicatorX = drag.slotMetrics[0].left - boardRect.left - 8;
        } else if (insertPos === drag.slotMetrics.length) {
          indicatorX = drag.slotMetrics[drag.slotMetrics.length - 1].right - boardRect.left + 8;
        } else {
          indicatorX = (drag.slotMetrics[insertPos - 1].right + drag.slotMetrics[insertPos].left) / 2 - boardRect.left;
        }
        const clampedX = Math.max(6, Math.min(boardRect.width - 6, indicatorX));
        drag.indicatorEl.style.left = `${clampedX.toFixed(1)}px`;
        drag.indicatorEl.style.display = "block";
      }
      for (let k = 0; k < drag.slotMetrics.length; k++) {
        const wrap = drag.slotMetrics[k].wrapEl;
        if (insertPos !== drag.fromIndex) {
          wrap.classList.toggle("shift-left", k === insertPos - 1);
          wrap.classList.toggle("shift-right", k === insertPos);
        } else {
          wrap.classList.remove("shift-left", "shift-right");
        }
      }
    }
    handleBoardPointerUp(e) {
      const drag = this.boardDrag;
      if (!drag || e.pointerId !== drag.pointerId) return;
      const { active, uid, fromIndex, targetIndex, overSellZone } = drag;
      this.cleanupBoardDrag();
      if (active) {
        window.setTimeout(() => {
          this.suppressNextBoardClick = false;
        }, 0);
        if (overSellZone) {
          this.engine.sellBoardMinion(uid);
        } else if (targetIndex !== fromIndex) {
          this.engine.reorderBoard(fromIndex, targetIndex);
        }
      }
    }
    cleanupBoardDrag() {
      const drag = this.boardDrag;
      if (!drag) return;
      this.boardDrag = null;
      window.removeEventListener("pointermove", this.boundPointerMove);
      window.removeEventListener("pointerup", this.boundPointerUp);
      window.removeEventListener("pointercancel", this.boundPointerUp);
      drag.ghostEl?.remove();
      drag.indicatorEl?.remove();
      drag.sourceWrapEl.classList.remove("is-drag-source");
      for (const m of drag.slotMetrics) {
        m.wrapEl.classList.remove("shift-left", "shift-right");
      }
      const boardZone = this.root.querySelector('[data-zone="player-board"]');
      boardZone?.classList.remove("is-reordering");
      const sellZone = this.root.querySelector('[data-zone="sell-zone"]');
      sellZone?.classList.remove("drag-sell-ready", "drag-hover");
    }
    // ===================== MOBILE LANDSCAPE / FULLSCREEN TOGGLE =====================
    async toggleLandscapeMode() {
      try {
        if (document.fullscreenElement) {
          try {
            screen.orientation?.unlock?.();
          } catch {
          }
          await document.exitFullscreen();
          this.mobileDrawerOpen = false;
          this.render();
          return;
        }
        const rootEl = document.documentElement;
        if (typeof rootEl.requestFullscreen === "function") {
          await rootEl.requestFullscreen();
        }
        const orientation = screen.orientation;
        if (orientation && typeof orientation.lock === "function") {
          await orientation.lock("landscape");
          this.mobileDrawerOpen = false;
          this.engine.notifyToast("landscapeLocked");
          return;
        }
        this.mobileDrawerOpen = false;
        this.engine.notifyToast("landscapeFallback");
      } catch {
        this.mobileDrawerOpen = false;
        this.engine.notifyToast("landscapeFallback");
      }
    }
    // ===================== SMART NON-BLOCKING TOOLTIP =====================
    updateTooltipDom() {
      const existing = this.root.querySelector(".card-tooltip");
      if (existing) existing.remove();
      const html = this.renderTooltip();
      if (html) {
        this.root.insertAdjacentHTML("beforeend", html);
        this.positionTooltip();
      }
    }
    positionTooltip() {
      const tip = this.root.querySelector(".card-tooltip");
      if (!tip) return;
      const margin = 10;
      const gap = 10;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const tipW = tip.offsetWidth || 264;
      const tipH = tip.offsetHeight || 160;
      const anchor = this.hoveredAnchorRect;
      if (!anchor) {
        tip.style.left = `${margin}px`;
        tip.style.top = `${Math.max(margin, 58)}px`;
        return;
      }
      let left;
      let top;
      if (this.hoveredCard?.mentorId) {
        left = anchor.left - tipW - gap;
        top = anchor.top + anchor.height / 2 - tipH / 2;
        if (left < margin) {
          left = vw - tipW - margin;
          top = anchor.top - tipH - gap;
        }
      } else {
        left = anchor.left + anchor.width / 2 - tipW / 2;
        top = anchor.top - tipH - gap;
        if (top < margin + 44) {
          top = anchor.bottom + gap;
        }
      }
      left = Math.max(margin, Math.min(vw - tipW - margin, left));
      top = Math.max(margin, Math.min(vh - tipH - margin, top));
      const sellZone = this.root.querySelector('[data-zone="sell-zone"]');
      if (sellZone) {
        const sr = sellZone.getBoundingClientRect();
        const overlapsSell = left < sr.right + 4 && left + tipW > sr.left - 4 && top < sr.bottom + 4 && top + tipH > sr.top - 4;
        if (overlapsSell) {
          if (sr.left - tipW - gap >= margin) {
            left = sr.left - tipW - gap;
          } else {
            top = Math.max(margin, sr.top - tipH - gap);
          }
        }
      }
      tip.style.left = `${Math.round(left)}px`;
      tip.style.top = `${Math.round(top)}px`;
    }
    escapeHtml(str) {
      return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    }
  };

  // src/main.ts
  function bootstrap() {
    const root = document.getElementById("app");
    if (!root) return;
    const engine = new GameEngine("zh");
    new GameRenderer(root, engine);
    loadSetting("tot_lang").then((saved) => {
      if (saved === "en" || saved === "zh") {
        engine.setLanguage(saved);
      }
    });
    loadSetting("tot_music").then((saved) => {
      if (saved === "0") engine.setMusicEnabled(false);
      else if (saved === "1") engine.setMusicEnabled(true);
    });
    loadSetting("tot_voice").then((saved) => {
      if (saved === "0") engine.setVoiceEnabled(false);
      else if (saved === "1") engine.setVoiceEnabled(true);
    });
    loadSetting("tot_bg_mode").then((saved) => {
      if (saved === "beige" || saved === "dark") {
        engine.setBgMode(saved);
      }
    });
    loadCareerStatsAsync().then((loaded) => {
      if (loaded) {
        engine.hydrateCareerStats(loaded);
      }
    });
    registerCareerStatsAutoSave(() => engine.careerStats);
    let lastTime = performance.now();
    const loop = (now) => {
      const dt = Math.min(0.1, Math.max(0, (now - lastTime) / 1e3));
      lastTime = now;
      engine.tick(dt);
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
    window.addEventListener("keydown", (e) => {
      if (!engine.state.started || engine.state.phase !== "SHOP_PHASE") return;
      if (e.key === "r" || e.key === "R") {
        engine.rerollShop();
      } else if (e.key === "f" || e.key === "F") {
        engine.toggleFreezeShop();
      } else if (e.key === "u" || e.key === "U") {
        engine.upgradeTier();
      } else if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        engine.startCombat();
      }
    });
    const handle = {
      get state() {
        const s = engine.state;
        const screen2 = !s.started ? "title" : s.phase === "GAME_OVER" ? "gameover" : "playing";
        return {
          screen: screen2,
          score: s.battlesWon * 100 + s.triplesMerged * 150 + s.round * 25,
          lives: s.playerHp,
          phase: s.phase,
          round: s.round,
          playerHp: s.playerHp,
          aiHp: s.aiHp,
          compute: s.compute,
          playerTier: s.playerTier,
          boardCount: s.playerBoard.length,
          handCount: s.playerHand.length,
          lang: s.lang,
          tableTheme: s.tableTheme,
          bgMode: s.bgMode,
          combatSpeed: s.combatSpeed,
          musicEnabled: s.musicEnabled,
          voiceEnabled: s.voiceEnabled,
          mentor: s.selectedMentor,
          mentorSkillUsed: s.mentorSkillUsed,
          historyRounds: s.roundHistory.length,
          careerStats: engine.careerStats,
          player: {
            hp: s.playerHp,
            tier: s.playerTier,
            compute: s.compute,
            board: s.playerBoard.length,
            hand: s.playerHand.length
          }
        };
      },
      sim(seconds) {
        const step = 1 / 60;
        const steps = Math.max(1, Math.round(seconds / step));
        for (let i = 0; i < steps; i++) {
          engine.tick(step);
        }
      },
      pause() {
        engine.setPaused(true);
      },
      resume() {
        engine.setPaused(false);
      },
      getFullState() {
        return engine.state;
      },
      getCareerStats() {
        return engine.careerStats;
      }
    };
    window.game = handle;
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootstrap);
  } else {
    bootstrap();
  }
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vc3JjL2RhdGEvY2FyZHMudHMiLCAiLi4vc3JjL2RhdGEvbWVudG9ycy50cyIsICIuLi9zcmMvZGF0YS9pMThuLnRzIiwgIi4uL3NyYy9hdWRpby9zZngudHMiLCAiLi4vc3JjL3BsYXRmb3JtLnRzIiwgIi4uL3NyYy9lbmdpbmUvZ2FtZUVuZ2luZS50cyIsICIuLi9zcmMvYXJ0L3N2Z01vdGlmcy50cyIsICIuLi9zcmMvdWkvcmVuZGVyZXIudHMiLCAiLi4vc3JjL21haW4udHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbImltcG9ydCB0eXBlIHsgQ2FyZERlZmluaXRpb24sIE9wZXJhdG9yU3BlbGxEZWYsIE9wZXJhdG9yU3BlbGxJZCB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IFRJRVJfQ09ORklHOiBSZWNvcmQ8MSB8IDIgfCAzIHwgNCwgeyBzaG9wU2xvdHM6IG51bWJlcjsgYmFzZVVwZ3JhZGVDb3N0OiBudW1iZXIgfT4gPSB7XG4gIDE6IHsgc2hvcFNsb3RzOiAzLCBiYXNlVXBncmFkZUNvc3Q6IDAgfSxcbiAgMjogeyBzaG9wU2xvdHM6IDQsIGJhc2VVcGdyYWRlQ29zdDogNCB9LFxuICAzOiB7IHNob3BTbG90czogNSwgYmFzZVVwZ3JhZGVDb3N0OiA2IH0sXG4gIDQ6IHsgc2hvcFNsb3RzOiA1LCBiYXNlVXBncmFkZUNvc3Q6IDggfSxcbn07XG5cbi8qKlxuICogRXh0ZW5zaWJsZSBTdGFydGVyIENhcmQgUG9vbCAoMTIgU2NpZW50aXN0cyAmIFBoaWxvc29waGVycykuXG4gKiBBZGQgbmV3IGNoYXJhY3RlcnMgaGVyZSBhbmQgd2lyZSBjdXN0b20gaG9va3MgaW4gc3JjL2VuZ2luZS9nYW1lRW5naW5lLnRzIHRvIGV4cGFuZCB0aGUgdGF2ZXJuIVxuICovXG5leHBvcnQgY29uc3QgQ0FSRF9QT09MOiBDYXJkRGVmaW5pdGlvbltdID0gW1xuICB7XG4gICAgaWQ6ICdldWNsaWQnLFxuICAgIG5hbWU6ICdFdWNsaWQnLFxuICAgIG5hbWVaaDogJ1x1NkIyN1x1NTFFMFx1OTFDQ1x1NUY5NycsXG4gICAgZmFjdGlvbjogJ01hdGhlbWF0aWNzJyxcbiAgICBjb2xvcjogJyMxRTNBOEEnLFxuICAgIHRpZXI6IDEsXG4gICAgYXRrOiAyLFxuICAgIGhwOiAzLFxuICAgIGtleXdvcmRzOiBbJ2F0dHJhY3RvcicsICdhYnNvbHV0ZSddLFxuICAgIGFiaWxpdHk6ICdBdHRyYWN0b3IsIEFic29sdXRlLicsXG4gICAgYWJpbGl0eVpoOiAnXHU1NDM4XHU1RjE1XHU1QjUwXHVGRjBDXHU3RUREXHU1QkY5XHU1MDNDXHU2MkE0XHU3NkZFXHUzMDAyJyxcbiAgICBnb2xkZW5BYmlsaXR5OiAnQXR0cmFjdG9yLCBBYnNvbHV0ZS4gU3RhcnQgb2YgQ29tYmF0OiBHaXZlIHRoZSBhbGx5IHRvIHRoZSByaWdodCBBYnNvbHV0ZS4nLFxuICAgIGdvbGRlbkFiaWxpdHlaaDogJ1x1NTQzOFx1NUYxNVx1NUI1MFx1RkYwQ1x1N0VERFx1NUJGOVx1NTAzQ1x1NjJBNFx1NzZGRVx1MzAwMlx1NjIxOFx1NjU5N1x1NUYwMFx1NTlDQlx1NjVGNlx1RkYxQVx1NEY3Rlx1NTNGM1x1NEZBN1x1NTNDQlx1NjVCOVx1ODNCN1x1NUY5N1x1N0VERFx1NUJGOVx1NTAzQ1x1NjJBNFx1NzZGRVx1MzAwMicsXG4gICAgc3ZnTW90aWY6ICdjb21wYXNzX2FuZF90cmlhbmdsZScsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2xhdm9pc2llcicsXG4gICAgbmFtZTogJ0xhdm9pc2llcicsXG4gICAgbmFtZVpoOiAnXHU2MkM5XHU3NEU2XHU5NTIxJyxcbiAgICBmYWN0aW9uOiAnQ2hlbWlzdHJ5JyxcbiAgICBjb2xvcjogJyMwNTk2NjknLFxuICAgIHRpZXI6IDEsXG4gICAgYXRrOiAyLFxuICAgIGhwOiAzLFxuICAgIGtleXdvcmRzOiBbJ2RlYXRocmF0dGxlJ10sXG4gICAgYWJpbGl0eTogXCJEZWF0aHJhdHRsZTogVHJhbnNmZXIgdGhpcyB1bml0J3MgY3VycmVudCBBVEsgdG8gYSByYW5kb20gbGl2aW5nIGFsbHkuXCIsXG4gICAgYWJpbGl0eVpoOiAnXHU0RUExXHU4QkVEXHVGRjFBXHU1QzA2XHU4MUVBXHU4RUFCXHU1RjUzXHU1MjREXHU2NTNCXHU1MUZCXHU1MjlCXHU4RjZDXHU3OUZCXHU3RUQ5XHU0RTAwXHU0RTJBXHU5NjhGXHU2NzNBXHU1QjU4XHU2RDNCXHU1M0NCXHU2NUI5XHUzMDAyJyxcbiAgICBnb2xkZW5BYmlsaXR5OiBcIkRlYXRocmF0dGxlOiBUcmFuc2ZlciBET1VCTEUgdGhpcyB1bml0J3MgY3VycmVudCBBVEsgdG8gYSByYW5kb20gbGl2aW5nIGFsbHkuXCIsXG4gICAgZ29sZGVuQWJpbGl0eVpoOiAnXHU0RUExXHU4QkVEXHVGRjFBXHU1QzA2XHU4MUVBXHU4RUFCXHU1RjUzXHU1MjREXHU2NTNCXHU1MUZCXHU1MjlCXHU3Njg0XHU0RTI0XHU1MDBEXHU4RjZDXHU3OUZCXHU3RUQ5XHU0RTAwXHU0RTJBXHU5NjhGXHU2NzNBXHU1QjU4XHU2RDNCXHU1M0NCXHU2NUI5XHUzMDAyJyxcbiAgICBzdmdNb3RpZjogJ2JhbGFuY2Vfc2NhbGVfZmxhc2snLFxuICB9LFxuICB7XG4gICAgaWQ6ICdtZW5kZWwnLFxuICAgIG5hbWU6ICdNZW5kZWwnLFxuICAgIG5hbWVaaDogJ1x1NUI1Rlx1NUZCN1x1NUMxNCcsXG4gICAgZmFjdGlvbjogJ0Jpb2xvZ3knLFxuICAgIGNvbG9yOiAnI0Q5NzcwNicsXG4gICAgdGllcjogMSxcbiAgICBhdGs6IDEsXG4gICAgaHA6IDMsXG4gICAga2V5d29yZHM6IFsnYmF0dGxlY3J5J10sXG4gICAgYWJpbGl0eTogJ0JhdHRsZWNyeTogU3VtbW9uIGEgMS8yIERvbWluYW50IFBlYSB0b2tlbiB0byB0aGUgcmlnaHQuJyxcbiAgICBhYmlsaXR5Wmg6ICdcdTYyMThcdTU0M0NcdUZGMUFcdTU3MjhcdTUzRjNcdTRGQTdcdTUzRUNcdTU1MjRcdTRFMDBcdTRFMkEgMS8yIFx1NzY4NFx1NjYzRVx1NjAyN1x1OEM0Q1x1OEM0Nlx1MzAwMicsXG4gICAgZ29sZGVuQWJpbGl0eTogJ0JhdHRsZWNyeTogU3VtbW9uIHR3byAyLzQgRG9taW5hbnQgUGVhIHRva2VucyB0byB0aGUgcmlnaHQuJyxcbiAgICBnb2xkZW5BYmlsaXR5Wmg6ICdcdTYyMThcdTU0M0NcdUZGMUFcdTU3MjhcdTUzRjNcdTRGQTdcdTUzRUNcdTU1MjRcdTRFMjRcdTRFMkEgMi80IFx1NzY4NFx1NjYzRVx1NjAyN1x1OEM0Q1x1OEM0Nlx1MzAwMicsXG4gICAgc3ZnTW90aWY6ICdwZWFfcG9kX2dlbmV0aWNzJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnYWRhbV9zbWl0aCcsXG4gICAgbmFtZTogJ0FkYW0gU21pdGgnLFxuICAgIG5hbWVaaDogJ1x1NEU5QVx1NUY1M1x1MDBCN1x1NjVBRlx1NUJDNicsXG4gICAgZmFjdGlvbjogJ0Vjb25vbWljcycsXG4gICAgY29sb3I6ICcjQjQ1MzA5JyxcbiAgICB0aWVyOiAxLFxuICAgIGF0azogMixcbiAgICBocDogMixcbiAgICBrZXl3b3JkczogWydiYXR0bGVjcnknXSxcbiAgICBhYmlsaXR5OiAnQmF0dGxlY3J5OiBHYWluICsxIENvbXB1dGUgdGhpcyB0dXJuLicsXG4gICAgYWJpbGl0eVpoOiAnXHU2MjE4XHU1NDNDXHVGRjFBXHU2NzJDXHU1NkRFXHU1NDA4XHU4M0I3XHU1Rjk3ICsxIFx1N0I5N1x1NTI5Qlx1MzAwMicsXG4gICAgZ29sZGVuQWJpbGl0eTogJ0JhdHRsZWNyeTogR2FpbiArMiBDb21wdXRlIHRoaXMgdHVybi4nLFxuICAgIGdvbGRlbkFiaWxpdHlaaDogJ1x1NjIxOFx1NTQzQ1x1RkYxQVx1NjcyQ1x1NTZERVx1NTQwOFx1ODNCN1x1NUY5NyArMiBcdTdCOTdcdTUyOUJcdTMwMDInLFxuICAgIHN2Z01vdGlmOiAnZ29sZGVuX2NvaW5faGFuZCcsXG4gIH0sXG4gIHtcbiAgICBpZDogJ25ld3RvbicsXG4gICAgbmFtZTogJ05ld3RvbicsXG4gICAgbmFtZVpoOiAnXHU3MjVCXHU5ODdGJyxcbiAgICBmYWN0aW9uOiAnUGh5c2ljcycsXG4gICAgY29sb3I6ICcjN0MzQUVEJyxcbiAgICB0aWVyOiAyLFxuICAgIGF0azogMyxcbiAgICBocDogNCxcbiAgICBrZXl3b3JkczogWydzZWNvbmRfZGVyaXZhdGl2ZSddLFxuICAgIGFiaWxpdHk6ICcybmQgRGVyaXZhdGl2ZS4gV2hlbmV2ZXIgdGhpcyB0YWtlcyBkYW1hZ2UsIGRlYWwgMiBkYW1hZ2UgYmFjayB0byB0aGUgYXR0YWNrZXIuJyxcbiAgICBhYmlsaXR5Wmg6ICdcdTRFOENcdTk2MzZcdTVCRkNcdTY1NzBcdTMwMDJcdTZCQ0ZcdTVGNTNcdTUzRDdcdTUyMzBcdTRGMjRcdTVCQjNcdTY1RjZcdUZGMENcdTU0MTFcdTY1M0JcdTUxRkJcdTgwMDVcdTUzQ0RcdTVGMzkgMiBcdTcwQjlcdTRGMjRcdTVCQjNcdTMwMDInLFxuICAgIGdvbGRlbkFiaWxpdHk6ICcybmQgRGVyaXZhdGl2ZS4gV2hlbmV2ZXIgdGhpcyB0YWtlcyBkYW1hZ2UsIGRlYWwgNCBkYW1hZ2UgYmFjayB0byB0aGUgYXR0YWNrZXIuJyxcbiAgICBnb2xkZW5BYmlsaXR5Wmg6ICdcdTRFOENcdTk2MzZcdTVCRkNcdTY1NzBcdTMwMDJcdTZCQ0ZcdTVGNTNcdTUzRDdcdTUyMzBcdTRGMjRcdTVCQjNcdTY1RjZcdUZGMENcdTU0MTFcdTY1M0JcdTUxRkJcdTgwMDVcdTUzQ0RcdTVGMzkgNCBcdTcwQjlcdTRGMjRcdTVCQjNcdTMwMDInLFxuICAgIHN2Z01vdGlmOiAncHJpc21fYW5kX2FwcGxlJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnY3VyaWUnLFxuICAgIG5hbWU6ICdNYXJpZSBDdXJpZScsXG4gICAgbmFtZVpoOiAnXHU1QzQ1XHU5MUNDXHU1OTJCXHU0RUJBJyxcbiAgICBmYWN0aW9uOiAnQ2hlbWlzdHJ5JyxcbiAgICBjb2xvcjogJyMwNTk2NjknLFxuICAgIHRpZXI6IDIsXG4gICAgYXRrOiAyLFxuICAgIGhwOiAyLFxuICAgIGtleXdvcmRzOiBbJ2FubmloaWxhdG9yJ10sXG4gICAgYWJpbGl0eTogJ0FubmloaWxhdG9yLiBTdGFydCBvZiBDb21iYXQ6IERlYWwgMSByYWRpYXRpb24gZGFtYWdlIHRvIGEgcmFuZG9tIGVuZW15LicsXG4gICAgYWJpbGl0eVpoOiAnXHU2RTZFXHU3MDZEXHU3Qjk3XHU3QjI2XHUzMDAyXHU2MjE4XHU2NTk3XHU1RjAwXHU1OUNCXHU2NUY2XHVGRjFBXHU1QkY5XHU0RTAwXHU0RTJBXHU5NjhGXHU2NzNBXHU2NTRDXHU0RUJBXHU5MDIwXHU2MjEwIDEgXHU3MEI5XHU4RjkwXHU1QzA0XHU0RjI0XHU1QkIzXHUzMDAyJyxcbiAgICBnb2xkZW5BYmlsaXR5OiAnQW5uaWhpbGF0b3IuIFN0YXJ0IG9mIENvbWJhdDogRGVhbCAxIHJhZGlhdGlvbiBkYW1hZ2UgdG8gYSByYW5kb20gZW5lbXkgdHdpY2UuJyxcbiAgICBnb2xkZW5BYmlsaXR5Wmg6ICdcdTZFNkVcdTcwNkRcdTdCOTdcdTdCMjZcdTMwMDJcdTYyMThcdTY1OTdcdTVGMDBcdTU5Q0JcdTY1RjZcdUZGMUFcdTVCRjlcdTk2OEZcdTY3M0FcdTY1NENcdTRFQkFcdTkwMjBcdTYyMTAgMSBcdTcwQjlcdThGOTBcdTVDMDRcdTRGMjRcdTVCQjNcdUZGMENcdTg5RTZcdTUzRDFcdTRFMjRcdTZCMjFcdTMwMDInLFxuICAgIHN2Z01vdGlmOiAnZ2xvd2luZ19yYWRpdW1fdmlhbCcsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2tleW5lcycsXG4gICAgbmFtZTogJ0tleW5lcycsXG4gICAgbmFtZVpoOiAnXHU1MUVGXHU2MDY5XHU2NUFGJyxcbiAgICBmYWN0aW9uOiAnRWNvbm9taWNzJyxcbiAgICBjb2xvcjogJyNCNDUzMDknLFxuICAgIHRpZXI6IDIsXG4gICAgYXRrOiAzLFxuICAgIGhwOiAzLFxuICAgIGtleXdvcmRzOiBbXSxcbiAgICBhYmlsaXR5OiAnV2hlbmV2ZXIgeW91IFJlcm9sbCB0aGUgc2hvcCwgcGVybWFuZW50bHkgZ2FpbiArMS8rMS4nLFxuICAgIGFiaWxpdHlaaDogJ1x1NkJDRlx1NUY1M1x1NEY2MFx1NTIzN1x1NjVCMFx1OTE1Mlx1OTk4Nlx1NjVGNlx1RkYwQ1x1NkMzOFx1NEU0NVx1ODNCN1x1NUY5NyArMS8rMVx1MzAwMicsXG4gICAgZ29sZGVuQWJpbGl0eTogJ1doZW5ldmVyIHlvdSBSZXJvbGwgdGhlIHNob3AsIHBlcm1hbmVudGx5IGdhaW4gKzIvKzIuJyxcbiAgICBnb2xkZW5BYmlsaXR5Wmg6ICdcdTZCQ0ZcdTVGNTNcdTRGNjBcdTUyMzdcdTY1QjBcdTkxNTJcdTk5ODZcdTY1RjZcdUZGMENcdTZDMzhcdTRFNDVcdTgzQjdcdTVGOTcgKzIvKzJcdTMwMDInLFxuICAgIHN2Z01vdGlmOiAndXB3YXJkX2NoYXJ0X2JhcicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3NvY3JhdGVzJyxcbiAgICBuYW1lOiAnU29jcmF0ZXMnLFxuICAgIG5hbWVaaDogJ1x1ODJDRlx1NjgzQ1x1NjJDOVx1NUU5NScsXG4gICAgZmFjdGlvbjogJ1BoaWxvc29waHknLFxuICAgIGNvbG9yOiAnIzQ3NTU2OScsXG4gICAgdGllcjogMixcbiAgICBhdGs6IDEsXG4gICAgaHA6IDUsXG4gICAga2V5d29yZHM6IFsnYXR0cmFjdG9yJ10sXG4gICAgYWJpbGl0eTogXCJBdHRyYWN0b3IuIEJlZm9yZSBhbiBlbmVteSBhdHRhY2tzIHRoaXMsIHJlZHVjZSB0aGF0IGF0dGFja2VyJ3MgQVRLIGJ5IDIgKG1pbiAxKSBmb3IgdGhpcyBjb21iYXQuXCIsXG4gICAgYWJpbGl0eVpoOiAnXHU1NDM4XHU1RjE1XHU1QjUwXHUzMDAyXHU2NTRDXHU0RUJBXHU2NTNCXHU1MUZCXHU2NzJDXHU1MzU1XHU0RjREXHU1MjREXHVGRjBDXHU0RjdGXHU1MTc2XHU2NzJDXHU1NzNBXHU2MjE4XHU2NTk3XHU2NTNCXHU1MUZCXHU1MjlCXHU5NjREXHU0RjRFIDIgXHU3MEI5XHVGRjA4XHU2NzAwXHU0RjRFXHU0RTNBIDFcdUZGMDlcdTMwMDInLFxuICAgIGdvbGRlbkFiaWxpdHk6IFwiQXR0cmFjdG9yLiBCZWZvcmUgYW4gZW5lbXkgYXR0YWNrcyB0aGlzLCByZWR1Y2UgdGhhdCBhdHRhY2tlcidzIEFUSyBieSA0IChtaW4gMSkgZm9yIHRoaXMgY29tYmF0LlwiLFxuICAgIGdvbGRlbkFiaWxpdHlaaDogJ1x1NTQzOFx1NUYxNVx1NUI1MFx1MzAwMlx1NjU0Q1x1NEVCQVx1NjUzQlx1NTFGQlx1NjcyQ1x1NTM1NVx1NEY0RFx1NTI0RFx1RkYwQ1x1NEY3Rlx1NTE3Nlx1NjcyQ1x1NTczQVx1NjIxOFx1NjU5N1x1NjUzQlx1NTFGQlx1NTI5Qlx1OTY0RFx1NEY0RSA0IFx1NzBCOVx1RkYwOFx1NjcwMFx1NEY0RVx1NEUzQSAxXHVGRjA5XHUzMDAyJyxcbiAgICBzdmdNb3RpZjogJ2dyZWVrX2NvbHVtbl9zY3JvbGwnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdnYXVzcycsXG4gICAgbmFtZTogJ0dhdXNzJyxcbiAgICBuYW1lWmg6ICdcdTlBRDhcdTY1QUYnLFxuICAgIGZhY3Rpb246ICdNYXRoZW1hdGljcycsXG4gICAgY29sb3I6ICcjMUUzQThBJyxcbiAgICB0aWVyOiAzLFxuICAgIGF0azogNCxcbiAgICBocDogNCxcbiAgICBrZXl3b3JkczogWydiYXR0bGVjcnknXSxcbiAgICBhYmlsaXR5OiAnQmF0dGxlY3J5OiBGb3IgZWFjaCBmcmllbmRseSB1bml0IG9uIGJvYXJkLCBnaXZlIGEgcmFuZG9tIGFsbHkgKzEvKzEuJyxcbiAgICBhYmlsaXR5Wmg6ICdcdTYyMThcdTU0M0NcdUZGMUFcdTU3M0FcdTRFMEFcdTZCQ0ZcdTY3MDlcdTRFMDBcdTRFMkFcdTUzQ0JcdTY1QjlcdTUzNTVcdTRGNERcdUZGMENcdTk2OEZcdTY3M0FcdTRGN0ZcdTRFMDBcdTRFMkFcdTUzQ0JcdTY1QjlcdTgzQjdcdTVGOTcgKzEvKzFcdTMwMDInLFxuICAgIGdvbGRlbkFiaWxpdHk6ICdCYXR0bGVjcnk6IEZvciBlYWNoIGZyaWVuZGx5IHVuaXQgb24gYm9hcmQsIGdpdmUgYSByYW5kb20gYWxseSArMi8rMi4nLFxuICAgIGdvbGRlbkFiaWxpdHlaaDogJ1x1NjIxOFx1NTQzQ1x1RkYxQVx1NTczQVx1NEUwQVx1NkJDRlx1NjcwOVx1NEUwMFx1NEUyQVx1NTNDQlx1NjVCOVx1NTM1NVx1NEY0RFx1RkYwQ1x1OTY4Rlx1NjczQVx1NEY3Rlx1NEUwMFx1NEUyQVx1NTNDQlx1NjVCOVx1ODNCN1x1NUY5NyArMi8rMlx1MzAwMicsXG4gICAgc3ZnTW90aWY6ICdiZWxsX2N1cnZlX3NpZ21hJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnYXJpc3RvdGxlJyxcbiAgICBuYW1lOiAnQXJpc3RvdGxlJyxcbiAgICBuYW1lWmg6ICdcdTRFOUFcdTkxQ0NcdTU4RUJcdTU5MUFcdTVGQjcnLFxuICAgIGZhY3Rpb246ICdQaGlsb3NvcGh5JyxcbiAgICBjb2xvcjogJyM0NzU1NjknLFxuICAgIHRpZXI6IDMsXG4gICAgYXRrOiAzLFxuICAgIGhwOiA1LFxuICAgIGtleXdvcmRzOiBbXSxcbiAgICBhYmlsaXR5OiAnQXVyYTogWW91ciBCYXR0bGVjcmllcyB0cmlnZ2VyIHR3aWNlLicsXG4gICAgYWJpbGl0eVpoOiAnXHU1MTQ5XHU3M0FGXHVGRjFBXHU0RjYwXHU3Njg0XHU2MjE4XHU1NDNDXHU2NTQ4XHU2NzlDXHU4OUU2XHU1M0QxXHU0RTI0XHU2QjIxXHUzMDAyJyxcbiAgICBnb2xkZW5BYmlsaXR5OiAnQXVyYTogWW91ciBCYXR0bGVjcmllcyB0cmlnZ2VyIHRocmVlIHRpbWVzLicsXG4gICAgZ29sZGVuQWJpbGl0eVpoOiAnXHU1MTQ5XHU3M0FGXHVGRjFBXHU0RjYwXHU3Njg0XHU2MjE4XHU1NDNDXHU2NTQ4XHU2NzlDXHU4OUU2XHU1M0QxXHU0RTA5XHU2QjIxXHUzMDAyJyxcbiAgICBzdmdNb3RpZjogJ2xhdXJlbF93cmVhdGhfYm9vaycsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2VpbnN0ZWluJyxcbiAgICBuYW1lOiAnRWluc3RlaW4nLFxuICAgIG5hbWVaaDogJ1x1NzIzMVx1NTZFMFx1NjVBRlx1NTc2NicsXG4gICAgZmFjdGlvbjogJ1BoeXNpY3MnLFxuICAgIGNvbG9yOiAnIzdDM0FFRCcsXG4gICAgdGllcjogNCxcbiAgICBhdGs6IDYsXG4gICAgaHA6IDYsXG4gICAga2V5d29yZHM6IFsnY29udm9sdXRpb24nXSxcbiAgICBhYmlsaXR5OiAnQ29udm9sdXRpb24gKENsZWF2ZSkuIFN0YXJ0IG9mIENvbWJhdDogSW1tZWRpYXRlbHkgcGVyZm9ybSBvbmUgZnJlZSBhdHRhY2suJyxcbiAgICBhYmlsaXR5Wmg6ICdcdTUzNzdcdTc5RUZcdTk4N0FcdTUyODhcdTMwMDJcdTYyMThcdTY1OTdcdTVGMDBcdTU5Q0JcdTY1RjZcdUZGMUFcdTdBQ0JcdTUzNzNcdThGREJcdTg4NENcdTRFMDBcdTZCMjFcdTUxNERcdThEMzlcdTY1M0JcdTUxRkJcdTMwMDInLFxuICAgIGdvbGRlbkFiaWxpdHk6ICdDb252b2x1dGlvbiwgQWJzb2x1dGUuIFN0YXJ0IG9mIENvbWJhdDogSW1tZWRpYXRlbHkgcGVyZm9ybSBvbmUgZnJlZSBhdHRhY2suJyxcbiAgICBnb2xkZW5BYmlsaXR5Wmg6ICdcdTUzNzdcdTc5RUZcdTk4N0FcdTUyODhcdUZGMENcdTdFRERcdTVCRjlcdTUwM0NcdTYyQTRcdTc2RkVcdTMwMDJcdTYyMThcdTY1OTdcdTVGMDBcdTU5Q0JcdTY1RjZcdUZGMUFcdTdBQ0JcdTUzNzNcdThGREJcdTg4NENcdTRFMDBcdTZCMjFcdTUxNERcdThEMzlcdTY1M0JcdTUxRkJcdTMwMDInLFxuICAgIHN2Z01vdGlmOiAncmVsYXRpdml0eV9vcmJpdF9jbG9jaycsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2RhcndpbicsXG4gICAgbmFtZTogJ0RhcndpbicsXG4gICAgbmFtZVpoOiAnXHU4RkJFXHU1QzE0XHU2NTg3JyxcbiAgICBmYWN0aW9uOiAnQmlvbG9neScsXG4gICAgY29sb3I6ICcjRDk3NzA2JyxcbiAgICB0aWVyOiA0LFxuICAgIGF0azogNSxcbiAgICBocDogNSxcbiAgICBrZXl3b3JkczogWydyZWN1cnNpb24nXSxcbiAgICBhYmlsaXR5OiAnUmVjdXJzaW9uLiBXaGVuZXZlciBhIGZyaWVuZGx5IHVuaXQgZGllcyBpbiBjb21iYXQsIGFsbCBsaXZpbmcgYWxsaWVzIGdhaW4gKzIvKzIgZm9yIHRoaXMgY29tYmF0LicsXG4gICAgYWJpbGl0eVpoOiAnXHU5MDEyXHU1RjUyXHU1OTBEXHU3NTFGXHUzMDAyXHU2QkNGXHU1RjUzXHU1M0NCXHU2NUI5XHU1MzU1XHU0RjREXHU5NjM1XHU0RUExXHU2NUY2XHVGRjBDXHU2MjQwXHU2NzA5XHU1QjU4XHU2RDNCXHU1M0NCXHU2NUI5XHU2NzJDXHU1NzNBXHU2MjE4XHU2NTk3XHU4M0I3XHU1Rjk3ICsyLysyXHUzMDAyJyxcbiAgICBnb2xkZW5BYmlsaXR5OiAnUmVjdXJzaW9uLiBXaGVuZXZlciBhIGZyaWVuZGx5IHVuaXQgZGllcyBpbiBjb21iYXQsIGFsbCBsaXZpbmcgYWxsaWVzIGdhaW4gKzQvKzQgZm9yIHRoaXMgY29tYmF0LicsXG4gICAgZ29sZGVuQWJpbGl0eVpoOiAnXHU5MDEyXHU1RjUyXHU1OTBEXHU3NTFGXHUzMDAyXHU2QkNGXHU1RjUzXHU1M0NCXHU2NUI5XHU1MzU1XHU0RjREXHU5NjM1XHU0RUExXHU2NUY2XHVGRjBDXHU2MjQwXHU2NzA5XHU1QjU4XHU2RDNCXHU1M0NCXHU2NUI5XHU2NzJDXHU1NzNBXHU2MjE4XHU2NTk3XHU4M0I3XHU1Rjk3ICs0Lys0XHUzMDAyJyxcbiAgICBzdmdNb3RpZjogJ2V2b2x1dGlvbl90cmVlX2ZpbmNoJyxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBUT0tFTl9QT09MOiBSZWNvcmQ8c3RyaW5nLCBDYXJkRGVmaW5pdGlvbj4gPSB7XG4gIGRvbWluYW50X3BlYToge1xuICAgIGlkOiAnZG9taW5hbnRfcGVhJyxcbiAgICBuYW1lOiAnRG9taW5hbnQgUGVhJyxcbiAgICBuYW1lWmg6ICdcdTY2M0VcdTYwMjdcdThDNENcdThDNDYnLFxuICAgIGZhY3Rpb246ICdCaW9sb2d5JyxcbiAgICBjb2xvcjogJyNEOTc3MDYnLFxuICAgIHRpZXI6IDEsXG4gICAgYXRrOiAxLFxuICAgIGhwOiAyLFxuICAgIGtleXdvcmRzOiBbXSxcbiAgICBhYmlsaXR5OiAnR2VuZXRpY2FsbHkgcm9idXN0IHRva2VuIHN1bW1vbmVkIGJ5IE1lbmRlbC4nLFxuICAgIGFiaWxpdHlaaDogJ1x1NzUzMVx1NUI1Rlx1NUZCN1x1NUMxNFx1NTNFQ1x1NTUyNFx1NzY4NFx1NjYzRVx1NjAyN1x1NjAyN1x1NzJCNlx1OEM0Q1x1OEM0Nlx1OTY4Rlx1NEVDRVx1MzAwMicsXG4gICAgZ29sZGVuQWJpbGl0eTogJ0dlbmV0aWNhbGx5IHJvYnVzdCBnb2xkZW4gdG9rZW4gc3VtbW9uZWQgYnkgTWVuZGVsLicsXG4gICAgZ29sZGVuQWJpbGl0eVpoOiAnXHU3NTMxXHU5MUQxXHU4MjcyXHU1QjVGXHU1RkI3XHU1QzE0XHU1M0VDXHU1NTI0XHU3Njg0XHU1RjNBXHU1MzE2XHU2NjNFXHU2MDI3XHU4QzRDXHU4QzQ2XHU5NjhGXHU0RUNFXHUzMDAyJyxcbiAgICBzdmdNb3RpZjogJ3BlYV9zcHJvdXQnLFxuICAgIGlzVG9rZW46IHRydWUsXG4gIH0sXG59O1xuXG5leHBvcnQgY29uc3QgQ0FSRF9CWV9JRDogUmVjb3JkPHN0cmluZywgQ2FyZERlZmluaXRpb24+ID0gT2JqZWN0LmZyb21FbnRyaWVzKFtcbiAgLi4uQ0FSRF9QT09MLm1hcCgoYykgPT4gW2MuaWQsIGNdKSxcbiAgLi4uT2JqZWN0LnZhbHVlcyhUT0tFTl9QT09MKS5tYXAoKGMpID0+IFtjLmlkLCBjXSksXG5dKTtcblxuZXhwb3J0IGNvbnN0IE9QRVJBVE9SX1NQRUxMUzogUmVjb3JkPE9wZXJhdG9yU3BlbGxJZCwgT3BlcmF0b3JTcGVsbERlZj4gPSB7XG4gIGFic29sdXRlX29wOiB7XG4gICAgaWQ6ICdhYnNvbHV0ZV9vcCcsXG4gICAgc3ltYm9sOiAnfHh8JyxcbiAgICBuYW1lOiAnQWJzb2x1dGUgT3BlcmF0b3InLFxuICAgIG5hbWVaaDogJ1x1N0VERFx1NUJGOVx1NTAzQ1x1N0I5N1x1N0IyNicsXG4gICAgZGVzYzogJ0dyYW50IGEgZnJpZW5kbHkgdW5pdCBBYnNvbHV0ZSAoRGl2aW5lIFNoaWVsZCkuJyxcbiAgICBkZXNjWmg6ICdcdTRGN0ZcdTRFMDBcdTRFMkFcdTUzQ0JcdTY1QjlcdTUzNTVcdTRGNERcdTZDMzhcdTRFNDVcdTgzQjdcdTVGOTdcdTMwMTBcdTdFRERcdTVCRjlcdTUwM0NcdTYyQTRcdTc2RkVcdTMwMTFcdTMwMDInLFxuICAgIGNvbG9yOiAnIzM4QkRGOCcsXG4gICAgZ3JhbnRLZXl3b3JkOiAnYWJzb2x1dGUnLFxuICB9LFxuICBzZWNvbmRfZGVyaXZhdGl2ZV9vcDoge1xuICAgIGlkOiAnc2Vjb25kX2Rlcml2YXRpdmVfb3AnLFxuICAgIHN5bWJvbDogXCJmJydcIixcbiAgICBuYW1lOiAnMm5kIERlcml2YXRpdmUgT3BlcmF0b3InLFxuICAgIG5hbWVaaDogJ1x1NEU4Q1x1OTYzNlx1NUJGQ1x1NjU3MFx1N0I5N1x1N0IyNicsXG4gICAgZGVzYzogJ0dyYW50IGEgZnJpZW5kbHkgdW5pdCAybmQgRGVyaXZhdGl2ZSAoV2luZGZ1cnkpLicsXG4gICAgZGVzY1poOiAnXHU0RjdGXHU0RTAwXHU0RTJBXHU1M0NCXHU2NUI5XHU1MzU1XHU0RjREXHU2QzM4XHU0RTQ1XHU4M0I3XHU1Rjk3XHUzMDEwXHU0RThDXHU5NjM2XHU1QkZDXHU2NTcwXHVGRjA4XHU5OENFXHU2MDEyXHVGRjA5XHUzMDExXHUzMDAyJyxcbiAgICBjb2xvcjogJyNBNzhCRkEnLFxuICAgIGdyYW50S2V5d29yZDogJ3NlY29uZF9kZXJpdmF0aXZlJyxcbiAgfSxcbiAgYW5uaWhpbGF0b3Jfb3A6IHtcbiAgICBpZDogJ2FubmloaWxhdG9yX29wJyxcbiAgICBzeW1ib2w6ICdcdTAwRDcwJyxcbiAgICBuYW1lOiAnQW5uaWhpbGF0b3IgT3BlcmF0b3InLFxuICAgIG5hbWVaaDogJ1x1NkU2RVx1NzA2RFx1N0I5N1x1N0IyNicsXG4gICAgZGVzYzogJ0dyYW50IGEgZnJpZW5kbHkgdW5pdCBBbm5paGlsYXRvciAoUG9pc29ub3VzKS4nLFxuICAgIGRlc2NaaDogJ1x1NEY3Rlx1NEUwMFx1NEUyQVx1NTNDQlx1NjVCOVx1NTM1NVx1NEY0RFx1NkMzOFx1NEU0NVx1ODNCN1x1NUY5N1x1MzAxMFx1NkU2RVx1NzA2RFx1N0I5N1x1N0IyNlx1RkYwOFx1NTI2N1x1NkJEMlx1RkYwOVx1MzAxMVx1MzAwMicsXG4gICAgY29sb3I6ICcjMzREMzk5JyxcbiAgICBncmFudEtleXdvcmQ6ICdhbm5paGlsYXRvcicsXG4gIH0sXG4gIGF0dHJhY3Rvcl9vcDoge1xuICAgIGlkOiAnYXR0cmFjdG9yX29wJyxcbiAgICBzeW1ib2w6ICdcdTI1Q0UnLFxuICAgIG5hbWU6ICdBdHRyYWN0b3IgT3BlcmF0b3InLFxuICAgIG5hbWVaaDogJ1x1NTQzOFx1NUYxNVx1NUI1MFx1N0I5N1x1N0IyNicsXG4gICAgZGVzYzogJ0dyYW50IGEgZnJpZW5kbHkgdW5pdCBBdHRyYWN0b3IgKFRhdW50KSBhbmQgKzAvKzMuJyxcbiAgICBkZXNjWmg6ICdcdTRGN0ZcdTRFMDBcdTRFMkFcdTUzQ0JcdTY1QjlcdTUzNTVcdTRGNERcdTZDMzhcdTRFNDVcdTgzQjdcdTVGOTdcdTMwMTBcdTU0MzhcdTVGMTVcdTVCNTBcdUZGMDhcdTU2MzJcdThCQkRcdUZGMDlcdTMwMTFcdTUzQ0EgKzAvKzNcdTMwMDInLFxuICAgIGNvbG9yOiAnI0ZCQkYyNCcsXG4gICAgZ3JhbnRLZXl3b3JkOiAnYXR0cmFjdG9yJyxcbiAgfSxcbiAgbGFwbGFjZV90cmFuc2Zvcm06IHtcbiAgICBpZDogJ2xhcGxhY2VfdHJhbnNmb3JtJyxcbiAgICBzeW1ib2w6ICdcdTIxMTInLFxuICAgIG5hbWU6ICdMYXBsYWNlIFRyYW5zZm9ybScsXG4gICAgbmFtZVpoOiAnXHU2MkM5XHU2NjZFXHU2MkM5XHU2NUFGXHU1M0Q4XHU2MzYyJyxcbiAgICBkZXNjOiBcIlN3YXAgYSBmcmllbmRseSB1bml0J3MgQVRLIGFuZCBIUCwgdGhlbiBnaXZlIGl0ICsyLysyLlwiLFxuICAgIGRlc2NaaDogJ1x1NEVBNFx1NjM2Mlx1NEUwMFx1NEUyQVx1NTNDQlx1NjVCOVx1NTM1NVx1NEY0RFx1NzY4NFx1NjUzQlx1NTFGQlx1NTI5Qlx1NEUwRVx1NzUxRlx1NTQ3RFx1NTAzQ1x1RkYwQ1x1NzEzNlx1NTQwRVx1NEY3Rlx1NTE3Nlx1ODNCN1x1NUY5NyArMi8rMlx1MzAwMicsXG4gICAgY29sb3I6ICcjRjQ3MkI2JyxcbiAgfSxcbiAgdGF5bG9yX2V4cGFuc2lvbjoge1xuICAgIGlkOiAndGF5bG9yX2V4cGFuc2lvbicsXG4gICAgc3ltYm9sOiAnXHUwM0EzJyxcbiAgICBuYW1lOiAnVGF5bG9yIEV4cGFuc2lvbicsXG4gICAgbmFtZVpoOiAnXHU2Q0YwXHU1MkQyXHU1QzU1XHU1RjAwJyxcbiAgICBkZXNjOiAnUGVybWFuZW50bHkgZ3JhbnQgYSBmcmllbmRseSB1bml0ICszLyszLicsXG4gICAgZGVzY1poOiAnXHU0RjdGXHU0RTAwXHU0RTJBXHU1M0NCXHU2NUI5XHU1MzU1XHU0RjREXHU2QzM4XHU0RTQ1XHU4M0I3XHU1Rjk3ICszLyszXHUzMDAyJyxcbiAgICBjb2xvcjogJyNGQjkyM0MnLFxuICB9LFxufTtcblxuZXhwb3J0IGNvbnN0IEFMTF9PUEVSQVRPUl9TUEVMTF9JRFM6IE9wZXJhdG9yU3BlbGxJZFtdID0gT2JqZWN0LmtleXMoXG4gIE9QRVJBVE9SX1NQRUxMU1xuKSBhcyBPcGVyYXRvclNwZWxsSWRbXTtcbiIsICJpbXBvcnQgdHlwZSB7IE1lbnRvckRlZiwgTWVudG9ySWQgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBNRU5UT1JfREVGUzogUmVjb3JkPE1lbnRvcklkLCBNZW50b3JEZWY+ID0ge1xuICBhcmNoaW1lZGVzOiB7XG4gICAgaWQ6ICdhcmNoaW1lZGVzJyxcbiAgICBuYW1lOiAnQXJjaGltZWRlcycsXG4gICAgbmFtZVpoOiAnXHU5NjNGXHU1N0ZBXHU3QzczXHU1RkI3JyxcbiAgICB0aXRsZTogJ1N5cmFjdXNlIFBvbHltYXRoJyxcbiAgICB0aXRsZVpoOiAnXHU1M0Q5XHU2MkM5XHU1M0U0XHU2NjdBXHU4MDA1JyxcbiAgICBza2lsbE5hbWU6ICdFdXJla2EhJyxcbiAgICBza2lsbE5hbWVaaDogJ1x1NUMyNFx1OTFDQ1x1NTM2MVx1RkYwMScsXG4gICAgc2tpbGxEZXNjOiAnQWN0aXZlICgxIENvbXB1dGUsIDEvcm91bmQpOiBHaXZlIGEgZnJpZW5kbHkgc2Nob2xhciArMS8rMSBwZXJtYW5lbnRseS4nLFxuICAgIHNraWxsRGVzY1poOiAnXHU0RTNCXHU1MkE4XHVGRjA4MSBcdTdCOTdcdTUyOUJcdUZGMENcdTZCQ0ZcdTU2REVcdTU0MDhcdTk2NTAgMSBcdTZCMjFcdUZGMDlcdUZGMUFcdTRGN0ZcdTRFMDBcdTRGNERcdTUzQ0JcdTY1QjlcdTVCNjZcdTgwMDVcdTZDMzhcdTRFNDVcdTgzQjdcdTVGOTcgKzEvKzFcdTMwMDInLFxuICAgIGtpbmQ6ICdhY3RpdmUnLFxuICAgIGNvc3Q6IDEsXG4gICAgbmVlZHNUYXJnZXQ6IHRydWUsXG4gICAgY29sb3I6ICcjRjU5RTBCJyxcbiAgICBzdmdNb3RpZjogJ21lbnRvcl9hcmNoaW1lZGVzJyxcbiAgfSxcbiAgaHlwYXRpYToge1xuICAgIGlkOiAnaHlwYXRpYScsXG4gICAgbmFtZTogJ0h5cGF0aWEnLFxuICAgIG5hbWVaaDogJ1x1NUUwQ1x1NUUxNVx1ODQ4Mlx1NEU5QScsXG4gICAgdGl0bGU6ICdBc3Ryb25vbWVyIG9mIEFsZXhhbmRyaWEnLFxuICAgIHRpdGxlWmg6ICdcdTRFOUFcdTUzODZcdTVDNzFcdTU5MjdcdTY2MUZcdThDNjFcdTVCQjYnLFxuICAgIHNraWxsTmFtZTogJ0FsZXhhbmRyaWFuIEluc2lnaHQnLFxuICAgIHNraWxsTmFtZVpoOiAnXHU0RTlBXHU1Mzg2XHU1QzcxXHU1OTI3XHU0RTRCXHU3NzNDJyxcbiAgICBza2lsbERlc2M6ICdBY3RpdmUgKDAgQ29tcHV0ZSwgMS9yb3VuZCk6IFJlZnJlc2ggdGhlIFRhdmVybiBTaG9wIGZvciBmcmVlLicsXG4gICAgc2tpbGxEZXNjWmg6ICdcdTRFM0JcdTUyQThcdUZGMDgwIFx1N0I5N1x1NTI5Qlx1RkYwQ1x1NkJDRlx1NTZERVx1NTQwOFx1OTY1MCAxIFx1NkIyMVx1RkYwOVx1RkYxQVx1NTE0RFx1OEQzOVx1NTIzN1x1NjVCMFx1NEUwMFx1NkIyMVx1OTE1Mlx1OTk4Nlx1OEQyN1x1NjdCNlx1MzAwMicsXG4gICAga2luZDogJ2FjdGl2ZScsXG4gICAgY29zdDogMCxcbiAgICBuZWVkc1RhcmdldDogZmFsc2UsXG4gICAgY29sb3I6ICcjQTg1NUY3JyxcbiAgICBzdmdNb3RpZjogJ21lbnRvcl9oeXBhdGlhJyxcbiAgfSxcbiAgYWRhX2xvdmVsYWNlOiB7XG4gICAgaWQ6ICdhZGFfbG92ZWxhY2UnLFxuICAgIG5hbWU6ICdBZGEgTG92ZWxhY2UnLFxuICAgIG5hbWVaaDogJ1x1NTdDM1x1OEZCRVx1MDBCN1x1NkQxQlx1NTkyQlx1ODNCMVx1NjVBRicsXG4gICAgdGl0bGU6ICdGaXJzdCBBbGdvcml0aG0gQXJjaGl0ZWN0JyxcbiAgICB0aXRsZVpoOiAnXHU3Qjk3XHU2Q0Q1XHU1MTQ4XHU5QTcxJyxcbiAgICBza2lsbE5hbWU6ICdBbmFseXRpY2FsIEVuZ2luZScsXG4gICAgc2tpbGxOYW1lWmg6ICdcdTUyMDZcdTY3OTBcdTY3M0EnLFxuICAgIHNraWxsRGVzYzogJ1Bhc3NpdmU6IFN0YXJ0IGV2ZXJ5IHJvdW5kIHdpdGggKzEgZXh0cmEgQ29tcHV0ZS4nLFxuICAgIHNraWxsRGVzY1poOiAnXHU4OEFCXHU1MkE4XHVGRjFBXHU2QkNGXHU1NkRFXHU1NDA4XHU1RjAwXHU1OUNCXHU2NUY2XHU5ODlEXHU1OTE2XHU4M0I3XHU1Rjk3ICsxIFx1N0I5N1x1NTI5Qlx1MzAwMicsXG4gICAga2luZDogJ3Bhc3NpdmUnLFxuICAgIGNvc3Q6IDAsXG4gICAgbmVlZHNUYXJnZXQ6IGZhbHNlLFxuICAgIGNvbG9yOiAnIzM4QkRGOCcsXG4gICAgc3ZnTW90aWY6ICdtZW50b3JfYWRhJyxcbiAgfSxcbiAgaWJuX2FsX2hheXRoYW06IHtcbiAgICBpZDogJ2libl9hbF9oYXl0aGFtJyxcbiAgICBuYW1lOiAnSWJuIGFsLUhheXRoYW0nLFxuICAgIG5hbWVaaDogJ1x1NkQ3N1x1NEVDMFx1NjcyOCcsXG4gICAgdGl0bGU6ICdNYXN0ZXIgb2YgT3B0aWNzJyxcbiAgICB0aXRsZVpoOiAnXHU1MTQ5XHU1QjY2XHU1OTI3XHU1RTA4JyxcbiAgICBza2lsbE5hbWU6ICdPcHRpY3MnLFxuICAgIHNraWxsTmFtZVpoOiAnXHU1MTQ5XHU1QjY2XHU2Mjk4XHU1QzA0JyxcbiAgICBza2lsbERlc2M6ICdBY3RpdmUgKDIgQ29tcHV0ZSwgMS9yb3VuZCk6IEdpdmUgYSBmcmllbmRseSBzY2hvbGFyIEFic29sdXRlIChEaXZpbmUgU2hpZWxkKSBmb3IgdGhlIG5leHQgY29tYmF0LicsXG4gICAgc2tpbGxEZXNjWmg6ICdcdTRFM0JcdTUyQThcdUZGMDgyIFx1N0I5N1x1NTI5Qlx1RkYwQ1x1NkJDRlx1NTZERVx1NTQwOFx1OTY1MCAxIFx1NkIyMVx1RkYwOVx1RkYxQVx1NEY3Rlx1NEUwMFx1NEY0RFx1NTNDQlx1NjVCOVx1NUI2Nlx1ODAwNVx1NTcyOFx1NEUwQlx1NTczQVx1OEJCQVx1NjIxOFx1NEUyRFx1ODNCN1x1NUY5N1x1N0VERFx1NUJGOVx1NTAzQ1x1NjJBNFx1NzZGRVx1RkYwOFx1NTcyM1x1NzZGRVx1RkYwOVx1MzAwMicsXG4gICAga2luZDogJ2FjdGl2ZScsXG4gICAgY29zdDogMixcbiAgICBuZWVkc1RhcmdldDogdHJ1ZSxcbiAgICBjb2xvcjogJyMxMEI5ODEnLFxuICAgIHN2Z01vdGlmOiAnbWVudG9yX2hheXRoYW0nLFxuICB9LFxuICB6aHVfY2hvbmd6aGk6IHtcbiAgICBpZDogJ3podV9jaG9uZ3poaScsXG4gICAgbmFtZTogJ1podSBDaG9uZ3poaScsXG4gICAgbmFtZVpoOiAnXHU3OTU2XHU1MUIyXHU0RTRCJyxcbiAgICB0aXRsZTogJ1NhZ2Ugb2YgUGkgJiBDYWxlbmRhcnMnLFxuICAgIHRpdGxlWmg6ICdcdTU3MDZcdTU0NjhcdTczODdcdTVCOTdcdTVFMDgnLFxuICAgIHNraWxsTmFtZTogJ0luZmluaXRlIFByZWNpc2lvbicsXG4gICAgc2tpbGxOYW1lWmg6ICdcdTdGMDBcdTY3MkZcdTdDQkVcdTc4MTQnLFxuICAgIHNraWxsRGVzYzogJ1Bhc3NpdmU6IFVwZ3JhZGluZyB0aGUgVGF2ZXJuIFRpZXIgY29zdHMgMSBsZXNzIENvbXB1dGUuJyxcbiAgICBza2lsbERlc2NaaDogJ1x1ODhBQlx1NTJBOFx1RkYxQVx1NTM0N1x1N0VBN1x1OTE1Mlx1OTk4Nlx1NUI2Nlx1NjcyRlx1N0I0OVx1N0VBN1x1NjI0MFx1OTcwMFx1N0I5N1x1NTI5Qlx1NTFDRlx1NUMxMSAxIFx1NzBCOVx1MzAwMicsXG4gICAga2luZDogJ3Bhc3NpdmUnLFxuICAgIGNvc3Q6IDAsXG4gICAgbmVlZHNUYXJnZXQ6IGZhbHNlLFxuICAgIGNvbG9yOiAnI0VGNDQ0NCcsXG4gICAgc3ZnTW90aWY6ICdtZW50b3Jfemh1JyxcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBBTExfTUVOVE9SX0lEUzogTWVudG9ySWRbXSA9IE9iamVjdC5rZXlzKE1FTlRPUl9ERUZTKSBhcyBNZW50b3JJZFtdO1xuIiwgImltcG9ydCB0eXBlIHsgQmFudGVyRXZlbnQsIEZhY3Rpb24sIEtleXdvcmQsIExhbmcgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBGQUNUSU9OX0xBQkVMUzogUmVjb3JkPEZhY3Rpb24sIFJlY29yZDxMYW5nLCBzdHJpbmc+PiA9IHtcbiAgTWF0aGVtYXRpY3M6IHsgZW46ICdNYXRoZW1hdGljcycsIHpoOiAnXHU2NTcwXHU1QjY2JyB9LFxuICBDaGVtaXN0cnk6IHsgZW46ICdDaGVtaXN0cnknLCB6aDogJ1x1NTMxNlx1NUI2NicgfSxcbiAgQmlvbG9neTogeyBlbjogJ0Jpb2xvZ3knLCB6aDogJ1x1NzUxRlx1NzI2OScgfSxcbiAgRWNvbm9taWNzOiB7IGVuOiAnRWNvbm9taWNzJywgemg6ICdcdTdFQ0ZcdTZENEVcdTVCNjYnIH0sXG4gIFBoeXNpY3M6IHsgZW46ICdQaHlzaWNzJywgemg6ICdcdTcyNjlcdTc0MDYnIH0sXG4gIFBoaWxvc29waHk6IHsgZW46ICdQaGlsb3NvcGh5Jywgemg6ICdcdTU0RjJcdTVCNjYnIH0sXG59O1xuXG5leHBvcnQgaW50ZXJmYWNlIEtleXdvcmRNZXRhIHtcbiAgc3ltYm9sOiBzdHJpbmc7XG4gIGNvbG9yOiBzdHJpbmc7XG4gIG5hbWU6IFJlY29yZDxMYW5nLCBzdHJpbmc+O1xuICBkZXNjOiBSZWNvcmQ8TGFuZywgc3RyaW5nPjtcbn1cblxuZXhwb3J0IGNvbnN0IEtFWVdPUkRfTUVUQTogUmVjb3JkPEtleXdvcmQsIEtleXdvcmRNZXRhPiA9IHtcbiAgYWJzb2x1dGU6IHtcbiAgICBzeW1ib2w6ICd8eHwnLFxuICAgIGNvbG9yOiAnIzM4QkRGOCcsXG4gICAgbmFtZTogeyBlbjogJ0Fic29sdXRlJywgemg6ICdcdTdFRERcdTVCRjlcdTUwM0NcdTYyQTRcdTc2RkUnIH0sXG4gICAgZGVzYzoge1xuICAgICAgZW46ICdOZWdhdGVzIHRoZSBmaXJzdCBpbnN0YW5jZSBvZiBkYW1hZ2UgdGFrZW4sIHRoZW4gYnJlYWtzLicsXG4gICAgICB6aDogJ1x1NjJCNVx1NkQ4OFx1OTk5Nlx1NkIyMVx1NTNEN1x1NTIzMFx1NzY4NFx1NEYyNFx1NUJCM1x1RkYwQ1x1OTY4Rlx1NTQwRVx1NjJBNFx1NzZGRVx1NzgzNFx1Nzg4RVx1MzAwMicsXG4gICAgfSxcbiAgfSxcbiAgYW5uaWhpbGF0b3I6IHtcbiAgICBzeW1ib2w6ICdcdTAwRDcwJyxcbiAgICBjb2xvcjogJyMzNEQzOTknLFxuICAgIG5hbWU6IHsgZW46ICdBbm5paGlsYXRvcicsIHpoOiAnXHU2RTZFXHU3MDZEXHU3Qjk3XHU3QjI2JyB9LFxuICAgIGRlc2M6IHtcbiAgICAgIGVuOiAnQW55IGRhbWFnZSA+IDAgZGVhbHQgdG8gYSBtaW5pb24gZGVzdHJveXMgaXQgaW5zdGFudGx5LicsXG4gICAgICB6aDogJ1x1NUJGOVx1OTY4Rlx1NEVDRVx1OTAyMFx1NjIxMFx1NTkyN1x1NEU4RSAwIFx1NzY4NFx1NEYyNFx1NUJCM1x1NjVGNlx1NzZGNFx1NjNBNVx1NUMwNlx1NTE3Nlx1NkQ4OFx1NzA2RFx1MzAwMicsXG4gICAgfSxcbiAgfSxcbiAgc2Vjb25kX2Rlcml2YXRpdmU6IHtcbiAgICBzeW1ib2w6IFwiZicnXCIsXG4gICAgY29sb3I6ICcjQzA4NEZDJyxcbiAgICBuYW1lOiB7IGVuOiAnMm5kIERlcml2YXRpdmUnLCB6aDogJ1x1NEU4Q1x1OTYzNlx1NUJGQ1x1NjU3MCcgfSxcbiAgICBkZXNjOiB7XG4gICAgICBlbjogJ0F0dGFja3MgdHdpY2UgcGVyIHR1cm4gaWYgaXQgc3Vydml2ZXMgdGhlIGZpcnN0IHN0cmlrZS4nLFxuICAgICAgemg6ICdcdTgyRTVcdTk5OTZcdTZCMjFcdTY1M0JcdTUxRkJcdTU0MEVcdTVCNThcdTZEM0JcdUZGMENcdTY3MkNcdThGNkVcdTUzRUZcdTUxOERcdTY1M0JcdTUxRkJcdTRFMDBcdTZCMjFcdTMwMDInLFxuICAgIH0sXG4gIH0sXG4gIGF0dHJhY3Rvcjoge1xuICAgIHN5bWJvbDogJ1x1MjVDRScsXG4gICAgY29sb3I6ICcjRkJCRjI0JyxcbiAgICBuYW1lOiB7IGVuOiAnQXR0cmFjdG9yJywgemg6ICdcdTU0MzhcdTVGMTVcdTVCNTAnIH0sXG4gICAgZGVzYzoge1xuICAgICAgZW46ICdFbmVtaWVzIG11c3QgdGFyZ2V0IHVuaXRzIHdpdGggQXR0cmFjdG9yIGZpcnN0LicsXG4gICAgICB6aDogJ1x1NjU0Q1x1NjVCOVx1NTM1NVx1NEY0RFx1NUZDNVx1OTg3Qlx1NEYxOFx1NTE0OFx1NjUzQlx1NTFGQlx1NTE3N1x1NjcwOVx1NTQzOFx1NUYxNVx1NUI1MFx1NzY4NFx1NzZFRVx1NjgwN1x1MzAwMicsXG4gICAgfSxcbiAgfSxcbiAgcmVjdXJzaW9uOiB7XG4gICAgc3ltYm9sOiAnXHUyMUJCJyxcbiAgICBjb2xvcjogJyNGNTlFMEInLFxuICAgIG5hbWU6IHsgZW46ICdSZWN1cnNpb24nLCB6aDogJ1x1OTAxMlx1NUY1Mlx1NTkwRFx1NzUxRicgfSxcbiAgICBkZXNjOiB7XG4gICAgICBlbjogJ0ZpcnN0IHRpbWUgdGhpcyBkaWVzIGluIGNvbWJhdCwgcmVzdW1tb24gaXQgd2l0aCAxIEhQICh3aXRob3V0IFJlY3Vyc2lvbikuJyxcbiAgICAgIHpoOiAnXHU2MjE4XHU2NTk3XHU0RTJEXHU5OTk2XHU2QjIxXHU5NjM1XHU0RUExXHU2NUY2XHU0RUU1IDEgXHU3MEI5XHU3NTFGXHU1NDdEXHU1MDNDXHU1OTBEXHU2RDNCXHVGRjA4XHU1OTMxXHU1M0JCXHU5MDEyXHU1RjUyXHU1OTBEXHU3NTFGXHVGRjA5XHUzMDAyJyxcbiAgICB9LFxuICB9LFxuICBjb252b2x1dGlvbjoge1xuICAgIHN5bWJvbDogJ1x1MjIxNycsXG4gICAgY29sb3I6ICcjQTg1NUY3JyxcbiAgICBuYW1lOiB7IGVuOiAnQ29udm9sdXRpb24nLCB6aDogJ1x1NTM3N1x1NzlFRlx1OTg3QVx1NTI4OCcgfSxcbiAgICBkZXNjOiB7XG4gICAgICBlbjogJ0RlYWxzIGZ1bGwgYXR0YWNrIGRhbWFnZSB0byB0YXJnZXQgQU5EIGl0cyBpbW1lZGlhdGUgbGVmdC9yaWdodCBuZWlnaGJvcnMuJyxcbiAgICAgIHpoOiAnXHU1NDBDXHU2NUY2XHU1QkY5XHU3NkVFXHU2ODA3XHU1M0NBXHU1MTc2XHU1REU2XHU1M0YzXHU3NkY4XHU5MEJCXHU1MzU1XHU0RjREXHU5MDIwXHU2MjEwXHU1MTY4XHU5ODlEXHU2NTNCXHU1MUZCXHU0RjI0XHU1QkIzXHUzMDAyJyxcbiAgICB9LFxuICB9LFxuICBiYXR0bGVjcnk6IHtcbiAgICBzeW1ib2w6ICdcdTI2QTEnLFxuICAgIGNvbG9yOiAnI0ZBQ0MxNScsXG4gICAgbmFtZTogeyBlbjogJ0JhdHRsZWNyeScsIHpoOiAnXHU2MjE4XHU1NDNDJyB9LFxuICAgIGRlc2M6IHtcbiAgICAgIGVuOiAnVHJpZ2dlcnMgd2hlbiBwbGF5ZWQgZnJvbSBoYW5kIG9udG8gdGhlIGJvYXJkLicsXG4gICAgICB6aDogJ1x1NEVDRVx1NjI0Qlx1NzI0Q1x1N0Y2RVx1NTE2NVx1NjIxOFx1NTczQVx1NjVGNlx1N0FDQlx1NTM3M1x1ODlFNlx1NTNEMVx1MzAwMicsXG4gICAgfSxcbiAgfSxcbiAgZGVhdGhyYXR0bGU6IHtcbiAgICBzeW1ib2w6ICdcdUQ4M0RcdURDODAnLFxuICAgIGNvbG9yOiAnIzk0QTNCOCcsXG4gICAgbmFtZTogeyBlbjogJ0RlYXRocmF0dGxlJywgemg6ICdcdTRFQTFcdThCRUQnIH0sXG4gICAgZGVzYzoge1xuICAgICAgZW46ICdUcmlnZ2VycyB3aGVuIHRoaXMgdW5pdCBkaWVzIGR1cmluZyBjb21iYXQuJyxcbiAgICAgIHpoOiAnXHU1NzI4XHU2MjE4XHU2NTk3XHU0RTJEXHU5NjM1XHU0RUExXHU2NUY2XHU4OUU2XHU1M0QxXHU2NTQ4XHU2NzlDXHUzMDAyJyxcbiAgICB9LFxuICB9LFxufTtcblxuZXhwb3J0IGNvbnN0IFVJX1RFWFQ6IFJlY29yZDxzdHJpbmcsIFJlY29yZDxMYW5nLCBzdHJpbmc+PiA9IHtcbiAgdGl0bGVNYWluOiB7IGVuOiAnVGF2ZXJuIG9mIFRydXRocycsIHpoOiAnXHU3NzFGXHU3NDA2XHU5MTUyXHU5OTg2JyB9LFxuICB0aXRsZVN1Yjoge1xuICAgIGVuOiAnQW4gQWNhZGVtaWMgQXV0by1CYXR0bGVyIG9mIE1pbmRzLCBUaGVvcmVtcyAmIE9wZXJhdG9ycycsXG4gICAgemg6ICdcdTdGQTRcdTY2MUZcdTk1RUFcdTgwMDBcdTc2ODRcdTc5RDFcdTVCNjZcdTU0RjJcdTVCNjZcdTgxRUFcdThENzBcdTY4Q0IgXHUwMEI3IFx1NUI5QVx1NzQwNlx1NEUwOVx1OEZERVx1NEUwRVx1N0I5N1x1N0IyNlx1NTM1QVx1NUYwOCcsXG4gIH0sXG4gIHN0YXJ0QnRuOiB7IGVuOiAnRW50ZXIgdGhlIFRhdmVybicsIHpoOiAnXHU2M0E4XHU1RjAwXHU5MTUyXHU5OTg2XHU1OTI3XHU5NUU4IFx1MDBCNyBTdGFydCcgfSxcbiAgcGxheUFnYWluQnRuOiB7IGVuOiAnTmV3IFN5bXBvc2l1bScsIHpoOiAnXHU1MThEXHU1RjAwXHU0RTAwXHU1QzQwXHU3ODE0XHU4QkE4XHU0RjFBJyB9LFxuICByb3VuZDogeyBlbjogJ1JvdW5kJywgemg6ICdcdTU2REVcdTU0MDgnIH0sXG4gIHRpZXI6IHsgZW46ICdUaWVyJywgemg6ICdcdTVCNjZcdTY3MkZcdTdCNDlcdTdFQTcnIH0sXG4gIGNvbXB1dGU6IHsgZW46ICdDb21wdXRlJywgemg6ICdcdTdCOTdcdTUyOUInIH0sXG4gIHJlcHV0YXRpb246IHsgZW46ICdSZXB1dGF0aW9uJywgemg6ICdcdTVCNjZcdTY3MkZcdTU4RjBcdTY3MUInIH0sXG4gIHlvdTogeyBlbjogJ1lvdScsIHpoOiAnXHU0RjYwXHU3Njg0XHU1RTJEXHU0RjREJyB9LFxuICByaXZhbDogeyBlbjogJ1BlZXIgUmV2aWV3ZXInLCB6aDogJ1x1NUJBMVx1N0EzRlx1NEVCQSBBSScgfSxcbiAgc2hvcExhYmVsOiB7IGVuOiAnVGF2ZXJuIERyYWZ0IChCdXk6IDMpJywgemg6ICdcdTkxNTJcdTk5ODZcdTYyREJcdTUyREZcdTUzM0FcdUZGMDhcdThEMkRcdTRFNzBcdUZGMUEzIFx1N0I5N1x1NTI5Qlx1RkYwOScgfSxcbiAgZW5lbXlCb2FyZExhYmVsOiB7IGVuOiAnT3Bwb25lbnQgVGhlc2lzIEJvYXJkJywgemg6ICdcdTVCRjlcdTYyNEJcdTk2MzVcdTVCQjknIH0sXG4gIHBsYXllckJvYXJkTGFiZWw6IHtcbiAgICBlbjogJ1lvdXIgVGhlc2lzIEJvYXJkIChEcmFnIHRvIFJlb3JkZXIpJyxcbiAgICB6aDogJ1x1NEY2MFx1NzY4NFx1NjIxOFx1NTczQVx1RkYwOFx1NjcwMFx1NTkxQSA2IFx1NEVCQVx1RkYwQ1x1NzZGNFx1NjNBNVx1NjJENlx1NjJGRFx1OEMwM1x1NjU3NFx1N0FEOVx1NEY0RFx1RkYwOScsXG4gIH0sXG4gIGhhbmRMYWJlbDogeyBlbjogJ01hbnVzY3JpcHQgSGFuZCcsIHpoOiAnXHU2MjRCXHU3MjRDXHU1MzNBJyB9LFxuICByZXJvbGw6IHsgZW46ICdSZXJvbGwgKDEpJywgemg6ICdcdTUyMzdcdTY1QjAgKDEpJyB9LFxuICBmcmVlemU6IHsgZW46ICdGcmVlemUgKDApJywgemg6ICdcdTUxQkJcdTdFRDMgKDApJyB9LFxuICB1bmZyZWV6ZTogeyBlbjogJ1VuZnJlZXplJywgemg6ICdcdTg5RTNcdTUxQkInIH0sXG4gIHVwZ3JhZGU6IHsgZW46ICdVcGdyYWRlJywgemg6ICdcdTUzNDdcdTdFQTdcdTkxNTJcdTk5ODYnIH0sXG4gIG1heFRpZXI6IHsgZW46ICdNYXggVGllcicsIHpoOiAnXHU1REYyXHU2RUUxXHU3RUE3JyB9LFxuICBmaWdodDogeyBlbjogJ0RlYmF0ZSEnLCB6aDogJ1x1NUYwMFx1NTlDQlx1OEJCQVx1NjIxOFx1RkYwMScgfSxcbiAgaW5Db21iYXQ6IHsgZW46ICdEZWJhdGluZy4uLicsIHpoOiAnXHU2RkMwXHU4RkE5XHU0RTJELi4uJyB9LFxuICBzZWxsWm9uZTogeyBlbjogJ1NlbGwgKCsxKScsIHpoOiAnXHU1MUZBXHU1NTJFICgrMSBcdTdCOTdcdTUyOUIpJyB9LFxuICBzZWxsU2VsZWN0ZWQ6IHsgZW46ICdTZWxsICgrMSknLCB6aDogJ1x1NTFGQVx1NTUyRVx1OTAwOVx1NEUyRCAoKzEpJyB9LFxuICBtb3ZlTGVmdDogeyBlbjogJ1x1MjE5MCBNb3ZlJywgemg6ICdcdTIxOTAgXHU1REU2XHU3OUZCJyB9LFxuICBtb3ZlUmlnaHQ6IHsgZW46ICdNb3ZlIFx1MjE5MicsIHpoOiAnXHU1M0YzXHU3OUZCIFx1MjE5MicgfSxcbiAgcGxheVNlbGVjdGVkOiB7IGVuOiAnRGVwbG95Jywgemg6ICdcdTRFMEFcdTU3M0EnIH0sXG4gIGNhbmNlbFNlbGVjdDogeyBlbjogJ0NhbmNlbCcsIHpoOiAnXHU1M0Q2XHU2RDg4JyB9LFxuICBnb2xkZW5UYWc6IHsgZW46ICdHT0xERU4nLCB6aDogJ1x1OTFEMVx1ODI3Mlx1NUI5QVx1NzQwNicgfSxcbiAgc3BlbGxUYWc6IHsgZW46ICdPUEVSQVRPUiBcdTAwQjcgMCcsIHpoOiAnXHU3Qjk3XHU3QjI2IFx1MDBCNyAwIFx1OEQzOScgfSxcbiAgZGlzY292ZXJ5TWluaW9uVGl0bGU6IHtcbiAgICBlbjogJ1N0ZXAgMS8yIFx1MDBCNyBEaXNjb3ZlciBhIEhpZ2hlci1UaWVyIFNjaG9sYXIhJyxcbiAgICB6aDogJ1x1NkI2NVx1OUFBNCAxLzIgXHUwMEI3IFx1NTNEMVx1NzNCMFx1NEUwMFx1NEY0RFx1OUFEOFx1OTYzNlx1NUI2Nlx1ODAwNVx1RkYwMScsXG4gIH0sXG4gIGRpc2NvdmVyeU1pbmlvblN1Yjoge1xuICAgIGVuOiAnR29sZGVuIFRoZW9yZW0gYm9udXMhIFBpY2sgMSBvZiAzIGhpZ2hlci10aWVyIHNjaG9sYXJzIHRvIGFkZCB0byB5b3VyIGhhbmQuJyxcbiAgICB6aDogJ1x1OTFEMVx1ODI3Mlx1NEUwOVx1OEZERVx1NTk1Nlx1NTJCMVx1RkYwMVx1NEVDRVx1NEVFNVx1NEUwQiAzIFx1NEY0RFx1NjZGNFx1OUFEOFx1OTYzNlx1NUI2Nlx1ODAwNVx1NEUyRFx1NEVGQlx1OTAwOSAxIFx1NEY0RFx1NTJBMFx1NTE2NVx1NjI0Qlx1NzI0Q1x1RkYwQ1x1NTJBOVx1NEY2MFx1Njc4NFx1N0I1MVx1NUYzQVx1NTI5QiBDb21ib1x1MzAwMicsXG4gIH0sXG4gIGRpc2NvdmVyeVRpdGxlOiB7XG4gICAgZW46ICdTdGVwIDIvMiBcdTAwQjcgRGlzY292ZXIgYW4gT3BlcmF0b3IgU3BlbGwnLFxuICAgIHpoOiAnXHU2QjY1XHU5QUE0IDIvMiBcdTAwQjcgXHU1M0QxXHU3M0IwXHU0RTAwXHU1RjIwXHU3Qjk3XHU3QjI2XHU2Q0Q1XHU2NzJGJyxcbiAgfSxcbiAgZGlzY292ZXJ5U3ViOiB7XG4gICAgZW46ICdDaG9vc2UgMSBvZiAzIHplcm8tY29zdCBPcGVyYXRvciBTcGVsbHMgdG8gYWRkIHRvIHlvdXIgaGFuZCwgdGhlbiBjYXN0IGl0IG9uIGFueSBmcmllbmRseSBzY2hvbGFyLicsXG4gICAgemg6ICdcdTRFQ0VcdTRFRTVcdTRFMEIgMyBcdTVGMjAgMCBcdThEMzlcdTdCOTdcdTdCMjZcdTRFMkRcdTkwMDlcdTYyRTkgMSBcdTVGMjBcdTUyQTBcdTUxNjVcdTYyNEJcdTcyNENcdUZGMENcdTYyRDZcdTY1M0VcdTYyMTZcdTcwQjlcdTUxRkJcdTY1QkRcdTUyQTBcdTUyMzBcdTUzQ0JcdTY1QjlcdTVCNjZcdTgwMDVcdThFQUJcdTRFMEFcdTZDMzhcdTRFNDVcdTc1MUZcdTY1NDhcdTMwMDInLFxuICB9LFxuICBtYW5hZ2VyTmFtZTogeyBlbjogJ1RhdmVybiBNYW5hZ2VyJywgemg6ICdcdTkxNTJcdTk5ODZcdTdFQ0ZcdTc0MDYgXHUwMEI3IFx1ODNCMVx1NUUwMycgfSxcbiAgZ3VpZGVCdG46IHsgZW46ICdcdUQ4M0RcdURDRDYgR3VpZGUnLCB6aDogJ1x1RDgzRFx1RENENiBcdThCRjRcdTY2MEVcdTRFNjYnIH0sXG4gIGd1aWRlVGl0bGU6IHsgZW46ICdUYXZlcm4gb2YgVHJ1dGhzIFx1MDBCNyBVc2VyIE1hbnVhbCAmIFN0cmF0ZWd5Jywgemg6ICdcdTc3MUZcdTc0MDZcdTkxNTJcdTk5ODYgXHUwMEI3IFx1NEY3Rlx1NzUyOFx1OEJGNFx1NjYwRVx1NEU2Nlx1NEUwRVx1OEZEQlx1OTYzNlx1NjUzQlx1NzU2NScgfSxcbiAgZ3VpZGVUYWJCYXNpY3M6IHsgZW46ICdDb3JlIExvb3AnLCB6aDogJ1x1NTdGQVx1Nzg0MFx1NzNBOVx1NkNENScgfSxcbiAgZ3VpZGVUYWJTdHJhdGVneTogeyBlbjogJ1RpZXJzICYgTWVudG9ycycsIHpoOiAnXHU3QjQ5XHU3RUE3XHU0RTBFXHU1QkZDXHU1RTA4JyB9LFxuICBndWlkZVRhYkNvbWJvczogeyBlbjogJ1RyaXBsZXMgJiBDb21ib3MnLCB6aDogJ1x1NEUwOVx1OEZERVx1NEUwRSBDb21ibycgfSxcbiAgZ3VpZGVUYWJGZWF0dXJlczogeyBlbjogJ1Rvb2xzICYgVUknLCB6aDogJ1x1NTI5Rlx1ODBGRFx1NEUwRVx1OEJCRVx1N0Y2RScgfSxcbiAgZ3VpZGVUYWJLZXl3b3JkczogeyBlbjogJ0tleXdvcmRzJywgemg6ICdcdTUxNzNcdTk1MkVcdThCQ0RcdTU2RkVcdTkyNzQnIH0sXG4gIGNsb3NlQnRuOiB7IGVuOiAnQ2xvc2UnLCB6aDogJ1x1NTE3M1x1OTVFRCcgfSxcbiAgbXVzaWNPbjogeyBlbjogJ1x1RDgzQ1x1REZCNSBNdXNpYycsIHpoOiAnXHVEODNDXHVERkI1IFx1ODBDQ1x1NjY2Rlx1OTdGM1x1NEU1MCcgfSxcbiAgbXVzaWNPZmY6IHsgZW46ICdcdUQ4M0RcdUREMDcgTXVzaWMnLCB6aDogJ1x1RDgzRFx1REQwNyBcdTgwQ0NcdTY2NkZcdTk3RjNcdTRFNTAnIH0sXG4gIHZvaWNlT246IHsgZW46ICdcdUQ4M0RcdURERTMgVm9pY2UnLCB6aDogJ1x1RDgzRFx1RERFMyBcdTkxNTJcdTRGRERcdThCRURcdTk3RjMnIH0sXG4gIHZvaWNlT2ZmOiB7IGVuOiAnXHVEODNEXHVERDA3IFZvaWNlJywgemg6ICdcdUQ4M0RcdUREMDcgXHU5MTUyXHU0RkREXHU4QkVEXHU5N0YzJyB9LFxuICBtdXNpY0hpbnRPbjogeyBlbjogJ011dGUgVGF2ZXJuIE11c2ljJywgemg6ICdcdTk3NTlcdTk3RjNcdTgwQ0NcdTY2NkZcdTk3RjNcdTRFNTAnIH0sXG4gIG11c2ljSGludE9mZjogeyBlbjogJ1VubXV0ZSBUYXZlcm4gTXVzaWMnLCB6aDogJ1x1NUYwMFx1NTQyRlx1ODBDQ1x1NjY2Rlx1OTdGM1x1NEU1MCcgfSxcbiAgdm9pY2VIaW50T246IHsgZW46ICdNdXRlIEJhcnRlbmRlciBWb2ljZScsIHpoOiAnXHU5NzU5XHU5N0YzXHU5MTUyXHU0RkREXHU4QkVEXHU5N0YzJyB9LFxuICB2b2ljZUhpbnRPZmY6IHsgZW46ICdVbm11dGUgQmFydGVuZGVyIFZvaWNlJywgemg6ICdcdTVGMDBcdTU0MkZcdTkxNTJcdTRGRERcdThCRURcdTk3RjMnIH0sXG4gIG1lbnRvclNlbGVjdFRpdGxlOiB7IGVuOiAnQ2hvb3NlIFlvdXIgQWNhZGVtaWMgTWVudG9yJywgemg6ICdcdTkwMDlcdTYyRTlcdTRGNjBcdTc2ODRcdTVCNjZcdTY3MkZcdTVCRkNcdTVFMDgnIH0sXG4gIG1lbnRvclNlbGVjdFN1Yjoge1xuICAgIGVuOiAnUGljayAxIG9mIDMgbGVnZW5kYXJ5IHRoaW5rZXJzIHRvIGd1aWRlIHlvdXIgc3ltcG9zaXVtIHdpdGggYSB1bmlxdWUgQWN0aXZlIG9yIFBhc3NpdmUgc2tpbGwuJyxcbiAgICB6aDogJ1x1NEVDRVx1NEVFNVx1NEUwQiAzIFx1NEY0RFx1NTE0OFx1OEQyNFx1NEUyRFx1OTAwOVx1NjJFOSAxIFx1NEY0RFx1NEY1Q1x1NEUzQVx1NjcyQ1x1NUM0MFx1NUJGQ1x1NUUwOFx1RkYwQ1x1NjQzQVx1NUUyNlx1NEUxM1x1NUM1RVx1NEUzQlx1NTJBOFx1NjIxNlx1ODhBQlx1NTJBOFx1NjI4MFx1ODBGRFx1NTFGQVx1NjIxOFx1MzAwMicsXG4gIH0sXG4gIG1lbnRvckFjdGl2ZVRhZzogeyBlbjogJ0FDVElWRScsIHpoOiAnXHU0RTNCXHU1MkE4XHU2MjgwXHU4MEZEJyB9LFxuICBtZW50b3JQYXNzaXZlVGFnOiB7IGVuOiAnUEFTU0lWRScsIHpoOiAnXHU4OEFCXHU1MkE4XHU1MTQ5XHU3M0FGJyB9LFxuICBtZW50b3JVc2VkOiB7IGVuOiAnVXNlZCcsIHpoOiAnXHU1REYyXHU0RjdGXHU3NTI4JyB9LFxuICBtZW50b3JGcmVlOiB7IGVuOiAnRnJlZScsIHpoOiAnXHU1MTREXHU4RDM5JyB9LFxuICBtZW50b3JUYXJnZXRIaW50OiB7XG4gICAgZW46ICdUYXAgYSBmcmllbmRseSBzY2hvbGFyIHRvIGNhc3QgTWVudG9yIFNraWxsIScsXG4gICAgemg6ICdcdTcwQjlcdTUxRkJcdTRFRkJcdTYxMEZcdTUzQ0JcdTY1QjlcdTVCNjZcdTgwMDVcdTkxQ0FcdTY1M0VcdTVCRkNcdTVFMDhcdTYyODBcdTgwRkRcdUZGMDEnLFxuICB9LFxuICBtZW50b3JOb1RhcmdldHM6IHtcbiAgICBlbjogJ0RlcGxveSBhIGZyaWVuZGx5IHNjaG9sYXIgZmlyc3QhJyxcbiAgICB6aDogJ1x1OEJGN1x1NTE0OFx1NEUwQVx1NTczQVx1ODFGM1x1NUMxMVx1NEUwMFx1NEY0RFx1NTNDQlx1NjVCOVx1NUI2Nlx1ODAwNVx1RkYwMScsXG4gIH0sXG4gIG1lbnRvclRlbXBTaGllbGQ6IHtcbiAgICBlbjogJ05leHQgQ29tYmF0IFNoaWVsZCcsXG4gICAgemg6ICdcdTRFMEJcdTYyMThcdTU3MjNcdTc2RkUnLFxuICB9LFxuICB0aGVtZV9jaGFsa2JvYXJkOiB7IGVuOiAnQ2hhbGtib2FyZCBTdHVkeScsIHpoOiAnXHU1OTBEXHU1M0U0XHU5RUQxXHU2NzdGJyB9LFxuICB0aGVtZV9vYnNlcnZhdG9yeTogeyBlbjogJ1N0YXJsaWdodCBPYnNlcnZhdG9yeScsIHpoOiAnXHU2NjFGXHU4QzYxXHU4OUMyXHU2NjFGXHU1M0YwJyB9LFxuICB0aGVtZV9hbGNoZW1pc3Rfb2FrOiB7IGVuOiBcIkFsY2hlbWlzdCdzIE9ha1wiLCB6aDogJ1x1NzBCQ1x1OTFEMVx1NkE2MVx1NjcyOFx1Njg0QycgfSxcbiAgdGhlbWVfYm90YW5pY2FsOiB7IGVuOiAnQm90YW5pY2FsIENvbnNlcnZhdG9yeScsIHpoOiAnXHU2OTBEXHU3MjY5XHU2RTI5XHU1QkE0XHU2ODRDJyB9LFxuICB0aGVtZVN3aXRjaEhpbnQ6IHsgZW46ICdTd2l0Y2ggVGFibGUgVGhlbWUnLCB6aDogJ1x1NTIwN1x1NjM2Mlx1OTE1Mlx1OTk4Nlx1Njg0Q1x1NUUwM1x1NEUzQlx1OTg5OCcgfSxcbiAgYmdNb2RlRGFyazogeyBlbjogJ1x1RDgzQ1x1REYxOSBEYXJrJywgemg6ICdcdUQ4M0NcdURGMTkgXHU2REYxXHU4MjcyJyB9LFxuICBiZ01vZGVCZWlnZTogeyBlbjogJ1x1MjYwMCBCZWlnZScsIHpoOiAnXHUyNjAwIFx1N0M3M1x1ODI3MicgfSxcbiAgYmdNb2RlU3dpdGNoSGludDogeyBlbjogJ1RvZ2dsZSBCYWNrZ3JvdW5kOiBXYXJtIEJlaWdlIC8gRGFyaycsIHpoOiAnXHU1MjA3XHU2MzYyXHU4MENDXHU2NjZGXHU4MjcyXHVGRjFBXHU3QzczXHU4MjcyIC8gXHU2REYxXHU4MjcyJyB9LFxuICBiZ01vZGVTd2l0Y2hlZERhcms6IHsgZW46ICdCYWNrZ3JvdW5kOiBEYXJrIE1vZGUnLCB6aDogJ1x1ODBDQ1x1NjY2Rlx1ODI3Mlx1RkYxQVx1NkRGMVx1ODI3Mlx1NkEyMVx1NUYwRicgfSxcbiAgYmdNb2RlU3dpdGNoZWRCZWlnZTogeyBlbjogJ0JhY2tncm91bmQ6IFdhcm0gQmVpZ2UnLCB6aDogJ1x1ODBDQ1x1NjY2Rlx1ODI3Mlx1RkYxQVx1NjY5Nlx1N0M3M1x1ODI3Mlx1NkEyMVx1NUYwRicgfSxcbiAgYmxvY2tlZFRleHQ6IHsgZW46ICdCcm9rZW4hJywgemg6ICdcdTYyQTRcdTc2RkVcdTc4MzRcdTc4OEUhJyB9LFxuICBsZXRoYWxUZXh0OiB7IGVuOiAnTGV0aGFsIScsIHpoOiAnXHU2RTZFXHU3MDZEXHU4MUY0XHU2QjdCIScgfSxcbiAgcmVib3JuVGV4dDogeyBlbjogJ1x1MjFCQiBSRUJPUk4nLCB6aDogJ1x1MjFCQiBcdTU5MERcdTc1MUYhJyB9LFxuICBjbGVhdmVCYW5uZXI6IHsgZW46ICdDb252b2x1dGlvbiBDbGVhdmUhJywgemg6ICdcdTUzNzdcdTc5RUZcdTk4N0FcdTUyODghJyB9LFxuICB2aWN0b3J5VGl0bGU6IHsgZW46ICdUZW51cmUgQWNoaWV2ZWQhJywgemg6ICdcdTc3MUZcdTc0MDZcdTY4NDJcdTUxQTAgXHUwMEI3IFx1ODBEQ1x1NTFGQVx1RkYwMScgfSxcbiAgZGVmZWF0VGl0bGU6IHsgZW46ICdQYXBlciBSZWplY3RlZCEnLCB6aDogJ1x1OEJCQVx1NjU4N1x1ODhBQlx1NjJEMiBcdTAwQjcgXHU4RDI1XHU1MzE3JyB9LFxuICB2aWN0b3J5QnlIcDoge1xuICAgIGVuOiAnWW91IGRpc21hbnRsZWQgdGhlIFBlZXIgUmV2aWV3ZXJcdTIwMTlzIHRoZXNpcyBhbmQgY2xhaW1lZCB0aGUgVGF2ZXJuIGNyb3duIScsXG4gICAgemg6ICdcdTRGNjBcdTVGN0JcdTVFOTVcdTlBNzNcdTUwMTJcdTRFODZcdTVCQTFcdTdBM0ZcdTRFQkEgQUkgXHU3Njg0XHU1MTY4XHU5MEU4XHU4QkJBXHU3MEI5XHVGRjBDXHU4MzYzXHU3NjdCXHU3NzFGXHU3NDA2XHU5MTUyXHU5OTg2XHU5OTk2XHU1RTJEXHVGRjAxJyxcbiAgfSxcbiAgdmljdG9yeUJ5Um91bmRzOiB7XG4gICAgZW46ICdZb3Ugc3Vydml2ZWQgYWxsIDEwIFJvdW5kcyBvZiByaWdvcm91cyBhY2FkZW1pYyBjb21iYXQhJyxcbiAgICB6aDogJ1x1NEY2MFx1NjIxMFx1NTI5Rlx1NjMzQVx1OEZDNyAxMCBcdThGNkVcdTRFMjVcdTgyREJcdTc2ODRcdTVCNjZcdTY3MkZcdTZGQzBcdThGQTlcdUZGMENcdThENjJcdTVGOTdcdTdFQzhcdThFQUJcdTY1NTlcdTVFMkRcdUZGMDEnLFxuICB9LFxuICBkZWZlYXRCeUhwOiB7XG4gICAgZW46ICdZb3VyIEFjYWRlbWljIFJlcHV0YXRpb24gZmVsbCB0byB6ZXJvLiBSZXZpc2UgYW5kIHJlc3VibWl0IScsXG4gICAgemg6ICdcdTRGNjBcdTc2ODRcdTVCNjZcdTY3MkZcdTU4RjBcdTY3MUJcdTVGNTJcdTk2RjZcdTMwMDJcdTY1NzRcdTc0MDZcdTYwMURcdThERUZcdUZGMENcdTRGRUVcdTY1MzlcdTkxQ0RcdTYyOTVcdTU0MjdcdUZGMDEnLFxuICB9LFxuICBzdGF0Um91bmRzOiB7IGVuOiAnUm91bmRzJywgemg6ICdcdTU3NUFcdTYzMDFcdTU2REVcdTU0MDgnIH0sXG4gIHN0YXRXaW5zOiB7IGVuOiAnRGViYXRlcyBXb24nLCB6aDogJ1x1ODBEQ1x1NTczQVx1NjU3MCcgfSxcbiAgc3RhdFRyaXBsZXM6IHsgZW46ICdHb2xkZW4gVGhlb3JlbXMnLCB6aDogJ1x1NEUwOVx1OEZERVx1OTFEMVx1ODI3Mlx1NUI5QVx1NzQwNicgfSxcbiAgc3RhdEZpbmFsSHA6IHsgZW46ICdSZXB1dGF0aW9uIExlZnQnLCB6aDogJ1x1NTI2OVx1NEY1OVx1NThGMFx1NjcxQicgfSxcbiAgYnV5SGludDogeyBlbjogJ0NsaWNrIG9yIGRyYWcgdG8gYnV5ICgzIENvbXB1dGUpJywgemg6ICdcdTcwQjlcdTUxRkJcdTYyMTZcdTYyRDZcdTYyRkRcdThEMkRcdTRFNzBcdUZGMDgzIFx1N0I5N1x1NTI5Qlx1RkYwOScgfSxcbiAgZW1wdHlTbG90OiB7IGVuOiAnRHJvcCAvIFRhcCcsIHpoOiAnXHU2MkQ2XHU1MTY1IC8gXHU3MEI5XHU1MUZCJyB9LFxuICBzZWxlY3RUYXJnZXRIaW50OiB7IGVuOiAnVGFwIGEgZnJpZW5kbHkgdW5pdCB0byBhcHBseSBPcGVyYXRvciEnLCB6aDogJ1x1NzBCOVx1NTFGQlx1NEVGQlx1NjEwRlx1NTNDQlx1NjVCOVx1NTM1NVx1NEY0RFx1NEVFNVx1NjVCRFx1NTJBMFx1N0I5N1x1N0IyNlx1RkYwMScgfSxcbiAgdHJpcGxlQmFubmVyOiB7IGVuOiAnVEhFT1JFTSBVUEdSQURFISBHT0xERU4hJywgemg6ICdcdTRFMDlcdThGREVcdTUzNDdcdTUzNEVcdUZGMDFcdTkxRDFcdTgyNzJcdTVCOUFcdTc0MDZcdThCREVcdTc1MUZcdUZGMDEnIH0sXG4gIHN0YXJ0T2ZDb21iYXQ6IHsgZW46ICdTdGFydCBvZiBDb21iYXQhJywgemg6ICdcdTYyMThcdTY1OTdcdTVGMDBcdTU5Q0JcdTk2MzZcdTZCQjVcdUZGMDEnIH0sXG4gIHJvdW5kV2luQmFubmVyOiB7IGVuOiAnRGViYXRlIFdvbiEgRGVhbHQnLCB6aDogJ1x1OEJCQVx1NjIxOFx1ODBEQ1x1NTIyOVx1RkYwMVx1OTAyMFx1NjIxMFx1NEYyNFx1NUJCMycgfSxcbiAgcm91bmRMb3NzQmFubmVyOiB7IGVuOiAnRGViYXRlIExvc3QhIFRvb2snLCB6aDogJ1x1OEJCQVx1NjIxOFx1NTkzMVx1NTIyOVx1RkYwMVx1NTNEN1x1NTIzMFx1NEYyNFx1NUJCMycgfSxcbiAgcm91bmRUaWVCYW5uZXI6IHsgZW46ICdTdGFsZW1hdGUhIDAgRGFtYWdlJywgemg6ICdcdTVCNjZcdTY3MkZcdTUwRjVcdTVDNDBcdUZGMDFcdTUzQ0NcdTY1QjkgMCBcdTRGMjRcdTVCQjMnIH0sXG4gIG5vdEVub3VnaENvbXB1dGU6IHsgZW46ICdOb3QgZW5vdWdoIENvbXB1dGUhJywgemg6ICdcdTdCOTdcdTUyOUJcdTRFMERcdThEQjNcdUZGMDEnIH0sXG4gIGhhbmRGdWxsOiB7IGVuOiAnSGFuZCBpcyBmdWxsIChtYXggOCkhJywgemg6ICdcdTYyNEJcdTcyNENcdTVERjJcdTZFRTFcdUZGMDhcdTY3MDBcdTU5MUEgOCBcdTVGMjBcdUZGMDlcdUZGMDEnIH0sXG4gIGJvYXJkRnVsbDogeyBlbjogJ0JvYXJkIGlzIGZ1bGwgKG1heCA2KSEnLCB6aDogJ1x1NjIxOFx1NTczQVx1NURGMlx1NkVFMVx1RkYwOFx1NjcwMFx1NTkxQSA2IFx1NEVCQVx1RkYwOVx1RkYwMScgfSxcbiAgc3BlZWRMYWJlbDogeyBlbjogJ1NwZWVkJywgemg6ICdcdTUwMERcdTkwMUYnIH0sXG4gIG1vYmlsZU1lbnVPcGVuOiB7IGVuOiAnXHUyNjk5IE1vcmUnLCB6aDogJ1x1MjY5OSBcdTY2RjRcdTU5MUEnIH0sXG4gIG1vYmlsZU1lbnVDbG9zZTogeyBlbjogJ1x1MjcxNSBIaWRlJywgemg6ICdcdTI3MTUgXHU2NTM2XHU4RDc3JyB9LFxuICBtb2JpbGVEcmF3ZXJUaXRsZTogeyBlbjogJ1RhdmVybiBDb250cm9scyAmIFRpcHMnLCB6aDogJ1x1OTE1Mlx1OTk4Nlx1NURFNVx1NTE3N1x1NEUwRVx1NjNEMFx1NzkzQScgfSxcbiAgbGFuZHNjYXBlQnRuOiB7IGVuOiAnXHVEODNEXHVEQ0YxIExhbmRzY2FwZScsIHpoOiAnXHVEODNEXHVEQ0YxIFx1NkEyQVx1NUM0Rlx1NkUzOFx1NzNBOScgfSxcbiAgbGFuZHNjYXBlRXhpdEJ0bjogeyBlbjogJ1x1RDgzRFx1RENGMSBFeGl0IEZ1bGwnLCB6aDogJ1x1RDgzRFx1RENGMSBcdTkwMDBcdTUxRkFcdTZBMkFcdTVDNEYnIH0sXG4gIGxhbmRzY2FwZUhpbnQ6IHsgZW46ICdTd2l0Y2ggdG8gZnVsbHNjcmVlbiBsYW5kc2NhcGUgbW9kZScsIHpoOiAnXHU1MjA3XHU2MzYyXHU1MTY4XHU1QzRGXHU2QTJBXHU1QzRGXHU2RTM4XHU3M0E5JyB9LFxuICBsYW5kc2NhcGVMb2NrZWQ6IHsgZW46ICdMYW5kc2NhcGUgZnVsbHNjcmVlbiBhY3RpdmUhJywgemg6ICdcdTVERjJcdTVGMDBcdTU0MkZcdTZBMkFcdTVDNEZcdTUxNjhcdTVDNEZcdTZBMjFcdTVGMEZcdUZGMDEnIH0sXG4gIGxhbmRzY2FwZUZhbGxiYWNrOiB7XG4gICAgZW46ICdSb3RhdGUgeW91ciBwaG9uZSBzaWRld2F5cyBmb3IgbGFuZHNjYXBlIHBsYXkhJyxcbiAgICB6aDogJ1x1OEJGN1x1NTE3M1x1OTVFRFx1N0FENlx1NUM0Rlx1OTUwMVx1NUI5QVx1NUU3Nlx1NUMwNlx1NjI0Qlx1NjczQVx1NkEyQVx1N0Y2RVx1RkYwQ1x1NTM3M1x1NTNFRlx1NkEyQVx1NUM0Rlx1NkUzOFx1NzNBOVx1RkYwMScsXG4gIH0sXG4gIHNlbGxRdWlja0J0bjogeyBlbjogJ1NlbGwgKzEnLCB6aDogJ1x1NTFGQVx1NTUyRSArMScgfSxcbiAgaGlzdG9yeUJ0bjogeyBlbjogJ1x1RDgzRFx1RENEQyBIaXN0b3J5Jywgemg6ICdcdUQ4M0RcdURDREMgXHU2MjE4XHU2MkE1JyB9LFxuICBoaXN0b3J5VGl0bGU6IHtcbiAgICBlbjogJ0JhdHRsZSBIaXN0b3J5ICYgT3Bwb25lbnQgTWVtb3J5JyxcbiAgICB6aDogJ1x1NjIxOFx1NjU5N1x1NTM4Nlx1NTNGMlx1NEUwRVx1NUJGOVx1NjI0Qlx1OTYzNVx1NUJCOVx1OEJCMFx1NUZDNicsXG4gIH0sXG4gIGhpc3RvcnlUYWJMb2c6IHsgZW46ICdcdTI2OTQgQmF0dGxlIExvZycsIHpoOiAnXHUyNjk0IFx1OEMwMVx1NjI1M1x1NEU4Nlx1OEMwMScgfSxcbiAgaGlzdG9yeVRhYk9wcG9uZW50OiB7IGVuOiAnXHVEODNEXHVEQzQxIE9wcG9uZW50IE1lbW9yeScsIHpoOiAnXHVEODNEXHVEQzQxIFx1NUJGOVx1NjI0Qlx1OTYzNVx1NUJCOVx1OEJCMFx1NUZDNicgfSxcbiAgaGlzdG9yeUVtcHR5OiB7XG4gICAgZW46ICdObyBkZWJhdGVzIHJlY29yZGVkIHlldC4gU3RhcnQgYSBEZWJhdGUgdG8gbG9nIGV2ZXJ5IGF0dGFjayBhbmQgbWVtb3JpemUgb3Bwb25lbnQgbGluZXVwcy4nLFxuICAgIHpoOiAnXHU1QzFBXHU2NzJBXHU4RkRCXHU4ODRDXHU4RkM3XHU4QkJBXHU2MjE4XHUzMDAyXHU3MEI5XHU1MUZCXHUzMDBDXHU1RjAwXHU1OUNCXHU4QkJBXHU2MjE4XHUzMDBEXHU1NDBFXHVGRjBDXHU4RkQ5XHU5MUNDXHU1QzA2XHU4QkIwXHU1RjU1XHU2QkNGXHU1NkRFXHU1NDA4XHU3Njg0XHU4QkU2XHU3RUM2XHU2NTNCXHU5NjMyXHU2NUU1XHU1RkQ3XHU0RTBFXHU1QkY5XHU2MjRCXHU5NjM1XHU1QkI5XHU4QkIwXHU1RkM2XHUzMDAyJyxcbiAgfSxcbiAgaGlzdG9yeUluUHJvZ3Jlc3M6IHsgZW46ICdJbiBQcm9ncmVzcycsIHpoOiAnXHU2RkMwXHU4RkE5XHU0RTJEJyB9LFxuICBoaXN0b3J5V2luOiB7IGVuOiAnVmljdG9yeScsIHpoOiAnXHU4MERDXHU1MjI5JyB9LFxuICBoaXN0b3J5TG9zczogeyBlbjogJ0RlZmVhdCcsIHpoOiAnXHU1OTMxXHU1MjI5JyB9LFxuICBoaXN0b3J5VGllOiB7IGVuOiAnVGllJywgemg6ICdcdTVFNzNcdTVDNDAnIH0sXG4gIGhpc3RvcnlQbGF5ZXJTaWRlOiB7IGVuOiAnWW91Jywgemg6ICdcdTYyMTFcdTY1QjknIH0sXG4gIGhpc3RvcnlFbmVteVNpZGU6IHsgZW46ICdSaXZhbCcsIHpoOiAnXHU2NTRDXHU2NUI5JyB9LFxuICBoaXN0b3J5TGFzdE9wcG9uZW50OiB7IGVuOiAnT3Bwb25lbnQgTGluZXVwIFRoaXMgUm91bmQnLCB6aDogJ1x1NjcyQ1x1OEY2RVx1NUJGOVx1NjI0Qlx1OTYzNVx1NUJCOScgfSxcbiAgaGlzdG9yeVlvdXJMaW5ldXA6IHsgZW46ICdZb3VyIExpbmV1cCBUaGlzIFJvdW5kJywgemg6ICdcdTY3MkNcdThGNkVcdTYyMTFcdTY1QjlcdTk2MzVcdTVCQjknIH0sXG4gIGhpc3RvcnlPcHBvbmVudE5vdGU6IHtcbiAgICBlbjogJ1RoZSBQZWVyIFJldmlld2VyIGRyYWZ0cyBhIGZyZXNoIGxpbmV1cCBlYWNoIHJvdW5kLiBSZXZpZXcgdGhlaXIgcGFzdCBib2FyZHMgaGVyZSB0byB0cmFjayBzY2FsaW5nIGFuZCBrZXl3b3Jkcy4nLFxuICAgIHpoOiAnXHU1QkExXHU3QTNGXHU0RUJBIEFJIFx1NkJDRlx1NTZERVx1NTQwOFx1OTBGRFx1NEYxQVx1OTFDRFx1NjVCMFx1N0VDNFx1NUVGQVx1OTYzNVx1NUJCOVx1RkYwQ1x1OEZEOVx1OTFDQ1x1NEUzQVx1NEY2MFx1NEZERFx1NUI1OFx1NEU4Nlx1NkJDRlx1NEUwMFx1NTZERVx1NTQwOFx1NUJGOVx1NjI0Qlx1NzY4NFx1NUI4Q1x1NjU3NFx1NTFGQVx1NjIxOFx1NTQwRFx1NTM1NVx1NEUwRVx1NUM1RVx1NjAyN1x1MzAwMicsXG4gIH0sXG4gIGhpc3RvcnlOb0V2ZW50c1lldDoge1xuICAgIGVuOiAnV2FpdGluZyBmb3IgdGhlIGZpcnN0IHN0cmlrZS4uLicsXG4gICAgemg6ICdcdTdCNDlcdTVGODVcdTk5OTZcdTZCMjFcdTUxRkFcdTYyNEJcdTIwMjZcdTIwMjYnLFxuICB9LFxuICBoaXN0b3J5RW1wdHlMaW5ldXA6IHtcbiAgICBlbjogJ05vIHNjaG9sYXJzIGZpZWxkZWQuJyxcbiAgICB6aDogJ1x1NjcyQVx1NkQzRVx1NTFGQVx1NUI2Nlx1ODAwNVx1MzAwMicsXG4gIH0sXG4gIGhpc3RvcnlWaWV3QnRuOiB7IGVuOiAnXHVEODNEXHVEQ0RDIEJhdHRsZSBIaXN0b3J5Jywgemg6ICdcdUQ4M0RcdURDREMgXHU2N0U1XHU3NzBCXHU2MjE4XHU2MkE1XHU1Mzg2XHU1M0YyJyB9LFxuICBzdGF0c0J0bjogeyBlbjogJ1x1RDgzRFx1RENDQSBTdGF0cycsIHpoOiAnXHVEODNEXHVEQ0NBIFx1NjIxOFx1N0VFOScgfSxcbiAgc3RhdHNUaXRsZTogeyBlbjogJ0NhcmVlciBTdGF0cyAmIEFuYWx5dGljcycsIHpoOiAnXHU3NTFGXHU2REFGXHU2MjE4XHU3RUU5XHU0RTBFXHU2NTcwXHU2MzZFXHU3RURGXHU4QkExJyB9LFxuICBzdGF0c0dhbWVzUGxheWVkOiB7IGVuOiAnR2FtZXMgUGxheWVkJywgemg6ICdcdTVCOENcdTYyMTBcdTVDNDBcdTY1NzAnIH0sXG4gIHN0YXRzV2luUmF0ZTogeyBlbjogJ1dpbnMgJiBXaW4gUmF0ZScsIHpoOiAnXHU4MERDXHU1NzNBIC8gXHU4MERDXHU3Mzg3JyB9LFxuICBzdGF0c1RvdGFsRGFtYWdlOiB7IGVuOiAnVG90YWwgRGFtYWdlIERlYWx0Jywgemg6ICdcdTdEMkZcdThCQTFcdTkwMjBcdTYyMTBcdTRGMjRcdTVCQjMnIH0sXG4gIHN0YXRzTWF4Um91bmREYW1hZ2U6IHsgZW46ICdCZXN0IFNpbmdsZS1Sb3VuZCBEbWcnLCB6aDogJ1x1NTM1NVx1NTZERVx1NTQwOFx1NjcwMFx1OUFEOFx1NEYyNFx1NUJCMycgfSxcbiAgc3RhdHNUcmlwbGVzOiB7IGVuOiAnR29sZGVuIFRoZW9yZW1zJywgemg6ICdcdTRFMDlcdThGREVcdTkxRDFcdTgyNzJcdTVCOUFcdTc0MDYnIH0sXG4gIHN0YXRzSGlnaGVzdFJvdW5kOiB7IGVuOiAnSGlnaGVzdCBSb3VuZCBSZWFjaGVkJywgemg6ICdcdTY3MDBcdTlBRDhcdTYyQjVcdThGQkVcdTU2REVcdTU0MDgnIH0sXG4gIHN0YXRzRmF2TWVudG9yczogeyBlbjogJ0Zhdm9yaXRlIE1lbnRvcnMnLCB6aDogJ1x1NjcwMFx1NUUzOFx1NzUyOFx1NUJGQ1x1NUUwOCcgfSxcbiAgc3RhdHNGYXZDYXJkczogeyBlbjogJ0Zhdm9yaXRlIFNjaG9sYXJzJywgemg6ICdcdTY3MDBcdTVFMzhcdTc1MjhcdTVCNjZcdTgwMDVcdTUzNjFcdTcyNEMnIH0sXG4gIHN0YXRzTm9NZW50b3JzWWV0OiB7XG4gICAgZW46ICdObyBtZW50b3JzIHNlbGVjdGVkIHlldC4gU3RhcnQgYSBzeW1wb3NpdW0gdG8gcmVjb3JkIHlvdXIgZmF2b3JpdGVzIScsXG4gICAgemg6ICdcdTVDMUFcdTY3MkFcdTkwMDlcdTYyRTlcdThGQzdcdTVCRkNcdTVFMDhcdTMwMDJcdTVGMDBcdTRFMDBcdTVDNDBcdTc4MTRcdThCQThcdTRGMUFcdTUzNzNcdTUzRUZcdThCQjBcdTVGNTVcdTRGNjBcdTc2ODRcdTVFMzhcdTc1MjhcdTVCRkNcdTVFMDhcdUZGMDEnLFxuICB9LFxuICBzdGF0c05vQ2FyZHNZZXQ6IHtcbiAgICBlbjogJ05vIHNjaG9sYXJzIHJlY3J1aXRlZCB5ZXQuIERyYWZ0IGNhcmRzIGluIHRoZSB0YXZlcm4gdG8gdHJhY2sgeW91ciBmYXZvcml0ZXMhJyxcbiAgICB6aDogJ1x1NUMxQVx1NjcyQVx1NjJEQlx1NTJERlx1OEZDN1x1NUI2Nlx1ODAwNVx1MzAwMlx1NTcyOFx1OTE1Mlx1OTk4Nlx1NEUyRFx1OEQyRFx1NEU3MFx1NjIxNlx1NTNEMVx1NzNCMFx1NUI2Nlx1ODAwNVx1NTM3M1x1NTNFRlx1N0VERlx1OEJBMVx1NjcwMFx1NzIzMVx1NTM2MVx1NzI0Q1x1RkYwMScsXG4gIH0sXG4gIHN0YXRzVGltZXNVbml0OiB7IGVuOiAncGlja3MnLCB6aDogJ1x1NkIyMScgfSxcbiAgc3RhdHNSZXNldEJ0bjogeyBlbjogJ1x1RDgzRFx1REREMSBSZXNldCBTdGF0cycsIHpoOiAnXHVEODNEXHVEREQxIFx1OTFDRFx1N0Y2RVx1NjIxOFx1N0VFOScgfSxcbiAgc3RhdHNSZXNldENvbmZpcm06IHsgZW46ICdDb25maXJtIFJlc2V0PycsIHpoOiAnXHU3ODZFXHU4QkE0XHU2RTA1XHU3QTdBXHU2MjQwXHU2NzA5XHU2MjE4XHU3RUU5XHVGRjFGJyB9LFxuICBzdGF0c1Jlc2V0WWVzOiB7IGVuOiAnWWVzLCBSZXNldCcsIHpoOiAnXHU3ODZFXHU4QkE0XHU5MUNEXHU3RjZFJyB9LFxuICBzdGF0c1Jlc2V0RG9uZTogeyBlbjogJ0NhcmVlciBzdGF0cyBoYXZlIGJlZW4gcmVzZXQuJywgemg6ICdcdTc1MUZcdTZEQUZcdTYyMThcdTdFRTlcdTVERjJcdTkxQ0RcdTdGNkVcdTMwMDInIH0sXG4gIHN0YXRzU3RvcmFnZU5vdGU6IHtcbiAgICBlbjogJ1NhdmVkIGF1dG9tYXRpY2FsbHkgdG8gbG9jYWwgc3RvcmFnZSBhY3Jvc3Mgc2Vzc2lvbnMuJyxcbiAgICB6aDogJ1x1NjU3MFx1NjM2RVx1NURGMlx1ODFFQVx1NTJBOFx1NEZERFx1NUI1OFx1ODFGM1x1NjcyQ1x1NTczMFx1NUI1OFx1NTBBOFx1RkYwOExvY2FsIFN0b3JhZ2VcdUZGMDlcdUZGMENcdTUyMzdcdTY1QjBcdTYyMTZcdTRFMEJcdTZCMjFcdTZFMzhcdTczQTlcdTgxRUFcdTUyQThcdTRGRERcdTc1NTlcdTMwMDInLFxuICB9LFxuICBydWxlc1N1bW1hcnk6IHtcbiAgICBlbjogJ0J1eSAoMykgXHUyMDIyIFNlbGwgKCsxKSBcdTIwMjIgUmVyb2xsICgxKSBcdTIwMjIgQ29tcHV0ZSByZXNldHMgZXZlcnkgcm91bmQgXHUyMDIyIDMgQ29waWVzID0gR29sZGVuICsgSGlnaGVyLVRpZXIgU2Nob2xhciArIE9wZXJhdG9yIFNwZWxsJyxcbiAgICB6aDogJ1x1OEQyRFx1NEU3MCAzIFx1N0I5N1x1NTI5QiBcdTAwQjcgXHU1MUZBXHU1NTJFICsxIFx1MDBCNyBcdTUyMzdcdTY1QjAgMSBcdTAwQjcgXHU3Qjk3XHU1MjlCXHU2QkNGXHU1NkRFXHU1NDA4XHU5MUNEXHU3RjZFIFx1MDBCNyBcdTRFMDlcdTVGMjBcdTc2RjhcdTU0MENcdTU0MDhcdTkxRDFcdTgyNzJcdTVFNzZcdTUzRDFcdTczQjBcdTlBRDhcdTk2MzZcdTVCNjZcdTgwMDUgKyBcdTdCOTdcdTdCMjYnLFxuICB9LFxufTtcblxuZXhwb3J0IGZ1bmN0aW9uIHQoa2V5OiBzdHJpbmcsIGxhbmc6IExhbmcpOiBzdHJpbmcge1xuICByZXR1cm4gVUlfVEVYVFtrZXldPy5bbGFuZ10gPz8ga2V5O1xufVxuXG5leHBvcnQgY29uc3QgQkFOVEVSX0xJTkVTOiBSZWNvcmQ8QmFudGVyRXZlbnQsIFJlY29yZDxMYW5nLCBzdHJpbmdbXT4+ID0ge1xuICBzdGFydDoge1xuICAgIHpoOiBbXG4gICAgICAnXHU2QjIyXHU4RkNFXHU1MTQ5XHU0RTM0XHU3NzFGXHU3NDA2XHU5MTUyXHU5OTg2XHVGRjAxXHU0RUNBXHU1OTI5XHU4QzAxXHU3Njg0XHU3NDA2XHU4QkJBXHU4MEZEXHU2RDNCXHU3NzQwXHU4RDcwXHU1MUZBXHU4RkQ5XHU2MjQ3XHU5NUU4XHVGRjFGJyxcbiAgICAgICdcdTdDODlcdTdCMTRcdTY0RTZcdTU5N0RcdTRFODZcdUZGMENcdTdCOTdcdTUyOUJcdTdCQTFcdTU5MUZcdTIwMTRcdTIwMTRcdThCRjdcdTVGMDBcdTU5Q0JcdTRGNjBcdTc2ODRcdTVCNjZcdTY3MkZcdTUxOUJcdTU5MDdcdTdBREVcdThENUJcdUZGMDEnLFxuICAgICAgJ1x1NjcyQ1x1NUU5N1x1NEUwRFx1NjUzNlx1OTFEMVx1NUUwMVx1RkYwQ1x1NTNFQVx1NjUzNlx1Nzg2Q1x1NjgzOFx1N0I5N1x1NTI5Qlx1MzAwMlx1OTg3QVx1NEZCRlx1NEUwMFx1NjNEMFx1RkYwQ1x1NzI1Qlx1OTg3Rlx1NTIxQVx1NjI0RFx1NTNDOFx1NTcyOFx1NzgzOFx1ODJGOVx1Njc5Q1x1NEU4Nlx1MzAwMicsXG4gICAgXSxcbiAgICBlbjogW1xuICAgICAgJ1dlbGNvbWUgdG8gdGhlIFRhdmVybiBvZiBUcnV0aHMhIFdob3NlIHRoZXNpcyBzdXJ2aXZlcyB0b25pZ2h0PycsXG4gICAgICAnQ2hhbGsgaXMgZnJlc2gsIENvbXB1dGUgaXMgcG91cmVkXHUyMDE0bGV0IHRoZSBhY2FkZW1pYyBhcm1zIHJhY2UgYmVnaW4hJyxcbiAgICAgICdObyBnb2xkIGNvaW5zIGhlcmUsIG9ubHkgcHVyZSBDb21wdXRlLiBDYXJlZnVsLCBOZXd0b24gaXMgdGhyb3dpbmcgYXBwbGVzIGFnYWluLicsXG4gICAgXSxcbiAgfSxcbiAgYnV5OiB7XG4gICAgemg6IFtcbiAgICAgICdcdTU5N0RcdTc3M0NcdTUxNDlcdUZGMDFcdThGRDlcdTRGNERcdTVCNjZcdTgwMDVcdTdFQ0ZcdThEMzlcdTgyQjFcdTVGOTdcdTcyNjlcdThEODVcdTYyNDBcdTUwM0NcdTMwMDInLFxuICAgICAgJ1x1N0I3RVx1NUI1N1x1NzUzQlx1NjJCQ1x1RkYwMVx1NEVENlx1NEZERFx1OEJDMVx1N0VERFx1NEUwRFx1NjI4NFx1ODhBRFx1OTY5NFx1NThDMVx1Njg0Q1x1NzY4NFx1NTE2Q1x1NUYwRlx1MzAwMicsXG4gICAgICAnXHU1M0M4XHU2MkRCXHU2NzY1XHU0RTAwXHU0RjREXHU1OTI3XHU1NDk2XHVGRjBDXHU5MTUyXHU5OTg2XHU3Njg0XHU2NjdBXHU1NTQ2XHU1NzQ3XHU1MDNDXHU3N0FDXHU5NUY0XHU2MkM5XHU5QUQ4XHU0RTg2XHU0RTI0XHU0RTJBXHU2ODA3XHU1MUM2XHU1REVFXHVGRjAxJyxcbiAgICAgICdcdTYyMTBcdTRFQTRcdUZGMDFcdTVFMENcdTY3MUJcdTRFRDZcdTU0OENcdTY1QzFcdThGQjlcdTkwQTNcdTRGNERcdTU0RjJcdTVCNjZcdTVCQjZcdTRFMERcdTRGMUFcdTU3MjhcdTY3N0ZcdTUxRjNcdTRFMEFcdTU0MzVcdThENzdcdTY3NjVcdTMwMDInLFxuICAgIF0sXG4gICAgZW46IFtcbiAgICAgICdTaGFycCByZWNydWl0bWVudCEgR3JhbnQgbW9uZXkgd2VsbCBzcGVudC4nLFxuICAgICAgJ1NpZ25lZCBhbmQgcGVlci1yZXZpZXdlZCEgTm8gcGxhZ2lhcmlzbSBndWFyYW50ZWVkLicsXG4gICAgICAnQW5vdGhlciBsdW1pbmFyeSBqb2lucyB5b3VyIGJlbmNoXHUyMDE0b3VyIHJvb20gSVEganVzdCBqdW1wZWQgdHdvIHNpZ21hcyEnLFxuICAgICAgJ1NvbGQhIEp1c3Qga2VlcCB0aGUgcGh5c2ljaXN0cyBhd2F5IGZyb20gdGhlIHBoaWxvc29waGVyc1x1MjAxOSBkcmlua3MuJyxcbiAgICBdLFxuICB9LFxuICBzZWxsOiB7XG4gICAgemg6IFtcbiAgICAgICdcdTdFQ0ZcdThEMzlcdTUyNEFcdTUxQ0ZcdUZGMENcdTYzMjVcdTZDRUFcdTg4QzFcdTU0NThcdUZGMDErMSBcdTdCOTdcdTUyOUJcdTYyRkZcdTU5N0RcdTRFMERcdThDMjJcdTMwMDInLFxuICAgICAgJ1x1MjAxQ1x1NjExRlx1OEMyMlx1NjBBOFx1NzY4NFx1OEQyMVx1NzMyRVx1RkYwQ1x1NEY0Nlx1NjBBOFx1NzY4NFx1NzgxNFx1N0E3Nlx1NjVCOVx1NTQxMVx1NEUwRVx1NjcyQ1x1OTE1Mlx1OTk4Nlx1NEUwRFx1N0IyNlx1MzAwMlx1MjAxRCcsXG4gICAgICAnXHU2MjhBXHU1OTI3XHU1RTA4XHU2MzYyXHU2MjEwXHU0RTg2IDEgXHU3MEI5XHU3Qjk3XHU1MjlCXHUyMDI2XHUyMDI2XHU4RDQ0XHU2NzJDXHU0RTNCXHU0RTQ5XHU3Njg0XHU5NEMxXHU2MkYzXHU4RkRFXHU0RTlBXHU1RjUzXHUwMEI3XHU2NUFGXHU1QkM2XHU5MEZEXHU3NzBCXHU1NDQ2XHU0RTg2XHUzMDAyJyxcbiAgICBdLFxuICAgIGVuOiBbXG4gICAgICAnQnVkZ2V0IGN1dHMhIE9uZSBzaGlueSBDb21wdXRlIHJlZnVuZGVkLCBubyBoYXJkIGZlZWxpbmdzLicsXG4gICAgICAnXCJUaGFuayB5b3UgZm9yIHlvdXIgc3VibWlzc2lvbiwgdW5mb3J0dW5hdGVseSB3ZSBjYW5ub3QgdGVudXJlIHlvdSB0b2RheS5cIicsXG4gICAgICAnU29sZCBhIGdlbml1cyBmb3IgMSBDb21wdXRlXHUyMDE0ZXZlbiBBZGFtIFNtaXRoIGlzIGltcHJlc3NlZCBieSB0aGF0IGxpcXVpZGl0eS4nLFxuICAgIF0sXG4gIH0sXG4gIHJlcm9sbDoge1xuICAgIHpoOiBbXG4gICAgICAnXHU2MzYyXHU0RTAwXHU2Mjc5XHVGRjAxXHU4RkQ5XHU1QzRBXHU2ODM3XHU2NzJDXHU3Njg0XHU2NjNFXHU4NDU3XHU2MDI3XHU0RTBEXHU1OTFGXHU5QUQ4XHVGRjBDXHU1MThEXHU2MkJEXHU0RTAwXHU2QjIxXHVGRjAxJyxcbiAgICAgICdcdTUyMzdcdTY1QjBcdTkxNTJcdTk5ODZcdTIwMTRcdTIwMTRcdTUxRUZcdTYwNjlcdTY1QUZcdTU3MjhcdTg5RDJcdTg0M0RcdTkxQ0NcdTlBRDhcdTUxNzRcdTVGOTdcdTc2RjRcdTY0MTNcdTYyNEJcdUZGMDEnLFxuICAgICAgJzEgXHU3MEI5XHU3Qjk3XHU1MjlCXHU0RTcwXHU0RTJBXHU5MUNEXHU2NUIwXHU2RDE3XHU3MjRDXHU3Njg0XHU2NzNBXHU0RjFBXHVGRjBDXHU3RURGXHU4QkExXHU1QjY2XHU1QkI2XHU3QkExXHU4RkQ5XHU1M0VCXHUyMDFDXHU4NDk5XHU3Mjc5XHU1MzYxXHU2RDFCXHU4RDRDXHU1MzVBXHUyMDFEXHUzMDAyJyxcbiAgICBdLFxuICAgIGVuOiBbXG4gICAgICAnRnJlc2ggYmF0Y2ghIFRob3NlIHNhbXBsZXMgd2VyZW5cdTIwMTl0IHN0YXRpc3RpY2FsbHkgc2lnbmlmaWNhbnQgYW55d2F5LicsXG4gICAgICAnUmVyb2xsaW5nIHRoZSBkcmFmdFx1MjAxNGxvb2sgYXQgS2V5bmVzIHJ1YmJpbmcgaGlzIGhhbmRzIGluIHRoZSBjb3JuZXIhJyxcbiAgICAgICcxIENvbXB1dGUgZm9yIGFub3RoZXIgZHJhdy4gU3RhdGlzdGljaWFucyBjYWxsIHRoaXMgTW9udGUgQ2FybG8gb3B0aW1pc20uJyxcbiAgICBdLFxuICB9LFxuICBmcmVlemU6IHtcbiAgICB6aDogW1xuICAgICAgJ1x1OTZGNlx1NEUwQiAyNzMuMTUgXHU1RUE2XHU0RkREXHU5QzlDXHVGRjAxXHU0RTBCXHU1NkRFXHU1NDA4XHU1MzlGXHU2ODM3XHU3QUVGXHU0RTBBXHU2NzY1XHUzMDAyJyxcbiAgICAgICdcdTVERjJcdTUxQkJcdTdFRDNcdTkxNTJcdTk5ODZcdThEMjdcdTY3QjZcdUZGMDFcdTY1M0VcdTVGQzNcdUZGMENcdTZDQTFcdTRFQkFcdTY1NjJcdTUwNzdcdTU0MDNcdTRGNjBcdTc2ODRcdTVCOUFcdTc0MDZcdTMwMDInLFxuICAgIF0sXG4gICAgZW46IFtcbiAgICAgICdDaGlsbGVkIHRvIGFic29sdXRlIHplcm8hIFlvdXIgZHJhZnQgd2lsbCB3YWl0IHJpZ2h0IGhlcmUuJyxcbiAgICAgICdTaGVsZiBmcm96ZW4hIE5vYm9keSB0b3VjaGVzIHlvdXIgZmF2b3JpdGUgc2Nob2xhcnMgdGlsbCBuZXh0IHJvdW5kLicsXG4gICAgXSxcbiAgfSxcbiAgdXBncmFkZToge1xuICAgIHpoOiBbXG4gICAgICAnXHU1QjY2XHU2NzJGXHU3QjQ5XHU3RUE3XHU5OEQ5XHU1MzQ3XHVGRjAxXHU2NkY0XHU5QUQ4XHU5NjM2XHU3Njg0XHU1OTI3XHU0RjZDXHU2QjYzXHU1NzI4XHU2M0E4XHU5NUU4XHU4MDBDXHU1MTY1XHVGRjAxJyxcbiAgICAgICdcdTkxNTJcdTk5ODZcdTYyNjlcdTVFRkFcdTYyMTBcdTUyOUZcdUZGMDFcdTczQjBcdTU3MjhcdTlFRDFcdTY3N0ZcdTY2RjRcdTU5MjdcdUZGMENcdTdDODlcdTdCMTRcdTY2RjRcdThEMzVcdUZGMENcdTc0MDZcdThCQkFcdTY2RjRcdTcyQzJcdTkxQ0VcdUZGMDEnLFxuICAgICAgJ1x1NjA2RFx1NTU5Q1x1NjY0Qlx1NTM0N1x1RkYwMVx1NEY2MFx1NzY4NFx1NTQ5Nlx1NTU2MVx1NjczQVx1N0VDOFx1NEU4RVx1NTM0N1x1N0VBN1x1NjIxMFx1NjEwRlx1NUYwRlx1NkQ1M1x1N0YyOVx1NEU4Nlx1MzAwMicsXG4gICAgXSxcbiAgICBlbjogW1xuICAgICAgJ0FjYWRlbWljIFRpZXIgdXBncmFkZWQhIEhlYXZ5d2VpZ2h0IHRoaW5rZXJzIGFyZSB3YWxraW5nIHRocm91Z2ggdGhlIGRvb3IhJyxcbiAgICAgICdUYXZlcm4gZXhwYW5kZWQhIEJpZ2dlciBjaGFsa2JvYXJkcywgYm9sZGVyIGh5cG90aGVzZXMhJyxcbiAgICAgICdQcm9tb3Rpb24gZ3JhbnRlZCEgTW9yZSBzaG9wIHNsb3RzIGFuZCBkYW5nZXJvdXNseSBzbWFydGVyIHJlY3J1aXRzLicsXG4gICAgXSxcbiAgfSxcbiAgdHJpcGxlOiB7XG4gICAgemg6IFtcbiAgICAgICdcdTRFMDlcdThGREVcdTUzNDdcdTUzNEVcdUZGMDFcdTRFMDlcdTRFMkFcdTgxRURcdTc2QUVcdTUzMjBcdTk4NzZcdTRFMkFcdTkxRDFcdTgyNzJcdTU5MjdcdTVCOUFcdTc0MDZcdUZGMENcdTVGRUJcdTRFMEFcdTU3M0FcdTUzRDFcdTczQjBcdTdCOTdcdTdCMjZcdUZGMDEnLFxuICAgICAgJ1x1OTFEMVx1ODI3Mlx1NEYyMFx1OEJGNFx1RkYwMVx1NTQwQ1x1NkIzRVx1NUI2Nlx1ODAwNVx1NTFEMVx1OUY1MFx1NEUwOVx1NEY0RFx1RkYwQ1x1NzZGNFx1NjNBNVx1NTNEMVx1ODg2OFx1MzAwQVx1ODFFQVx1NzEzNlx1MzAwQlx1NUMwMVx1OTc2Mlx1OEJCQVx1NjU4N1x1RkYwMScsXG4gICAgICAnXHU2QjI3dXJla2FcdUZGMDFcdTRFMDlcdTU0MDhcdTRFMDBcdTVCOUFcdTc0MDZcdThCREVcdTc1MUZcdUZGMENcdThCQjBcdTVGOTdcdTYyOEFcdTkxRDFcdTgyNzJcdTU5MjdcdTRGNkNcdTY1M0VcdTRFMEFcdTU3M0FcdTYyRkZcdTdCOTdcdTdCMjZcdUZGMDEnLFxuICAgIF0sXG4gICAgZW46IFtcbiAgICAgICdUcmlwbGUgTWVyZ2UhIFRocmVlIG1pbmRzIGZ1c2UgaW50byBhIEdvbGRlbiBUaGVvcmVtXHUyMDE0ZGVwbG95IGl0IHRvIGRpc2NvdmVyIGFuIE9wZXJhdG9yIScsXG4gICAgICAnUHVyZSBhY2FkZW1pYyBnb2xkISBUaGF0IHBhcGVyIGlzIGdvaW5nIHN0cmFpZ2h0IHRvIHRoZSBmcm9udCBjb3ZlciEnLFxuICAgICAgJ0V1cmVrYSEgQSBHb2xkZW4gc2Nob2xhciBpcyBib3JuXHUyMDE0ZHJvcCB0aGVtIG9uIGJvYXJkIGZvciBhbiBPcGVyYXRvciBTcGVsbCEnLFxuICAgIF0sXG4gIH0sXG4gIHNwZWxsOiB7XG4gICAgemg6IFtcbiAgICAgICdcdTdCOTdcdTdCMjZcdTY1QkRcdTUyQTBcdTYyMTBcdTUyOUZcdUZGMDFcdTY1NzBcdTVCNjZcdTc2ODRcdTY2QjRcdTUyOUJcdTdGOEVcdTVCNjZcdTVDMzFcdTY2MkZcdThGRDlcdTRFNDhcdTRFMERcdThCQjJcdTkwNTNcdTc0MDZcdTMwMDInLFxuICAgICAgJ1x1NEYxOFx1OTZDNVx1RkYwMVx1NEUwMFx1OTA1M1x1N0I5N1x1N0IyNlx1NEUwQlx1NTNCQlx1RkYwQ1x1NUJGOVx1NjI0Qlx1NzY4NFx1OTYzMlx1NUZBMVx1NjVCOVx1N0EwQlx1NzZGNFx1NjNBNVx1NjVFMFx1ODlFM1x1MzAwMicsXG4gICAgICAnXHU1QjhDXHU3RjhFXHU3Njg0XHU1MTZDXHU1RjBGXHU2NTM5XHU5MDIwXHVGRjAxXHU4RkQ5XHU0RTBCXHU1QkExXHU3QTNGXHU0RUJBXHU4OTgxXHU1OTM0XHU3NUJDXHU0RTAwXHU2NTc0XHU2NjVBXHU0RTg2XHUzMDAyJyxcbiAgICBdLFxuICAgIGVuOiBbXG4gICAgICAnT3BlcmF0b3IgYXBwbGllZCEgTm90aGluZyBiZWF0cyB0aGUgc2hlZXIgZWxlZ2FuY2Ugb2YgcHVyZSBtYXRoLicsXG4gICAgICAnU3VibGltZSB0cmFuc2Zvcm1hdGlvbiEgR29vZCBsdWNrIHRvIHlvdXIgcml2YWwgc29sdmluZyB0aGF0IGVxdWF0aW9uLicsXG4gICAgICAnQ2xlYW4gZGVyaXZhdGlvbiEgVGhlIFBlZXIgUmV2aWV3ZXIgaXMgZ29pbmcgdG8gbG9zZSBzbGVlcCBvdmVyIHRoaXMuJyxcbiAgICBdLFxuICB9LFxuICBjb21iYXRTdGFydDoge1xuICAgIHpoOiBbXG4gICAgICAnXHU1QjY2XHU2NzJGXHU3QjU0XHU4RkE5XHU2QjYzXHU1RjBGXHU1RjAwXHU1OUNCXHVGRjAxXHU1M0NDXHU2NUI5XHU4QkY3XHU0RUFFXHU1MUZBXHU0RjYwXHU0RUVDXHU3Njg0XHU4QkJBXHU2MzZFXHVGRjA4XHU1NDhDXHU2MkYzXHU1OTM0XHVGRjA5XHVGRjAxJyxcbiAgICAgICdcdTlFRDFcdTY3N0ZcdTVERjJcdTdFQ0ZcdTY0RTZcdTUxQzBcdUZGMENcdTcwNkZcdTUxNDlcdTVDMzFcdTRGNERcdTIwMTRcdTIwMTRcdTc3MUZcdTc0MDZcdThEOEFcdThGQTlcdThEOEFcdTc1REJcdUZGMDEnLFxuICAgICAgJ1x1NUYwMFx1NjIxOFx1RkYwMVx1OEJCMFx1NEY0Rlx1RkYwQ1x1NTczQVx1NEUwQVx1NzY4NFx1NjM1Rlx1NEYyNFx1OTBGRFx1NjYyRlx1NkM5OVx1NzZEOFx1NjNBOFx1NkYxNFx1RkYwQ1x1NjI1M1x1NUI4Q1x1NTM5Rlx1NjgzN1x1OEZEOFx1NEY2MFx1RkYwMScsXG4gICAgXSxcbiAgICBlbjogW1xuICAgICAgJ0xldCB0aGUgc3ltcG9zaXVtIGJyYXdsIGJlZ2luISBQcmVzZW50IHlvdXIgcHJvb2ZzXHUyMDE0d2l0aCBmb3JjZSEnLFxuICAgICAgJ0NoYWxrIGR1c3QgZmx5aW5nISBUcnV0aCBodXJ0cywgZXNwZWNpYWxseSBhdCAyeCBzcGVlZCEnLFxuICAgICAgJ0RlYmF0ZSBzdGFydHMhIFJlbGF4LCBjb21iYXQgaXMgc2FuZGJveGVkXHUyMDE0eW91ciBzaG9wIGJvYXJkIHN0YXlzIGludGFjdCEnLFxuICAgIF0sXG4gIH0sXG4gIGNvbWJhdFdpbjoge1xuICAgIHpoOiBbXG4gICAgICAnXHU2RjAyXHU0RUFFXHVGRjAxXHU1QkY5XHU2MjRCXHU3Njg0XHU1MDQ3XHU4QkY0XHU4OEFCXHU0RjYwXHU5NTI0XHU1Rjk3XHU3QTAwXHU3ODhFXHVGRjAxJyxcbiAgICAgICdcdTVCOENcdTdGOEVcdThCQzFcdTZCRDVcdUZGMDhRLkUuRC5cdUZGMDlcdUZGMDFcdTdFRDlcdTVCQTFcdTdBM0ZcdTRFQkFcdTRFMEFcdTRFMDBcdThCRkVcdUZGMDEnLFxuICAgICAgJ1x1OEQ2Mlx1NUY5N1x1NUU3Mlx1ODEwNlx1NTIyOVx1ODQzRFx1RkYwQ1x1OEZEOVx1Njc2Rlx1NzcxRlx1NzQwNlx1NEY3M1x1OTE3Rlx1N0I5N1x1NjIxMVx1OEJGN1x1NUJBMlx1RkYwMScsXG4gICAgXSxcbiAgICBlbjogW1xuICAgICAgJ0JyaWxsaWFudCEgVGhlaXIgaHlwb3RoZXNpcyBqdXN0IHNoYXR0ZXJlZCBvbiBpbXBhY3QhJyxcbiAgICAgICdRLkUuRC4hIFRoYXQgcGVlciByZXZpZXcgd2VudCBvdmVyd2hlbG1pbmdseSBpbiB5b3VyIGZhdm9yIScsXG4gICAgICAnQ2xlYW4gc3dlZXAhIE5leHQgcm91bmQgb2YgZXNwcmVzc28gaXMgb24gdGhlIGhvdXNlIScsXG4gICAgXSxcbiAgfSxcbiAgY29tYmF0TG9zczoge1xuICAgIHpoOiBbXG4gICAgICAnXHU1NENFXHU1NDQwXHVGRjBDXHU4QkJBXHU2MzZFXHU3NTY1XHU2NjNFXHU1MzU1XHU4NTg0XHUyMDI2XHUyMDI2XHU1MjJCXHU2MTRDXHVGRjBDXHU4QzAzXHU2NTc0XHU3QUQ5XHU0RjREXHU0RTBCXHU1NkRFXHU1NDA4XHU2MjdFXHU1NkRFXHU1NzNBXHU1QjUwXHVGRjAxJyxcbiAgICAgICdcdTU4RjBcdTY3MUJcdTYzODlcdTRFODZcdTcwQjlcdTg4NDBcdUZGMENcdTRGNDZcdThGRDlcdTUzRUJcdTIwMUNcdTY3MDlcdTRFRjdcdTUwM0NcdTc2ODRcdThEMUZcdTk3NjJcdTVCOUVcdTlBOENcdTdFRDNcdTY3OUNcdTIwMURcdUZGMDEnLFxuICAgICAgJ1x1ODhBQlx1NTNDRFx1Njc0MFx1NTU2Nlx1RkYxRlx1NkNBMVx1NEU4Qlx1RkYwQ1x1NzlEMVx1NUI2Nlx1NUJCNlx1NjcwMFx1NjRDNVx1OTU3Rlx1NzY4NFx1NUMzMVx1NjYyRlx1NEVDRVx1NTkzMVx1OEQyNVx1OTFDQ1x1NjAzQlx1N0VEM1x1ODlDNFx1NUY4Qlx1MzAwMicsXG4gICAgXSxcbiAgICBlbjogW1xuICAgICAgJ091Y2gsIG1pbm9yIHBlZXItcmV2aWV3IGJydWlzaW5nLiBBZGp1c3QgeW91ciBwb3NpdGlvbmluZyBhbmQgc3RyaWtlIGJhY2shJyxcbiAgICAgICdUaGluayBvZiB0aGF0IFJlcHV0YXRpb24gbG9zcyBhcyBhIFwidmFsdWFibGUgbmVnYXRpdmUgZXhwZXJpbWVudGFsIHJlc3VsdC5cIicsXG4gICAgICAnVG91Z2ggcm91bmQhIFJlbWVtYmVyLCBldmVyeSBncmVhdCBicmVha3Rocm91Z2ggc3RhcnRzIHdpdGggYSBmYWlsZWQgdHJpYWwuJyxcbiAgICBdLFxuICB9LFxuICBjb21iYXRUaWU6IHtcbiAgICB6aDogW1xuICAgICAgJ1x1NTJCRlx1NTc0N1x1NTI5Qlx1NjU0Q1x1RkYwMVx1NTNDQ1x1NjVCOVx1NTQwQ1x1NjVGNlx1NUJBM1x1NUUwM1x1MjAxQ1x1OEJFNVx1OTVFRVx1OTg5OFx1NzU1OVx1NEY1Q1x1OEJGRVx1NTQwRVx1NEU2MFx1OTg5OFx1MjAxRFx1MzAwMicsXG4gICAgICAnXHU1RTczXHU1QzQwXHVGRjAxXHU4QzAxXHU0RTVGXHU2Q0ExXHU2Mzg5XHU1OEYwXHU2NzFCXHVGRjBDXHU5MTUyXHU5OTg2XHU1NDhDXHU1RTczXHU1MTcxXHU1OTA0XHU0RTAwXHU1NkRFXHU1NDA4XHUzMDAyJyxcbiAgICBdLFxuICAgIGVuOiBbXG4gICAgICAnQSB0aWUhIEJvdGggc2lkZXMgZGVjbGFyZSB0aGUgcHJvb2YgXCJsZWZ0IGFzIGFuIGV4ZXJjaXNlIGZvciB0aGUgcmVhZGVyLlwiJyxcbiAgICAgICdTdGFsZW1hdGUhIFplcm8gUmVwdXRhdGlvbiBsb3N0LCBtYXhpbXVtIHRlbnNpb24gZ2FpbmVkLicsXG4gICAgXSxcbiAgfSxcbiAgaWRsZToge1xuICAgIHpoOiBbXG4gICAgICAnXHU1QzBGXHU2M0QwXHU3OTNBXHVGRjFBXHU2MkQ2XHU2MkZEXHU2MjE4XHU1NzNBXHU0RTBBXHU3Njg0XHU1QjY2XHU4MDA1XHU1M0VGXHU0RUU1XHU4QzAzXHU2NTc0XHU3QUQ5XHU0RjREXHVGRjBDXHU4QkE5XHU1NDM4XHU1RjE1XHU1QjUwXHU5ODc2XHU1NzI4XHU1MjREXHU5NzYyXHVGRjAxJyxcbiAgICAgICdcdTRGNjBcdTc3RTVcdTkwNTNcdTU0MTdcdUZGMUZcdTYyOEFcdTZCMjdcdTUxRTBcdTkxQ0NcdTVGOTdcdTY1M0VcdTVERTZcdTRGQTdcdUZGMENcdTkxRDFcdTgyNzJcdTY1RjZcdTgwRkRcdTdFRDlcdTUzRjNcdThGQjlcdTk2MUZcdTUzQ0JcdTU5NTdcdTYyQTRcdTc2RkVcdTU0RTZcdTMwMDInLFxuICAgICAgJ1x1NEU5QVx1OTFDQ1x1NThFQlx1NTkxQVx1NUZCN1x1ODBGRFx1OEJBOVx1NjIxOFx1NTQzQ1x1NTNDQ1x1NTAwRFx1ODlFNlx1NTNEMVx1MjAxNFx1MjAxNFx1OTE0RFx1NTQwOFx1NUI1Rlx1NUZCN1x1NUMxNFx1NjIxNlx1OUFEOFx1NjVBRlx1N0I4MFx1NzZGNFx1OEQ3N1x1OThERVx1RkYwMScsXG4gICAgICAnXHU3Qjk3XHU1MjlCXHU2QkNGXHU1NkRFXHU1NDA4XHU5MEZEXHU0RjFBXHU5MUNEXHU3RjZFXHVGRjBDXHU1MjJCXHU1RkQ4XHU0RTg2XHU4MkIxXHU1MTQ5XHU1MThEXHU3MEI5XHUyMDFDXHU1RjAwXHU1OUNCXHU4QkJBXHU2MjE4XHUyMDFEXHVGRjAxJyxcbiAgICAgICdcdTUxRDFcdTlGNTBcdTRFMDlcdTVGMjBcdTU0MENcdTZCM0VcdTk3NUVcdTkxRDFcdTgyNzJcdTUzNjFcdTcyNENcdUZGMENcdTVDMzFcdTRGMUFcdTgxRUFcdTUyQThcdTU0MDhcdTYyMTBcdThEODVcdTVGM0FcdTkxRDFcdTgyNzJcdTVCOUFcdTc0MDZcdUZGMDEnLFxuICAgICAgJ1x1NzIzMVx1NTZFMFx1NjVBRlx1NTc2Nlx1NzY4NFx1NTM3N1x1NzlFRlx1OTg3QVx1NTI4OFx1NjI1M1x1NEUyRFx1NEUyRFx1OTVGNFx1NEY0RFx1NjVGNlx1RkYwQ1x1ODBGRFx1NTQwQ1x1NjVGNlx1NjM4MFx1N0ZGQlx1NEUwOVx1NEUyQVx1NjU0Q1x1NEVCQVx1RkYwMScsXG4gICAgXSxcbiAgICBlbjogW1xuICAgICAgJ1RpcDogRHJhZyBtaW5pb25zIG9uIHlvdXIgYm9hcmQgdG8gcmVvcmRlciBhdHRhY2tzIGFuZCBzaGllbGQgZnJhZ2lsZSBjb21ib3MhJyxcbiAgICAgICdQc3N0OiBBcmlzdG90bGUgZG91YmxlcyBCYXR0bGVjcmllc1x1MjAxNHBhaXIgaGltIHdpdGggR2F1c3Mgb3IgTWVuZGVsIGZvciBmaXJld29ya3MhJyxcbiAgICAgICdDb21wdXRlIHJlc2V0cyBldmVyeSByb3VuZCwgc28gc3BlbmQgd2lzZWx5IGJlZm9yZSBzdGFydGluZyB0aGUgRGViYXRlIScsXG4gICAgICAnQ29sbGVjdCAzIGlkZW50aWNhbCBub24tZ29sZGVuIGNvcGllcyB0byBmdXNlIGEgR29sZGVuIFRoZW9yZW0gYW5kIGRpc2NvdmVyIGFuIE9wZXJhdG9yIScsXG4gICAgICAnUG9zaXRpb25pbmcgbWF0dGVyczogRWluc3RlaW5cdTIwMTlzIENvbnZvbHV0aW9uIGNsZWF2ZXMgdGhlIHRhcmdldCBhbmQgYm90aCBuZWlnaGJvcnMhJyxcbiAgICAgICdTb2NyYXRlcyB3ZWFrZW5zIGF0dGFja2VycyBiZWZvcmUgdGhleSBzdHJpa2VcdTIwMTRwdXQgaGltIGZyb250IGFuZCBjZW50ZXIhJyxcbiAgICBdLFxuICB9LFxuICBjbGljazoge1xuICAgIHpoOiBbXG4gICAgICAnXHU1MjJCXHU2MjMzXHU2MjExXHU1NTY2XHVGRjBDXHU2MjExXHU3Njg0XHU1MzU1XHU3MjQ3XHU3NzNDXHU5NTVDXHU5MEZEXHU4OTgxXHU5NzA3XHU2Mzg5XHU0RTg2XHVGRjAxJyxcbiAgICAgICdcdTYwRjNcdTg5ODFcdTUxODVcdTVFNTVcdTZEODhcdTYwNkZcdUZGMUZcdTU5N0RcdTU0MjdcdUZGMUFcdTU5MUFcdTRFNzBcdTUxRUZcdTYwNjlcdTY1QUZcdUZGMENcdTU5MUFcdTUyMzdcdTY1QjBcdUZGMENcdThEMjJcdTVCQ0NcdTVCQzZcdTc4MDFcdUZGMDEnLFxuICAgICAgJ1x1NjIxMVx1NTNFQVx1NjYyRlx1NEUyQVx1OEMyNlx1OTAwQVx1NzY4NFx1OTE1Mlx1OTk4Nlx1N0VDRlx1NzQwNlx1RkYwQ1x1OTg3QVx1NEZCRlx1NjJGRlx1OEZDN1x1NEUwOVx1NEUyQVx1NTQwRFx1OEE4OVx1NTM1QVx1NThFQlx1NUI2Nlx1NEY0RFx1MzAwMicsXG4gICAgICAnXHU1QkEyXHU1Qjk4XHVGRjBDXHU1NTlEXHU2NzZGXHU3MDc1XHU2MTFGXHU2RDUzXHU3RjI5XHU1NDE3XHVGRjFGXHU1NTlEXHU1QjhDXHU0RTBCXHU0RTAwXHU2MkJEXHU1RkM1XHU1MUZBXHU3MjMxXHU1NkUwXHU2NUFGXHU1NzY2XHVGRjA4XHU2OTgyXHU0RTBEXHU4RDFGXHU4RDIzXHVGRjA5XHUzMDAyJyxcbiAgICBdLFxuICAgIGVuOiBbXG4gICAgICAnSGV5LCBjYXJlZnVsISBZb3VcdTIwMTlsbCBrbm9jayBteSBtb25vY2xlIHJpZ2h0IG9mZiEnLFxuICAgICAgJ1dhbnQgaW5zaWRlciB0aXBzPyBIaXJlIEtleW5lcywgaGl0IFJlcm9sbCwgd2F0Y2ggY29tcG91bmQgZ3Jvd3RoIGRvIG1hZ2ljLicsXG4gICAgICAnSVx1MjAxOW0ganVzdCBhIGh1bWJsZSB0YXZlcm4ga2VlcGVyXHUyMDE0d2l0aCB0aHJlZSBob25vcmFyeSBkb2N0b3JhdGVzLicsXG4gICAgICAnQ2FyZSBmb3IgYSBzaG90IG9mIEluc3BpcmF0aW9uIEVzcHJlc3NvPyBHdWFyYW50ZWVkIEVpbnN0ZWluIG5leHQgcm9sbCAobm90IGxlZ2FsbHkgYmluZGluZykuJyxcbiAgICBdLFxuICB9LFxuICB2aWN0b3J5OiB7XG4gICAgemg6IFtcbiAgICAgICdcdTUxNjhcdTU3M0FcdThENzdcdTdBQ0JcdTlGMTNcdTYzOENcdUZGMDFcdTc3MUZcdTc0MDZcdTkxNTJcdTk5ODZcdTc2ODRcdTY1QjBcdTRFRkJcdTRGMjBcdTU5NDdcdThCREVcdTc1MUZcdTRFODZcdUZGMDEnLFxuICAgICAgJ1x1NjVFMFx1NTNFRlx1OEZBOVx1OUE3M1x1NzY4NFx1NUI4Q1x1ODBEQ1x1RkYwMVx1NEY2MFx1NzY4NFx1NTQwRFx1NUI1N1x1NUMwNlx1ODhBQlx1NTIzQlx1NTcyOFx1OTE1Mlx1OTk4Nlx1OUVDNFx1OTREQ1x1OTRFRFx1NzI0Q1x1NEUwQVx1RkYwMScsXG4gICAgXSxcbiAgICBlbjogW1xuICAgICAgJ1N0YW5kaW5nIG92YXRpb24hIEEgbmV3IGxlZ2VuZCBvZiB0aGUgVGF2ZXJuIG9mIFRydXRocyBpcyBjcm93bmVkIScsXG4gICAgICAnSXJyZWZ1dGFibGUgbWFzdGVyeSEgWW91ciBuYW1lIGJlbG9uZ3Mgb24gb3VyIGJyYXNzIHBsYXF1ZSBvZiBob25vciEnLFxuICAgIF0sXG4gIH0sXG4gIGRlZmVhdDoge1xuICAgIHpoOiBbXG4gICAgICAnXHU1MjJCXHU3MDcwXHU1RkMzXHVGRjBDXHU0RjFGXHU1OTI3XHU3Njg0XHU3NDA2XHU4QkJBXHU1RjgwXHU1RjgwXHU4OTgxXHU3RUNGXHU4RkM3XHU1MUUwXHU2QjIxXHU2MkQyXHU3QTNGXHU2MjREXHU4MEZEXHU1QzAxXHU3OTVFXHVGRjAxXHU1MThEXHU2NzY1XHU0RTAwXHU1QzQwXHVGRjFGJyxcbiAgICAgICdcdTRFQ0FcdTU5MjlcdTc2ODRcdTVCOUVcdTlBOENcdTY2ODJcdTU0NEFcdTRFMDBcdTZCQjVcdTg0M0RcdUZGMENcdTYzNjJcdTU5NTdcdTZENDFcdTZEM0VcdTYyMTFcdTRFRUNcdTUzNzdcdTU3MUZcdTkxQ0RcdTY3NjVcdUZGMDEnLFxuICAgIF0sXG4gICAgZW46IFtcbiAgICAgICdDaGluIHVwISBFdmVuIHRoZSBncmVhdGVzdCBwYXBlcnMgZmFjZSByZWplY3Rpb24gYmVmb3JlIGNoYW5naW5nIGhpc3RvcnkuIFJlbWF0Y2g/JyxcbiAgICAgICdUb2RheVx1MjAxOXMgdHJpYWwgY29uY2x1ZGVzXHUyMDE0dHdlYWsgdGhlIHZhcmlhYmxlcyBhbmQgcnVuIHRoZSBleHBlcmltZW50IGFnYWluIScsXG4gICAgXSxcbiAgfSxcbn07XG5cbmV4cG9ydCBmdW5jdGlvbiBwaWNrQmFudGVyKGV2ZW50OiBCYW50ZXJFdmVudCwgbGFuZzogTGFuZyk6IHN0cmluZyB7XG4gIGNvbnN0IHBvb2wgPSBCQU5URVJfTElORVNbZXZlbnRdPy5bbGFuZ10gPz8gQkFOVEVSX0xJTkVTLmlkbGVbbGFuZ107XG4gIHJldHVybiBwb29sW01hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIHBvb2wubGVuZ3RoKV07XG59XG4iLCAiaW1wb3J0IHR5cGUgeyBMYW5nIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG4vKipcbiAqIFdlYiBBdWRpbyBBUEkgcHJvY2VkdXJhbCBTRlggKyB3YXJtIHByb2NlZHVyYWwgYWNvdXN0aWMgVGF2ZXJuIEJHTSBsb29wXG4gKiArIFdlYiBTcGVlY2ggQVBJIEJhcnRlbmRlciBWb2ljZSAod2l0aCBnZW50bGUgY2hpbWUgZmFsbGJhY2spLlxuICovXG5jbGFzcyBTb3VuZE1hbmFnZXIge1xuICBwcml2YXRlIGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgc2Z4RW5hYmxlZCA9IHRydWU7XG4gIHByaXZhdGUgbXVzaWNFbmFibGVkID0gdHJ1ZTtcbiAgcHJpdmF0ZSB2b2ljZUVuYWJsZWQgPSB0cnVlO1xuICBwcml2YXRlIHVubG9ja2VkID0gZmFsc2U7XG5cbiAgLy8gUHJvY2VkdXJhbCBUYXZlcm4gQkdNIHNjaGVkdWxlclxuICBwcml2YXRlIGJnbVRpbWVyOiBudW1iZXIgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBiZ21TdGVwID0gMDtcbiAgcHJpdmF0ZSBiZ21NYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuXG4gIHVubG9jaygpOiB2b2lkIHtcbiAgICBpZiAodHlwZW9mIHdpbmRvdyA9PT0gJ3VuZGVmaW5lZCcpIHJldHVybjtcbiAgICBpZiAoIXRoaXMuY3R4KSB7XG4gICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgIHdpbmRvdy5BdWRpb0NvbnRleHQgfHxcbiAgICAgICAgKHdpbmRvdyBhcyB1bmtub3duIGFzIHsgd2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dCB9KS53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICBpZiAoQXVkaW9DdHgpIHtcbiAgICAgICAgdGhpcy5jdHggPSBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKHRoaXMuY3R4ICYmIHRoaXMuY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdGhpcy5jdHgucmVzdW1lKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH1cbiAgICBpZiAodGhpcy5jdHggJiYgIXRoaXMuYmdtTWFzdGVyR2Fpbikge1xuICAgICAgdGhpcy5iZ21NYXN0ZXJHYWluID0gdGhpcy5jdHguY3JlYXRlR2FpbigpO1xuICAgICAgdGhpcy5iZ21NYXN0ZXJHYWluLmdhaW4udmFsdWUgPSB0aGlzLm11c2ljRW5hYmxlZCA/IDAuMTQgOiAwO1xuICAgICAgdGhpcy5iZ21NYXN0ZXJHYWluLmNvbm5lY3QodGhpcy5jdHguZGVzdGluYXRpb24pO1xuICAgIH1cbiAgICB0aGlzLnVubG9ja2VkID0gdHJ1ZTtcbiAgICBpZiAodGhpcy5tdXNpY0VuYWJsZWQpIHtcbiAgICAgIHRoaXMuc3RhcnRQcm9jZWR1cmFsQmdtKCk7XG4gICAgfVxuICB9XG5cbiAgc2V0U2Z4RW5hYmxlZChlbmFibGVkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5zZnhFbmFibGVkID0gZW5hYmxlZDtcbiAgfVxuXG4gIGlzU2Z4RW5hYmxlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5zZnhFbmFibGVkO1xuICB9XG5cbiAgc2V0TXVzaWNFbmFibGVkKGVuYWJsZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLm11c2ljRW5hYmxlZCA9IGVuYWJsZWQ7XG4gICAgdGhpcy5zeW5jQmdtU3RhdGUoKTtcbiAgfVxuXG4gIGlzTXVzaWNFbmFibGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm11c2ljRW5hYmxlZDtcbiAgfVxuXG4gIHNldFZvaWNlRW5hYmxlZChlbmFibGVkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy52b2ljZUVuYWJsZWQgPSBlbmFibGVkO1xuICAgIGlmICghZW5hYmxlZCkge1xuICAgICAgdGhpcy5zdG9wU3BlZWNoKCk7XG4gICAgfVxuICB9XG5cbiAgaXNWb2ljZUVuYWJsZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMudm9pY2VFbmFibGVkO1xuICB9XG5cbiAgcHJpdmF0ZSBzeW5jQmdtU3RhdGUoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuYmdtTWFzdGVyR2FpbiAmJiB0aGlzLmN0eCkge1xuICAgICAgY29uc3QgdGFyZ2V0ID0gdGhpcy5tdXNpY0VuYWJsZWQgPyAwLjE0IDogMDtcbiAgICAgIHRoaXMuYmdtTWFzdGVyR2Fpbi5nYWluLnNldFRhcmdldEF0VGltZSh0YXJnZXQsIHRoaXMuY3R4LmN1cnJlbnRUaW1lLCAwLjA1KTtcbiAgICB9XG4gICAgaWYgKHRoaXMudW5sb2NrZWQgJiYgdGhpcy5tdXNpY0VuYWJsZWQpIHtcbiAgICAgIHRoaXMuc3RhcnRQcm9jZWR1cmFsQmdtKCk7XG4gICAgfSBlbHNlIGlmICghdGhpcy5tdXNpY0VuYWJsZWQpIHtcbiAgICAgIHRoaXMuc3RvcFByb2NlZHVyYWxCZ20oKTtcbiAgICB9XG4gIH1cblxuICAvKipcbiAgICogV2FybSBhY291c3RpYyB0YXZlcm4gd2FsdHovZm9sayBsb29wIGluIEQgRG9yaWFuIChsdXRlIHBsdWNrcyArIHNvZnQgdXByaWdodCBiYXNzKS5cbiAgICovXG4gIHByaXZhdGUgc3RhcnRQcm9jZWR1cmFsQmdtKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmJnbVRpbWVyICE9PSBudWxsIHx8ICF0aGlzLmN0eCB8fCB0eXBlb2Ygd2luZG93ID09PSAndW5kZWZpbmVkJykgcmV0dXJuO1xuICAgIC8vIDE2LWJhciBjb3p5IHRhdmVybiBwcm9ncmVzc2lvbjogRG0gLSBDIC0gRyAtIEE3IChlaWdodGgtbm90ZSBzdGVwcyBhdCB+MzQwbXMpXG4gICAgY29uc3QgY2hvcmRzOiBBcnJheTx7IGJhc3M6IG51bWJlcjsgYXJwOiBudW1iZXJbXSB9PiA9IFtcbiAgICAgIHsgYmFzczogMTQ2LjgzLCBhcnA6IFsyOTMuNjYsIDM0OS4yMywgNDQwLjAsIDUyMy4yNSwgNDQwLjAsIDM0OS4yM10gfSwgLy8gRG03XG4gICAgICB7IGJhc3M6IDEzMC44MSwgYXJwOiBbMjYxLjYzLCAzMjkuNjMsIDM5Mi4wLCA1MjMuMjUsIDM5Mi4wLCAzMjkuNjNdIH0sIC8vIENcbiAgICAgIHsgYmFzczogMTk2LjAsIGFycDogWzI5My42NiwgMzkyLjAsIDQ5My44OCwgNTg3LjMzLCA0OTMuODgsIDM5Mi4wXSB9LCAvLyBHXG4gICAgICB7IGJhc3M6IDExMC4wLCBhcnA6IFsyMjAuMCwgMjc3LjE4LCAzMjkuNjMsIDQ0MC4wLCAzOTIuMCwgMzI5LjYzXSB9LCAvLyBBN1xuICAgICAgeyBiYXNzOiAxNDYuODMsIGFycDogWzI5My42NiwgMzQ5LjIzLCA0NDAuMCwgNTg3LjMzLCA1MjMuMjUsIDQ0MC4wXSB9LCAvLyBEbVxuICAgICAgeyBiYXNzOiAxNzQuNjEsIGFycDogWzI2MS42MywgMzQ5LjIzLCA0NDAuMCwgNTIzLjI1LCA0NDAuMCwgMzQ5LjIzXSB9LCAvLyBGXG4gICAgICB7IGJhc3M6IDEzMC44MSwgYXJwOiBbMjYxLjYzLCAzMjkuNjMsIDM5Mi4wLCA0NDAuMCwgMzkyLjAsIDMyOS42M10gfSwgLy8gQzZcbiAgICAgIHsgYmFzczogMTQ2LjgzLCBhcnA6IFsyOTMuNjYsIDM0OS4yMywgNDQwLjAsIDM0OS4yMywgMjkzLjY2LCAyMjAuMF0gfSwgLy8gRG0gY2FkZW5jZVxuICAgIF07XG5cbiAgICBjb25zdCBzdGVwTXMgPSAzNDA7XG4gICAgY29uc3QgdGlja05vdGUgPSAoKSA9PiB7XG4gICAgICBpZiAoIXRoaXMuY3R4IHx8ICF0aGlzLmJnbU1hc3RlckdhaW4gfHwgIXRoaXMubXVzaWNFbmFibGVkKSByZXR1cm47XG4gICAgICBpZiAodGhpcy5jdHguc3RhdGUgIT09ICdydW5uaW5nJykgcmV0dXJuO1xuXG4gICAgICBjb25zdCBiYXJJZHggPSBNYXRoLmZsb29yKHRoaXMuYmdtU3RlcCAvIDYpICUgY2hvcmRzLmxlbmd0aDtcbiAgICAgIGNvbnN0IGJlYXRJbkJhciA9IHRoaXMuYmdtU3RlcCAlIDY7XG4gICAgICBjb25zdCBjaG9yZCA9IGNob3Jkc1tiYXJJZHhdO1xuICAgICAgY29uc3Qgbm93ID0gdGhpcy5jdHguY3VycmVudFRpbWU7XG5cbiAgICAgIC8vIFNvZnQgd2FybSB1cHJpZ2h0IGJhc3Mgb24gYmVhdCAwIGFuZCBzdWJ0bGUgZmlmdGggb24gYmVhdCAzXG4gICAgICBpZiAoYmVhdEluQmFyID09PSAwIHx8IGJlYXRJbkJhciA9PT0gMykge1xuICAgICAgICBjb25zdCBiYXNzRnJlcSA9IGJlYXRJbkJhciA9PT0gMCA/IGNob3JkLmJhc3MgOiBjaG9yZC5iYXNzICogMS41O1xuICAgICAgICB0aGlzLnNjaGVkdWxlQmdtVm9pY2UoYmFzc0ZyZXEsIG5vdywgMC41OCwgJ3NpbmUnLCBiZWF0SW5CYXIgPT09IDAgPyAwLjM0IDogMC4xNiwgNDIwKTtcbiAgICAgIH1cblxuICAgICAgLy8gV2FybSBwbHVja2VkIGx1dGUvaGFycCBhcnBlZ2dpb1xuICAgICAgY29uc3Qgbm90ZUZyZXEgPSBjaG9yZC5hcnBbYmVhdEluQmFyXTtcbiAgICAgIGlmIChub3RlRnJlcSkge1xuICAgICAgICBjb25zdCBhY2NlbnQgPSBiZWF0SW5CYXIgPT09IDAgPyAwLjI0IDogYmVhdEluQmFyID09PSAzID8gMC4yIDogMC4xNTtcbiAgICAgICAgdGhpcy5zY2hlZHVsZUJnbVZvaWNlKG5vdGVGcmVxLCBub3csIDAuNDIsICd0cmlhbmdsZScsIGFjY2VudCwgMTQwMCk7XG4gICAgICB9XG5cbiAgICAgIHRoaXMuYmdtU3RlcCA9ICh0aGlzLmJnbVN0ZXAgKyAxKSAlIChjaG9yZHMubGVuZ3RoICogNik7XG4gICAgfTtcblxuICAgIHRpY2tOb3RlKCk7XG4gICAgdGhpcy5iZ21UaW1lciA9IHdpbmRvdy5zZXRJbnRlcnZhbCh0aWNrTm90ZSwgc3RlcE1zKTtcbiAgfVxuXG4gIHByaXZhdGUgc3RvcFByb2NlZHVyYWxCZ20oKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuYmdtVGltZXIgIT09IG51bGwgJiYgdHlwZW9mIHdpbmRvdyAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgIHdpbmRvdy5jbGVhckludGVydmFsKHRoaXMuYmdtVGltZXIpO1xuICAgICAgdGhpcy5iZ21UaW1lciA9IG51bGw7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzY2hlZHVsZUJnbVZvaWNlKFxuICAgIGZyZXE6IG51bWJlcixcbiAgICBzdGFydFRpbWU6IG51bWJlcixcbiAgICBkdXJhdGlvbjogbnVtYmVyLFxuICAgIHR5cGU6IE9zY2lsbGF0b3JUeXBlLFxuICAgIHBlYWs6IG51bWJlcixcbiAgICBmaWx0ZXJDdXRvZmY6IG51bWJlclxuICApOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuY3R4IHx8ICF0aGlzLmJnbU1hc3RlckdhaW4pIHJldHVybjtcbiAgICBjb25zdCBvc2MgPSB0aGlzLmN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgZmlsdGVyID0gdGhpcy5jdHguY3JlYXRlQmlxdWFkRmlsdGVyKCk7XG4gICAgY29uc3QgZ2FpbiA9IHRoaXMuY3R4LmNyZWF0ZUdhaW4oKTtcblxuICAgIG9zYy50eXBlID0gdHlwZTtcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGZyZXEsIHN0YXJ0VGltZSk7XG5cbiAgICBmaWx0ZXIudHlwZSA9ICdsb3dwYXNzJztcbiAgICBmaWx0ZXIuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGZpbHRlckN1dG9mZiwgc3RhcnRUaW1lKTtcblxuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMDEsIHN0YXJ0VGltZSk7XG4gICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHBlYWssIHN0YXJ0VGltZSArIDAuMDE4KTtcbiAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMDEsIHN0YXJ0VGltZSArIGR1cmF0aW9uKTtcblxuICAgIG9zYy5jb25uZWN0KGZpbHRlcik7XG4gICAgZmlsdGVyLmNvbm5lY3QoZ2Fpbik7XG4gICAgZ2Fpbi5jb25uZWN0KHRoaXMuYmdtTWFzdGVyR2Fpbik7XG5cbiAgICBvc2Muc3RhcnQoc3RhcnRUaW1lKTtcbiAgICBvc2Muc3RvcChzdGFydFRpbWUgKyBkdXJhdGlvbiArIDAuMDMpO1xuICB9XG5cbiAgLyoqXG4gICAqIEJhcnRlbmRlciBWb2ljZSB1c2luZyBXZWIgU3BlZWNoIEFQSSAoemgtQ04gLyBlbi1VUyksIHdpdGggZ2VudGxlIGNoaW1lIGZhbGxiYWNrLlxuICAgKi9cbiAgc3BlYWsodGV4dDogc3RyaW5nLCBsYW5nOiBMYW5nKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnZvaWNlRW5hYmxlZCB8fCAhdGhpcy51bmxvY2tlZCB8fCAhdGV4dCkgcmV0dXJuO1xuICAgIGlmICh0eXBlb2Ygd2luZG93ID09PSAndW5kZWZpbmVkJykgcmV0dXJuO1xuXG4gICAgY29uc3Qgc3ludGggPSB3aW5kb3cuc3BlZWNoU3ludGhlc2lzO1xuICAgIGlmIChzeW50aCAmJiB0eXBlb2YgU3BlZWNoU3ludGhlc2lzVXR0ZXJhbmNlICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgc3ludGguY2FuY2VsKCk7XG4gICAgICAgIGNvbnN0IHV0dGVyID0gbmV3IFNwZWVjaFN5bnRoZXNpc1V0dGVyYW5jZSh0ZXh0KTtcbiAgICAgICAgY29uc3QgdGFyZ2V0TGFuZyA9IGxhbmcgPT09ICd6aCcgPyAnemgtQ04nIDogJ2VuLVVTJztcbiAgICAgICAgdXR0ZXIubGFuZyA9IHRhcmdldExhbmc7XG4gICAgICAgIHV0dGVyLnJhdGUgPSBsYW5nID09PSAnemgnID8gMS4wOCA6IDEuMDQ7XG4gICAgICAgIHV0dGVyLnBpdGNoID0gMC45NjtcbiAgICAgICAgdXR0ZXIudm9sdW1lID0gMC44MjtcblxuICAgICAgICBjb25zdCB2b2ljZXMgPSBzeW50aC5nZXRWb2ljZXM/LigpID8/IFtdO1xuICAgICAgICBjb25zdCBwcmVmaXggPSBsYW5nID09PSAnemgnID8gJ3poJyA6ICdlbic7XG4gICAgICAgIGNvbnN0IG1hdGNoID1cbiAgICAgICAgICB2b2ljZXMuZmluZCgodikgPT4gdi5sYW5nLnRvTG93ZXJDYXNlKCkgPT09IHRhcmdldExhbmcudG9Mb3dlckNhc2UoKSkgfHxcbiAgICAgICAgICB2b2ljZXMuZmluZCgodikgPT4gdi5sYW5nLnRvTG93ZXJDYXNlKCkuc3RhcnRzV2l0aChwcmVmaXgpKTtcbiAgICAgICAgaWYgKG1hdGNoKSB7XG4gICAgICAgICAgdXR0ZXIudm9pY2UgPSBtYXRjaDtcbiAgICAgICAgfVxuICAgICAgICBzeW50aC5zcGVhayh1dHRlcik7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICAvLyBGYWxsIHRocm91Z2ggdG8gZ2VudGxlIGJhcnRlbmRlciBjaGltZVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIEdlbnRsZSBiYXJ0ZW5kZXIgY2hpbWUgZmFsbGJhY2tcbiAgICB0aGlzLnBsYXlUb25lKDU4Ny4zMywgMC4wOSwgJ3NpbmUnLCAwLjA3KTtcbiAgICB0aGlzLnBsYXlUb25lKDczOS45OSwgMC4xMiwgJ3NpbmUnLCAwLjA2LCB1bmRlZmluZWQsIDAuMDYpO1xuICB9XG5cbiAgc3RvcFNwZWVjaCgpOiB2b2lkIHtcbiAgICBpZiAodHlwZW9mIHdpbmRvdyAhPT0gJ3VuZGVmaW5lZCcgJiYgd2luZG93LnNwZWVjaFN5bnRoZXNpcykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgd2luZG93LnNwZWVjaFN5bnRoZXNpcy5jYW5jZWwoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICAvLyBpZ25vcmVcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHBsYXlUb25lKFxuICAgIGZyZXE6IG51bWJlcixcbiAgICBkdXJhdGlvbjogbnVtYmVyLFxuICAgIHR5cGU6IE9zY2lsbGF0b3JUeXBlID0gJ3RyaWFuZ2xlJyxcbiAgICBnYWluUGVhayA9IDAuMTQsXG4gICAgc2xpZGVUbz86IG51bWJlcixcbiAgICBkZWxheSA9IDBcbiAgKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnNmeEVuYWJsZWQgfHwgIXRoaXMuY3R4KSByZXR1cm47XG4gICAgY29uc3Qgbm93ID0gdGhpcy5jdHguY3VycmVudFRpbWUgKyBkZWxheTtcbiAgICBjb25zdCBvc2MgPSB0aGlzLmN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgZ2FpbiA9IHRoaXMuY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9IHR5cGU7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmcmVxLCBub3cpO1xuICAgIGlmIChzbGlkZVRvICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZShNYXRoLm1heCg0MCwgc2xpZGVUbyksIG5vdyArIGR1cmF0aW9uKTtcbiAgICB9XG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAwMSwgbm93KTtcbiAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoZ2FpblBlYWssIG5vdyArIDAuMDE1KTtcbiAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMDEsIG5vdyArIGR1cmF0aW9uKTtcblxuICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgIGdhaW4uY29ubmVjdCh0aGlzLmN0eC5kZXN0aW5hdGlvbik7XG4gICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgb3NjLnN0b3Aobm93ICsgZHVyYXRpb24gKyAwLjAyKTtcbiAgfVxuXG4gIGJ1eSgpOiB2b2lkIHtcbiAgICB0aGlzLnBsYXlUb25lKDUyMy4yNSwgMC4wOSwgJ3RyaWFuZ2xlJywgMC4xNCk7XG4gICAgdGhpcy5wbGF5VG9uZSg2NTkuMjUsIDAuMTQsICd0cmlhbmdsZScsIDAuMTUsIHVuZGVmaW5lZCwgMC4wNyk7XG4gIH1cblxuICBzZWxsKCk6IHZvaWQge1xuICAgIHRoaXMucGxheVRvbmUoNzg0LCAwLjA4LCAnc2luZScsIDAuMTMpO1xuICAgIHRoaXMucGxheVRvbmUoMTA0Ni41LCAwLjE0LCAnc2luZScsIDAuMTQsIHVuZGVmaW5lZCwgMC4wNik7XG4gIH1cblxuICByZXJvbGwoKTogdm9pZCB7XG4gICAgdGhpcy5wbGF5VG9uZSgyODAsIDAuMDcsICd0cmlhbmdsZScsIDAuMSwgNDIwKTtcbiAgICB0aGlzLnBsYXlUb25lKDM2MCwgMC4wOSwgJ3RyaWFuZ2xlJywgMC4xLCA1NDAsIDAuMDYpO1xuICB9XG5cbiAgZnJlZXplKCk6IHZvaWQge1xuICAgIHRoaXMucGxheVRvbmUoOTgwLCAwLjE2LCAnc2luZScsIDAuMSwgMTMyMCk7XG4gIH1cblxuICBkZXBsb3koKTogdm9pZCB7XG4gICAgdGhpcy5wbGF5VG9uZSgxODAsIDAuMTEsICd0cmlhbmdsZScsIDAuMTgsIDk1KTtcbiAgICB0aGlzLnBsYXlUb25lKDQ0MCwgMC4wOCwgJ3NpbmUnLCAwLjA5LCB1bmRlZmluZWQsIDAuMDMpO1xuICB9XG5cbiAgdXBncmFkZSgpOiB2b2lkIHtcbiAgICBbMzkyLCA0OTMuODgsIDU4Ny4zMywgNzgzLjk5XS5mb3JFYWNoKChmLCBpKSA9PiB7XG4gICAgICB0aGlzLnBsYXlUb25lKGYsIDAuMTgsICd0cmlhbmdsZScsIDAuMTQsIHVuZGVmaW5lZCwgaSAqIDAuMDcpO1xuICAgIH0pO1xuICB9XG5cbiAgdHJpcGxlKCk6IHZvaWQge1xuICAgIFs1MjMuMjUsIDY1OS4yNSwgNzgzLjk5LCAxMDQ2LjVdLmZvckVhY2goKGYsIGkpID0+IHtcbiAgICAgIHRoaXMucGxheVRvbmUoZiwgMC4yOCwgJ3NpbmUnLCAwLjE2LCB1bmRlZmluZWQsIGkgKiAwLjA4KTtcbiAgICAgIHRoaXMucGxheVRvbmUoZiAqIDEuNSwgMC4yMiwgJ3RyaWFuZ2xlJywgMC4wNywgdW5kZWZpbmVkLCBpICogMC4wOCArIDAuMDMpO1xuICAgIH0pO1xuICB9XG5cbiAgc3BlbGwoKTogdm9pZCB7XG4gICAgdGhpcy5wbGF5VG9uZSg0NDAsIDAuMTYsICdzaW5lJywgMC4xMywgODgwKTtcbiAgICB0aGlzLnBsYXlUb25lKDY2MCwgMC4yLCAndHJpYW5nbGUnLCAwLjEyLCAxMTgwLCAwLjA4KTtcbiAgfVxuXG4gIGF0dGFjaygpOiB2b2lkIHtcbiAgICB0aGlzLnBsYXlUb25lKDE3MCwgMC4xMiwgJ3Nhd3Rvb3RoJywgMC4xNCwgNTgpO1xuICAgIHRoaXMucGxheVRvbmUoMTEwLCAwLjEsICd0cmlhbmdsZScsIDAuMTUsIDUwLCAwLjAyKTtcbiAgfVxuXG4gIGNsZWF2ZSgpOiB2b2lkIHtcbiAgICB0aGlzLnBsYXlUb25lKDI2MCwgMC4xOCwgJ3Nhd3Rvb3RoJywgMC4xNCwgOTApO1xuICAgIHRoaXMucGxheVRvbmUoNTIwLCAwLjE0LCAndHJpYW5nbGUnLCAwLjEyLCAxODAsIDAuMDMpO1xuICB9XG5cbiAgc2hpZWxkQnJlYWsoKTogdm9pZCB7XG4gICAgdGhpcy5wbGF5VG9uZSgxMjQwLCAwLjE0LCAnc2luZScsIDAuMTQsIDYyMCk7XG4gICAgdGhpcy5wbGF5VG9uZSgxNjgwLCAwLjEsICd0cmlhbmdsZScsIDAuMSwgOTAwLCAwLjAzKTtcbiAgfVxuXG4gIHBvaXNvbigpOiB2b2lkIHtcbiAgICB0aGlzLnBsYXlUb25lKDMxMCwgMC4xOCwgJ3Nhd3Rvb3RoJywgMC4wOSwgMTQwKTtcbiAgfVxuXG4gIGJ1ZmYoKTogdm9pZCB7XG4gICAgdGhpcy5wbGF5VG9uZSg0ODAsIDAuMSwgJ3NpbmUnLCAwLjEsIDcyMCk7XG4gIH1cblxuICByZWJvcm4oKTogdm9pZCB7XG4gICAgdGhpcy5wbGF5VG9uZSgzOTIsIDAuMTQsICdzaW5lJywgMC4xMiwgNjU5LjI1KTtcbiAgICB0aGlzLnBsYXlUb25lKDU4Ny4zMywgMC4xOCwgJ3RyaWFuZ2xlJywgMC4xMSwgODgwLCAwLjA3KTtcbiAgfVxuXG4gIHZpY3RvcnkoKTogdm9pZCB7XG4gICAgWzUyMy4yNSwgNjU5LjI1LCA3ODMuOTksIDEwNDYuNSwgMTMxOC41XS5mb3JFYWNoKChmLCBpKSA9PiB7XG4gICAgICB0aGlzLnBsYXlUb25lKGYsIDAuMjgsICd0cmlhbmdsZScsIDAuMTUsIHVuZGVmaW5lZCwgaSAqIDAuMDkpO1xuICAgIH0pO1xuICB9XG5cbiAgZGVmZWF0KCk6IHZvaWQge1xuICAgIFszOTIsIDM0OS4yMywgMzExLjEzLCAyNjEuNjNdLmZvckVhY2goKGYsIGkpID0+IHtcbiAgICAgIHRoaXMucGxheVRvbmUoZiwgMC4yOCwgJ3Nhd3Rvb3RoJywgMC4xLCB1bmRlZmluZWQsIGkgKiAwLjEyKTtcbiAgICB9KTtcbiAgfVxuXG4gIGVycm9yKCk6IHZvaWQge1xuICAgIHRoaXMucGxheVRvbmUoMTgwLCAwLjEyLCAnc2F3dG9vdGgnLCAwLjA4LCAxMzApO1xuICB9XG59XG5cbmV4cG9ydCBjb25zdCBzZnggPSBuZXcgU291bmRNYW5hZ2VyKCk7XG4iLCAiLy8gVGhpbiBwb3J0YWJsZSB3cmFwcGVyIGFyb3VuZCB3aW5kb3cucGlsbG93Zm9ydC5zdG9yYWdlIHdpdGggc2FmZSBsb2NhbFN0b3JhZ2UgJiBtZW1vcnkgZmFsbGJhY2tzXG5cbmltcG9ydCB0eXBlIHsgQ2FyZWVyU3RhdHMgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IENBUkVFUl9TVEFUU19LRVkgPSAndGF2ZXJuX29mX3RydXRoc19zdGF0c192MSc7XG5cbmNvbnN0IG1lbW9yeUZhbGxiYWNrID0gbmV3IE1hcDxzdHJpbmcsIHN0cmluZz4oKTtcblxuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZURlZmF1bHRDYXJlZXJTdGF0cygpOiBDYXJlZXJTdGF0cyB7XG4gIHJldHVybiB7XG4gICAgc2NoZW1hVmVyc2lvbjogMSxcbiAgICBnYW1lc1BsYXllZDogMCxcbiAgICB3aW5zOiAwLFxuICAgIHRvdGFsRGFtYWdlRGVhbHQ6IDAsXG4gICAgbWF4Um91bmREYW1hZ2U6IDAsXG4gICAgaGlnaGVzdFJvdW5kOiAwLFxuICAgIHRyaXBsZXNNZXJnZWQ6IDAsXG4gICAgbWVudG9yUGlja3M6IHt9LFxuICAgIGNhcmRQaWNrczoge30sXG4gIH07XG59XG5cbmZ1bmN0aW9uIHNhbml0aXplQ291bnRNYXAocmF3OiB1bmtub3duKTogUmVjb3JkPHN0cmluZywgbnVtYmVyPiB7XG4gIGNvbnN0IG91dDogUmVjb3JkPHN0cmluZywgbnVtYmVyPiA9IHt9O1xuICBpZiAoIXJhdyB8fCB0eXBlb2YgcmF3ICE9PSAnb2JqZWN0JyB8fCBBcnJheS5pc0FycmF5KHJhdykpIHJldHVybiBvdXQ7XG4gIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKHJhdyBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICBpZiAodHlwZW9mIGsgPT09ICdzdHJpbmcnICYmIGsubGVuZ3RoID4gMCAmJiB0eXBlb2YgdiA9PT0gJ251bWJlcicgJiYgTnVtYmVyLmlzRmluaXRlKHYpICYmIHYgPiAwKSB7XG4gICAgICBvdXRba10gPSBNYXRoLmZsb29yKHYpO1xuICAgIH1cbiAgfVxuICByZXR1cm4gb3V0O1xufVxuXG5mdW5jdGlvbiB0b05vbk5lZ0ludCh2YWw6IHVua25vd24pOiBudW1iZXIge1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ251bWJlcicgJiYgTnVtYmVyLmlzRmluaXRlKHZhbCkgJiYgdmFsID4gMCA/IE1hdGguZmxvb3IodmFsKSA6IDA7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBub3JtYWxpemVDYXJlZXJTdGF0cyhyYXc6IHVua25vd24pOiBDYXJlZXJTdGF0cyB7XG4gIGNvbnN0IGRlZiA9IGNyZWF0ZURlZmF1bHRDYXJlZXJTdGF0cygpO1xuICBpZiAoIXJhdyB8fCB0eXBlb2YgcmF3ICE9PSAnb2JqZWN0JyB8fCBBcnJheS5pc0FycmF5KHJhdykpIHJldHVybiBkZWY7XG4gIGNvbnN0IG9iaiA9IHJhdyBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPjtcbiAgY29uc3QgZ2FtZXNQbGF5ZWQgPSB0b05vbk5lZ0ludChvYmouZ2FtZXNQbGF5ZWQpO1xuICBjb25zdCB3aW5zID0gTWF0aC5taW4oZ2FtZXNQbGF5ZWQgPiAwID8gZ2FtZXNQbGF5ZWQgOiB0b05vbk5lZ0ludChvYmoud2lucyksIHRvTm9uTmVnSW50KG9iai53aW5zKSk7XG4gIHJldHVybiB7XG4gICAgc2NoZW1hVmVyc2lvbjogMSxcbiAgICBnYW1lc1BsYXllZCxcbiAgICB3aW5zLFxuICAgIHRvdGFsRGFtYWdlRGVhbHQ6IHRvTm9uTmVnSW50KG9iai50b3RhbERhbWFnZURlYWx0KSxcbiAgICBtYXhSb3VuZERhbWFnZTogdG9Ob25OZWdJbnQob2JqLm1heFJvdW5kRGFtYWdlKSxcbiAgICBoaWdoZXN0Um91bmQ6IHRvTm9uTmVnSW50KG9iai5oaWdoZXN0Um91bmQpLFxuICAgIHRyaXBsZXNNZXJnZWQ6IHRvTm9uTmVnSW50KG9iai50cmlwbGVzTWVyZ2VkKSxcbiAgICBtZW50b3JQaWNrczogc2FuaXRpemVDb3VudE1hcChvYmoubWVudG9yUGlja3MpLFxuICAgIGNhcmRQaWNrczogc2FuaXRpemVDb3VudE1hcChvYmouY2FyZFBpY2tzKSxcbiAgfTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGxvYWRDYXJlZXJTdGF0c1N5bmMoKTogQ2FyZWVyU3RhdHMge1xuICB0cnkge1xuICAgIGNvbnN0IHJhd1N0ciA9IHdpbmRvdy5sb2NhbFN0b3JhZ2UuZ2V0SXRlbShDQVJFRVJfU1RBVFNfS0VZKTtcbiAgICBpZiAocmF3U3RyKSB7XG4gICAgICBjb25zdCBwYXJzZWQ6IHVua25vd24gPSBKU09OLnBhcnNlKHJhd1N0cik7XG4gICAgICByZXR1cm4gbm9ybWFsaXplQ2FyZWVyU3RhdHMocGFyc2VkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBTZWN1cml0eUVycm9yIGluIHNhbmRib3hlZCBpZnJhbWVzIG9yIGNvcnJ1cHRlZCBKU09OXG4gIH1cbiAgY29uc3QgbWVtID0gbWVtb3J5RmFsbGJhY2suZ2V0KENBUkVFUl9TVEFUU19LRVkpO1xuICBpZiAobWVtKSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBub3JtYWxpemVDYXJlZXJTdGF0cyhKU09OLnBhcnNlKG1lbSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gSWdub3JlIHBhcnNlIGVycm9yXG4gICAgfVxuICB9XG4gIHJldHVybiBjcmVhdGVEZWZhdWx0Q2FyZWVyU3RhdHMoKTtcbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRDYXJlZXJTdGF0c0FzeW5jKCk6IFByb21pc2U8Q2FyZWVyU3RhdHMgfCBudWxsPiB7XG4gIHRyeSB7XG4gICAgY29uc3QgcGZTdG9yYWdlID0gd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U7XG4gICAgaWYgKHBmU3RvcmFnZT8uZ2V0KSB7XG4gICAgICBjb25zdCByZXN1bHQgPSBhd2FpdCBQcm9taXNlLnJhY2UoW1xuICAgICAgICBQcm9taXNlLnJlc29sdmUocGZTdG9yYWdlLmdldDx1bmtub3duPihDQVJFRVJfU1RBVFNfS0VZLCBudWxsKSksXG4gICAgICAgIG5ldyBQcm9taXNlPG51bGw+KChyZXNvbHZlKSA9PiBzZXRUaW1lb3V0KCgpID0+IHJlc29sdmUobnVsbCksIDQwMCkpLFxuICAgICAgXSk7XG4gICAgICBpZiAocmVzdWx0ICE9PSBudWxsICYmIHJlc3VsdCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICAgIGlmICh0eXBlb2YgcmVzdWx0ID09PSAnc3RyaW5nJykge1xuICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICByZXR1cm4gbm9ybWFsaXplQ2FyZWVyU3RhdHMoSlNPTi5wYXJzZShyZXN1bHQpKTtcbiAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgIHJldHVybiBudWxsO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgICByZXR1cm4gbm9ybWFsaXplQ2FyZWVyU3RhdHMocmVzdWx0KTtcbiAgICAgIH1cbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIEZhbGwgdGhyb3VnaFxuICB9XG4gIHJldHVybiBudWxsO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gc2F2ZUNhcmVlclN0YXRzKHN0YXRzOiBDYXJlZXJTdGF0cyk6IHZvaWQge1xuICBjb25zdCBub3JtYWxpemVkID0gbm9ybWFsaXplQ2FyZWVyU3RhdHMoc3RhdHMpO1xuICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkobm9ybWFsaXplZCk7XG4gIG1lbW9yeUZhbGxiYWNrLnNldChDQVJFRVJfU1RBVFNfS0VZLCBzZXJpYWxpemVkKTtcblxuICB0cnkge1xuICAgIHdpbmRvdy5sb2NhbFN0b3JhZ2Uuc2V0SXRlbShDQVJFRVJfU1RBVFNfS0VZLCBzZXJpYWxpemVkKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gU2FuZGJveGVkIGlmcmFtZSBtYXkgYmxvY2sgbG9jYWxTdG9yYWdlXG4gIH1cblxuICB0cnkge1xuICAgIGNvbnN0IHBmU3RvcmFnZSA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICAgIGlmIChwZlN0b3JhZ2U/LnNldCkge1xuICAgICAgUHJvbWlzZS5yZXNvbHZlKHBmU3RvcmFnZS5zZXQoQ0FSRUVSX1NUQVRTX0tFWSwgbm9ybWFsaXplZCkpLmNhdGNoKCgpID0+IHtcbiAgICAgICAgLy8gSWdub3JlIHF1b3RhL3NhbmRib3ggZXJyb3JzXG4gICAgICB9KTtcbiAgICB9IGVsc2UgaWYgKHBmU3RvcmFnZT8uc2V0SXRlbSkge1xuICAgICAgUHJvbWlzZS5yZXNvbHZlKHBmU3RvcmFnZS5zZXRJdGVtKENBUkVFUl9TVEFUU19LRVksIHNlcmlhbGl6ZWQpKS5jYXRjaCgoKSA9PiB7XG4gICAgICAgIC8vIElnbm9yZSBxdW90YS9zYW5kYm94IGVycm9yc1xuICAgICAgfSk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmVcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJDYXJlZXJTdGF0c0F1dG9TYXZlKGdldFN0YXRzOiAoKSA9PiBDYXJlZXJTdGF0cyk6ICgpID0+IHZvaWQge1xuICB0cnkge1xuICAgIGNvbnN0IHBmU3RvcmFnZSA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICAgIGlmIChwZlN0b3JhZ2U/Lm9uQXV0b1NhdmUpIHtcbiAgICAgIHJldHVybiBwZlN0b3JhZ2Uub25BdXRvU2F2ZShcbiAgICAgICAgKCkgPT4gKHsgW0NBUkVFUl9TVEFUU19LRVldOiBub3JtYWxpemVDYXJlZXJTdGF0cyhnZXRTdGF0cygpKSB9KSxcbiAgICAgICAgeyBpbnRlcnZhbE1zOiAxNTAwMCB9XG4gICAgICApO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlXG4gIH1cbiAgcmV0dXJuICgpID0+IHt9O1xufVxuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFNldHRpbmcoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHN0cmluZyB8IG51bGw+IHtcbiAgdHJ5IHtcbiAgICBjb25zdCBwZlN0b3JhZ2UgPSB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZTtcbiAgICBpZiAocGZTdG9yYWdlPy5nZXQpIHtcbiAgICAgIGNvbnN0IHJlc3VsdCA9IGF3YWl0IFByb21pc2UucmFjZShbXG4gICAgICAgIFByb21pc2UucmVzb2x2ZShwZlN0b3JhZ2UuZ2V0PHVua25vd24+KGtleSwgbnVsbCkpLFxuICAgICAgICBuZXcgUHJvbWlzZTxudWxsPigocmVzb2x2ZSkgPT4gc2V0VGltZW91dCgoKSA9PiByZXNvbHZlKG51bGwpLCAzMDApKSxcbiAgICAgIF0pO1xuICAgICAgaWYgKHJlc3VsdCAhPT0gbnVsbCAmJiByZXN1bHQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgICByZXR1cm4gU3RyaW5nKHJlc3VsdCk7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmIChwZlN0b3JhZ2U/LmdldEl0ZW0pIHtcbiAgICAgIGNvbnN0IHJlc3VsdCA9IGF3YWl0IFByb21pc2UucmFjZShbXG4gICAgICAgIFByb21pc2UucmVzb2x2ZShwZlN0b3JhZ2UuZ2V0SXRlbShrZXkpKSxcbiAgICAgICAgbmV3IFByb21pc2U8bnVsbD4oKHJlc29sdmUpID0+IHNldFRpbWVvdXQoKCkgPT4gcmVzb2x2ZShudWxsKSwgMzAwKSksXG4gICAgICBdKTtcbiAgICAgIGlmIChyZXN1bHQgIT09IG51bGwgJiYgcmVzdWx0ICE9PSB1bmRlZmluZWQpIHtcbiAgICAgICAgcmV0dXJuIFN0cmluZyhyZXN1bHQpO1xuICAgICAgfVxuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSAvIG1lbW9yeVxuICB9XG5cbiAgdHJ5IHtcbiAgICBjb25zdCB2YWwgPSB3aW5kb3cubG9jYWxTdG9yYWdlLmdldEl0ZW0oa2V5KTtcbiAgICBpZiAodmFsICE9PSBudWxsKSByZXR1cm4gdmFsO1xuICB9IGNhdGNoIHtcbiAgICAvLyBTYW5kYm94ZWQgaWZyYW1lIG1heSBibG9jayBsb2NhbFN0b3JhZ2VcbiAgfVxuXG4gIHJldHVybiBtZW1vcnlGYWxsYmFjay5nZXQoa2V5KSA/PyBudWxsO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gc2F2ZVNldHRpbmcoa2V5OiBzdHJpbmcsIHZhbHVlOiBzdHJpbmcpOiB2b2lkIHtcbiAgbWVtb3J5RmFsbGJhY2suc2V0KGtleSwgdmFsdWUpO1xuXG4gIHRyeSB7XG4gICAgd2luZG93LmxvY2FsU3RvcmFnZS5zZXRJdGVtKGtleSwgdmFsdWUpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBTYW5kYm94ZWQgaWZyYW1lIG1heSBibG9jayBsb2NhbFN0b3JhZ2VcbiAgfVxuXG4gIHRyeSB7XG4gICAgY29uc3QgcGZTdG9yYWdlID0gd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U7XG4gICAgaWYgKHBmU3RvcmFnZT8uc2V0KSB7XG4gICAgICBQcm9taXNlLnJlc29sdmUocGZTdG9yYWdlLnNldChrZXksIHZhbHVlKSkuY2F0Y2goKCkgPT4ge1xuICAgICAgICAvLyBJZ25vcmUgcXVvdGEvc2FuZGJveCBlcnJvcnNcbiAgICAgIH0pO1xuICAgIH0gZWxzZSBpZiAocGZTdG9yYWdlPy5zZXRJdGVtKSB7XG4gICAgICBQcm9taXNlLnJlc29sdmUocGZTdG9yYWdlLnNldEl0ZW0oa2V5LCB2YWx1ZSkpLmNhdGNoKCgpID0+IHtcbiAgICAgICAgLy8gSWdub3JlIHF1b3RhL3NhbmRib3ggZXJyb3JzXG4gICAgICB9KTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZVxuICB9XG59XG4iLCAiaW1wb3J0IHtcbiAgQUxMX09QRVJBVE9SX1NQRUxMX0lEUyxcbiAgQ0FSRF9CWV9JRCxcbiAgQ0FSRF9QT09MLFxuICBPUEVSQVRPUl9TUEVMTFMsXG4gIFRJRVJfQ09ORklHLFxuICBUT0tFTl9QT09MLFxufSBmcm9tICcuLi9kYXRhL2NhcmRzJztcbmltcG9ydCB7IEFMTF9NRU5UT1JfSURTLCBNRU5UT1JfREVGUyB9IGZyb20gJy4uL2RhdGEvbWVudG9ycyc7XG5pbXBvcnQgeyBwaWNrQmFudGVyLCB0IH0gZnJvbSAnLi4vZGF0YS9pMThuJztcbmltcG9ydCB7IHNmeCB9IGZyb20gJy4uL2F1ZGlvL3NmeCc7XG5pbXBvcnQge1xuICBjcmVhdGVEZWZhdWx0Q2FyZWVyU3RhdHMsXG4gIGxvYWRDYXJlZXJTdGF0c1N5bmMsXG4gIHNhdmVDYXJlZXJTdGF0cyxcbn0gZnJvbSAnLi4vcGxhdGZvcm0nO1xuaW1wb3J0IHR5cGUge1xuICBCYW50ZXJFdmVudCxcbiAgQmdNb2RlLFxuICBDYXJlZXJTdGF0cyxcbiAgQ29tYmF0TG9nRW50cnksXG4gIENvbWJhdFNwZWVkLFxuICBGbG9hdGluZ1RleHQsXG4gIEdhbWVTdGF0ZSxcbiAgS2V5d29yZCxcbiAgTGFuZyxcbiAgTWFuYWdlck1vb2QsXG4gIE1lbnRvcklkLFxuICBNaW5pb25JbnN0YW5jZSxcbiAgTWluaW9uU25hcHNob3QsXG4gIE9wZXJhdG9yU3BlbGxJZCxcbiAgUm91bmRIaXN0b3J5UmVjb3JkLFxuICBTaG9wU2xvdCxcbiAgVGFibGVUaGVtZUlkLFxufSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBNQVhfQk9BUkQgPSA2O1xuZXhwb3J0IGNvbnN0IE1BWF9IQU5EID0gODtcbmV4cG9ydCBjb25zdCBCVVlfQ09TVCA9IDM7XG5leHBvcnQgY29uc3QgU0VMTF9HQUlOID0gMTtcbmV4cG9ydCBjb25zdCBSRVJPTExfQ09TVCA9IDE7XG5leHBvcnQgY29uc3QgQUxMX1RBQkxFX1RIRU1FUzogVGFibGVUaGVtZUlkW10gPSBbXG4gICdjaGFsa2JvYXJkJyxcbiAgJ29ic2VydmF0b3J5JyxcbiAgJ2FsY2hlbWlzdF9vYWsnLFxuICAnYm90YW5pY2FsJyxcbl07XG5cbmxldCB1aWRDb3VudGVyID0gMTtcbmZ1bmN0aW9uIG5leHRVaWQocHJlZml4OiBzdHJpbmcpOiBzdHJpbmcge1xuICB1aWRDb3VudGVyICs9IDE7XG4gIHJldHVybiBgJHtwcmVmaXh9XyR7dWlkQ291bnRlcn1gO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlTWluaW9uRnJvbUNhcmQoXG4gIGNhcmRJZDogc3RyaW5nLFxuICBpc0dvbGRlbiA9IGZhbHNlLFxuICBhdGtCdWZmID0gMCxcbiAgaHBCdWZmID0gMCxcbiAgYm9udXNLZXl3b3JkczogS2V5d29yZFtdID0gW11cbik6IE1pbmlvbkluc3RhbmNlIHtcbiAgY29uc3QgZGVmID0gQ0FSRF9CWV9JRFtjYXJkSWRdO1xuICBpZiAoIWRlZikge1xuICAgIHRocm93IG5ldyBFcnJvcihgVW5rbm93biBjYXJkSWQ6ICR7Y2FyZElkfWApO1xuICB9XG4gIGNvbnN0IG11bHQgPSBpc0dvbGRlbiA/IDIgOiAxO1xuICBjb25zdCBiYXNlQXRrID0gZGVmLmF0aztcbiAgY29uc3QgYmFzZUhwID0gZGVmLmhwO1xuICBjb25zdCBhdGsgPSBiYXNlQXRrICogbXVsdCArIGF0a0J1ZmY7XG4gIGNvbnN0IGhwID0gYmFzZUhwICogbXVsdCArIGhwQnVmZjtcblxuICBjb25zdCBrZXl3b3JkcyA9IG5ldyBTZXQ8S2V5d29yZD4oZGVmLmtleXdvcmRzKTtcbiAgaWYgKGlzR29sZGVuICYmIGNhcmRJZCA9PT0gJ2VpbnN0ZWluJykge1xuICAgIGtleXdvcmRzLmFkZCgnYWJzb2x1dGUnKTtcbiAgfVxuICBmb3IgKGNvbnN0IGt3IG9mIGJvbnVzS2V5d29yZHMpIHtcbiAgICBrZXl3b3Jkcy5hZGQoa3cpO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICB1aWQ6IG5leHRVaWQoJ20nKSxcbiAgICBjYXJkSWQsXG4gICAgaXNHb2xkZW4sXG4gICAgdGllcjogZGVmLnRpZXIsXG4gICAgYmFzZUF0ayxcbiAgICBiYXNlSHAsXG4gICAgYXRrQnVmZixcbiAgICBocEJ1ZmYsXG4gICAgYXRrLFxuICAgIGhwLFxuICAgIG1heEhwOiBocCxcbiAgICBrZXl3b3JkczogQXJyYXkuZnJvbShrZXl3b3JkcyksXG4gICAgYm9udXNLZXl3b3JkczogQXJyYXkuZnJvbShuZXcgU2V0KGJvbnVzS2V5d29yZHMpKSxcbiAgICBzaGllbGRCcm9rZW46IGZhbHNlLFxuICAgIHJlYm9yblVzZWQ6IGZhbHNlLFxuICB9O1xufVxuXG4vKipcbiAqIENSSVRJQ0FMOiBEZWVwLWNsb25lcyBhIGJvYXJkIGFycmF5IHNvIGNvbWJhdCBtdXRhdGlvbnMgTkVWRVIgbGVhayBiYWNrIHRvIHBsYXllckJvYXJkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gZGVlcENsb25lQm9hcmQoYm9hcmQ6IE1pbmlvbkluc3RhbmNlW10pOiBNaW5pb25JbnN0YW5jZVtdIHtcbiAgcmV0dXJuIGJvYXJkLm1hcCgobSkgPT4gKHtcbiAgICAuLi5tLFxuICAgIGtleXdvcmRzOiBbLi4ubS5rZXl3b3Jkc10sXG4gICAgYm9udXNLZXl3b3JkczogWy4uLm0uYm9udXNLZXl3b3Jkc10sXG4gICAgc2hpZWxkQnJva2VuOiBmYWxzZSxcbiAgICByZWJvcm5Vc2VkOiBmYWxzZSxcbiAgICBoYXNBdHRhY2tlZFRoaXNDeWNsZTogZmFsc2UsXG4gICAganVzdERhbWFnZWQ6IDAsXG4gICAganVzdEJ1ZmZlZDogZmFsc2UsXG4gIH0pKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHNuYXBzaG90Qm9hcmQoYm9hcmQ6IE1pbmlvbkluc3RhbmNlW10pOiBNaW5pb25TbmFwc2hvdFtdIHtcbiAgcmV0dXJuIGJvYXJkLm1hcCgobSkgPT4gKHtcbiAgICBjYXJkSWQ6IG0uY2FyZElkLFxuICAgIGlzR29sZGVuOiBtLmlzR29sZGVuLFxuICAgIHRpZXI6IG0udGllcixcbiAgICBhdGs6IG0uYXRrLFxuICAgIGhwOiBtLmhwLFxuICAgIGtleXdvcmRzOiBbLi4ubS5rZXl3b3Jkc10sXG4gIH0pKTtcbn1cblxuaW50ZXJmYWNlIENvbWJhdFJ1bnRpbWUge1xuICBzdGFnZTogJ3N0YXJ0X29mX2NvbWJhdCcgfCAnZmlnaHRpbmcnIHwgJ3Jlc29sdmVfcm91bmQnIHwgJ2RvbmUnO1xuICBzdGFydFF1ZXVlOiBBcnJheTx7IHNpZGU6ICdwbGF5ZXInIHwgJ2VuZW15JzsgdWlkOiBzdHJpbmcgfT47XG4gIGFjdGl2ZVNpZGU6ICdwbGF5ZXInIHwgJ2VuZW15JztcbiAgcGxheWVyTmV4dElkeDogbnVtYmVyO1xuICBlbmVteU5leHRJZHg6IG51bWJlcjtcbiAgcGVuZGluZ1NlY29uZEF0dGFjazogeyBzaWRlOiAncGxheWVyJyB8ICdlbmVteSc7IHVpZDogc3RyaW5nIH0gfCBudWxsO1xuICB0aW1lcjogbnVtYmVyO1xuICBzYWZldHlUdXJuczogbnVtYmVyO1xufVxuXG5leHBvcnQgY2xhc3MgR2FtZUVuZ2luZSB7XG4gIHN0YXRlOiBHYW1lU3RhdGU7XG4gIGNhcmVlclN0YXRzOiBDYXJlZXJTdGF0cztcbiAgZmxvYXRpbmdUZXh0czogRmxvYXRpbmdUZXh0W10gPSBbXTtcbiAgdG9hc3RNZXNzYWdlOiB7IHRleHQ6IHN0cmluZzsgdW50aWw6IG51bWJlciB9IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgbGlzdGVuZXJzID0gbmV3IFNldDwoKSA9PiB2b2lkPigpO1xuICBwcml2YXRlIGNvbWJhdDogQ29tYmF0UnVudGltZSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGlkbGVUaW1lciA9IDA7XG4gIHByaXZhdGUgcGF1c2VkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoaW5pdGlhbExhbmc6IExhbmcgPSAnemgnKSB7XG4gICAgdGhpcy5jYXJlZXJTdGF0cyA9IGxvYWRDYXJlZXJTdGF0c1N5bmMoKTtcbiAgICB0aGlzLnN0YXRlID0gdGhpcy5jcmVhdGVJbml0aWFsU3RhdGUoaW5pdGlhbExhbmcpO1xuICB9XG5cbiAgaHlkcmF0ZUNhcmVlclN0YXRzKGxvYWRlZDogQ2FyZWVyU3RhdHMpOiB2b2lkIHtcbiAgICBjb25zdCBjdXIgPSB0aGlzLmNhcmVlclN0YXRzO1xuICAgIGNvbnN0IGN1ckFjdGl2aXR5ID1cbiAgICAgIGN1ci5nYW1lc1BsYXllZCArXG4gICAgICBjdXIudG90YWxEYW1hZ2VEZWFsdCArXG4gICAgICBPYmplY3QudmFsdWVzKGN1ci5tZW50b3JQaWNrcykucmVkdWNlKChhLCBiKSA9PiBhICsgYiwgMCkgK1xuICAgICAgT2JqZWN0LnZhbHVlcyhjdXIuY2FyZFBpY2tzKS5yZWR1Y2UoKGEsIGIpID0+IGEgKyBiLCAwKTtcbiAgICBjb25zdCBsb2FkZWRBY3Rpdml0eSA9XG4gICAgICBsb2FkZWQuZ2FtZXNQbGF5ZWQgK1xuICAgICAgbG9hZGVkLnRvdGFsRGFtYWdlRGVhbHQgK1xuICAgICAgT2JqZWN0LnZhbHVlcyhsb2FkZWQubWVudG9yUGlja3MpLnJlZHVjZSgoYSwgYikgPT4gYSArIGIsIDApICtcbiAgICAgIE9iamVjdC52YWx1ZXMobG9hZGVkLmNhcmRQaWNrcykucmVkdWNlKChhLCBiKSA9PiBhICsgYiwgMCk7XG5cbiAgICBpZiAoY3VyQWN0aXZpdHkgPT09IDAgJiYgbG9hZGVkQWN0aXZpdHkgPiAwKSB7XG4gICAgICB0aGlzLmNhcmVlclN0YXRzID0gbG9hZGVkO1xuICAgICAgdGhpcy5lbWl0KCk7XG4gICAgfVxuICB9XG5cbiAgcmVzZXRDYXJlZXJTdGF0cygpOiB2b2lkIHtcbiAgICB0aGlzLmNhcmVlclN0YXRzID0gY3JlYXRlRGVmYXVsdENhcmVlclN0YXRzKCk7XG4gICAgc2F2ZUNhcmVlclN0YXRzKHRoaXMuY2FyZWVyU3RhdHMpO1xuICAgIHRoaXMuc2hvd1RvYXN0KCdzdGF0c1Jlc2V0RG9uZScpO1xuICAgIHRoaXMuZW1pdCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3TWVudG9yQ2hvaWNlcygpOiBNZW50b3JJZFtdIHtcbiAgICByZXR1cm4gWy4uLkFMTF9NRU5UT1JfSURTXS5zb3J0KCgpID0+IE1hdGgucmFuZG9tKCkgLSAwLjUpLnNsaWNlKDAsIDMpO1xuICB9XG5cbiAgcHJpdmF0ZSBwaWNrUmFuZG9tVGhlbWUoZXhjbHVkZT86IFRhYmxlVGhlbWVJZCk6IFRhYmxlVGhlbWVJZCB7XG4gICAgY29uc3QgcG9vbCA9IGV4Y2x1ZGVcbiAgICAgID8gQUxMX1RBQkxFX1RIRU1FUy5maWx0ZXIoKGlkKSA9PiBpZCAhPT0gZXhjbHVkZSlcbiAgICAgIDogQUxMX1RBQkxFX1RIRU1FUztcbiAgICByZXR1cm4gcG9vbFtNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiBwb29sLmxlbmd0aCldO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVJbml0aWFsU3RhdGUoXG4gICAgbGFuZzogTGFuZyxcbiAgICBwcmV2VGhlbWU/OiBUYWJsZVRoZW1lSWQsXG4gICAgYmdNb2RlOiBCZ01vZGUgPSAnZGFyaydcbiAgKTogR2FtZVN0YXRlIHtcbiAgICBjb25zdCB0aWVyMUNvc3QgPSBUSUVSX0NPTkZJR1syXS5iYXNlVXBncmFkZUNvc3Q7XG4gICAgY29uc3Qgc3RhdGU6IEdhbWVTdGF0ZSA9IHtcbiAgICAgIHN0YXJ0ZWQ6IGZhbHNlLFxuICAgICAgbGFuZyxcbiAgICAgIHRhYmxlVGhlbWU6IHRoaXMucGlja1JhbmRvbVRoZW1lKHByZXZUaGVtZSksXG4gICAgICBiZ01vZGUsXG4gICAgICBwaGFzZTogJ01FTlRPUl9TRUxFQ1QnLFxuICAgICAgcm91bmQ6IDEsXG4gICAgICBtYXhSb3VuZHM6IDEwLFxuICAgICAgcGxheWVySHA6IDMwLFxuICAgICAgYWlIcDogMzAsXG4gICAgICBwbGF5ZXJUaWVyOiAxLFxuICAgICAgYWlUaWVyOiAxLFxuICAgICAgdXBncmFkZUNvc3Q6IHRpZXIxQ29zdCxcbiAgICAgIGNvbXB1dGU6IDMsXG4gICAgICBtYXhDb21wdXRlOiAzLFxuICAgICAgc2hvcDogW10sXG4gICAgICBzaG9wRnJvemVuOiBmYWxzZSxcbiAgICAgIHBsYXllckJvYXJkOiBbXSxcbiAgICAgIHBsYXllckhhbmQ6IFtdLFxuICAgICAgbWVudG9yQ2hvaWNlczogdGhpcy5kcmF3TWVudG9yQ2hvaWNlcygpLFxuICAgICAgc2VsZWN0ZWRNZW50b3I6IG51bGwsXG4gICAgICBtZW50b3JTa2lsbFVzZWQ6IGZhbHNlLFxuICAgICAgbWVudG9yVGFyZ2V0aW5nOiBmYWxzZSxcbiAgICAgIGRpc2NvdmVyeVN0ZXA6IG51bGwsXG4gICAgICBkaXNjb3ZlcnlNaW5pb25DaG9pY2VzOiBbXSxcbiAgICAgIGRpc2NvdmVyeUNob2ljZXM6IFtdLFxuICAgICAgY29tYmF0UGxheWVyQm9hcmQ6IFtdLFxuICAgICAgY29tYmF0RW5lbXlCb2FyZDogW10sXG4gICAgICBjb21iYXRBbmltOiB7XG4gICAgICAgIGF0dGFja2VyVWlkOiBudWxsLFxuICAgICAgICBkZWZlbmRlclVpZHM6IFtdLFxuICAgICAgICBwcmltYXJ5RGVmZW5kZXJVaWQ6IG51bGwsXG4gICAgICAgIGF0dGFja2VyU2lkZTogbnVsbCxcbiAgICAgICAgYXR0YWNrVHlwZTogbnVsbCxcbiAgICAgICAgc2hpZWxkQnJva2VuVWlkczogW10sXG4gICAgICAgIHJlYm9yblVpZHM6IFtdLFxuICAgICAgICBzdHJpa2VTZXE6IDAsXG4gICAgICAgIGVmZmVjdEJhbm5lcjogbnVsbCxcbiAgICAgICAgbGFzdERhbWFnZURlYWx0OiBudWxsLFxuICAgICAgfSxcbiAgICAgIGNvbWJhdFNwZWVkOiAxLFxuICAgICAgcm91bmRIaXN0b3J5OiBbXSxcbiAgICAgIHdpbm5lcjogbnVsbCxcbiAgICAgIGdhbWVPdmVyUmVhc29uOiAnJyxcbiAgICAgIGJhbnRlclRleHQ6IHBpY2tCYW50ZXIoJ3N0YXJ0JywgbGFuZyksXG4gICAgICBiYW50ZXJFdmVudDogJ3N0YXJ0JyxcbiAgICAgIG1hbmFnZXJNb29kOiAnc21pcmsnLFxuICAgICAgYmFudGVyVGltZXN0YW1wOiBEYXRlLm5vdygpLFxuICAgICAgc2VsZWN0ZWRIYW5kVWlkOiBudWxsLFxuICAgICAgc2VsZWN0ZWRCb2FyZFVpZDogbnVsbCxcbiAgICAgIHRyaXBsZXNNZXJnZWQ6IDAsXG4gICAgICBiYXR0bGVzV29uOiAwLFxuICAgICAgbXVzaWNFbmFibGVkOiBzZnguaXNNdXNpY0VuYWJsZWQoKSxcbiAgICAgIHZvaWNlRW5hYmxlZDogc2Z4LmlzVm9pY2VFbmFibGVkKCksXG4gICAgfTtcbiAgICBzdGF0ZS5zaG9wID0gdGhpcy5yb2xsU2hvcFNsb3RzKDEpO1xuICAgIHJldHVybiBzdGF0ZTtcbiAgfVxuXG4gIHN1YnNjcmliZShmbjogKCkgPT4gdm9pZCk6ICgpID0+IHZvaWQge1xuICAgIHRoaXMubGlzdGVuZXJzLmFkZChmbik7XG4gICAgcmV0dXJuICgpID0+IHRoaXMubGlzdGVuZXJzLmRlbGV0ZShmbik7XG4gIH1cblxuICBwcml2YXRlIGVtaXQoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBmbiBvZiB0aGlzLmxpc3RlbmVycykge1xuICAgICAgZm4oKTtcbiAgICB9XG4gIH1cblxuICBzZXRQYXVzZWQocDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMucGF1c2VkID0gcDtcbiAgfVxuXG4gIHNldExhbmd1YWdlKGxhbmc6IExhbmcpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zdGF0ZS5sYW5nID09PSBsYW5nKSByZXR1cm47XG4gICAgdGhpcy5zdGF0ZS5sYW5nID0gbGFuZztcbiAgICB0aGlzLnN0YXRlLmJhbnRlclRleHQgPSBwaWNrQmFudGVyKHRoaXMuc3RhdGUuYmFudGVyRXZlbnQsIGxhbmcpO1xuICAgIHRoaXMuZW1pdCgpO1xuICB9XG5cbiAgY3ljbGVUYWJsZVRoZW1lKCk6IFRhYmxlVGhlbWVJZCB7XG4gICAgY29uc3QgaWR4ID0gQUxMX1RBQkxFX1RIRU1FUy5pbmRleE9mKHRoaXMuc3RhdGUudGFibGVUaGVtZSk7XG4gICAgY29uc3QgbmV4dCA9IEFMTF9UQUJMRV9USEVNRVNbKGlkeCArIDEpICUgQUxMX1RBQkxFX1RIRU1FUy5sZW5ndGhdO1xuICAgIHRoaXMuc3RhdGUudGFibGVUaGVtZSA9IG5leHQ7XG4gICAgdGhpcy5zaG93VG9hc3QoYHRoZW1lXyR7bmV4dH1gKTtcbiAgICB0aGlzLmVtaXQoKTtcbiAgICByZXR1cm4gbmV4dDtcbiAgfVxuXG4gIHNldEJnTW9kZShtb2RlOiBCZ01vZGUpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zdGF0ZS5iZ01vZGUgPT09IG1vZGUpIHJldHVybjtcbiAgICB0aGlzLnN0YXRlLmJnTW9kZSA9IG1vZGU7XG4gICAgdGhpcy5lbWl0KCk7XG4gIH1cblxuICB0b2dnbGVCZ01vZGUoKTogQmdNb2RlIHtcbiAgICBjb25zdCBuZXh0OiBCZ01vZGUgPSB0aGlzLnN0YXRlLmJnTW9kZSA9PT0gJ2RhcmsnID8gJ2JlaWdlJyA6ICdkYXJrJztcbiAgICB0aGlzLnN0YXRlLmJnTW9kZSA9IG5leHQ7XG4gICAgdGhpcy5zaG93VG9hc3QobmV4dCA9PT0gJ2JlaWdlJyA/ICdiZ01vZGVTd2l0Y2hlZEJlaWdlJyA6ICdiZ01vZGVTd2l0Y2hlZERhcmsnKTtcbiAgICB0aGlzLmVtaXQoKTtcbiAgICByZXR1cm4gbmV4dDtcbiAgfVxuXG4gIHNldE11c2ljRW5hYmxlZChlbmFibGVkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5zdGF0ZS5tdXNpY0VuYWJsZWQgPSBlbmFibGVkO1xuICAgIHNmeC5zZXRNdXNpY0VuYWJsZWQoZW5hYmxlZCk7XG4gICAgdGhpcy5lbWl0KCk7XG4gIH1cblxuICB0b2dnbGVNdXNpYygpOiBib29sZWFuIHtcbiAgICBzZngudW5sb2NrKCk7XG4gICAgY29uc3QgbmV4dCA9ICF0aGlzLnN0YXRlLm11c2ljRW5hYmxlZDtcbiAgICB0aGlzLnN0YXRlLm11c2ljRW5hYmxlZCA9IG5leHQ7XG4gICAgc2Z4LnNldE11c2ljRW5hYmxlZChuZXh0KTtcbiAgICB0aGlzLmVtaXQoKTtcbiAgICByZXR1cm4gbmV4dDtcbiAgfVxuXG4gIHNldFZvaWNlRW5hYmxlZChlbmFibGVkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5zdGF0ZS52b2ljZUVuYWJsZWQgPSBlbmFibGVkO1xuICAgIHNmeC5zZXRWb2ljZUVuYWJsZWQoZW5hYmxlZCk7XG4gICAgdGhpcy5lbWl0KCk7XG4gIH1cblxuICB0b2dnbGVWb2ljZSgpOiBib29sZWFuIHtcbiAgICBzZngudW5sb2NrKCk7XG4gICAgY29uc3QgbmV4dCA9ICF0aGlzLnN0YXRlLnZvaWNlRW5hYmxlZDtcbiAgICB0aGlzLnN0YXRlLnZvaWNlRW5hYmxlZCA9IG5leHQ7XG4gICAgc2Z4LnNldFZvaWNlRW5hYmxlZChuZXh0KTtcbiAgICB0aGlzLmVtaXQoKTtcbiAgICByZXR1cm4gbmV4dDtcbiAgfVxuXG4gIHRvZ2dsZUNvbWJhdFNwZWVkKCk6IHZvaWQge1xuICAgIGNvbnN0IG9yZGVyOiBDb21iYXRTcGVlZFtdID0gWzAuNSwgMSwgMiwgNF07XG4gICAgY29uc3QgaWR4ID0gb3JkZXIuaW5kZXhPZih0aGlzLnN0YXRlLmNvbWJhdFNwZWVkKTtcbiAgICB0aGlzLnN0YXRlLmNvbWJhdFNwZWVkID0gb3JkZXJbKGlkeCArIDEpICUgb3JkZXIubGVuZ3RoXTtcbiAgICB0aGlzLmVtaXQoKTtcbiAgfVxuXG4gIHN0YXJ0R2FtZSgpOiB2b2lkIHtcbiAgICBzZngudW5sb2NrKCk7XG4gICAgdGhpcy5zdGF0ZS5zdGFydGVkID0gdHJ1ZTtcbiAgICBpZiAoIXRoaXMuc3RhdGUuc2VsZWN0ZWRNZW50b3IpIHtcbiAgICAgIHRoaXMuc3RhdGUucGhhc2UgPSAnTUVOVE9SX1NFTEVDVCc7XG4gICAgICBpZiAodGhpcy5zdGF0ZS5tZW50b3JDaG9pY2VzLmxlbmd0aCA9PT0gMCkge1xuICAgICAgICB0aGlzLnN0YXRlLm1lbnRvckNob2ljZXMgPSB0aGlzLmRyYXdNZW50b3JDaG9pY2VzKCk7XG4gICAgICB9XG4gICAgfVxuICAgIHRoaXMuc2F5KCdzdGFydCcsICdzbWlyaycsIHRydWUpO1xuICAgIHRoaXMuZW1pdCgpO1xuICB9XG5cbiAgcmVzdGFydEdhbWUoKTogdm9pZCB7XG4gICAgc2Z4LnVubG9jaygpO1xuICAgIGNvbnN0IGxhbmcgPSB0aGlzLnN0YXRlLmxhbmc7XG4gICAgY29uc3QgcHJldlRoZW1lID0gdGhpcy5zdGF0ZS50YWJsZVRoZW1lO1xuICAgIGNvbnN0IGJnTW9kZSA9IHRoaXMuc3RhdGUuYmdNb2RlO1xuICAgIGNvbnN0IG11c2ljRW5hYmxlZCA9IHRoaXMuc3RhdGUubXVzaWNFbmFibGVkO1xuICAgIGNvbnN0IHZvaWNlRW5hYmxlZCA9IHRoaXMuc3RhdGUudm9pY2VFbmFibGVkO1xuICAgIGNvbnN0IHNwZWVkID0gdGhpcy5zdGF0ZS5jb21iYXRTcGVlZDtcbiAgICB0aGlzLmNvbWJhdCA9IG51bGw7XG4gICAgdGhpcy5mbG9hdGluZ1RleHRzID0gW107XG4gICAgdGhpcy50b2FzdE1lc3NhZ2UgPSBudWxsO1xuICAgIHRoaXMuaWRsZVRpbWVyID0gMDtcbiAgICB0aGlzLnN0YXRlID0gdGhpcy5jcmVhdGVJbml0aWFsU3RhdGUobGFuZywgcHJldlRoZW1lLCBiZ01vZGUpO1xuICAgIHRoaXMuc3RhdGUuc3RhcnRlZCA9IHRydWU7XG4gICAgdGhpcy5zdGF0ZS5tdXNpY0VuYWJsZWQgPSBtdXNpY0VuYWJsZWQ7XG4gICAgdGhpcy5zdGF0ZS52b2ljZUVuYWJsZWQgPSB2b2ljZUVuYWJsZWQ7XG4gICAgdGhpcy5zdGF0ZS5jb21iYXRTcGVlZCA9IHNwZWVkO1xuICAgIHRoaXMuc2F5KCdzdGFydCcsICdzbWlyaycsIHRydWUpO1xuICAgIHRoaXMuZW1pdCgpO1xuICB9XG5cbiAgLy8gPT09PT09PT09PT09PT09PT09PT09IE1FTlRPUiBTRUxFQ1RJT04gJiBTS0lMTFMgPT09PT09PT09PT09PT09PT09PT09XG5cbiAgc2VsZWN0TWVudG9yKG1lbnRvcklkOiBNZW50b3JJZCk6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLnN0YXRlLnBoYXNlICE9PSAnTUVOVE9SX1NFTEVDVCcpIHJldHVybiBmYWxzZTtcbiAgICBpZiAoIXRoaXMuc3RhdGUubWVudG9yQ2hvaWNlcy5pbmNsdWRlcyhtZW50b3JJZCkpIHJldHVybiBmYWxzZTtcblxuICAgIHRoaXMuc3RhdGUuc2VsZWN0ZWRNZW50b3IgPSBtZW50b3JJZDtcbiAgICB0aGlzLnN0YXRlLm1lbnRvckNob2ljZXMgPSBbXTtcbiAgICB0aGlzLnN0YXRlLm1lbnRvclNraWxsVXNlZCA9IGZhbHNlO1xuICAgIHRoaXMuc3RhdGUubWVudG9yVGFyZ2V0aW5nID0gZmFsc2U7XG5cbiAgICAvLyBSZWNvcmQgY2FyZWVyIG1lbnRvciBwaWNrICYgaGlnaGVzdCByb3VuZFxuICAgIHRoaXMuY2FyZWVyU3RhdHMubWVudG9yUGlja3NbbWVudG9ySWRdID0gKHRoaXMuY2FyZWVyU3RhdHMubWVudG9yUGlja3NbbWVudG9ySWRdID8/IDApICsgMTtcbiAgICB0aGlzLmNhcmVlclN0YXRzLmhpZ2hlc3RSb3VuZCA9IE1hdGgubWF4KHRoaXMuY2FyZWVyU3RhdHMuaGlnaGVzdFJvdW5kLCB0aGlzLnN0YXRlLnJvdW5kKTtcbiAgICBzYXZlQ2FyZWVyU3RhdHModGhpcy5jYXJlZXJTdGF0cyk7XG5cbiAgICAvLyBBcHBseSBSb3VuZCAxIHBhc3NpdmUgbWVudG9yIGJvbnVzZXMgaW1tZWRpYXRlbHlcbiAgICBpZiAobWVudG9ySWQgPT09ICdhZGFfbG92ZWxhY2UnKSB7XG4gICAgICB0aGlzLnN0YXRlLm1heENvbXB1dGUgPSA0O1xuICAgICAgdGhpcy5zdGF0ZS5jb21wdXRlID0gNDtcbiAgICB9IGVsc2UgaWYgKG1lbnRvcklkID09PSAnemh1X2Nob25nemhpJykge1xuICAgICAgdGhpcy5zdGF0ZS51cGdyYWRlQ29zdCA9IE1hdGgubWF4KDAsIFRJRVJfQ09ORklHWzJdLmJhc2VVcGdyYWRlQ29zdCAtIDEpO1xuICAgIH1cblxuICAgIHRoaXMuc3RhdGUucGhhc2UgPSAnU0hPUF9QSEFTRSc7XG4gICAgc2Z4LnVwZ3JhZGUoKTtcbiAgICBjb25zdCBkZWYgPSBNRU5UT1JfREVGU1ttZW50b3JJZF07XG4gICAgdGhpcy5zaG93VG9hc3QoXG4gICAgICB0aGlzLnN0YXRlLmxhbmcgPT09ICd6aCdcbiAgICAgICAgPyBgJHtkZWYubmFtZVpofSBcdTAwQjcgJHtkZWYuc2tpbGxOYW1lWmh9YFxuICAgICAgICA6IGAke2RlZi5uYW1lfSBcdTAwQjcgJHtkZWYuc2tpbGxOYW1lfWAsXG4gICAgICBmYWxzZVxuICAgICk7XG4gICAgdGhpcy5lbWl0KCk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBjYW5jZWxNZW50b3JUYXJnZXRpbmcoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnN0YXRlLm1lbnRvclRhcmdldGluZykgcmV0dXJuO1xuICAgIHRoaXMuc3RhdGUubWVudG9yVGFyZ2V0aW5nID0gZmFsc2U7XG4gICAgdGhpcy5lbWl0KCk7XG4gIH1cblxuICBhY3RpdmF0ZU1lbnRvclNraWxsKCk6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLnN0YXRlLnBoYXNlICE9PSAnU0hPUF9QSEFTRScpIHJldHVybiBmYWxzZTtcbiAgICBjb25zdCBtZW50b3JJZCA9IHRoaXMuc3RhdGUuc2VsZWN0ZWRNZW50b3I7XG4gICAgaWYgKCFtZW50b3JJZCkgcmV0dXJuIGZhbHNlO1xuICAgIGNvbnN0IGRlZiA9IE1FTlRPUl9ERUZTW21lbnRvcklkXTtcbiAgICBpZiAoZGVmLmtpbmQgIT09ICdhY3RpdmUnKSByZXR1cm4gZmFsc2U7XG5cbiAgICBpZiAodGhpcy5zdGF0ZS5tZW50b3JUYXJnZXRpbmcpIHtcbiAgICAgIHRoaXMuc3RhdGUubWVudG9yVGFyZ2V0aW5nID0gZmFsc2U7XG4gICAgICB0aGlzLmVtaXQoKTtcbiAgICAgIHJldHVybiB0cnVlO1xuICAgIH1cblxuICAgIGlmICh0aGlzLnN0YXRlLm1lbnRvclNraWxsVXNlZCkge1xuICAgICAgc2Z4LmVycm9yKCk7XG4gICAgICB0aGlzLmVtaXQoKTtcbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zdGF0ZS5jb21wdXRlIDwgZGVmLmNvc3QpIHtcbiAgICAgIHNmeC5lcnJvcigpO1xuICAgICAgdGhpcy5zaG93VG9hc3QoJ25vdEVub3VnaENvbXB1dGUnKTtcbiAgICAgIHRoaXMuZW1pdCgpO1xuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH1cblxuICAgIC8vIEltbWVkaWF0ZSBub24tdGFyZ2V0ZWQgYWN0aXZlIHNraWxsOiBIeXBhdGlhIGZyZWUgc2hvcCByZWZyZXNoXG4gICAgaWYgKCFkZWYubmVlZHNUYXJnZXQpIHtcbiAgICAgIGlmIChtZW50b3JJZCA9PT0gJ2h5cGF0aWEnKSB7XG4gICAgICAgIHRoaXMuc3RhdGUuY29tcHV0ZSAtPSBkZWYuY29zdDtcbiAgICAgICAgdGhpcy5zdGF0ZS5tZW50b3JTa2lsbFVzZWQgPSB0cnVlO1xuICAgICAgICB0aGlzLnN0YXRlLnNob3BGcm96ZW4gPSBmYWxzZTtcbiAgICAgICAgdGhpcy5zdGF0ZS5zaG9wID0gdGhpcy5yb2xsU2hvcFNsb3RzKHRoaXMuc3RhdGUucGxheWVyVGllcik7XG5cbiAgICAgICAgLy8gS2V5bmVzIHRyaWdnZXIgb24gc2hvcCByZWZyZXNoXG4gICAgICAgIGxldCBrZXluZXNUcmlnZ2VyZWQgPSBmYWxzZTtcbiAgICAgICAgZm9yIChjb25zdCBtIG9mIHRoaXMuc3RhdGUucGxheWVyQm9hcmQpIHtcbiAgICAgICAgICBpZiAobS5jYXJkSWQgPT09ICdrZXluZXMnKSB7XG4gICAgICAgICAgICBjb25zdCBnYWluID0gbS5pc0dvbGRlbiA/IDIgOiAxO1xuICAgICAgICAgICAgdGhpcy5hcHBseVBlcm1hbmVudEJ1ZmYobSwgZ2FpbiwgZ2Fpbik7XG4gICAgICAgICAgICB0aGlzLnB1c2hGbG9hdChtLnVpZCwgYCske2dhaW59Lyske2dhaW59YCwgJyNGQkJGMjQnKTtcbiAgICAgICAgICAgIGtleW5lc1RyaWdnZXJlZCA9IHRydWU7XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgc2Z4LnJlcm9sbCgpO1xuICAgICAgICBpZiAoa2V5bmVzVHJpZ2dlcmVkKSBzZnguYnVmZigpO1xuICAgICAgICB0aGlzLnNob3dUb2FzdChcbiAgICAgICAgICB0aGlzLnN0YXRlLmxhbmcgPT09ICd6aCcgPyBkZWYuc2tpbGxOYW1lWmggOiBkZWYuc2tpbGxOYW1lLFxuICAgICAgICAgIGZhbHNlXG4gICAgICAgICk7XG4gICAgICAgIHRoaXMuc2F5KCdyZXJvbGwnLCBrZXluZXNUcmlnZ2VyZWQgPyAnYW1hemVkJyA6ICd3aW5rJyk7XG4gICAgICAgIHRoaXMuZW1pdCgpO1xuICAgICAgICByZXR1cm4gdHJ1ZTtcbiAgICAgIH1cbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9XG5cbiAgICAvLyBUYXJnZXRlZCBhY3RpdmUgc2tpbGxzOiBBcmNoaW1lZGVzICgrMS8rMSkgJiBJYm4gYWwtSGF5dGhhbSAoQWJzb2x1dGUgZm9yIG5leHQgY29tYmF0KVxuICAgIGlmICh0aGlzLnN0YXRlLnBsYXllckJvYXJkLmxlbmd0aCA9PT0gMCkge1xuICAgICAgc2Z4LmVycm9yKCk7XG4gICAgICB0aGlzLnNob3dUb2FzdCgnbWVudG9yTm9UYXJnZXRzJyk7XG4gICAgICB0aGlzLmVtaXQoKTtcbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9XG5cbiAgICB0aGlzLnN0YXRlLnNlbGVjdGVkSGFuZFVpZCA9IG51bGw7XG4gICAgdGhpcy5zdGF0ZS5zZWxlY3RlZEJvYXJkVWlkID0gbnVsbDtcbiAgICB0aGlzLnN0YXRlLm1lbnRvclRhcmdldGluZyA9IHRydWU7XG4gICAgdGhpcy5lbWl0KCk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBhcHBseU1lbnRvclNraWxsVG9UYXJnZXQodGFyZ2V0Qm9hcmRVaWQ6IHN0cmluZyk6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLnN0YXRlLnBoYXNlICE9PSAnU0hPUF9QSEFTRScpIHJldHVybiBmYWxzZTtcbiAgICBpZiAoIXRoaXMuc3RhdGUubWVudG9yVGFyZ2V0aW5nIHx8IHRoaXMuc3RhdGUubWVudG9yU2tpbGxVc2VkKSByZXR1cm4gZmFsc2U7XG4gICAgY29uc3QgbWVudG9ySWQgPSB0aGlzLnN0YXRlLnNlbGVjdGVkTWVudG9yO1xuICAgIGlmICghbWVudG9ySWQpIHJldHVybiBmYWxzZTtcbiAgICBjb25zdCBkZWYgPSBNRU5UT1JfREVGU1ttZW50b3JJZF07XG4gICAgaWYgKGRlZi5raW5kICE9PSAnYWN0aXZlJyB8fCAhZGVmLm5lZWRzVGFyZ2V0KSByZXR1cm4gZmFsc2U7XG5cbiAgICBjb25zdCB0YXJnZXQgPSB0aGlzLnN0YXRlLnBsYXllckJvYXJkLmZpbmQoKG0pID0+IG0udWlkID09PSB0YXJnZXRCb2FyZFVpZCk7XG4gICAgaWYgKCF0YXJnZXQpIHJldHVybiBmYWxzZTtcblxuICAgIGlmICh0aGlzLnN0YXRlLmNvbXB1dGUgPCBkZWYuY29zdCkge1xuICAgICAgc2Z4LmVycm9yKCk7XG4gICAgICB0aGlzLnNob3dUb2FzdCgnbm90RW5vdWdoQ29tcHV0ZScpO1xuICAgICAgdGhpcy5zdGF0ZS5tZW50b3JUYXJnZXRpbmcgPSBmYWxzZTtcbiAgICAgIHRoaXMuZW1pdCgpO1xuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH1cblxuICAgIHRoaXMuc3RhdGUuY29tcHV0ZSAtPSBkZWYuY29zdDtcbiAgICB0aGlzLnN0YXRlLm1lbnRvclNraWxsVXNlZCA9IHRydWU7XG4gICAgdGhpcy5zdGF0ZS5tZW50b3JUYXJnZXRpbmcgPSBmYWxzZTtcblxuICAgIGlmIChtZW50b3JJZCA9PT0gJ2FyY2hpbWVkZXMnKSB7XG4gICAgICB0aGlzLmFwcGx5UGVybWFuZW50QnVmZih0YXJnZXQsIDEsIDEpO1xuICAgICAgdGhpcy5wdXNoRmxvYXQodGFyZ2V0LnVpZCwgJysxLysxJywgJyNGQkJGMjQnKTtcbiAgICAgIHNmeC5idWZmKCk7XG4gICAgfSBlbHNlIGlmIChtZW50b3JJZCA9PT0gJ2libl9hbF9oYXl0aGFtJykge1xuICAgICAgdGFyZ2V0LnRlbXBBYnNvbHV0ZSA9IHRydWU7XG4gICAgICB0aGlzLnB1c2hGbG9hdCh0YXJnZXQudWlkLCAnfHh8JywgJyMzOEJERjgnKTtcbiAgICAgIHNmeC5zcGVsbCgpO1xuICAgIH1cblxuICAgIHRoaXMuc2hvd1RvYXN0KFxuICAgICAgdGhpcy5zdGF0ZS5sYW5nID09PSAnemgnID8gZGVmLnNraWxsTmFtZVpoIDogZGVmLnNraWxsTmFtZSxcbiAgICAgIGZhbHNlXG4gICAgKTtcbiAgICB0aGlzLnNheSgnc3BlbGwnLCAnd2luaycpO1xuICAgIHRoaXMuZW1pdCgpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgc2F5KGV2ZW50OiBCYW50ZXJFdmVudCwgbW9vZDogTWFuYWdlck1vb2QgPSAnbmV1dHJhbCcsIHNwZWFrQWxvdWQgPSB0cnVlKTogdm9pZCB7XG4gICAgdGhpcy5zdGF0ZS5iYW50ZXJFdmVudCA9IGV2ZW50O1xuICAgIHRoaXMuc3RhdGUuYmFudGVyVGV4dCA9IHBpY2tCYW50ZXIoZXZlbnQsIHRoaXMuc3RhdGUubGFuZyk7XG4gICAgdGhpcy5zdGF0ZS5tYW5hZ2VyTW9vZCA9IG1vb2Q7XG4gICAgdGhpcy5zdGF0ZS5iYW50ZXJUaW1lc3RhbXAgPSBEYXRlLm5vdygpO1xuICAgIHRoaXMuaWRsZVRpbWVyID0gMDtcbiAgICBpZiAoc3BlYWtBbG91ZCAmJiB0aGlzLnN0YXRlLnN0YXJ0ZWQpIHtcbiAgICAgIHNmeC5zcGVhayh0aGlzLnN0YXRlLmJhbnRlclRleHQsIHRoaXMuc3RhdGUubGFuZyk7XG4gICAgfVxuICB9XG5cbiAgcG9rZU1hbmFnZXIoKTogdm9pZCB7XG4gICAgc2Z4LnVubG9jaygpO1xuICAgIGNvbnN0IG1vb2RzOiBNYW5hZ2VyTW9vZFtdID0gWyd3aW5rJywgJ3NtaXJrJywgJ2FtYXplZCddO1xuICAgIGNvbnN0IG1vb2QgPSBtb29kc1tNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiBtb29kcy5sZW5ndGgpXTtcbiAgICB0aGlzLnNheSgnY2xpY2snLCBtb29kLCB0cnVlKTtcbiAgICBzZnguYnVmZigpO1xuICAgIHRoaXMuZW1pdCgpO1xuICB9XG5cbiAgbm90aWZ5VG9hc3Qoa2V5T3JUZXh0OiBzdHJpbmcsIGlzS2V5ID0gdHJ1ZSk6IHZvaWQge1xuICAgIHRoaXMuc2hvd1RvYXN0KGtleU9yVGV4dCwgaXNLZXkpO1xuICAgIHRoaXMuZW1pdCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzaG93VG9hc3Qoa2V5T3JUZXh0OiBzdHJpbmcsIGlzS2V5ID0gdHJ1ZSk6IHZvaWQge1xuICAgIGNvbnN0IHRleHQgPSBpc0tleSA/IHQoa2V5T3JUZXh0LCB0aGlzLnN0YXRlLmxhbmcpIDoga2V5T3JUZXh0O1xuICAgIHRoaXMudG9hc3RNZXNzYWdlID0geyB0ZXh0LCB1bnRpbDogRGF0ZS5ub3coKSArIDIxMDAgfTtcbiAgfVxuXG4gIHByaXZhdGUgcHVzaEZsb2F0KHRhcmdldFVpZDogc3RyaW5nLCB0ZXh0OiBzdHJpbmcsIGNvbG9yOiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLmZsb2F0aW5nVGV4dHMucHVzaCh7XG4gICAgICBpZDogbmV4dFVpZCgnZnQnKSxcbiAgICAgIHRhcmdldFVpZCxcbiAgICAgIHRleHQsXG4gICAgICBjb2xvcixcbiAgICAgIGNyZWF0ZWRBdDogRGF0ZS5ub3coKSxcbiAgICB9KTtcbiAgICBpZiAodGhpcy5mbG9hdGluZ1RleHRzLmxlbmd0aCA+IDI0KSB7XG4gICAgICB0aGlzLmZsb2F0aW5nVGV4dHMuc2hpZnQoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJvbGxTaG9wU2xvdHModGllcjogMSB8IDIgfCAzIHwgNCk6IFNob3BTbG90W10ge1xuICAgIGNvbnN0IGVsaWdpYmxlID0gQ0FSRF9QT09MLmZpbHRlcigoYykgPT4gYy50aWVyIDw9IHRpZXIpO1xuICAgIGNvbnN0IGNvdW50ID0gVElFUl9DT05GSUdbdGllcl0uc2hvcFNsb3RzO1xuICAgIGNvbnN0IHNsb3RzOiBTaG9wU2xvdFtdID0gW107XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBwaWNrID0gZWxpZ2libGVbTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogZWxpZ2libGUubGVuZ3RoKV07XG4gICAgICBzbG90cy5wdXNoKHtcbiAgICAgICAgdWlkOiBuZXh0VWlkKCdzaG9wJyksXG4gICAgICAgIGNhcmRJZDogcGljay5pZCxcbiAgICAgICAgZnJvemVuOiBmYWxzZSxcbiAgICAgIH0pO1xuICAgIH1cbiAgICByZXR1cm4gc2xvdHM7XG4gIH1cblxuICAvLyA9PT09PT09PT09PT09PT09PT09PT0gU0hPUCBBQ1RJT05TID09PT09PT09PT09PT09PT09PT09PVxuXG4gIGJ1eUZyb21TaG9wKHNob3BVaWQ6IHN0cmluZyk6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLnN0YXRlLnBoYXNlICE9PSAnU0hPUF9QSEFTRScpIHJldHVybiBmYWxzZTtcbiAgICBjb25zdCBpZHggPSB0aGlzLnN0YXRlLnNob3AuZmluZEluZGV4KChzKSA9PiBzLnVpZCA9PT0gc2hvcFVpZCk7XG4gICAgaWYgKGlkeCA9PT0gLTEpIHJldHVybiBmYWxzZTtcblxuICAgIGlmICh0aGlzLnN0YXRlLmNvbXB1dGUgPCBCVVlfQ09TVCkge1xuICAgICAgc2Z4LmVycm9yKCk7XG4gICAgICB0aGlzLnNob3dUb2FzdCgnbm90RW5vdWdoQ29tcHV0ZScpO1xuICAgICAgdGhpcy5lbWl0KCk7XG4gICAgICByZXR1cm4gZmFsc2U7XG4gICAgfVxuXG4gICAgY29uc3Qgc2xvdCA9IHRoaXMuc3RhdGUuc2hvcFtpZHhdO1xuICAgIC8vIEFsbG93IGJ1eWluZyBpZiBoYW5kIGhhcyByb29tIE9SIGlmIHRoaXMgcHVyY2hhc2UgaW1tZWRpYXRlbHkgdHJpZ2dlcnMgYSB0cmlwbGUgbWVyZ2VcbiAgICBjb25zdCB3b3VsZFRyaXBsZSA9IHRoaXMuY291bnROb25Hb2xkZW5Db3BpZXMoc2xvdC5jYXJkSWQpID49IDI7XG4gICAgaWYgKHRoaXMuc3RhdGUucGxheWVySGFuZC5sZW5ndGggPj0gTUFYX0hBTkQgJiYgIXdvdWxkVHJpcGxlKSB7XG4gICAgICBzZnguZXJyb3IoKTtcbiAgICAgIHRoaXMuc2hvd1RvYXN0KCdoYW5kRnVsbCcpO1xuICAgICAgdGhpcy5lbWl0KCk7XG4gICAgICByZXR1cm4gZmFsc2U7XG4gICAgfVxuXG4gICAgdGhpcy5zdGF0ZS5jb21wdXRlIC09IEJVWV9DT1NUO1xuICAgIHRoaXMuc3RhdGUuc2hvcC5zcGxpY2UoaWR4LCAxKTtcblxuICAgIGNvbnN0IG1pbmlvbiA9IGNyZWF0ZU1pbmlvbkZyb21DYXJkKHNsb3QuY2FyZElkLCBmYWxzZSk7XG4gICAgdGhpcy5zdGF0ZS5wbGF5ZXJIYW5kLnB1c2goeyBraW5kOiAnbWluaW9uJywgdWlkOiBtaW5pb24udWlkLCBtaW5pb24gfSk7XG4gICAgdGhpcy5zdGF0ZS5zZWxlY3RlZEhhbmRVaWQgPSBudWxsO1xuICAgIHRoaXMuc3RhdGUuc2VsZWN0ZWRCb2FyZFVpZCA9IG51bGw7XG5cbiAgICAvLyBSZWNvcmQgY2FyZWVyIGNhcmQgcmVjcnVpdFxuICAgIHRoaXMuY2FyZWVyU3RhdHMuY2FyZFBpY2tzW3Nsb3QuY2FyZElkXSA9ICh0aGlzLmNhcmVlclN0YXRzLmNhcmRQaWNrc1tzbG90LmNhcmRJZF0gPz8gMCkgKyAxO1xuICAgIHNhdmVDYXJlZXJTdGF0cyh0aGlzLmNhcmVlclN0YXRzKTtcblxuICAgIHNmeC5idXkoKTtcbiAgICBjb25zdCBtZXJnZWQgPSB0aGlzLmNoZWNrQW5kUGVyZm9ybVRyaXBsZU1lcmdlKHNsb3QuY2FyZElkKTtcbiAgICBpZiAoIW1lcmdlZCkge1xuICAgICAgdGhpcy5zYXkoJ2J1eScsICdzbWlyaycpO1xuICAgIH1cbiAgICB0aGlzLmVtaXQoKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHJlcm9sbFNob3AoKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMuc3RhdGUucGhhc2UgIT09ICdTSE9QX1BIQVNFJykgcmV0dXJuIGZhbHNlO1xuICAgIGlmICh0aGlzLnN0YXRlLmNvbXB1dGUgPCBSRVJPTExfQ09TVCkge1xuICAgICAgc2Z4LmVycm9yKCk7XG4gICAgICB0aGlzLnNob3dUb2FzdCgnbm90RW5vdWdoQ29tcHV0ZScpO1xuICAgICAgdGhpcy5lbWl0KCk7XG4gICAgICByZXR1cm4gZmFsc2U7XG4gICAgfVxuICAgIHRoaXMuc3RhdGUuY29tcHV0ZSAtPSBSRVJPTExfQ09TVDtcbiAgICB0aGlzLnN0YXRlLnNob3BGcm96ZW4gPSBmYWxzZTtcbiAgICB0aGlzLnN0YXRlLnNob3AgPSB0aGlzLnJvbGxTaG9wU2xvdHModGhpcy5zdGF0ZS5wbGF5ZXJUaWVyKTtcblxuICAgIC8vIEtleW5lcyB0cmlnZ2VyOiB3aGVuZXZlciB5b3UgUmVyb2xsIHRoZSBzaG9wLCBwZXJtYW5lbnRseSBnYWluICsxLysxICgrMi8rMiBpZiBHb2xkZW4pXG4gICAgbGV0IGtleW5lc1RyaWdnZXJlZCA9IGZhbHNlO1xuICAgIGZvciAoY29uc3QgbSBvZiB0aGlzLnN0YXRlLnBsYXllckJvYXJkKSB7XG4gICAgICBpZiAobS5jYXJkSWQgPT09ICdrZXluZXMnKSB7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBtLmlzR29sZGVuID8gMiA6IDE7XG4gICAgICAgIHRoaXMuYXBwbHlQZXJtYW5lbnRCdWZmKG0sIGdhaW4sIGdhaW4pO1xuICAgICAgICB0aGlzLnB1c2hGbG9hdChtLnVpZCwgYCske2dhaW59Lyske2dhaW59YCwgJyNGQkJGMjQnKTtcbiAgICAgICAga2V5bmVzVHJpZ2dlcmVkID0gdHJ1ZTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBzZngucmVyb2xsKCk7XG4gICAgaWYgKGtleW5lc1RyaWdnZXJlZCkgc2Z4LmJ1ZmYoKTtcbiAgICB0aGlzLnNheSgncmVyb2xsJywga2V5bmVzVHJpZ2dlcmVkID8gJ2FtYXplZCcgOiAnd2luaycpO1xuICAgIHRoaXMuZW1pdCgpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgdG9nZ2xlRnJlZXplU2hvcCgpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy5zdGF0ZS5waGFzZSAhPT0gJ1NIT1BfUEhBU0UnKSByZXR1cm4gZmFsc2U7XG4gICAgdGhpcy5zdGF0ZS5zaG9wRnJvemVuID0gIXRoaXMuc3RhdGUuc2hvcEZyb3plbjtcbiAgICBmb3IgKGNvbnN0IHNsb3Qgb2YgdGhpcy5zdGF0ZS5zaG9wKSB7XG4gICAgICBzbG90LmZyb3plbiA9IHRoaXMuc3RhdGUuc2hvcEZyb3plbjtcbiAgICB9XG4gICAgc2Z4LmZyZWV6ZSgpO1xuICAgIGlmICh0aGlzLnN0YXRlLnNob3BGcm96ZW4pIHtcbiAgICAgIHRoaXMuc2F5KCdmcmVlemUnLCAnd2luaycpO1xuICAgIH1cbiAgICB0aGlzLmVtaXQoKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHVwZ3JhZGVUaWVyKCk6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLnN0YXRlLnBoYXNlICE9PSAnU0hPUF9QSEFTRScpIHJldHVybiBmYWxzZTtcbiAgICBpZiAodGhpcy5zdGF0ZS5wbGF5ZXJUaWVyID49IDQpIHJldHVybiBmYWxzZTtcbiAgICBpZiAodGhpcy5zdGF0ZS5jb21wdXRlIDwgdGhpcy5zdGF0ZS51cGdyYWRlQ29zdCkge1xuICAgICAgc2Z4LmVycm9yKCk7XG4gICAgICB0aGlzLnNob3dUb2FzdCgnbm90RW5vdWdoQ29tcHV0ZScpO1xuICAgICAgdGhpcy5lbWl0KCk7XG4gICAgICByZXR1cm4gZmFsc2U7XG4gICAgfVxuICAgIHRoaXMuc3RhdGUuY29tcHV0ZSAtPSB0aGlzLnN0YXRlLnVwZ3JhZGVDb3N0O1xuICAgIHRoaXMuc3RhdGUucGxheWVyVGllciA9ICh0aGlzLnN0YXRlLnBsYXllclRpZXIgKyAxKSBhcyAxIHwgMiB8IDMgfCA0O1xuICAgIGlmICh0aGlzLnN0YXRlLnBsYXllclRpZXIgPCA0KSB7XG4gICAgICBjb25zdCBuZXh0VGllciA9ICh0aGlzLnN0YXRlLnBsYXllclRpZXIgKyAxKSBhcyAyIHwgMyB8IDQ7XG4gICAgICBjb25zdCBkaXNjb3VudCA9IHRoaXMuc3RhdGUuc2VsZWN0ZWRNZW50b3IgPT09ICd6aHVfY2hvbmd6aGknID8gMSA6IDA7XG4gICAgICB0aGlzLnN0YXRlLnVwZ3JhZGVDb3N0ID0gTWF0aC5tYXgoMCwgVElFUl9DT05GSUdbbmV4dFRpZXJdLmJhc2VVcGdyYWRlQ29zdCAtIGRpc2NvdW50KTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zdGF0ZS51cGdyYWRlQ29zdCA9IDA7XG4gICAgfVxuXG4gICAgc2Z4LnVwZ3JhZGUoKTtcbiAgICB0aGlzLnNheSgndXBncmFkZScsICdhbWF6ZWQnKTtcbiAgICB0aGlzLmVtaXQoKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHNlbGxCb2FyZE1pbmlvbihtaW5pb25VaWQ6IHN0cmluZyk6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLnN0YXRlLnBoYXNlICE9PSAnU0hPUF9QSEFTRScpIHJldHVybiBmYWxzZTtcbiAgICBjb25zdCBpZHggPSB0aGlzLnN0YXRlLnBsYXllckJvYXJkLmZpbmRJbmRleCgobSkgPT4gbS51aWQgPT09IG1pbmlvblVpZCk7XG4gICAgaWYgKGlkeCA9PT0gLTEpIHJldHVybiBmYWxzZTtcbiAgICB0aGlzLnN0YXRlLnBsYXllckJvYXJkLnNwbGljZShpZHgsIDEpO1xuICAgIHRoaXMuc3RhdGUuY29tcHV0ZSA9IE1hdGgubWluKDEwLCB0aGlzLnN0YXRlLmNvbXB1dGUgKyBTRUxMX0dBSU4pO1xuICAgIGlmICh0aGlzLnN0YXRlLnNlbGVjdGVkQm9hcmRVaWQgPT09IG1pbmlvblVpZCkge1xuICAgICAgdGhpcy5zdGF0ZS5zZWxlY3RlZEJvYXJkVWlkID0gbnVsbDtcbiAgICB9XG4gICAgc2Z4LnNlbGwoKTtcbiAgICB0aGlzLnNheSgnc2VsbCcsICdzbWlyaycpO1xuICAgIHRoaXMuZW1pdCgpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcmVvcmRlckJvYXJkKGZyb21JbmRleDogbnVtYmVyLCB0b0luZGV4OiBudW1iZXIpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy5zdGF0ZS5waGFzZSAhPT0gJ1NIT1BfUEhBU0UnKSByZXR1cm4gZmFsc2U7XG4gICAgY29uc3QgYm9hcmQgPSB0aGlzLnN0YXRlLnBsYXllckJvYXJkO1xuICAgIGlmIChcbiAgICAgIGZyb21JbmRleCA8IDAgfHxcbiAgICAgIGZyb21JbmRleCA+PSBib2FyZC5sZW5ndGggfHxcbiAgICAgIHRvSW5kZXggPCAwIHx8XG4gICAgICB0b0luZGV4ID49IGJvYXJkLmxlbmd0aCB8fFxuICAgICAgZnJvbUluZGV4ID09PSB0b0luZGV4XG4gICAgKSB7XG4gICAgICByZXR1cm4gZmFsc2U7XG4gICAgfVxuICAgIGNvbnN0IFttb3ZlZF0gPSBib2FyZC5zcGxpY2UoZnJvbUluZGV4LCAxKTtcbiAgICBib2FyZC5zcGxpY2UodG9JbmRleCwgMCwgbW92ZWQpO1xuICAgIHNmeC5kZXBsb3koKTtcbiAgICB0aGlzLmVtaXQoKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHBsYXlIYW5kTWluaW9uKGhhbmRVaWQ6IHN0cmluZywgaW5zZXJ0SW5kZXg/OiBudW1iZXIpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy5zdGF0ZS5waGFzZSAhPT0gJ1NIT1BfUEhBU0UnKSByZXR1cm4gZmFsc2U7XG4gICAgY29uc3QgaGFuZElkeCA9IHRoaXMuc3RhdGUucGxheWVySGFuZC5maW5kSW5kZXgoKGgpID0+IGgudWlkID09PSBoYW5kVWlkKTtcbiAgICBpZiAoaGFuZElkeCA9PT0gLTEpIHJldHVybiBmYWxzZTtcbiAgICBjb25zdCBpdGVtID0gdGhpcy5zdGF0ZS5wbGF5ZXJIYW5kW2hhbmRJZHhdO1xuICAgIGlmIChpdGVtLmtpbmQgIT09ICdtaW5pb24nKSByZXR1cm4gZmFsc2U7XG5cbiAgICBpZiAodGhpcy5zdGF0ZS5wbGF5ZXJCb2FyZC5sZW5ndGggPj0gTUFYX0JPQVJEKSB7XG4gICAgICBzZnguZXJyb3IoKTtcbiAgICAgIHRoaXMuc2hvd1RvYXN0KCdib2FyZEZ1bGwnKTtcbiAgICAgIHRoaXMuZW1pdCgpO1xuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH1cblxuICAgIHRoaXMuc3RhdGUucGxheWVySGFuZC5zcGxpY2UoaGFuZElkeCwgMSk7XG4gICAgY29uc3QgbWluaW9uID0gaXRlbS5taW5pb247XG4gICAgY29uc3QgY2xhbXBlZElkeCA9XG4gICAgICBpbnNlcnRJbmRleCA9PT0gdW5kZWZpbmVkXG4gICAgICAgID8gdGhpcy5zdGF0ZS5wbGF5ZXJCb2FyZC5sZW5ndGhcbiAgICAgICAgOiBNYXRoLm1heCgwLCBNYXRoLm1pbih0aGlzLnN0YXRlLnBsYXllckJvYXJkLmxlbmd0aCwgaW5zZXJ0SW5kZXgpKTtcbiAgICB0aGlzLnN0YXRlLnBsYXllckJvYXJkLnNwbGljZShjbGFtcGVkSWR4LCAwLCBtaW5pb24pO1xuICAgIHRoaXMuc3RhdGUuc2VsZWN0ZWRIYW5kVWlkID0gbnVsbDtcbiAgICB0aGlzLnN0YXRlLnNlbGVjdGVkQm9hcmRVaWQgPSBudWxsO1xuXG4gICAgc2Z4LmRlcGxveSgpO1xuXG4gICAgLy8gVHJpZ2dlciBCYXR0bGVjcnkgKHJlc3BlY3RpbmcgQXJpc3RvdGxlIGF1cmEpXG4gICAgdGhpcy50cmlnZ2VyQmF0dGxlY3J5KG1pbmlvbiwgY2xhbXBlZElkeCk7XG5cbiAgICAvLyBJZiBHb2xkZW4gbWluaW9uIHBsYXllZCBvbnRvIGJvYXJkIC0+IGltbWVkaWF0ZWx5IG9wZW4gRElTQ09WRVJZX01PREFMXG4gICAgaWYgKG1pbmlvbi5pc0dvbGRlbikge1xuICAgICAgdGhpcy5vcGVuRGlzY292ZXJ5TW9kYWwoKTtcbiAgICB9XG5cbiAgICB0aGlzLmVtaXQoKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0QmF0dGxlY3J5TXVsdGlwbGllcigpOiBudW1iZXIge1xuICAgIGxldCBtdWx0ID0gMTtcbiAgICBmb3IgKGNvbnN0IG0gb2YgdGhpcy5zdGF0ZS5wbGF5ZXJCb2FyZCkge1xuICAgICAgaWYgKG0uY2FyZElkID09PSAnYXJpc3RvdGxlJykge1xuICAgICAgICBtdWx0ID0gTWF0aC5tYXgobXVsdCwgbS5pc0dvbGRlbiA/IDMgOiAyKTtcbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIG11bHQ7XG4gIH1cblxuICBwcml2YXRlIHRyaWdnZXJCYXR0bGVjcnkobWluaW9uOiBNaW5pb25JbnN0YW5jZSwgYm9hcmRJZHg6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGRlZiA9IENBUkRfQllfSURbbWluaW9uLmNhcmRJZF07XG4gICAgaWYgKCFkZWYgfHwgIW1pbmlvbi5rZXl3b3Jkcy5pbmNsdWRlcygnYmF0dGxlY3J5JykpIHJldHVybjtcbiAgICBjb25zdCByZXBlYXRzID0gdGhpcy5nZXRCYXR0bGVjcnlNdWx0aXBsaWVyKCk7XG5cbiAgICBmb3IgKGxldCByID0gMDsgciA8IHJlcGVhdHM7IHIrKykge1xuICAgICAgaWYgKG1pbmlvbi5jYXJkSWQgPT09ICdhZGFtX3NtaXRoJykge1xuICAgICAgICBjb25zdCBnYWluID0gbWluaW9uLmlzR29sZGVuID8gMiA6IDE7XG4gICAgICAgIHRoaXMuc3RhdGUuY29tcHV0ZSA9IE1hdGgubWluKDEyLCB0aGlzLnN0YXRlLmNvbXB1dGUgKyBnYWluKTtcbiAgICAgICAgdGhpcy5wdXNoRmxvYXQobWluaW9uLnVpZCwgYCske2dhaW59IFx1MjZBMWAsICcjRkFDQzE1Jyk7XG4gICAgICAgIHNmeC5idWZmKCk7XG4gICAgICB9IGVsc2UgaWYgKG1pbmlvbi5jYXJkSWQgPT09ICdtZW5kZWwnKSB7XG4gICAgICAgIGNvbnN0IGNvdW50ID0gbWluaW9uLmlzR29sZGVuID8gMiA6IDE7XG4gICAgICAgIGNvbnN0IHBlYURlZiA9IFRPS0VOX1BPT0wuZG9taW5hbnRfcGVhO1xuICAgICAgICBmb3IgKGxldCBjID0gMDsgYyA8IGNvdW50OyBjKyspIHtcbiAgICAgICAgICBpZiAodGhpcy5zdGF0ZS5wbGF5ZXJCb2FyZC5sZW5ndGggPj0gTUFYX0JPQVJEKSBicmVhaztcbiAgICAgICAgICBjb25zdCBwZWEgPSBjcmVhdGVNaW5pb25Gcm9tQ2FyZChwZWFEZWYuaWQsIG1pbmlvbi5pc0dvbGRlbik7XG4gICAgICAgICAgY29uc3QgY3VycmVudElkeCA9IHRoaXMuc3RhdGUucGxheWVyQm9hcmQuaW5kZXhPZihtaW5pb24pO1xuICAgICAgICAgIGNvbnN0IHRhcmdldElkeCA9IGN1cnJlbnRJZHggPj0gMCA/IGN1cnJlbnRJZHggKyAxIDogYm9hcmRJZHggKyAxO1xuICAgICAgICAgIHRoaXMuc3RhdGUucGxheWVyQm9hcmQuc3BsaWNlKHRhcmdldElkeCwgMCwgcGVhKTtcbiAgICAgICAgICB0aGlzLnB1c2hGbG9hdChwZWEudWlkLCBgKyR7cGVhLmF0a30vJHtwZWEuaHB9YCwgJyM0QURFODAnKTtcbiAgICAgICAgfVxuICAgICAgICBzZnguYnVmZigpO1xuICAgICAgfSBlbHNlIGlmIChtaW5pb24uY2FyZElkID09PSAnZ2F1c3MnKSB7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBtaW5pb24uaXNHb2xkZW4gPyAyIDogMTtcbiAgICAgICAgY29uc3QgY291bnQgPSB0aGlzLnN0YXRlLnBsYXllckJvYXJkLmxlbmd0aDtcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICAgICAgaWYgKHRoaXMuc3RhdGUucGxheWVyQm9hcmQubGVuZ3RoID09PSAwKSBicmVhaztcbiAgICAgICAgICBjb25zdCBhbGx5ID1cbiAgICAgICAgICAgIHRoaXMuc3RhdGUucGxheWVyQm9hcmRbTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogdGhpcy5zdGF0ZS5wbGF5ZXJCb2FyZC5sZW5ndGgpXTtcbiAgICAgICAgICB0aGlzLmFwcGx5UGVybWFuZW50QnVmZihhbGx5LCBnYWluLCBnYWluKTtcbiAgICAgICAgICB0aGlzLnB1c2hGbG9hdChhbGx5LnVpZCwgYCske2dhaW59Lyske2dhaW59YCwgJyM2MEE1RkEnKTtcbiAgICAgICAgfVxuICAgICAgICBzZnguYnVmZigpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIC8vID09PT09PT09PT09PT09PT09PT09PSBUUklQTEUgTUVSR0UgJiBESVNDT1ZFUlkgPT09PT09PT09PT09PT09PT09PT09XG5cbiAgcHJpdmF0ZSBjb3VudE5vbkdvbGRlbkNvcGllcyhjYXJkSWQ6IHN0cmluZyk6IG51bWJlciB7XG4gICAgbGV0IGNvdW50ID0gMDtcbiAgICBmb3IgKGNvbnN0IG0gb2YgdGhpcy5zdGF0ZS5wbGF5ZXJCb2FyZCkge1xuICAgICAgaWYgKG0uY2FyZElkID09PSBjYXJkSWQgJiYgIW0uaXNHb2xkZW4pIGNvdW50ICs9IDE7XG4gICAgfVxuICAgIGZvciAoY29uc3QgaCBvZiB0aGlzLnN0YXRlLnBsYXllckhhbmQpIHtcbiAgICAgIGlmIChoLmtpbmQgPT09ICdtaW5pb24nICYmIGgubWluaW9uLmNhcmRJZCA9PT0gY2FyZElkICYmICFoLm1pbmlvbi5pc0dvbGRlbikge1xuICAgICAgICBjb3VudCArPSAxO1xuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4gY291bnQ7XG4gIH1cblxuICBwcml2YXRlIGNoZWNrQW5kUGVyZm9ybVRyaXBsZU1lcmdlKGNhcmRJZDogc3RyaW5nKTogYm9vbGVhbiB7XG4gICAgY29uc3QgZGVmID0gQ0FSRF9CWV9JRFtjYXJkSWRdO1xuICAgIGlmICghZGVmIHx8IGRlZi5pc1Rva2VuKSByZXR1cm4gZmFsc2U7XG4gICAgaWYgKHRoaXMuY291bnROb25Hb2xkZW5Db3BpZXMoY2FyZElkKSA8IDMpIHJldHVybiBmYWxzZTtcblxuICAgIGNvbnN0IGNvbGxlY3RlZDogTWluaW9uSW5zdGFuY2VbXSA9IFtdO1xuXG4gICAgLy8gQ29sbGVjdCBmcm9tIGhhbmQgZmlyc3QsIHRoZW4gYm9hcmQgKHVwIHRvIDMpXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuc3RhdGUucGxheWVySGFuZC5sZW5ndGggLSAxOyBpID49IDAgJiYgY29sbGVjdGVkLmxlbmd0aCA8IDM7IGktLSkge1xuICAgICAgY29uc3QgaCA9IHRoaXMuc3RhdGUucGxheWVySGFuZFtpXTtcbiAgICAgIGlmIChoLmtpbmQgPT09ICdtaW5pb24nICYmIGgubWluaW9uLmNhcmRJZCA9PT0gY2FyZElkICYmICFoLm1pbmlvbi5pc0dvbGRlbikge1xuICAgICAgICBjb2xsZWN0ZWQucHVzaChoLm1pbmlvbik7XG4gICAgICAgIHRoaXMuc3RhdGUucGxheWVySGFuZC5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuICAgIGZvciAobGV0IGkgPSB0aGlzLnN0YXRlLnBsYXllckJvYXJkLmxlbmd0aCAtIDE7IGkgPj0gMCAmJiBjb2xsZWN0ZWQubGVuZ3RoIDwgMzsgaS0tKSB7XG4gICAgICBjb25zdCBtID0gdGhpcy5zdGF0ZS5wbGF5ZXJCb2FyZFtpXTtcbiAgICAgIGlmIChtLmNhcmRJZCA9PT0gY2FyZElkICYmICFtLmlzR29sZGVuKSB7XG4gICAgICAgIGNvbGxlY3RlZC5wdXNoKG0pO1xuICAgICAgICB0aGlzLnN0YXRlLnBsYXllckJvYXJkLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBjb25zdCBzdW1BdGtCdWZmID0gY29sbGVjdGVkLnJlZHVjZSgoYWNjLCBtKSA9PiBhY2MgKyBtLmF0a0J1ZmYsIDApO1xuICAgIGNvbnN0IHN1bUhwQnVmZiA9IGNvbGxlY3RlZC5yZWR1Y2UoKGFjYywgbSkgPT4gYWNjICsgbS5ocEJ1ZmYsIDApO1xuICAgIGNvbnN0IG1lcmdlZEJvbnVzS2V5d29yZHMgPSBuZXcgU2V0PEtleXdvcmQ+KCk7XG4gICAgZm9yIChjb25zdCBtIG9mIGNvbGxlY3RlZCkge1xuICAgICAgZm9yIChjb25zdCBrdyBvZiBtLmJvbnVzS2V5d29yZHMpIG1lcmdlZEJvbnVzS2V5d29yZHMuYWRkKGt3KTtcbiAgICB9XG5cbiAgICBjb25zdCBnb2xkZW4gPSBjcmVhdGVNaW5pb25Gcm9tQ2FyZChcbiAgICAgIGNhcmRJZCxcbiAgICAgIHRydWUsXG4gICAgICBzdW1BdGtCdWZmLFxuICAgICAgc3VtSHBCdWZmLFxuICAgICAgQXJyYXkuZnJvbShtZXJnZWRCb251c0tleXdvcmRzKVxuICAgICk7XG4gICAgdGhpcy5zdGF0ZS5wbGF5ZXJIYW5kLnB1c2goeyBraW5kOiAnbWluaW9uJywgdWlkOiBnb2xkZW4udWlkLCBtaW5pb246IGdvbGRlbiB9KTtcbiAgICB0aGlzLnN0YXRlLnRyaXBsZXNNZXJnZWQgKz0gMTtcblxuICAgIC8vIFJlY29yZCBjYXJlZXIgZ29sZGVuIHRoZW9yZW0gbWVyZ2VcbiAgICB0aGlzLmNhcmVlclN0YXRzLnRyaXBsZXNNZXJnZWQgKz0gMTtcbiAgICBzYXZlQ2FyZWVyU3RhdHModGhpcy5jYXJlZXJTdGF0cyk7XG5cbiAgICBzZngudHJpcGxlKCk7XG4gICAgdGhpcy5zaG93VG9hc3QoJ3RyaXBsZUJhbm5lcicpO1xuICAgIHRoaXMuc2F5KCd0cmlwbGUnLCAnYW1hemVkJyk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwcml2YXRlIG9wZW5EaXNjb3ZlcnlNb2RhbCgpOiB2b2lkIHtcbiAgICBjb25zdCB0YXJnZXRUaWVyID0gTWF0aC5taW4oNCwgdGhpcy5zdGF0ZS5wbGF5ZXJUaWVyICsgMSkgYXMgMSB8IDIgfCAzIHwgNDtcbiAgICBjb25zdCBwcmltYXJ5UG9vbCA9IENBUkRfUE9PTC5maWx0ZXIoKGMpID0+IGMudGllciA9PT0gdGFyZ2V0VGllcikubWFwKChjKSA9PiBjLmlkKTtcbiAgICBjb25zdCBzaHVmZmxlZFByaW1hcnkgPSBbLi4ucHJpbWFyeVBvb2xdLnNvcnQoKCkgPT4gTWF0aC5yYW5kb20oKSAtIDAuNSk7XG5cbiAgICBjb25zdCBtaW5pb25DaG9pY2VzOiBzdHJpbmdbXSA9IFsuLi5zaHVmZmxlZFByaW1hcnkuc2xpY2UoMCwgMyldO1xuICAgIC8vIElmIHRhcmdldFRpZXIgaGFzIGZld2VyIHRoYW4gMyBkaXN0aW5jdCBzY2hvbGFycyAoZS5nLiwgVGllciAzIG9yIFRpZXIgNCBoYXMgMiksXG4gICAgLy8gZmlsbCB0aGUgcmVtYWluaW5nIHNsb3QocykgZnJvbSB0aGUgdGllciByaWdodCBiZWxvdyBzbyBwbGF5ZXJzIGFsd2F5cyBnZXQgMyB1bmlxdWUgY2hvaWNlcy5cbiAgICBpZiAobWluaW9uQ2hvaWNlcy5sZW5ndGggPCAzKSB7XG4gICAgICBjb25zdCBmYWxsYmFja1Bvb2wgPSBDQVJEX1BPT0wuZmlsdGVyKFxuICAgICAgICAoYykgPT4gYy50aWVyID09PSBNYXRoLm1heCgxLCB0YXJnZXRUaWVyIC0gMSkgJiYgIW1pbmlvbkNob2ljZXMuaW5jbHVkZXMoYy5pZClcbiAgICAgIClcbiAgICAgICAgLm1hcCgoYykgPT4gYy5pZClcbiAgICAgICAgLnNvcnQoKCkgPT4gTWF0aC5yYW5kb20oKSAtIDAuNSk7XG4gICAgICBmb3IgKGNvbnN0IGlkIG9mIGZhbGxiYWNrUG9vbCkge1xuICAgICAgICBpZiAobWluaW9uQ2hvaWNlcy5sZW5ndGggPj0gMykgYnJlYWs7XG4gICAgICAgIG1pbmlvbkNob2ljZXMucHVzaChpZCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgY29uc3Qgc2h1ZmZsZWRTcGVsbHMgPSBbLi4uQUxMX09QRVJBVE9SX1NQRUxMX0lEU10uc29ydCgoKSA9PiBNYXRoLnJhbmRvbSgpIC0gMC41KTtcbiAgICB0aGlzLnN0YXRlLmRpc2NvdmVyeVN0ZXAgPSAnbWluaW9uJztcbiAgICB0aGlzLnN0YXRlLmRpc2NvdmVyeU1pbmlvbkNob2ljZXMgPSBtaW5pb25DaG9pY2VzO1xuICAgIHRoaXMuc3RhdGUuZGlzY292ZXJ5Q2hvaWNlcyA9IHNodWZmbGVkU3BlbGxzLnNsaWNlKDAsIDMpO1xuICAgIHRoaXMuc3RhdGUucGhhc2UgPSAnRElTQ09WRVJZX01PREFMJztcbiAgICBzZngudHJpcGxlKCk7XG4gIH1cblxuICBwaWNrRGlzY292ZXJ5TWluaW9uKGNhcmRJZDogc3RyaW5nKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMuc3RhdGUucGhhc2UgIT09ICdESVNDT1ZFUllfTU9EQUwnIHx8IHRoaXMuc3RhdGUuZGlzY292ZXJ5U3RlcCAhPT0gJ21pbmlvbicpIHtcbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9XG4gICAgaWYgKCF0aGlzLnN0YXRlLmRpc2NvdmVyeU1pbmlvbkNob2ljZXMuaW5jbHVkZXMoY2FyZElkKSkgcmV0dXJuIGZhbHNlO1xuXG4gICAgY29uc3QgbWluaW9uID0gY3JlYXRlTWluaW9uRnJvbUNhcmQoY2FyZElkLCBmYWxzZSk7XG4gICAgLy8gQWx3YXlzIGFkZCBkaXNjb3ZlcmVkIHNjaG9sYXIgZXZlbiBpZiBoYW5kIGlzIGZ1bGwgc28gcmV3YXJkIGlzIG5ldmVyIGxvc3RcbiAgICB0aGlzLnN0YXRlLnBsYXllckhhbmQucHVzaCh7XG4gICAgICBraW5kOiAnbWluaW9uJyxcbiAgICAgIHVpZDogbWluaW9uLnVpZCxcbiAgICAgIG1pbmlvbixcbiAgICB9KTtcbiAgICAvLyBSZWNvcmQgY2FyZWVyIGNhcmQgcmVjcnVpdCBmcm9tIGRpc2NvdmVyeVxuICAgIHRoaXMuY2FyZWVyU3RhdHMuY2FyZFBpY2tzW2NhcmRJZF0gPSAodGhpcy5jYXJlZXJTdGF0cy5jYXJkUGlja3NbY2FyZElkXSA/PyAwKSArIDE7XG4gICAgc2F2ZUNhcmVlclN0YXRzKHRoaXMuY2FyZWVyU3RhdHMpO1xuXG4gICAgdGhpcy5jaGVja0FuZFBlcmZvcm1UcmlwbGVNZXJnZShjYXJkSWQpO1xuXG4gICAgdGhpcy5zdGF0ZS5kaXNjb3ZlcnlNaW5pb25DaG9pY2VzID0gW107XG4gICAgdGhpcy5zdGF0ZS5kaXNjb3ZlcnlTdGVwID0gJ3NwZWxsJztcbiAgICBzZnguYnV5KCk7XG4gICAgdGhpcy5lbWl0KCk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwaWNrRGlzY292ZXJ5U3BlbGwoc3BlbGxJZDogT3BlcmF0b3JTcGVsbElkKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMuc3RhdGUucGhhc2UgIT09ICdESVNDT1ZFUllfTU9EQUwnIHx8IHRoaXMuc3RhdGUuZGlzY292ZXJ5U3RlcCAhPT0gJ3NwZWxsJykge1xuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH1cbiAgICBpZiAoIXRoaXMuc3RhdGUuZGlzY292ZXJ5Q2hvaWNlcy5pbmNsdWRlcyhzcGVsbElkKSkgcmV0dXJuIGZhbHNlO1xuXG4gICAgLy8gQWx3YXlzIGFkZCBkaXNjb3ZlcmVkIHNwZWxsIGV2ZW4gaWYgaGFuZCBpcyBhdCA4IHNvIHJld2FyZCBpcyBuZXZlciBsb3N0XG4gICAgdGhpcy5zdGF0ZS5wbGF5ZXJIYW5kLnB1c2goe1xuICAgICAga2luZDogJ3NwZWxsJyxcbiAgICAgIHVpZDogbmV4dFVpZCgnc3AnKSxcbiAgICAgIHNwZWxsSWQsXG4gICAgfSk7XG5cbiAgICB0aGlzLnN0YXRlLmRpc2NvdmVyeVN0ZXAgPSBudWxsO1xuICAgIHRoaXMuc3RhdGUuZGlzY292ZXJ5TWluaW9uQ2hvaWNlcyA9IFtdO1xuICAgIHRoaXMuc3RhdGUuZGlzY292ZXJ5Q2hvaWNlcyA9IFtdO1xuICAgIHRoaXMuc3RhdGUucGhhc2UgPSAnU0hPUF9QSEFTRSc7XG4gICAgc2Z4LnNwZWxsKCk7XG4gICAgdGhpcy5lbWl0KCk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBhcHBseU9wZXJhdG9yU3BlbGwoc3BlbGxIYW5kVWlkOiBzdHJpbmcsIHRhcmdldEJvYXJkVWlkOiBzdHJpbmcpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy5zdGF0ZS5waGFzZSAhPT0gJ1NIT1BfUEhBU0UnKSByZXR1cm4gZmFsc2U7XG4gICAgY29uc3QgaElkeCA9IHRoaXMuc3RhdGUucGxheWVySGFuZC5maW5kSW5kZXgoKGgpID0+IGgudWlkID09PSBzcGVsbEhhbmRVaWQpO1xuICAgIGlmIChoSWR4ID09PSAtMSkgcmV0dXJuIGZhbHNlO1xuICAgIGNvbnN0IGl0ZW0gPSB0aGlzLnN0YXRlLnBsYXllckhhbmRbaElkeF07XG4gICAgaWYgKGl0ZW0ua2luZCAhPT0gJ3NwZWxsJykgcmV0dXJuIGZhbHNlO1xuXG4gICAgY29uc3QgdGFyZ2V0ID0gdGhpcy5zdGF0ZS5wbGF5ZXJCb2FyZC5maW5kKChtKSA9PiBtLnVpZCA9PT0gdGFyZ2V0Qm9hcmRVaWQpO1xuICAgIGlmICghdGFyZ2V0KSByZXR1cm4gZmFsc2U7XG5cbiAgICBjb25zdCBzcGVsbCA9IE9QRVJBVE9SX1NQRUxMU1tpdGVtLnNwZWxsSWRdO1xuICAgIHRoaXMuc3RhdGUucGxheWVySGFuZC5zcGxpY2UoaElkeCwgMSk7XG4gICAgdGhpcy5zdGF0ZS5zZWxlY3RlZEhhbmRVaWQgPSBudWxsO1xuXG4gICAgc3dpdGNoIChpdGVtLnNwZWxsSWQpIHtcbiAgICAgIGNhc2UgJ2Fic29sdXRlX29wJzpcbiAgICAgICAgdGhpcy5ncmFudFBlcm1hbmVudEtleXdvcmQodGFyZ2V0LCAnYWJzb2x1dGUnKTtcbiAgICAgICAgdGhpcy5wdXNoRmxvYXQodGFyZ2V0LnVpZCwgJ3x4fCcsICcjMzhCREY4Jyk7XG4gICAgICAgIGJyZWFrO1xuICAgICAgY2FzZSAnc2Vjb25kX2Rlcml2YXRpdmVfb3AnOlxuICAgICAgICB0aGlzLmdyYW50UGVybWFuZW50S2V5d29yZCh0YXJnZXQsICdzZWNvbmRfZGVyaXZhdGl2ZScpO1xuICAgICAgICB0aGlzLnB1c2hGbG9hdCh0YXJnZXQudWlkLCBcImYnJ1wiLCAnI0MwODRGQycpO1xuICAgICAgICBicmVhaztcbiAgICAgIGNhc2UgJ2FubmloaWxhdG9yX29wJzpcbiAgICAgICAgdGhpcy5ncmFudFBlcm1hbmVudEtleXdvcmQodGFyZ2V0LCAnYW5uaWhpbGF0b3InKTtcbiAgICAgICAgdGhpcy5wdXNoRmxvYXQodGFyZ2V0LnVpZCwgJ1x1MDBENzAnLCAnIzM0RDM5OScpO1xuICAgICAgICBicmVhaztcbiAgICAgIGNhc2UgJ2F0dHJhY3Rvcl9vcCc6XG4gICAgICAgIHRoaXMuZ3JhbnRQZXJtYW5lbnRLZXl3b3JkKHRhcmdldCwgJ2F0dHJhY3RvcicpO1xuICAgICAgICB0aGlzLmFwcGx5UGVybWFuZW50QnVmZih0YXJnZXQsIDAsIDMpO1xuICAgICAgICB0aGlzLnB1c2hGbG9hdCh0YXJnZXQudWlkLCAnXHUyNUNFICswLyszJywgJyNGQkJGMjQnKTtcbiAgICAgICAgYnJlYWs7XG4gICAgICBjYXNlICdsYXBsYWNlX3RyYW5zZm9ybSc6IHtcbiAgICAgICAgY29uc3Qgb2xkQXRrID0gdGFyZ2V0LmF0aztcbiAgICAgICAgY29uc3Qgb2xkSHAgPSB0YXJnZXQuaHA7XG4gICAgICAgIGNvbnN0IG5ld0F0ayA9IG9sZEhwICsgMjtcbiAgICAgICAgY29uc3QgbmV3SHAgPSBvbGRBdGsgKyAyO1xuICAgICAgICBjb25zdCBtdWx0ID0gdGFyZ2V0LmlzR29sZGVuID8gMiA6IDE7XG4gICAgICAgIHRhcmdldC5hdGsgPSBuZXdBdGs7XG4gICAgICAgIHRhcmdldC5ocCA9IG5ld0hwO1xuICAgICAgICB0YXJnZXQubWF4SHAgPSBuZXdIcDtcbiAgICAgICAgdGFyZ2V0LmF0a0J1ZmYgPSBuZXdBdGsgLSB0YXJnZXQuYmFzZUF0ayAqIG11bHQ7XG4gICAgICAgIHRhcmdldC5ocEJ1ZmYgPSBuZXdIcCAtIHRhcmdldC5iYXNlSHAgKiBtdWx0O1xuICAgICAgICB0aGlzLnB1c2hGbG9hdCh0YXJnZXQudWlkLCBgXHUyMTEyICR7bmV3QXRrfS8ke25ld0hwfWAsICcjRjQ3MkI2Jyk7XG4gICAgICAgIGJyZWFrO1xuICAgICAgfVxuICAgICAgY2FzZSAndGF5bG9yX2V4cGFuc2lvbic6XG4gICAgICAgIHRoaXMuYXBwbHlQZXJtYW5lbnRCdWZmKHRhcmdldCwgMywgMyk7XG4gICAgICAgIHRoaXMucHVzaEZsb2F0KHRhcmdldC51aWQsICcrMy8rMycsICcjRkI5MjNDJyk7XG4gICAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIHNmeC5zcGVsbCgpO1xuICAgIHRoaXMuc2F5KCdzcGVsbCcsICd3aW5rJyk7XG4gICAgdGhpcy5zaG93VG9hc3QoYCR7dGhpcy5zdGF0ZS5sYW5nID09PSAnemgnID8gc3BlbGwubmFtZVpoIDogc3BlbGwubmFtZX1gLCBmYWxzZSk7XG4gICAgdGhpcy5lbWl0KCk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwcml2YXRlIGFwcGx5UGVybWFuZW50QnVmZihtaW5pb246IE1pbmlvbkluc3RhbmNlLCBkQXRrOiBudW1iZXIsIGRIcDogbnVtYmVyKTogdm9pZCB7XG4gICAgbWluaW9uLmF0ayArPSBkQXRrO1xuICAgIG1pbmlvbi5ocCArPSBkSHA7XG4gICAgbWluaW9uLm1heEhwICs9IGRIcDtcbiAgICBtaW5pb24uYXRrQnVmZiArPSBkQXRrO1xuICAgIG1pbmlvbi5ocEJ1ZmYgKz0gZEhwO1xuICB9XG5cbiAgcHJpdmF0ZSBncmFudFBlcm1hbmVudEtleXdvcmQobWluaW9uOiBNaW5pb25JbnN0YW5jZSwga3c6IEtleXdvcmQpOiB2b2lkIHtcbiAgICBpZiAoIW1pbmlvbi5rZXl3b3Jkcy5pbmNsdWRlcyhrdykpIHtcbiAgICAgIG1pbmlvbi5rZXl3b3Jkcy5wdXNoKGt3KTtcbiAgICB9XG4gICAgaWYgKCFtaW5pb24uYm9udXNLZXl3b3Jkcy5pbmNsdWRlcyhrdykpIHtcbiAgICAgIG1pbmlvbi5ib251c0tleXdvcmRzLnB1c2goa3cpO1xuICAgIH1cbiAgfVxuXG4gIC8vID09PT09PT09PT09PT09PT09PT09PSBTRUxFQ1RJT04gSEVMUEVSUyA9PT09PT09PT09PT09PT09PT09PT1cblxuICBzZWxlY3RIYW5kSXRlbSh1aWQ6IHN0cmluZyB8IG51bGwpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zdGF0ZS5waGFzZSAhPT0gJ1NIT1BfUEhBU0UnKSByZXR1cm47XG4gICAgdGhpcy5zdGF0ZS5tZW50b3JUYXJnZXRpbmcgPSBmYWxzZTtcbiAgICB0aGlzLnN0YXRlLnNlbGVjdGVkQm9hcmRVaWQgPSBudWxsO1xuICAgIHRoaXMuc3RhdGUuc2VsZWN0ZWRIYW5kVWlkID0gdGhpcy5zdGF0ZS5zZWxlY3RlZEhhbmRVaWQgPT09IHVpZCA/IG51bGwgOiB1aWQ7XG4gICAgdGhpcy5lbWl0KCk7XG4gIH1cblxuICBzZWxlY3RCb2FyZE1pbmlvbih1aWQ6IHN0cmluZyB8IG51bGwpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zdGF0ZS5waGFzZSAhPT0gJ1NIT1BfUEhBU0UnKSByZXR1cm47XG4gICAgLy8gSWYgYSB0YXJnZXRlZCBNZW50b3IgU2tpbGwgaXMgYWN0aXZlLCB0YXBwaW5nIGEgZnJpZW5kbHkgYm9hcmQgbWluaW9uIGNhc3RzIGl0IVxuICAgIGlmICh0aGlzLnN0YXRlLm1lbnRvclRhcmdldGluZyAmJiB1aWQpIHtcbiAgICAgIHRoaXMuYXBwbHlNZW50b3JTa2lsbFRvVGFyZ2V0KHVpZCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIC8vIElmIGEgc3BlbGwgaXMgY3VycmVudGx5IHNlbGVjdGVkIGluIGhhbmQsIHRhcHBpbmcgYSBib2FyZCBtaW5pb24gY2FzdHMgdGhlIHNwZWxsIVxuICAgIGlmICh0aGlzLnN0YXRlLnNlbGVjdGVkSGFuZFVpZCAmJiB1aWQpIHtcbiAgICAgIGNvbnN0IGhhbmRJdGVtID0gdGhpcy5zdGF0ZS5wbGF5ZXJIYW5kLmZpbmQoKGgpID0+IGgudWlkID09PSB0aGlzLnN0YXRlLnNlbGVjdGVkSGFuZFVpZCk7XG4gICAgICBpZiAoaGFuZEl0ZW0/LmtpbmQgPT09ICdzcGVsbCcpIHtcbiAgICAgICAgdGhpcy5hcHBseU9wZXJhdG9yU3BlbGwoaGFuZEl0ZW0udWlkLCB1aWQpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIHRoaXMuc3RhdGUuc2VsZWN0ZWRIYW5kVWlkID0gbnVsbDtcbiAgICB0aGlzLnN0YXRlLnNlbGVjdGVkQm9hcmRVaWQgPSB0aGlzLnN0YXRlLnNlbGVjdGVkQm9hcmRVaWQgPT09IHVpZCA/IG51bGwgOiB1aWQ7XG4gICAgdGhpcy5lbWl0KCk7XG4gIH1cblxuICAvLyA9PT09PT09PT09PT09PT09PT09PT0gQUkgQlVER0VUIEdFTkVSQVRPUiA9PT09PT09PT09PT09PT09PT09PT1cblxuICBwcml2YXRlIGdlbmVyYXRlQWlCb2FyZChyb3VuZDogbnVtYmVyKTogTWluaW9uSW5zdGFuY2VbXSB7XG4gICAgLy8gU3Ryb25nZXIsIHZhcmllZCBBSSB0aWVyIHNjYWxpbmc6IHJlYWNoZXMgVGllciA0IGJ5IFJvdW5kIDdcbiAgICBjb25zdCBhaVRpZXIgPSBNYXRoLm1pbig0LCBNYXRoLm1heCgxLCBNYXRoLmNlaWwocm91bmQgLyAyLjIpKSkgYXMgMSB8IDIgfCAzIHwgNDtcbiAgICB0aGlzLnN0YXRlLmFpVGllciA9IGFpVGllcjtcblxuICAgIGNvbnN0IGVsaWdpYmxlID0gQ0FSRF9QT09MLmZpbHRlcigoYykgPT4gYy50aWVyIDw9IGFpVGllcik7XG4gICAgY29uc3QgdG9wVGllclBvb2wgPSBlbGlnaWJsZS5maWx0ZXIoKGMpID0+IGMudGllciA9PT0gYWlUaWVyKTtcbiAgICBjb25zdCBoaWdoVGllclBvb2wgPSBlbGlnaWJsZS5maWx0ZXIoKGMpID0+IGMudGllciA+PSBNYXRoLm1heCgxLCBhaVRpZXIgLSAxKSk7XG5cbiAgICBsZXQgYnVkZ2V0ID0gTWF0aC5yb3VuZChyb3VuZCAqIDMuNSArIDMpO1xuICAgIGNvbnN0IGJvYXJkOiBNaW5pb25JbnN0YW5jZVtdID0gW107XG5cbiAgICAvLyBNaXggaGlnaGVyLXRpZXIgc2Nob2xhcnMgd2hlbiBhZmZvcmRhYmxlIGZvciBjb21wZXRpdGl2ZSwgdmFyaWVkIG1hdGNodXBzXG4gICAgd2hpbGUgKGJ1ZGdldCA+PSBCVVlfQ09TVCAmJiBib2FyZC5sZW5ndGggPCBNQVhfQk9BUkQpIHtcbiAgICAgIGNvbnN0IHJvbGwgPSBNYXRoLnJhbmRvbSgpO1xuICAgICAgbGV0IHBpY2sgPSBlbGlnaWJsZVtNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiBlbGlnaWJsZS5sZW5ndGgpXTtcbiAgICAgIGlmIChyb2xsIDwgMC4zNSAmJiB0b3BUaWVyUG9vbC5sZW5ndGggPiAwKSB7XG4gICAgICAgIHBpY2sgPSB0b3BUaWVyUG9vbFtNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiB0b3BUaWVyUG9vbC5sZW5ndGgpXTtcbiAgICAgIH0gZWxzZSBpZiAocm9sbCA8IDAuNyAmJiBoaWdoVGllclBvb2wubGVuZ3RoID4gMCkge1xuICAgICAgICBwaWNrID0gaGlnaFRpZXJQb29sW01hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIGhpZ2hUaWVyUG9vbC5sZW5ndGgpXTtcbiAgICAgIH1cblxuICAgICAgY29uc3QgdW5pdCA9IGNyZWF0ZU1pbmlvbkZyb21DYXJkKHBpY2suaWQsIGZhbHNlKTtcbiAgICAgIGJvYXJkLnB1c2godW5pdCk7XG4gICAgICBidWRnZXQgLT0gQlVZX0NPU1Q7XG4gICAgfVxuXG4gICAgLy8gU3BlbmQgcmVtYWluaW5nIHZpcnR1YWwgQ29tcHV0ZSBvbiBzeW5lcmd5IHN0YXQgYnVmZnMgc2NhbGluZyB3aXRoIHJvdW5kXG4gICAgd2hpbGUgKGJ1ZGdldCA+PSAyICYmIGJvYXJkLmxlbmd0aCA+IDApIHtcbiAgICAgIGNvbnN0IHRhcmdldCA9IGJvYXJkW01hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIGJvYXJkLmxlbmd0aCldO1xuICAgICAgY29uc3QgYm9udXMgPSByb3VuZCA+PSA2ID8gMiA6IDE7XG4gICAgICB0aGlzLmFwcGx5UGVybWFuZW50QnVmZih0YXJnZXQsIGJvbnVzLCBib251cyk7XG4gICAgICBidWRnZXQgLT0gMjtcbiAgICB9XG5cbiAgICAvLyBPY2Nhc2lvbmFsIGV4dHJhIHNjYWxpbmcgc3RhdCBidWZmcyBmcm9tIFJvdW5kIDIrIHNvIEFJIGJvYXJkcyBzY2FsZSBjbGVhbmx5XG4gICAgaWYgKHJvdW5kID49IDIgJiYgYm9hcmQubGVuZ3RoID4gMCkge1xuICAgICAgY29uc3QgZXh0cmFCdWZmcyA9IE1hdGguZmxvb3Iocm91bmQgLyAyKTtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgZXh0cmFCdWZmczsgaSsrKSB7XG4gICAgICAgIGNvbnN0IHRhcmdldCA9IGJvYXJkW01hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIGJvYXJkLmxlbmd0aCldO1xuICAgICAgICBjb25zdCBkQXRrID0gTWF0aC5yYW5kb20oKSA8IDAuNjUgPyAxIDogMjtcbiAgICAgICAgY29uc3QgZEhwID0gTWF0aC5yYW5kb20oKSA8IDAuNjUgPyAxIDogMjtcbiAgICAgICAgdGhpcy5hcHBseVBlcm1hbmVudEJ1ZmYodGFyZ2V0LCBkQXRrLCBkSHApO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIEZyb20gUm91bmQgMyBvbndhcmQ6IDM1JSBjaGFuY2UgdG8gdXBncmFkZSBvbmUgcmFuZG9tIHVuaXQgdG8gR29sZGVuICsgYXR0YWNoIGEgcmFuZG9tIE9wZXJhdG9yIGtleXdvcmRcbiAgICBjb25zdCBvcEtleXdvcmRzOiBLZXl3b3JkW10gPSBbJ2Fic29sdXRlJywgJ3NlY29uZF9kZXJpdmF0aXZlJywgJ2FubmloaWxhdG9yJywgJ2F0dHJhY3RvciddO1xuICAgIGlmIChyb3VuZCA+PSAzICYmIGJvYXJkLmxlbmd0aCA+IDAgJiYgTWF0aC5yYW5kb20oKSA8IDAuMzUpIHtcbiAgICAgIGNvbnN0IGlkeCA9IE1hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIGJvYXJkLmxlbmd0aCk7XG4gICAgICBjb25zdCBvbGQgPSBib2FyZFtpZHhdO1xuICAgICAgY29uc3QgZXh0cmFLdyA9IG9wS2V5d29yZHNbTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogb3BLZXl3b3Jkcy5sZW5ndGgpXTtcbiAgICAgIGNvbnN0IGdvbGRlbiA9IGNyZWF0ZU1pbmlvbkZyb21DYXJkKG9sZC5jYXJkSWQsIHRydWUsIG9sZC5hdGtCdWZmLCBvbGQuaHBCdWZmLCBbZXh0cmFLd10pO1xuICAgICAgYm9hcmRbaWR4XSA9IGdvbGRlbjtcbiAgICB9XG5cbiAgICAvLyBTaHVmZmxlIGJvYXJkIG9yZGVyIHNsaWdodGx5IHNvIGF0dHJhY3RvcnMgJiBjbGVhdmVzIHZhcnkgYWNyb3NzIG1hdGNoZXNcbiAgICBib2FyZC5zb3J0KCgpID0+IE1hdGgucmFuZG9tKCkgLSAwLjUpO1xuICAgIHJldHVybiBib2FyZDtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0Q3VycmVudFJvdW5kUmVjb3JkKCk6IFJvdW5kSGlzdG9yeVJlY29yZCB8IG51bGwge1xuICAgIGNvbnN0IGhpc3QgPSB0aGlzLnN0YXRlLnJvdW5kSGlzdG9yeTtcbiAgICBpZiAoaGlzdC5sZW5ndGggPT09IDApIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGxhc3QgPSBoaXN0W2hpc3QubGVuZ3RoIC0gMV07XG4gICAgcmV0dXJuIGxhc3Qucm91bmQgPT09IHRoaXMuc3RhdGUucm91bmQgPyBsYXN0IDogbnVsbDtcbiAgfVxuXG4gIHByaXZhdGUgcHVzaENvbWJhdExvZyhlbnRyeTogT21pdDxDb21iYXRMb2dFbnRyeSwgJ2lkJz4pOiB2b2lkIHtcbiAgICBjb25zdCByZWMgPSB0aGlzLmdldEN1cnJlbnRSb3VuZFJlY29yZCgpO1xuICAgIGlmICghcmVjKSByZXR1cm47XG4gICAgcmVjLmxvZ3MucHVzaCh7XG4gICAgICAuLi5lbnRyeSxcbiAgICAgIGlkOiBuZXh0VWlkKCdsb2cnKSxcbiAgICB9KTtcbiAgfVxuXG4gIC8vID09PT09PT09PT09PT09PT09PT09PSBDT01CQVQgUEhBU0UgPT09PT09PT09PT09PT09PT09PT09XG5cbiAgc3RhcnRDb21iYXQoKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMuc3RhdGUucGhhc2UgIT09ICdTSE9QX1BIQVNFJykgcmV0dXJuIGZhbHNlO1xuICAgIHNmeC51bmxvY2soKTtcblxuICAgIHRoaXMuc3RhdGUuc2VsZWN0ZWRIYW5kVWlkID0gbnVsbDtcbiAgICB0aGlzLnN0YXRlLnNlbGVjdGVkQm9hcmRVaWQgPSBudWxsO1xuICAgIHRoaXMuc3RhdGUubWVudG9yVGFyZ2V0aW5nID0gZmFsc2U7XG5cbiAgICAvLyBNQU5EQVRPUlkgREVFUC1DTE9ORSBDT01CQVQgSVNPTEFUSU9OXG4gICAgdGhpcy5zdGF0ZS5jb21iYXRQbGF5ZXJCb2FyZCA9IGRlZXBDbG9uZUJvYXJkKHRoaXMuc3RhdGUucGxheWVyQm9hcmQpO1xuICAgIGZvciAoY29uc3QgbSBvZiB0aGlzLnN0YXRlLmNvbWJhdFBsYXllckJvYXJkKSB7XG4gICAgICBpZiAobS50ZW1wQWJzb2x1dGUgJiYgIW0ua2V5d29yZHMuaW5jbHVkZXMoJ2Fic29sdXRlJykpIHtcbiAgICAgICAgbS5rZXl3b3Jkcy5wdXNoKCdhYnNvbHV0ZScpO1xuICAgICAgfVxuICAgIH1cbiAgICB0aGlzLnN0YXRlLmNvbWJhdEVuZW15Qm9hcmQgPSB0aGlzLmdlbmVyYXRlQWlCb2FyZCh0aGlzLnN0YXRlLnJvdW5kKTtcblxuICAgIC8vIFJlY29yZCBSb3VuZCBIaXN0b3J5ICYgT3Bwb25lbnQgTGluZXVwIE1lbW9yeSBzbmFwc2hvdCBiZWZvcmUgY29tYmF0IG11dGF0aW9uc1xuICAgIHRoaXMuc3RhdGUucm91bmRIaXN0b3J5LnB1c2goe1xuICAgICAgcm91bmQ6IHRoaXMuc3RhdGUucm91bmQsXG4gICAgICBwbGF5ZXJUaWVyOiB0aGlzLnN0YXRlLnBsYXllclRpZXIsXG4gICAgICBhaVRpZXI6IHRoaXMuc3RhdGUuYWlUaWVyLFxuICAgICAgcGxheWVyTGluZXVwOiBzbmFwc2hvdEJvYXJkKHRoaXMuc3RhdGUuY29tYmF0UGxheWVyQm9hcmQpLFxuICAgICAgZW5lbXlMaW5ldXA6IHNuYXBzaG90Qm9hcmQodGhpcy5zdGF0ZS5jb21iYXRFbmVteUJvYXJkKSxcbiAgICAgIGxvZ3M6IFtdLFxuICAgICAgb3V0Y29tZTogbnVsbCxcbiAgICAgIGRhbWFnZTogMCxcbiAgICAgIHBsYXllckhwQWZ0ZXI6IHRoaXMuc3RhdGUucGxheWVySHAsXG4gICAgICBhaUhwQWZ0ZXI6IHRoaXMuc3RhdGUuYWlIcCxcbiAgICB9KTtcblxuICAgIHRoaXMuc3RhdGUucGhhc2UgPSAnQ09NQkFUX1BIQVNFJztcbiAgICB0aGlzLnN0YXRlLmNvbWJhdEFuaW0gPSB7XG4gICAgICBhdHRhY2tlclVpZDogbnVsbCxcbiAgICAgIGRlZmVuZGVyVWlkczogW10sXG4gICAgICBwcmltYXJ5RGVmZW5kZXJVaWQ6IG51bGwsXG4gICAgICBhdHRhY2tlclNpZGU6IG51bGwsXG4gICAgICBhdHRhY2tUeXBlOiBudWxsLFxuICAgICAgc2hpZWxkQnJva2VuVWlkczogW10sXG4gICAgICByZWJvcm5VaWRzOiBbXSxcbiAgICAgIHN0cmlrZVNlcTogMCxcbiAgICAgIGVmZmVjdEJhbm5lcjogdCgnc3RhcnRPZkNvbWJhdCcsIHRoaXMuc3RhdGUubGFuZyksXG4gICAgICBsYXN0RGFtYWdlRGVhbHQ6IG51bGwsXG4gICAgfTtcblxuICAgIC8vIERldGVybWluZSB3aG8gYXR0YWNrcyBmaXJzdDogaGlnaGVyIHVuaXQgY291bnQgYXR0YWNrcyBmaXJzdDsgcmFuZG9tIG9uIHRpZVxuICAgIGNvbnN0IHBDb3VudCA9IHRoaXMuc3RhdGUuY29tYmF0UGxheWVyQm9hcmQubGVuZ3RoO1xuICAgIGNvbnN0IGVDb3VudCA9IHRoaXMuc3RhdGUuY29tYmF0RW5lbXlCb2FyZC5sZW5ndGg7XG4gICAgY29uc3QgYWN0aXZlU2lkZTogJ3BsYXllcicgfCAnZW5lbXknID1cbiAgICAgIHBDb3VudCA+IGVDb3VudCA/ICdwbGF5ZXInIDogZUNvdW50ID4gcENvdW50ID8gJ2VuZW15JyA6IE1hdGgucmFuZG9tKCkgPCAwLjUgPyAncGxheWVyJyA6ICdlbmVteSc7XG5cbiAgICAvLyBRdWV1ZSBhbGwgU3RhcnQgb2YgQ29tYmF0IHRyaWdnZXJzIChFdWNsaWQgR29sZGVuLCBDdXJpZSwgRWluc3RlaW4pXG4gICAgY29uc3Qgc3RhcnRRdWV1ZTogQXJyYXk8eyBzaWRlOiAncGxheWVyJyB8ICdlbmVteSc7IHVpZDogc3RyaW5nIH0+ID0gW107XG4gICAgY29uc3QgcHVzaFN0YXJ0VHJpZ2dlcnMgPSAoc2lkZTogJ3BsYXllcicgfCAnZW5lbXknLCBib2FyZDogTWluaW9uSW5zdGFuY2VbXSkgPT4ge1xuICAgICAgZm9yIChjb25zdCBtIG9mIGJvYXJkKSB7XG4gICAgICAgIGlmIChcbiAgICAgICAgICAobS5jYXJkSWQgPT09ICdldWNsaWQnICYmIG0uaXNHb2xkZW4pIHx8XG4gICAgICAgICAgbS5jYXJkSWQgPT09ICdjdXJpZScgfHxcbiAgICAgICAgICBtLmNhcmRJZCA9PT0gJ2VpbnN0ZWluJ1xuICAgICAgICApIHtcbiAgICAgICAgICBzdGFydFF1ZXVlLnB1c2goeyBzaWRlLCB1aWQ6IG0udWlkIH0pO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfTtcbiAgICBpZiAoYWN0aXZlU2lkZSA9PT0gJ3BsYXllcicpIHtcbiAgICAgIHB1c2hTdGFydFRyaWdnZXJzKCdwbGF5ZXInLCB0aGlzLnN0YXRlLmNvbWJhdFBsYXllckJvYXJkKTtcbiAgICAgIHB1c2hTdGFydFRyaWdnZXJzKCdlbmVteScsIHRoaXMuc3RhdGUuY29tYmF0RW5lbXlCb2FyZCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHB1c2hTdGFydFRyaWdnZXJzKCdlbmVteScsIHRoaXMuc3RhdGUuY29tYmF0RW5lbXlCb2FyZCk7XG4gICAgICBwdXNoU3RhcnRUcmlnZ2VycygncGxheWVyJywgdGhpcy5zdGF0ZS5jb21iYXRQbGF5ZXJCb2FyZCk7XG4gICAgfVxuXG4gICAgdGhpcy5jb21iYXQgPSB7XG4gICAgICBzdGFnZTogc3RhcnRRdWV1ZS5sZW5ndGggPiAwID8gJ3N0YXJ0X29mX2NvbWJhdCcgOiAnZmlnaHRpbmcnLFxuICAgICAgc3RhcnRRdWV1ZSxcbiAgICAgIGFjdGl2ZVNpZGUsXG4gICAgICBwbGF5ZXJOZXh0SWR4OiAwLFxuICAgICAgZW5lbXlOZXh0SWR4OiAwLFxuICAgICAgcGVuZGluZ1NlY29uZEF0dGFjazogbnVsbCxcbiAgICAgIHRpbWVyOiAwLjQ1LFxuICAgICAgc2FmZXR5VHVybnM6IDAsXG4gICAgfTtcblxuICAgIHRoaXMuc2F5KCdjb21iYXRTdGFydCcsICdzbWlyaycpO1xuICAgIHNmeC5hdHRhY2soKTtcbiAgICB0aGlzLmVtaXQoKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHRpY2soZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnBhdXNlZCB8fCAhdGhpcy5zdGF0ZS5zdGFydGVkKSByZXR1cm47XG5cbiAgICAvLyBDbGVhbiBleHBpcmVkIGZsb2F0aW5nIHRleHRzIChzY2FsZWQgZ2VudGx5IGJ5IGNvbWJhdCBzcGVlZClcbiAgICBjb25zdCBub3cgPSBEYXRlLm5vdygpO1xuICAgIGNvbnN0IGZsb2F0TGlmZXRpbWUgPSB0aGlzLnN0YXRlLnBoYXNlID09PSAnQ09NQkFUX1BIQVNFJyA/IE1hdGgubWF4KDQ1MCwgMTEwMCAvIHRoaXMuc3RhdGUuY29tYmF0U3BlZWQpIDogMTEwMDtcbiAgICBpZiAodGhpcy5mbG9hdGluZ1RleHRzLmxlbmd0aCA+IDApIHtcbiAgICAgIHRoaXMuZmxvYXRpbmdUZXh0cyA9IHRoaXMuZmxvYXRpbmdUZXh0cy5maWx0ZXIoKGYpID0+IG5vdyAtIGYuY3JlYXRlZEF0IDwgZmxvYXRMaWZldGltZSk7XG4gICAgfVxuICAgIGlmICh0aGlzLnRvYXN0TWVzc2FnZSAmJiBub3cgPiB0aGlzLnRvYXN0TWVzc2FnZS51bnRpbCkge1xuICAgICAgdGhpcy50b2FzdE1lc3NhZ2UgPSBudWxsO1xuICAgICAgdGhpcy5lbWl0KCk7XG4gICAgfVxuXG4gICAgLy8gUGVyaW9kaWMgaWRsZSBiYW50ZXIgZHVyaW5nIHNob3AgcGhhc2UgKHF1aWV0IHRleHQgdXBkYXRlIHNvIGl0IGRvZXNuJ3QgaW50ZXJydXB0IHVzZXIpXG4gICAgaWYgKHRoaXMuc3RhdGUucGhhc2UgPT09ICdTSE9QX1BIQVNFJykge1xuICAgICAgdGhpcy5pZGxlVGltZXIgKz0gZHQ7XG4gICAgICBpZiAodGhpcy5pZGxlVGltZXIgPj0gMTgpIHtcbiAgICAgICAgdGhpcy5pZGxlVGltZXIgPSAwO1xuICAgICAgICB0aGlzLnNheSgnaWRsZScsICd3aW5rJywgZmFsc2UpO1xuICAgICAgICB0aGlzLmVtaXQoKTtcbiAgICAgIH1cbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBTdGVwIGRldGVybWluaXN0aWMgY29tYmF0XG4gICAgaWYgKHRoaXMuc3RhdGUucGhhc2UgPT09ICdDT01CQVRfUEhBU0UnICYmIHRoaXMuY29tYmF0KSB7XG4gICAgICB0aGlzLmNvbWJhdC50aW1lciAtPSBkdCAqIHRoaXMuc3RhdGUuY29tYmF0U3BlZWQ7XG4gICAgICBpZiAodGhpcy5jb21iYXQudGltZXIgPD0gMCkge1xuICAgICAgICB0aGlzLnN0ZXBDb21iYXQoKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHN0ZXBDb21iYXQoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmNvbWJhdCkgcmV0dXJuO1xuICAgIGNvbnN0IGMgPSB0aGlzLmNvbWJhdDtcblxuICAgIC8vIENsZWFyIHBlci1zdGVwIHZpc3VhbCBoaWdobGlnaHRzXG4gICAgdGhpcy5zdGF0ZS5jb21iYXRBbmltLmF0dGFja2VyVWlkID0gbnVsbDtcbiAgICB0aGlzLnN0YXRlLmNvbWJhdEFuaW0uZGVmZW5kZXJVaWRzID0gW107XG4gICAgdGhpcy5zdGF0ZS5jb21iYXRBbmltLnByaW1hcnlEZWZlbmRlclVpZCA9IG51bGw7XG4gICAgdGhpcy5zdGF0ZS5jb21iYXRBbmltLmF0dGFja2VyU2lkZSA9IG51bGw7XG4gICAgdGhpcy5zdGF0ZS5jb21iYXRBbmltLmF0dGFja1R5cGUgPSBudWxsO1xuICAgIHRoaXMuc3RhdGUuY29tYmF0QW5pbS5zaGllbGRCcm9rZW5VaWRzID0gW107XG4gICAgdGhpcy5zdGF0ZS5jb21iYXRBbmltLnJlYm9yblVpZHMgPSBbXTtcbiAgICB0aGlzLnN0YXRlLmNvbWJhdEFuaW0uZWZmZWN0QmFubmVyID0gbnVsbDtcblxuICAgIGlmIChjLnN0YWdlID09PSAnc3RhcnRfb2ZfY29tYmF0Jykge1xuICAgICAgaWYgKHRoaXMuaXNDb21iYXRPdmVyKCkpIHtcbiAgICAgICAgYy5zdGFnZSA9ICdyZXNvbHZlX3JvdW5kJztcbiAgICAgICAgYy50aW1lciA9IDAuNTU7XG4gICAgICAgIHRoaXMuZW1pdCgpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IG5leHQgPSBjLnN0YXJ0UXVldWUuc2hpZnQoKTtcbiAgICAgIGlmICghbmV4dCkge1xuICAgICAgICBjLnN0YWdlID0gJ2ZpZ2h0aW5nJztcbiAgICAgICAgYy50aW1lciA9IDAuMzU7XG4gICAgICAgIHRoaXMuZW1pdCgpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IG15Qm9hcmQgPVxuICAgICAgICBuZXh0LnNpZGUgPT09ICdwbGF5ZXInID8gdGhpcy5zdGF0ZS5jb21iYXRQbGF5ZXJCb2FyZCA6IHRoaXMuc3RhdGUuY29tYmF0RW5lbXlCb2FyZDtcbiAgICAgIGNvbnN0IG9wcEJvYXJkID1cbiAgICAgICAgbmV4dC5zaWRlID09PSAncGxheWVyJyA/IHRoaXMuc3RhdGUuY29tYmF0RW5lbXlCb2FyZCA6IHRoaXMuc3RhdGUuY29tYmF0UGxheWVyQm9hcmQ7XG4gICAgICBjb25zdCB1bml0SWR4ID0gbXlCb2FyZC5maW5kSW5kZXgoKG0pID0+IG0udWlkID09PSBuZXh0LnVpZCAmJiBtLmhwID4gMCk7XG4gICAgICBpZiAodW5pdElkeCA9PT0gLTEpIHtcbiAgICAgICAgYy50aW1lciA9IDAuMDU7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHVuaXQgPSBteUJvYXJkW3VuaXRJZHhdO1xuXG4gICAgICBpZiAodW5pdC5jYXJkSWQgPT09ICdldWNsaWQnICYmIHVuaXQuaXNHb2xkZW4pIHtcbiAgICAgICAgY29uc3QgcmlnaHRBbGx5ID0gbXlCb2FyZFt1bml0SWR4ICsgMV07XG4gICAgICAgIGlmIChyaWdodEFsbHkgJiYgIXJpZ2h0QWxseS5rZXl3b3Jkcy5pbmNsdWRlcygnYWJzb2x1dGUnKSkge1xuICAgICAgICAgIHJpZ2h0QWxseS5rZXl3b3Jkcy5wdXNoKCdhYnNvbHV0ZScpO1xuICAgICAgICAgIHJpZ2h0QWxseS5zaGllbGRCcm9rZW4gPSBmYWxzZTtcbiAgICAgICAgICB0aGlzLnN0YXRlLmNvbWJhdEFuaW0uYXR0YWNrZXJVaWQgPSB1bml0LnVpZDtcbiAgICAgICAgICB0aGlzLnN0YXRlLmNvbWJhdEFuaW0uZGVmZW5kZXJVaWRzID0gW3JpZ2h0QWxseS51aWRdO1xuICAgICAgICAgIHRoaXMuc3RhdGUuY29tYmF0QW5pbS5wcmltYXJ5RGVmZW5kZXJVaWQgPSByaWdodEFsbHkudWlkO1xuICAgICAgICAgIHRoaXMuc3RhdGUuY29tYmF0QW5pbS5hdHRhY2tlclNpZGUgPSBuZXh0LnNpZGU7XG4gICAgICAgICAgdGhpcy5zdGF0ZS5jb21iYXRBbmltLmF0dGFja1R5cGUgPSAnYnVmZic7XG4gICAgICAgICAgdGhpcy5zdGF0ZS5jb21iYXRBbmltLnN0cmlrZVNlcSArPSAxO1xuICAgICAgICAgIHRoaXMucHVzaEZsb2F0KHJpZ2h0QWxseS51aWQsICcrfHh8JywgJyMzOEJERjgnKTtcbiAgICAgICAgICB0aGlzLnB1c2hDb21iYXRMb2coe1xuICAgICAgICAgICAga2luZDogJ3N0YXJ0X2J1ZmYnLFxuICAgICAgICAgICAgYWN0b3JTaWRlOiBuZXh0LnNpZGUsXG4gICAgICAgICAgICBhY3RvckNhcmRJZDogdW5pdC5jYXJkSWQsXG4gICAgICAgICAgICBhY3RvckdvbGRlbjogdW5pdC5pc0dvbGRlbixcbiAgICAgICAgICAgIHRhcmdldFNpZGU6IG5leHQuc2lkZSxcbiAgICAgICAgICAgIHRhcmdldENhcmRJZDogcmlnaHRBbGx5LmNhcmRJZCxcbiAgICAgICAgICAgIHRhcmdldEdvbGRlbjogcmlnaHRBbGx5LmlzR29sZGVuLFxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHNmeC5idWZmKCk7XG4gICAgICAgIH1cbiAgICAgICAgYy50aW1lciA9IDAuNTU7XG4gICAgICB9IGVsc2UgaWYgKHVuaXQuY2FyZElkID09PSAnY3VyaWUnKSB7XG4gICAgICAgIGNvbnN0IHNob3RzID0gdW5pdC5pc0dvbGRlbiA/IDIgOiAxO1xuICAgICAgICBjb25zdCB0YXJnZXRTaWRlID0gbmV4dC5zaWRlID09PSAncGxheWVyJyA/ICdlbmVteScgOiAncGxheWVyJztcbiAgICAgICAgZm9yIChsZXQgcyA9IDA7IHMgPCBzaG90czsgcysrKSB7XG4gICAgICAgICAgY29uc3QgbGl2aW5nT3BwID0gb3BwQm9hcmQuZmlsdGVyKChlKSA9PiBlLmhwID4gMCk7XG4gICAgICAgICAgaWYgKGxpdmluZ09wcC5sZW5ndGggPT09IDApIGJyZWFrO1xuICAgICAgICAgIGNvbnN0IHRhcmdldCA9IGxpdmluZ09wcFtNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiBsaXZpbmdPcHAubGVuZ3RoKV07XG4gICAgICAgICAgdGhpcy5zdGF0ZS5jb21iYXRBbmltLmF0dGFja2VyVWlkID0gdW5pdC51aWQ7XG4gICAgICAgICAgdGhpcy5zdGF0ZS5jb21iYXRBbmltLmRlZmVuZGVyVWlkcyA9IFt0YXJnZXQudWlkXTtcbiAgICAgICAgICB0aGlzLnN0YXRlLmNvbWJhdEFuaW0ucHJpbWFyeURlZmVuZGVyVWlkID0gdGFyZ2V0LnVpZDtcbiAgICAgICAgICB0aGlzLnN0YXRlLmNvbWJhdEFuaW0uYXR0YWNrZXJTaWRlID0gbmV4dC5zaWRlO1xuICAgICAgICAgIHRoaXMuc3RhdGUuY29tYmF0QW5pbS5hdHRhY2tUeXBlID0gJ3JhZGlhdGlvbic7XG4gICAgICAgICAgdGhpcy5zdGF0ZS5jb21iYXRBbmltLnN0cmlrZVNlcSArPSAxO1xuICAgICAgICAgIGNvbnN0IHJlcyA9IHRoaXMuZGVhbERhbWFnZSh1bml0LCB0YXJnZXQsIDEsIHRhcmdldFNpZGUsIHRydWUpO1xuICAgICAgICAgIHRoaXMucHVzaENvbWJhdExvZyh7XG4gICAgICAgICAgICBraW5kOiAnc3RhcnRfcmFkaWF0aW9uJyxcbiAgICAgICAgICAgIGFjdG9yU2lkZTogbmV4dC5zaWRlLFxuICAgICAgICAgICAgYWN0b3JDYXJkSWQ6IHVuaXQuY2FyZElkLFxuICAgICAgICAgICAgYWN0b3JHb2xkZW46IHVuaXQuaXNHb2xkZW4sXG4gICAgICAgICAgICB0YXJnZXRTaWRlLFxuICAgICAgICAgICAgdGFyZ2V0Q2FyZElkOiB0YXJnZXQuY2FyZElkLFxuICAgICAgICAgICAgdGFyZ2V0R29sZGVuOiB0YXJnZXQuaXNHb2xkZW4sXG4gICAgICAgICAgICBkYW1hZ2U6IHJlcy5kZWFsdCxcbiAgICAgICAgICAgIHNoaWVsZEJyb2tlbjogcmVzLnNoaWVsZEJyb2tlbixcbiAgICAgICAgICAgIGxldGhhbDogcmVzLmxldGhhbCxcbiAgICAgICAgICB9KTtcbiAgICAgICAgICB0aGlzLmNsZWFudXBEZWF0aHMoKTtcbiAgICAgICAgfVxuICAgICAgICBjLnRpbWVyID0gMC43MjtcbiAgICAgIH0gZWxzZSBpZiAodW5pdC5jYXJkSWQgPT09ICdlaW5zdGVpbicpIHtcbiAgICAgICAgaWYgKG9wcEJvYXJkLnNvbWUoKGUpID0+IGUuaHAgPiAwKSkge1xuICAgICAgICAgIHRoaXMucGVyZm9ybVNpbmdsZVN0cmlrZShuZXh0LnNpZGUsIHVuaXQpO1xuICAgICAgICAgIHRoaXMuY2xlYW51cERlYXRocygpO1xuICAgICAgICB9XG4gICAgICAgIGMudGltZXIgPSAwLjc4O1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYy50aW1lciA9IDAuMTtcbiAgICAgIH1cblxuICAgICAgaWYgKGMuc3RhcnRRdWV1ZS5sZW5ndGggPT09IDAgJiYgYy5zdGFnZSA9PT0gJ3N0YXJ0X29mX2NvbWJhdCcpIHtcbiAgICAgICAgYy5zdGFnZSA9ICdmaWdodGluZyc7XG4gICAgICB9XG4gICAgICB0aGlzLmVtaXQoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAoYy5zdGFnZSA9PT0gJ2ZpZ2h0aW5nJykge1xuICAgICAgYy5zYWZldHlUdXJucyArPSAxO1xuICAgICAgaWYgKHRoaXMuaXNDb21iYXRPdmVyKCkgfHwgYy5zYWZldHlUdXJucyA+IDgwKSB7XG4gICAgICAgIGMuc3RhZ2UgPSAncmVzb2x2ZV9yb3VuZCc7XG4gICAgICAgIGMudGltZXIgPSAwLjY1O1xuICAgICAgICB0aGlzLmVtaXQoKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICAvLyBDaGVjayBXaW5kZnVyeSAoMm5kIERlcml2YXRpdmUpIHBlbmRpbmcgc2Vjb25kIHN0cmlrZVxuICAgICAgaWYgKGMucGVuZGluZ1NlY29uZEF0dGFjaykge1xuICAgICAgICBjb25zdCBwZW5kaW5nID0gYy5wZW5kaW5nU2Vjb25kQXR0YWNrO1xuICAgICAgICBjLnBlbmRpbmdTZWNvbmRBdHRhY2sgPSBudWxsO1xuICAgICAgICBjb25zdCBib2FyZCA9XG4gICAgICAgICAgcGVuZGluZy5zaWRlID09PSAncGxheWVyJyA/IHRoaXMuc3RhdGUuY29tYmF0UGxheWVyQm9hcmQgOiB0aGlzLnN0YXRlLmNvbWJhdEVuZW15Qm9hcmQ7XG4gICAgICAgIGNvbnN0IGF0dGFja2VyID0gYm9hcmQuZmluZCgobSkgPT4gbS51aWQgPT09IHBlbmRpbmcudWlkICYmIG0uaHAgPiAwICYmIG0uYXRrID4gMCk7XG4gICAgICAgIGlmIChhdHRhY2tlciAmJiAhdGhpcy5pc0NvbWJhdE92ZXIoKSkge1xuICAgICAgICAgIHRoaXMucGVyZm9ybVNpbmdsZVN0cmlrZShwZW5kaW5nLnNpZGUsIGF0dGFja2VyKTtcbiAgICAgICAgICB0aGlzLmNsZWFudXBEZWF0aHMoKTtcbiAgICAgICAgICBjLnRpbWVyID0gMC43ODtcbiAgICAgICAgICB0aGlzLmVtaXQoKTtcbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gUGljayBuZXh0IGF0dGFja2VyIGZvciBhY3RpdmVTaWRlIChpZiBubyB2YWxpZCBhdHRhY2tlciBvbiBhY3RpdmVTaWRlLCB0cnkgb3RoZXIgc2lkZSlcbiAgICAgIGxldCBzaWRlID0gYy5hY3RpdmVTaWRlO1xuICAgICAgbGV0IGF0dGFja2VyID0gdGhpcy5waWNrTmV4dEF0dGFja2VyKHNpZGUpO1xuICAgICAgaWYgKCFhdHRhY2tlcikge1xuICAgICAgICBzaWRlID0gc2lkZSA9PT0gJ3BsYXllcicgPyAnZW5lbXknIDogJ3BsYXllcic7XG4gICAgICAgIGF0dGFja2VyID0gdGhpcy5waWNrTmV4dEF0dGFja2VyKHNpZGUpO1xuICAgICAgfVxuICAgICAgaWYgKCFhdHRhY2tlcikge1xuICAgICAgICBjLnN0YWdlID0gJ3Jlc29sdmVfcm91bmQnO1xuICAgICAgICBjLnRpbWVyID0gMC42O1xuICAgICAgICB0aGlzLmVtaXQoKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICB0aGlzLnBlcmZvcm1TaW5nbGVTdHJpa2Uoc2lkZSwgYXR0YWNrZXIpO1xuICAgICAgdGhpcy5jbGVhbnVwRGVhdGhzKCk7XG5cbiAgICAgIC8vIElmIGF0dGFja2VyIGhhcyAybmQgRGVyaXZhdGl2ZSBhbmQgc3Vydml2ZWQsIHF1ZXVlIHNlY29uZCBzdHJpa2UgaW1tZWRpYXRlbHlcbiAgICAgIGNvbnN0IGF0dGFja2VyQm9hcmQgPVxuICAgICAgICBzaWRlID09PSAncGxheWVyJyA/IHRoaXMuc3RhdGUuY29tYmF0UGxheWVyQm9hcmQgOiB0aGlzLnN0YXRlLmNvbWJhdEVuZW15Qm9hcmQ7XG4gICAgICBjb25zdCBzdGlsbEFsaXZlID0gYXR0YWNrZXJCb2FyZC5maW5kKChtKSA9PiBtLnVpZCA9PT0gYXR0YWNrZXIhLnVpZCAmJiBtLmhwID4gMCk7XG4gICAgICBpZiAoc3RpbGxBbGl2ZSAmJiBzdGlsbEFsaXZlLmtleXdvcmRzLmluY2x1ZGVzKCdzZWNvbmRfZGVyaXZhdGl2ZScpICYmICF0aGlzLmlzQ29tYmF0T3ZlcigpKSB7XG4gICAgICAgIGMucGVuZGluZ1NlY29uZEF0dGFjayA9IHsgc2lkZSwgdWlkOiBzdGlsbEFsaXZlLnVpZCB9O1xuICAgICAgfVxuXG4gICAgICAvLyBBbHRlcm5hdGUgdHVybnNcbiAgICAgIGMuYWN0aXZlU2lkZSA9IHNpZGUgPT09ICdwbGF5ZXInID8gJ2VuZW15JyA6ICdwbGF5ZXInO1xuICAgICAgYy50aW1lciA9IDAuODQ7XG4gICAgICB0aGlzLmVtaXQoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAoYy5zdGFnZSA9PT0gJ3Jlc29sdmVfcm91bmQnKSB7XG4gICAgICB0aGlzLnJlc29sdmVDb21iYXRPdXRjb21lKCk7XG4gICAgICBjLnN0YWdlID0gJ2RvbmUnO1xuICAgICAgYy50aW1lciA9IDEuMzU7XG4gICAgICB0aGlzLmVtaXQoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAoYy5zdGFnZSA9PT0gJ2RvbmUnKSB7XG4gICAgICB0aGlzLmZpbmlzaENvbWJhdEFuZFRyYW5zaXRpb24oKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHBpY2tOZXh0QXR0YWNrZXIoc2lkZTogJ3BsYXllcicgfCAnZW5lbXknKTogTWluaW9uSW5zdGFuY2UgfCBudWxsIHtcbiAgICBpZiAoIXRoaXMuY29tYmF0KSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBib2FyZCA9XG4gICAgICBzaWRlID09PSAncGxheWVyJyA/IHRoaXMuc3RhdGUuY29tYmF0UGxheWVyQm9hcmQgOiB0aGlzLnN0YXRlLmNvbWJhdEVuZW15Qm9hcmQ7XG4gICAgY29uc3QgdmFsaWQgPSBib2FyZC5maWx0ZXIoKG0pID0+IG0uaHAgPiAwICYmIG0uYXRrID4gMCk7XG4gICAgaWYgKHZhbGlkLmxlbmd0aCA9PT0gMCkgcmV0dXJuIG51bGw7XG5cbiAgICBjb25zdCBpZHhLZXkgPSBzaWRlID09PSAncGxheWVyJyA/ICdwbGF5ZXJOZXh0SWR4JyA6ICdlbmVteU5leHRJZHgnO1xuICAgIGxldCBpZHggPSB0aGlzLmNvbWJhdFtpZHhLZXldO1xuICAgIGlmIChpZHggPj0gYm9hcmQubGVuZ3RoKSBpZHggPSAwO1xuXG4gICAgLy8gU2NhbiBmcm9tIGlkeCB3cmFwcGluZyBhcm91bmRcbiAgICBmb3IgKGxldCBvZmZzZXQgPSAwOyBvZmZzZXQgPCBib2FyZC5sZW5ndGg7IG9mZnNldCsrKSB7XG4gICAgICBjb25zdCBpID0gKGlkeCArIG9mZnNldCkgJSBib2FyZC5sZW5ndGg7XG4gICAgICBpZiAoYm9hcmRbaV0uaHAgPiAwICYmIGJvYXJkW2ldLmF0ayA+IDApIHtcbiAgICAgICAgdGhpcy5jb21iYXRbaWR4S2V5XSA9IChpICsgMSkgJSBNYXRoLm1heCgxLCBib2FyZC5sZW5ndGgpO1xuICAgICAgICByZXR1cm4gYm9hcmRbaV07XG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiBudWxsO1xuICB9XG5cbiAgcHJpdmF0ZSBwZXJmb3JtU2luZ2xlU3RyaWtlKGF0dGFja2VyU2lkZTogJ3BsYXllcicgfCAnZW5lbXknLCBhdHRhY2tlcjogTWluaW9uSW5zdGFuY2UpOiB2b2lkIHtcbiAgICBjb25zdCBkZWZlbmRlclNpZGUgPSBhdHRhY2tlclNpZGUgPT09ICdwbGF5ZXInID8gJ2VuZW15JyA6ICdwbGF5ZXInO1xuICAgIGNvbnN0IGRlZkJvYXJkID1cbiAgICAgIGRlZmVuZGVyU2lkZSA9PT0gJ3BsYXllcicgPyB0aGlzLnN0YXRlLmNvbWJhdFBsYXllckJvYXJkIDogdGhpcy5zdGF0ZS5jb21iYXRFbmVteUJvYXJkO1xuICAgIGNvbnN0IGxpdmluZ0RlZnMgPSBkZWZCb2FyZC5maWx0ZXIoKG0pID0+IG0uaHAgPiAwKTtcbiAgICBpZiAobGl2aW5nRGVmcy5sZW5ndGggPT09IDApIHJldHVybjtcblxuICAgIC8vIEF0dHJhY3RvciAoVGF1bnQpIGNoZWNrXG4gICAgY29uc3QgYXR0cmFjdG9ycyA9IGxpdmluZ0RlZnMuZmlsdGVyKChtKSA9PiBtLmtleXdvcmRzLmluY2x1ZGVzKCdhdHRyYWN0b3InKSk7XG4gICAgY29uc3QgcG9vbCA9IGF0dHJhY3RvcnMubGVuZ3RoID4gMCA/IGF0dHJhY3RvcnMgOiBsaXZpbmdEZWZzO1xuICAgIGNvbnN0IHRhcmdldCA9IHBvb2xbTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogcG9vbC5sZW5ndGgpXTtcbiAgICBjb25zdCB0YXJnZXRJZHggPSBkZWZCb2FyZC5pbmRleE9mKHRhcmdldCk7XG5cbiAgICAvLyBTb2NyYXRlcyBwcmUtYXR0YWNrIHRyaWdnZXI6IHJlZHVjZSBhdHRhY2tlciBBVEsgYnkgMiAoNCBpZiBHb2xkZW4pLCBtaW4gMVxuICAgIGlmICh0YXJnZXQuY2FyZElkID09PSAnc29jcmF0ZXMnKSB7XG4gICAgICBjb25zdCByZWR1Y3Rpb24gPSB0YXJnZXQuaXNHb2xkZW4gPyA0IDogMjtcbiAgICAgIGF0dGFja2VyLmF0ayA9IE1hdGgubWF4KDEsIGF0dGFja2VyLmF0ayAtIHJlZHVjdGlvbik7XG4gICAgICB0aGlzLnB1c2hGbG9hdChhdHRhY2tlci51aWQsIGAtJHtyZWR1Y3Rpb259IEFUS2AsICcjOTRBM0I4Jyk7XG4gICAgICB0aGlzLnB1c2hDb21iYXRMb2coe1xuICAgICAgICBraW5kOiAnc29jcmF0ZXMnLFxuICAgICAgICBhY3RvclNpZGU6IGRlZmVuZGVyU2lkZSxcbiAgICAgICAgYWN0b3JDYXJkSWQ6IHRhcmdldC5jYXJkSWQsXG4gICAgICAgIGFjdG9yR29sZGVuOiB0YXJnZXQuaXNHb2xkZW4sXG4gICAgICAgIHRhcmdldFNpZGU6IGF0dGFja2VyU2lkZSxcbiAgICAgICAgdGFyZ2V0Q2FyZElkOiBhdHRhY2tlci5jYXJkSWQsXG4gICAgICAgIHRhcmdldEdvbGRlbjogYXR0YWNrZXIuaXNHb2xkZW4sXG4gICAgICAgIHZhbHVlOiByZWR1Y3Rpb24sXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICBjb25zdCB0YXJnZXRzOiBNaW5pb25JbnN0YW5jZVtdID0gW3RhcmdldF07XG4gICAgbGV0IGlzQ2xlYXZlID0gZmFsc2U7XG4gICAgLy8gQ29udm9sdXRpb24gKENsZWF2ZSk6IGFsc28gaGl0cyBpbW1lZGlhdGUgbGVmdCBhbmQgcmlnaHQgbmVpZ2hib3JzXG4gICAgaWYgKGF0dGFja2VyLmtleXdvcmRzLmluY2x1ZGVzKCdjb252b2x1dGlvbicpICYmIHRhcmdldElkeCAhPT0gLTEpIHtcbiAgICAgIGNvbnN0IGxlZnQgPSBkZWZCb2FyZFt0YXJnZXRJZHggLSAxXTtcbiAgICAgIGNvbnN0IHJpZ2h0ID0gZGVmQm9hcmRbdGFyZ2V0SWR4ICsgMV07XG4gICAgICBpZiAobGVmdCAmJiBsZWZ0LmhwID4gMCkgdGFyZ2V0cy5wdXNoKGxlZnQpO1xuICAgICAgaWYgKHJpZ2h0ICYmIHJpZ2h0LmhwID4gMCkgdGFyZ2V0cy5wdXNoKHJpZ2h0KTtcbiAgICAgIGlzQ2xlYXZlID0gdHJ1ZTtcbiAgICB9XG5cbiAgICB0aGlzLnN0YXRlLmNvbWJhdEFuaW0uYXR0YWNrZXJVaWQgPSBhdHRhY2tlci51aWQ7XG4gICAgdGhpcy5zdGF0ZS5jb21iYXRBbmltLmRlZmVuZGVyVWlkcyA9IHRhcmdldHMubWFwKChtKSA9PiBtLnVpZCk7XG4gICAgdGhpcy5zdGF0ZS5jb21iYXRBbmltLnByaW1hcnlEZWZlbmRlclVpZCA9IHRhcmdldC51aWQ7XG4gICAgdGhpcy5zdGF0ZS5jb21iYXRBbmltLmF0dGFja2VyU2lkZSA9IGF0dGFja2VyU2lkZTtcbiAgICB0aGlzLnN0YXRlLmNvbWJhdEFuaW0uYXR0YWNrVHlwZSA9IGlzQ2xlYXZlID8gJ2NsZWF2ZScgOiAnbWVsZWUnO1xuICAgIHRoaXMuc3RhdGUuY29tYmF0QW5pbS5zdHJpa2VTZXEgKz0gMTtcblxuICAgIGlmIChpc0NsZWF2ZSkge1xuICAgICAgc2Z4LmNsZWF2ZSgpO1xuICAgIH0gZWxzZSB7XG4gICAgICBzZnguYXR0YWNrKCk7XG4gICAgfVxuXG4gICAgLy8gUHJpbWFyeSAmIGNsZWF2ZSBkYW1hZ2UgZnJvbSBhdHRhY2tlciAtPiBkZWZlbmRlcihzKVxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGFyZ2V0cy5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3QgZGVmID0gdGFyZ2V0c1tpXTtcbiAgICAgIGNvbnN0IHJlcyA9IHRoaXMuZGVhbERhbWFnZShhdHRhY2tlciwgZGVmLCBhdHRhY2tlci5hdGssIGRlZmVuZGVyU2lkZSwgZmFsc2UpO1xuICAgICAgdGhpcy5wdXNoQ29tYmF0TG9nKHtcbiAgICAgICAga2luZDogaXNDbGVhdmUgPyAnY2xlYXZlJyA6ICdhdHRhY2snLFxuICAgICAgICBhY3RvclNpZGU6IGF0dGFja2VyU2lkZSxcbiAgICAgICAgYWN0b3JDYXJkSWQ6IGF0dGFja2VyLmNhcmRJZCxcbiAgICAgICAgYWN0b3JHb2xkZW46IGF0dGFja2VyLmlzR29sZGVuLFxuICAgICAgICB0YXJnZXRTaWRlOiBkZWZlbmRlclNpZGUsXG4gICAgICAgIHRhcmdldENhcmRJZDogZGVmLmNhcmRJZCxcbiAgICAgICAgdGFyZ2V0R29sZGVuOiBkZWYuaXNHb2xkZW4sXG4gICAgICAgIGRhbWFnZTogcmVzLmRlYWx0LFxuICAgICAgICBzaGllbGRCcm9rZW46IHJlcy5zaGllbGRCcm9rZW4sXG4gICAgICAgIGxldGhhbDogcmVzLmxldGhhbCxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIFNpbXVsdGFuZW91cyBjb3VudGVyLWF0dGFjayBmcm9tIHByaW1hcnkgdGFyZ2V0IC0+IGF0dGFja2VyXG4gICAgaWYgKHRhcmdldC5hdGsgPiAwKSB7XG4gICAgICBjb25zdCByZXMgPSB0aGlzLmRlYWxEYW1hZ2UodGFyZ2V0LCBhdHRhY2tlciwgdGFyZ2V0LmF0aywgYXR0YWNrZXJTaWRlLCBmYWxzZSk7XG4gICAgICB0aGlzLnB1c2hDb21iYXRMb2coe1xuICAgICAgICBraW5kOiAnY291bnRlcicsXG4gICAgICAgIGFjdG9yU2lkZTogZGVmZW5kZXJTaWRlLFxuICAgICAgICBhY3RvckNhcmRJZDogdGFyZ2V0LmNhcmRJZCxcbiAgICAgICAgYWN0b3JHb2xkZW46IHRhcmdldC5pc0dvbGRlbixcbiAgICAgICAgdGFyZ2V0U2lkZTogYXR0YWNrZXJTaWRlLFxuICAgICAgICB0YXJnZXRDYXJkSWQ6IGF0dGFja2VyLmNhcmRJZCxcbiAgICAgICAgdGFyZ2V0R29sZGVuOiBhdHRhY2tlci5pc0dvbGRlbixcbiAgICAgICAgZGFtYWdlOiByZXMuZGVhbHQsXG4gICAgICAgIHNoaWVsZEJyb2tlbjogcmVzLnNoaWVsZEJyb2tlbixcbiAgICAgICAgbGV0aGFsOiByZXMubGV0aGFsLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkZWFsRGFtYWdlKFxuICAgIHNvdXJjZTogTWluaW9uSW5zdGFuY2UsXG4gICAgdGFyZ2V0OiBNaW5pb25JbnN0YW5jZSxcbiAgICBhbW91bnQ6IG51bWJlcixcbiAgICB0YXJnZXRTaWRlOiAncGxheWVyJyB8ICdlbmVteScsXG4gICAgaXNBYmlsaXR5RGFtYWdlOiBib29sZWFuXG4gICk6IHsgZGVhbHQ6IG51bWJlcjsgc2hpZWxkQnJva2VuOiBib29sZWFuOyBsZXRoYWw6IGJvb2xlYW4gfSB7XG4gICAgaWYgKGFtb3VudCA8PSAwKSByZXR1cm4geyBkZWFsdDogMCwgc2hpZWxkQnJva2VuOiBmYWxzZSwgbGV0aGFsOiBmYWxzZSB9O1xuXG4gICAgLy8gQWJzb2x1dGUgKERpdmluZSBTaGllbGQpIG5lZ2F0ZXMgZmlyc3QgZGFtYWdlIGluc3RhbmNlXG4gICAgaWYgKHRhcmdldC5rZXl3b3Jkcy5pbmNsdWRlcygnYWJzb2x1dGUnKSAmJiAhdGFyZ2V0LnNoaWVsZEJyb2tlbikge1xuICAgICAgdGFyZ2V0LnNoaWVsZEJyb2tlbiA9IHRydWU7XG4gICAgICB0YXJnZXQua2V5d29yZHMgPSB0YXJnZXQua2V5d29yZHMuZmlsdGVyKChrKSA9PiBrICE9PSAnYWJzb2x1dGUnKTtcbiAgICAgIHRoaXMuc3RhdGUuY29tYmF0QW5pbS5zaGllbGRCcm9rZW5VaWRzLnB1c2godGFyZ2V0LnVpZCk7XG4gICAgICBzZnguc2hpZWxkQnJlYWsoKTtcbiAgICAgIHRoaXMucHVzaEZsb2F0KHRhcmdldC51aWQsIGB8eHwgJHt0KCdibG9ja2VkVGV4dCcsIHRoaXMuc3RhdGUubGFuZyl9YCwgJyMzOEJERjgnKTtcbiAgICAgIHJldHVybiB7IGRlYWx0OiAwLCBzaGllbGRCcm9rZW46IHRydWUsIGxldGhhbDogZmFsc2UgfTtcbiAgICB9XG5cbiAgICB0YXJnZXQuaHAgLT0gYW1vdW50O1xuICAgIHRhcmdldC5qdXN0RGFtYWdlZCA9IGFtb3VudDtcbiAgICB0aGlzLnB1c2hGbG9hdCh0YXJnZXQudWlkLCBgLSR7YW1vdW50fWAsICcjRjg3MTcxJyk7XG5cbiAgICBsZXQgbGV0aGFsID0gZmFsc2U7XG4gICAgLy8gQW5uaWhpbGF0b3IgKFBvaXNvbm91cyk6IGFueSBkYW1hZ2UgPiAwIGRlc3Ryb3lzIG1pbmlvbiBpbnN0YW50bHlcbiAgICBpZiAoc291cmNlLmtleXdvcmRzLmluY2x1ZGVzKCdhbm5paGlsYXRvcicpKSB7XG4gICAgICB0YXJnZXQuaHAgPSBNYXRoLm1pbih0YXJnZXQuaHAsIDApO1xuICAgICAgbGV0aGFsID0gdHJ1ZTtcbiAgICAgIHNmeC5wb2lzb24oKTtcbiAgICAgIHRoaXMucHVzaEZsb2F0KHRhcmdldC51aWQsIGBcdTAwRDcwICR7dCgnbGV0aGFsVGV4dCcsIHRoaXMuc3RhdGUubGFuZyl9YCwgJyMzNEQzOTknKTtcbiAgICB9XG5cbiAgICAvLyBOZXd0b24gdGhvcm5zOiB3aGVuZXZlciBOZXd0b24gdGFrZXMgZGFtYWdlLCBkZWFsIDIgKDQgaWYgR29sZGVuKSBiYWNrIHRvIGF0dGFja2VyXG4gICAgaWYgKHRhcmdldC5jYXJkSWQgPT09ICduZXd0b24nICYmICFpc0FiaWxpdHlEYW1hZ2UgJiYgc291cmNlLmhwID4gMCkge1xuICAgICAgY29uc3QgdGhvcm5zID0gdGFyZ2V0LmlzR29sZGVuID8gNCA6IDI7XG4gICAgICBjb25zdCBzb3VyY2VTaWRlID0gdGFyZ2V0U2lkZSA9PT0gJ3BsYXllcicgPyAnZW5lbXknIDogJ3BsYXllcic7XG4gICAgICBjb25zdCB0aG9ybnNSZXMgPSB0aGlzLmRlYWxEYW1hZ2UodGFyZ2V0LCBzb3VyY2UsIHRob3Jucywgc291cmNlU2lkZSwgdHJ1ZSk7XG4gICAgICB0aGlzLnB1c2hDb21iYXRMb2coe1xuICAgICAgICBraW5kOiAndGhvcm5zJyxcbiAgICAgICAgYWN0b3JTaWRlOiB0YXJnZXRTaWRlLFxuICAgICAgICBhY3RvckNhcmRJZDogdGFyZ2V0LmNhcmRJZCxcbiAgICAgICAgYWN0b3JHb2xkZW46IHRhcmdldC5pc0dvbGRlbixcbiAgICAgICAgdGFyZ2V0U2lkZTogc291cmNlU2lkZSxcbiAgICAgICAgdGFyZ2V0Q2FyZElkOiBzb3VyY2UuY2FyZElkLFxuICAgICAgICB0YXJnZXRHb2xkZW46IHNvdXJjZS5pc0dvbGRlbixcbiAgICAgICAgZGFtYWdlOiB0aG9ybnNSZXMuZGVhbHQsXG4gICAgICAgIHNoaWVsZEJyb2tlbjogdGhvcm5zUmVzLnNoaWVsZEJyb2tlbixcbiAgICAgICAgbGV0aGFsOiB0aG9ybnNSZXMubGV0aGFsLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgcmV0dXJuIHsgZGVhbHQ6IGFtb3VudCwgc2hpZWxkQnJva2VuOiBmYWxzZSwgbGV0aGFsIH07XG4gIH1cblxuICBwcml2YXRlIGNsZWFudXBEZWF0aHMoKTogdm9pZCB7XG4gICAgY29uc3QgcHJvY2Vzc1NpZGUgPSAoc2lkZTogJ3BsYXllcicgfCAnZW5lbXknKSA9PiB7XG4gICAgICBjb25zdCBib2FyZCA9XG4gICAgICAgIHNpZGUgPT09ICdwbGF5ZXInID8gdGhpcy5zdGF0ZS5jb21iYXRQbGF5ZXJCb2FyZCA6IHRoaXMuc3RhdGUuY29tYmF0RW5lbXlCb2FyZDtcbiAgICAgIGNvbnN0IGRlYWRMaXN0OiBBcnJheTx7IHVuaXQ6IE1pbmlvbkluc3RhbmNlOyBpbmRleDogbnVtYmVyIH0+ID0gW107XG5cbiAgICAgIGZvciAobGV0IGkgPSBib2FyZC5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgICBpZiAoYm9hcmRbaV0uaHAgPD0gMCkge1xuICAgICAgICAgIGRlYWRMaXN0LnB1c2goeyB1bml0OiBib2FyZFtpXSwgaW5kZXg6IGkgfSk7XG4gICAgICAgICAgYm9hcmQuc3BsaWNlKGksIDEpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGlmIChkZWFkTGlzdC5sZW5ndGggPT09IDApIHJldHVybjtcblxuICAgICAgZm9yIChjb25zdCB7IHVuaXQsIGluZGV4IH0gb2YgZGVhZExpc3QpIHtcbiAgICAgICAgLy8gTGF2b2lzaWVyIERlYXRocmF0dGxlOiB0cmFuc2ZlciBjdXJyZW50IEFUSyAob3IgRE9VQkxFIGlmIEdvbGRlbikgdG8gYSByYW5kb20gbGl2aW5nIGFsbHlcbiAgICAgICAgaWYgKHVuaXQuY2FyZElkID09PSAnbGF2b2lzaWVyJykge1xuICAgICAgICAgIGNvbnN0IGxpdmluZyA9IGJvYXJkLmZpbHRlcigobSkgPT4gbS5ocCA+IDApO1xuICAgICAgICAgIGlmIChsaXZpbmcubGVuZ3RoID4gMCkge1xuICAgICAgICAgICAgY29uc3QgYWxseSA9IGxpdmluZ1tNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiBsaXZpbmcubGVuZ3RoKV07XG4gICAgICAgICAgICBjb25zdCB0cmFuc2ZlciA9IE1hdGgubWF4KDAsIHVuaXQuYXRrKSAqICh1bml0LmlzR29sZGVuID8gMiA6IDEpO1xuICAgICAgICAgICAgaWYgKHRyYW5zZmVyID4gMCkge1xuICAgICAgICAgICAgICBhbGx5LmF0ayArPSB0cmFuc2ZlcjtcbiAgICAgICAgICAgICAgdGhpcy5wdXNoRmxvYXQoYWxseS51aWQsIGArJHt0cmFuc2Zlcn0gQVRLYCwgJyMzNEQzOTknKTtcbiAgICAgICAgICAgICAgdGhpcy5wdXNoQ29tYmF0TG9nKHtcbiAgICAgICAgICAgICAgICBraW5kOiAnZGVhdGhyYXR0bGUnLFxuICAgICAgICAgICAgICAgIGFjdG9yU2lkZTogc2lkZSxcbiAgICAgICAgICAgICAgICBhY3RvckNhcmRJZDogJ2xhdm9pc2llcicsXG4gICAgICAgICAgICAgICAgYWN0b3JHb2xkZW46IHVuaXQuaXNHb2xkZW4sXG4gICAgICAgICAgICAgICAgdGFyZ2V0U2lkZTogc2lkZSxcbiAgICAgICAgICAgICAgICB0YXJnZXRDYXJkSWQ6IGFsbHkuY2FyZElkLFxuICAgICAgICAgICAgICAgIHRhcmdldEdvbGRlbjogYWxseS5pc0dvbGRlbixcbiAgICAgICAgICAgICAgICB2YWx1ZTogdHJhbnNmZXIsXG4gICAgICAgICAgICAgIH0pO1xuICAgICAgICAgICAgICBzZnguYnVmZigpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIC8vIERhcndpbiB0cmlnZ2VyOiB3aGVuZXZlciBhIGZyaWVuZGx5IHVuaXQgZGllcyBpbiBjb21iYXQsIGFsbCBsaXZpbmcgYWxsaWVzIGdhaW4gKzIvKzIgKCs0Lys0IGlmIEdvbGRlbilcbiAgICAgICAgZm9yIChjb25zdCBhbGx5IG9mIGJvYXJkKSB7XG4gICAgICAgICAgaWYgKGFsbHkuY2FyZElkID09PSAnZGFyd2luJyAmJiBhbGx5LmhwID4gMCkge1xuICAgICAgICAgICAgY29uc3QgZ2FpbiA9IGFsbHkuaXNHb2xkZW4gPyA0IDogMjtcbiAgICAgICAgICAgIGxldCBidWZmZWRBbnkgPSBmYWxzZTtcbiAgICAgICAgICAgIGZvciAoY29uc3QgcmVjaXBpZW50IG9mIGJvYXJkKSB7XG4gICAgICAgICAgICAgIGlmIChyZWNpcGllbnQuaHAgPiAwKSB7XG4gICAgICAgICAgICAgICAgcmVjaXBpZW50LmF0ayArPSBnYWluO1xuICAgICAgICAgICAgICAgIHJlY2lwaWVudC5ocCArPSBnYWluO1xuICAgICAgICAgICAgICAgIHJlY2lwaWVudC5tYXhIcCArPSBnYWluO1xuICAgICAgICAgICAgICAgIHRoaXMucHVzaEZsb2F0KHJlY2lwaWVudC51aWQsIGArJHtnYWlufS8rJHtnYWlufWAsICcjRjU5RTBCJyk7XG4gICAgICAgICAgICAgICAgYnVmZmVkQW55ID0gdHJ1ZTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGJ1ZmZlZEFueSkge1xuICAgICAgICAgICAgICB0aGlzLnB1c2hDb21iYXRMb2coe1xuICAgICAgICAgICAgICAgIGtpbmQ6ICdkZWF0aHJhdHRsZScsXG4gICAgICAgICAgICAgICAgYWN0b3JTaWRlOiBzaWRlLFxuICAgICAgICAgICAgICAgIGFjdG9yQ2FyZElkOiAnZGFyd2luJyxcbiAgICAgICAgICAgICAgICBhY3RvckdvbGRlbjogYWxseS5pc0dvbGRlbixcbiAgICAgICAgICAgICAgICB2YWx1ZTogZ2FpbixcbiAgICAgICAgICAgICAgfSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBzZnguYnVmZigpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFJlY3Vyc2lvbiAoUmVib3JuKTogZmlyc3QgdGltZSB0aGlzIHVuaXQgZGllcywgcmVzdW1tb24gd2l0aCAxIEhQICh3aXRob3V0IHJlY3Vyc2lvbilcbiAgICAgICAgaWYgKHVuaXQua2V5d29yZHMuaW5jbHVkZXMoJ3JlY3Vyc2lvbicpICYmICF1bml0LnJlYm9yblVzZWQgJiYgYm9hcmQubGVuZ3RoIDwgTUFYX0JPQVJEKSB7XG4gICAgICAgICAgY29uc3QgcmVib3JuID0gY3JlYXRlTWluaW9uRnJvbUNhcmQodW5pdC5jYXJkSWQsIHVuaXQuaXNHb2xkZW4pO1xuICAgICAgICAgIHJlYm9ybi5ocCA9IDE7XG4gICAgICAgICAgcmVib3JuLm1heEhwID0gMTtcbiAgICAgICAgICByZWJvcm4ua2V5d29yZHMgPSByZWJvcm4ua2V5d29yZHMuZmlsdGVyKChrKSA9PiBrICE9PSAncmVjdXJzaW9uJyk7XG4gICAgICAgICAgcmVib3JuLnJlYm9yblVzZWQgPSB0cnVlO1xuICAgICAgICAgIGNvbnN0IGluc2VydEF0ID0gTWF0aC5taW4oaW5kZXgsIGJvYXJkLmxlbmd0aCk7XG4gICAgICAgICAgYm9hcmQuc3BsaWNlKGluc2VydEF0LCAwLCByZWJvcm4pO1xuICAgICAgICAgIHRoaXMuc3RhdGUuY29tYmF0QW5pbS5yZWJvcm5VaWRzLnB1c2gocmVib3JuLnVpZCk7XG4gICAgICAgICAgdGhpcy5wdXNoRmxvYXQocmVib3JuLnVpZCwgdCgncmVib3JuVGV4dCcsIHRoaXMuc3RhdGUubGFuZyksICcjRkJCRjI0Jyk7XG4gICAgICAgICAgdGhpcy5wdXNoQ29tYmF0TG9nKHtcbiAgICAgICAgICAgIGtpbmQ6ICdyZWJvcm4nLFxuICAgICAgICAgICAgYWN0b3JTaWRlOiBzaWRlLFxuICAgICAgICAgICAgYWN0b3JDYXJkSWQ6IHVuaXQuY2FyZElkLFxuICAgICAgICAgICAgYWN0b3JHb2xkZW46IHVuaXQuaXNHb2xkZW4sXG4gICAgICAgICAgfSk7XG4gICAgICAgICAgc2Z4LnJlYm9ybigpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfTtcblxuICAgIHByb2Nlc3NTaWRlKCdwbGF5ZXInKTtcbiAgICBwcm9jZXNzU2lkZSgnZW5lbXknKTtcbiAgfVxuXG4gIHByaXZhdGUgaXNDb21iYXRPdmVyKCk6IGJvb2xlYW4ge1xuICAgIGNvbnN0IHBBbGl2ZSA9IHRoaXMuc3RhdGUuY29tYmF0UGxheWVyQm9hcmQuc29tZSgobSkgPT4gbS5ocCA+IDApO1xuICAgIGNvbnN0IGVBbGl2ZSA9IHRoaXMuc3RhdGUuY29tYmF0RW5lbXlCb2FyZC5zb21lKChtKSA9PiBtLmhwID4gMCk7XG4gICAgcmV0dXJuICFwQWxpdmUgfHwgIWVBbGl2ZTtcbiAgfVxuXG4gIHByaXZhdGUgcmVzb2x2ZUNvbWJhdE91dGNvbWUoKTogdm9pZCB7XG4gICAgY29uc3QgcFN1cnYgPSB0aGlzLnN0YXRlLmNvbWJhdFBsYXllckJvYXJkLmZpbHRlcigobSkgPT4gbS5ocCA+IDApO1xuICAgIGNvbnN0IGVTdXJ2ID0gdGhpcy5zdGF0ZS5jb21iYXRFbmVteUJvYXJkLmZpbHRlcigobSkgPT4gbS5ocCA+IDApO1xuICAgIGNvbnN0IHJlYyA9IHRoaXMuZ2V0Q3VycmVudFJvdW5kUmVjb3JkKCk7XG5cbiAgICBpZiAocFN1cnYubGVuZ3RoID4gMCAmJiBlU3Vydi5sZW5ndGggPT09IDApIHtcbiAgICAgIGNvbnN0IGRtZyA9XG4gICAgICAgIHRoaXMuc3RhdGUucGxheWVyVGllciArIHBTdXJ2LnJlZHVjZSgoc3VtLCBtKSA9PiBzdW0gKyBtLnRpZXIsIDApO1xuICAgICAgdGhpcy5zdGF0ZS5haUhwID0gTWF0aC5tYXgoMCwgdGhpcy5zdGF0ZS5haUhwIC0gZG1nKTtcbiAgICAgIHRoaXMuc3RhdGUuYmF0dGxlc1dvbiArPSAxO1xuICAgICAgdGhpcy5zdGF0ZS5jb21iYXRBbmltLmxhc3REYW1hZ2VEZWFsdCA9IHsgd2lubmVyOiAncGxheWVyJywgZGFtYWdlOiBkbWcgfTtcbiAgICAgIHRoaXMuc3RhdGUuY29tYmF0QW5pbS5lZmZlY3RCYW5uZXIgPSBgJHt0KCdyb3VuZFdpbkJhbm5lcicsIHRoaXMuc3RhdGUubGFuZyl9IC0ke2RtZ31gO1xuXG4gICAgICAvLyBSZWNvcmQgY2FyZWVyIGNvbWJhdCBkYW1hZ2UgJiBoaWdoZXN0IHJvdW5kXG4gICAgICB0aGlzLmNhcmVlclN0YXRzLnRvdGFsRGFtYWdlRGVhbHQgKz0gZG1nO1xuICAgICAgdGhpcy5jYXJlZXJTdGF0cy5tYXhSb3VuZERhbWFnZSA9IE1hdGgubWF4KHRoaXMuY2FyZWVyU3RhdHMubWF4Um91bmREYW1hZ2UsIGRtZyk7XG4gICAgICB0aGlzLmNhcmVlclN0YXRzLmhpZ2hlc3RSb3VuZCA9IE1hdGgubWF4KHRoaXMuY2FyZWVyU3RhdHMuaGlnaGVzdFJvdW5kLCB0aGlzLnN0YXRlLnJvdW5kKTtcbiAgICAgIHNhdmVDYXJlZXJTdGF0cyh0aGlzLmNhcmVlclN0YXRzKTtcblxuICAgICAgaWYgKHJlYykge1xuICAgICAgICByZWMub3V0Y29tZSA9ICdwbGF5ZXInO1xuICAgICAgICByZWMuZGFtYWdlID0gZG1nO1xuICAgICAgICByZWMucGxheWVySHBBZnRlciA9IHRoaXMuc3RhdGUucGxheWVySHA7XG4gICAgICAgIHJlYy5haUhwQWZ0ZXIgPSB0aGlzLnN0YXRlLmFpSHA7XG4gICAgICB9XG4gICAgICB0aGlzLnB1c2hDb21iYXRMb2coe1xuICAgICAgICBraW5kOiAnb3V0Y29tZScsXG4gICAgICAgIGFjdG9yU2lkZTogJ3N5c3RlbScsXG4gICAgICAgIG91dGNvbWU6ICdwbGF5ZXInLFxuICAgICAgICBkYW1hZ2U6IGRtZyxcbiAgICAgIH0pO1xuICAgICAgdGhpcy5zYXkoJ2NvbWJhdFdpbicsICdhbWF6ZWQnKTtcbiAgICAgIHNmeC52aWN0b3J5KCk7XG4gICAgfSBlbHNlIGlmIChlU3Vydi5sZW5ndGggPiAwICYmIHBTdXJ2Lmxlbmd0aCA9PT0gMCkge1xuICAgICAgY29uc3QgZG1nID1cbiAgICAgICAgdGhpcy5zdGF0ZS5haVRpZXIgKyBlU3Vydi5yZWR1Y2UoKHN1bSwgbSkgPT4gc3VtICsgbS50aWVyLCAwKTtcbiAgICAgIHRoaXMuc3RhdGUucGxheWVySHAgPSBNYXRoLm1heCgwLCB0aGlzLnN0YXRlLnBsYXllckhwIC0gZG1nKTtcbiAgICAgIHRoaXMuc3RhdGUuY29tYmF0QW5pbS5sYXN0RGFtYWdlRGVhbHQgPSB7IHdpbm5lcjogJ2VuZW15JywgZGFtYWdlOiBkbWcgfTtcbiAgICAgIHRoaXMuc3RhdGUuY29tYmF0QW5pbS5lZmZlY3RCYW5uZXIgPSBgJHt0KCdyb3VuZExvc3NCYW5uZXInLCB0aGlzLnN0YXRlLmxhbmcpfSAtJHtkbWd9YDtcbiAgICAgIGlmICh0aGlzLnN0YXRlLnJvdW5kID4gdGhpcy5jYXJlZXJTdGF0cy5oaWdoZXN0Um91bmQpIHtcbiAgICAgICAgdGhpcy5jYXJlZXJTdGF0cy5oaWdoZXN0Um91bmQgPSB0aGlzLnN0YXRlLnJvdW5kO1xuICAgICAgICBzYXZlQ2FyZWVyU3RhdHModGhpcy5jYXJlZXJTdGF0cyk7XG4gICAgICB9XG4gICAgICBpZiAocmVjKSB7XG4gICAgICAgIHJlYy5vdXRjb21lID0gJ2VuZW15JztcbiAgICAgICAgcmVjLmRhbWFnZSA9IGRtZztcbiAgICAgICAgcmVjLnBsYXllckhwQWZ0ZXIgPSB0aGlzLnN0YXRlLnBsYXllckhwO1xuICAgICAgICByZWMuYWlIcEFmdGVyID0gdGhpcy5zdGF0ZS5haUhwO1xuICAgICAgfVxuICAgICAgdGhpcy5wdXNoQ29tYmF0TG9nKHtcbiAgICAgICAga2luZDogJ291dGNvbWUnLFxuICAgICAgICBhY3RvclNpZGU6ICdzeXN0ZW0nLFxuICAgICAgICBvdXRjb21lOiAnZW5lbXknLFxuICAgICAgICBkYW1hZ2U6IGRtZyxcbiAgICAgIH0pO1xuICAgICAgdGhpcy5zYXkoJ2NvbWJhdExvc3MnLCAnbmV1dHJhbCcpO1xuICAgICAgc2Z4LmRlZmVhdCgpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnN0YXRlLmNvbWJhdEFuaW0ubGFzdERhbWFnZURlYWx0ID0geyB3aW5uZXI6ICd0aWUnLCBkYW1hZ2U6IDAgfTtcbiAgICAgIHRoaXMuc3RhdGUuY29tYmF0QW5pbS5lZmZlY3RCYW5uZXIgPSB0KCdyb3VuZFRpZUJhbm5lcicsIHRoaXMuc3RhdGUubGFuZyk7XG4gICAgICBpZiAodGhpcy5zdGF0ZS5yb3VuZCA+IHRoaXMuY2FyZWVyU3RhdHMuaGlnaGVzdFJvdW5kKSB7XG4gICAgICAgIHRoaXMuY2FyZWVyU3RhdHMuaGlnaGVzdFJvdW5kID0gdGhpcy5zdGF0ZS5yb3VuZDtcbiAgICAgICAgc2F2ZUNhcmVlclN0YXRzKHRoaXMuY2FyZWVyU3RhdHMpO1xuICAgICAgfVxuICAgICAgaWYgKHJlYykge1xuICAgICAgICByZWMub3V0Y29tZSA9ICd0aWUnO1xuICAgICAgICByZWMuZGFtYWdlID0gMDtcbiAgICAgICAgcmVjLnBsYXllckhwQWZ0ZXIgPSB0aGlzLnN0YXRlLnBsYXllckhwO1xuICAgICAgICByZWMuYWlIcEFmdGVyID0gdGhpcy5zdGF0ZS5haUhwO1xuICAgICAgfVxuICAgICAgdGhpcy5wdXNoQ29tYmF0TG9nKHtcbiAgICAgICAga2luZDogJ291dGNvbWUnLFxuICAgICAgICBhY3RvclNpZGU6ICdzeXN0ZW0nLFxuICAgICAgICBvdXRjb21lOiAndGllJyxcbiAgICAgICAgZGFtYWdlOiAwLFxuICAgICAgfSk7XG4gICAgICB0aGlzLnNheSgnY29tYmF0VGllJywgJ3NtaXJrJyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBmaW5pc2hDb21iYXRBbmRUcmFuc2l0aW9uKCk6IHZvaWQge1xuICAgIC8vIENSSVRJQ0FMOiBEaXNjYXJkIGNvbWJhdCBjbG9uZXMgY2xlYW5seTsgdW50b3VjaGVkIG9yaWdpbmFsIHBsYXllckJvYXJkIGlzIHByZXNlcnZlZCFcbiAgICB0aGlzLnN0YXRlLmNvbWJhdFBsYXllckJvYXJkID0gW107XG4gICAgdGhpcy5zdGF0ZS5jb21iYXRFbmVteUJvYXJkID0gW107XG4gICAgdGhpcy5jb21iYXQgPSBudWxsO1xuICAgIHRoaXMuc3RhdGUuY29tYmF0QW5pbSA9IHtcbiAgICAgIGF0dGFja2VyVWlkOiBudWxsLFxuICAgICAgZGVmZW5kZXJVaWRzOiBbXSxcbiAgICAgIHByaW1hcnlEZWZlbmRlclVpZDogbnVsbCxcbiAgICAgIGF0dGFja2VyU2lkZTogbnVsbCxcbiAgICAgIGF0dGFja1R5cGU6IG51bGwsXG4gICAgICBzaGllbGRCcm9rZW5VaWRzOiBbXSxcbiAgICAgIHJlYm9yblVpZHM6IFtdLFxuICAgICAgc3RyaWtlU2VxOiAwLFxuICAgICAgZWZmZWN0QmFubmVyOiBudWxsLFxuICAgICAgbGFzdERhbWFnZURlYWx0OiBudWxsLFxuICAgIH07XG5cbiAgICAvLyBDaGVjayBXaW4gLyBMb3NzIGNvbmRpdGlvbnNcbiAgICBpZiAodGhpcy5zdGF0ZS5haUhwIDw9IDApIHtcbiAgICAgIHRoaXMuc3RhdGUucGhhc2UgPSAnR0FNRV9PVkVSJztcbiAgICAgIHRoaXMuc3RhdGUud2lubmVyID0gJ3BsYXllcic7XG4gICAgICB0aGlzLnN0YXRlLmdhbWVPdmVyUmVhc29uID0gJ3ZpY3RvcnlCeUhwJztcbiAgICAgIHRoaXMuY2FyZWVyU3RhdHMuZ2FtZXNQbGF5ZWQgKz0gMTtcbiAgICAgIHRoaXMuY2FyZWVyU3RhdHMud2lucyArPSAxO1xuICAgICAgdGhpcy5jYXJlZXJTdGF0cy5oaWdoZXN0Um91bmQgPSBNYXRoLm1heCh0aGlzLmNhcmVlclN0YXRzLmhpZ2hlc3RSb3VuZCwgdGhpcy5zdGF0ZS5yb3VuZCk7XG4gICAgICBzYXZlQ2FyZWVyU3RhdHModGhpcy5jYXJlZXJTdGF0cyk7XG4gICAgICB0aGlzLnNheSgndmljdG9yeScsICdhbWF6ZWQnKTtcbiAgICAgIHNmeC52aWN0b3J5KCk7XG4gICAgICB0aGlzLmVtaXQoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgaWYgKHRoaXMuc3RhdGUucGxheWVySHAgPD0gMCkge1xuICAgICAgdGhpcy5zdGF0ZS5waGFzZSA9ICdHQU1FX09WRVInO1xuICAgICAgdGhpcy5zdGF0ZS53aW5uZXIgPSAnYWknO1xuICAgICAgdGhpcy5zdGF0ZS5nYW1lT3ZlclJlYXNvbiA9ICdkZWZlYXRCeUhwJztcbiAgICAgIHRoaXMuY2FyZWVyU3RhdHMuZ2FtZXNQbGF5ZWQgKz0gMTtcbiAgICAgIHRoaXMuY2FyZWVyU3RhdHMuaGlnaGVzdFJvdW5kID0gTWF0aC5tYXgodGhpcy5jYXJlZXJTdGF0cy5oaWdoZXN0Um91bmQsIHRoaXMuc3RhdGUucm91bmQpO1xuICAgICAgc2F2ZUNhcmVlclN0YXRzKHRoaXMuY2FyZWVyU3RhdHMpO1xuICAgICAgdGhpcy5zYXkoJ2RlZmVhdCcsICduZXV0cmFsJyk7XG4gICAgICBzZnguZGVmZWF0KCk7XG4gICAgICB0aGlzLmVtaXQoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgaWYgKHRoaXMuc3RhdGUucm91bmQgPj0gdGhpcy5zdGF0ZS5tYXhSb3VuZHMpIHtcbiAgICAgIHRoaXMuc3RhdGUucGhhc2UgPSAnR0FNRV9PVkVSJztcbiAgICAgIHRoaXMuc3RhdGUud2lubmVyID0gJ3BsYXllcic7XG4gICAgICB0aGlzLnN0YXRlLmdhbWVPdmVyUmVhc29uID0gJ3ZpY3RvcnlCeVJvdW5kcyc7XG4gICAgICB0aGlzLmNhcmVlclN0YXRzLmdhbWVzUGxheWVkICs9IDE7XG4gICAgICB0aGlzLmNhcmVlclN0YXRzLndpbnMgKz0gMTtcbiAgICAgIHRoaXMuY2FyZWVyU3RhdHMuaGlnaGVzdFJvdW5kID0gTWF0aC5tYXgodGhpcy5jYXJlZXJTdGF0cy5oaWdoZXN0Um91bmQsIHRoaXMuc3RhdGUucm91bmQpO1xuICAgICAgc2F2ZUNhcmVlclN0YXRzKHRoaXMuY2FyZWVyU3RhdHMpO1xuICAgICAgdGhpcy5zYXkoJ3ZpY3RvcnknLCAnYW1hemVkJyk7XG4gICAgICBzZngudmljdG9yeSgpO1xuICAgICAgdGhpcy5lbWl0KCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gQ2xlYXIgdGVtcG9yYXJ5IG5leHQtY29tYmF0IHNoaWVsZHMgZnJvbSBJYm4gYWwtSGF5dGhhbVxuICAgIGZvciAoY29uc3QgbSBvZiB0aGlzLnN0YXRlLnBsYXllckJvYXJkKSB7XG4gICAgICBpZiAobS50ZW1wQWJzb2x1dGUpIHtcbiAgICAgICAgbS50ZW1wQWJzb2x1dGUgPSBmYWxzZTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBBZHZhbmNlIHRvIG5leHQgU0hPUF9QSEFTRSByb3VuZFxuICAgIHRoaXMuc3RhdGUucm91bmQgKz0gMTtcbiAgICBpZiAodGhpcy5zdGF0ZS5yb3VuZCA+IHRoaXMuY2FyZWVyU3RhdHMuaGlnaGVzdFJvdW5kKSB7XG4gICAgICB0aGlzLmNhcmVlclN0YXRzLmhpZ2hlc3RSb3VuZCA9IHRoaXMuc3RhdGUucm91bmQ7XG4gICAgICBzYXZlQ2FyZWVyU3RhdHModGhpcy5jYXJlZXJTdGF0cyk7XG4gICAgfVxuICAgIHRoaXMuc3RhdGUubWVudG9yU2tpbGxVc2VkID0gZmFsc2U7XG4gICAgdGhpcy5zdGF0ZS5tZW50b3JUYXJnZXRpbmcgPSBmYWxzZTtcbiAgICBjb25zdCBiYXNlTWF4Q29tcHV0ZSA9IE1hdGgubWluKDEwLCB0aGlzLnN0YXRlLnJvdW5kICsgMik7XG4gICAgY29uc3QgYWRhQm9udXMgPSB0aGlzLnN0YXRlLnNlbGVjdGVkTWVudG9yID09PSAnYWRhX2xvdmVsYWNlJyA/IDEgOiAwO1xuICAgIHRoaXMuc3RhdGUubWF4Q29tcHV0ZSA9IGJhc2VNYXhDb21wdXRlICsgYWRhQm9udXM7XG4gICAgdGhpcy5zdGF0ZS5jb21wdXRlID0gdGhpcy5zdGF0ZS5tYXhDb21wdXRlO1xuXG4gICAgLy8gVXBncmFkZSBjb3N0IGRlY3JlYXNlcyBieSAxIGF0IHN0YXJ0IG9mIGV2ZXJ5IHJvdW5kIChtaW4gMClcbiAgICBpZiAodGhpcy5zdGF0ZS5wbGF5ZXJUaWVyIDwgNCkge1xuICAgICAgdGhpcy5zdGF0ZS51cGdyYWRlQ29zdCA9IE1hdGgubWF4KDAsIHRoaXMuc3RhdGUudXBncmFkZUNvc3QgLSAxKTtcbiAgICB9XG5cbiAgICAvLyBGcm96ZW4gc2hvcCBjYXJkcyBwZXJzaXN0IGludG8gbmV4dCByb3VuZDsgb3RoZXJ3aXNlIHJlZnJlc2ggZnVsbCBzaG9wXG4gICAgaWYgKHRoaXMuc3RhdGUuc2hvcEZyb3plbikge1xuICAgICAgY29uc3QgdGFyZ2V0U2xvdHMgPSBUSUVSX0NPTkZJR1t0aGlzLnN0YXRlLnBsYXllclRpZXJdLnNob3BTbG90cztcbiAgICAgIGNvbnN0IGtlcHQgPSB0aGlzLnN0YXRlLnNob3AubWFwKChzKSA9PiAoeyAuLi5zLCBmcm96ZW46IGZhbHNlIH0pKTtcbiAgICAgIGNvbnN0IGV4dHJhTmVlZGVkID0gTWF0aC5tYXgoMCwgdGFyZ2V0U2xvdHMgLSBrZXB0Lmxlbmd0aCk7XG4gICAgICBpZiAoZXh0cmFOZWVkZWQgPiAwKSB7XG4gICAgICAgIGNvbnN0IGZyZXNoID0gdGhpcy5yb2xsU2hvcFNsb3RzKHRoaXMuc3RhdGUucGxheWVyVGllcikuc2xpY2UoMCwgZXh0cmFOZWVkZWQpO1xuICAgICAgICB0aGlzLnN0YXRlLnNob3AgPSBbLi4ua2VwdCwgLi4uZnJlc2hdO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5zdGF0ZS5zaG9wID0ga2VwdDtcbiAgICAgIH1cbiAgICAgIHRoaXMuc3RhdGUuc2hvcEZyb3plbiA9IGZhbHNlO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnN0YXRlLnNob3AgPSB0aGlzLnJvbGxTaG9wU2xvdHModGhpcy5zdGF0ZS5wbGF5ZXJUaWVyKTtcbiAgICB9XG5cbiAgICB0aGlzLnN0YXRlLnBoYXNlID0gJ1NIT1BfUEhBU0UnO1xuICAgIHRoaXMuZW1pdCgpO1xuICB9XG59XG4iLCAiaW1wb3J0IHR5cGUgeyBNYW5hZ2VyTW9vZCwgTWVudG9ySWQgfSBmcm9tICcuLi90eXBlcyc7XG5cbi8qKlxuICogR2VuZXJhdGVzIGV4cHJlc3NpdmUsIHJlY29nbml6YWJsZSB2aW50YWdlIGNhcnRvb24gc2Nob2xhciBwb3J0cmFpdHMgKGhlYWQvYnVzdCArIGljb25pYyBwcm9wcylcbiAqIGZvciBhbGwgMTIgc2Nob2xhcnMgKyB0aGUgRG9taW5hbnQgUGVhIHRva2VuLCBmcmFtZWQgaW4gYW50aXF1ZSBhY2FkZW1pYyB0YXJvdCAvIG1lZGFsbGlvbiBzdHlsZS5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlbmRlclRhcm90TW90aWZTdmcobW90aWY6IHN0cmluZywgZmFjdGlvbkNvbG9yOiBzdHJpbmcsIGlzR29sZGVuOiBib29sZWFuKTogc3RyaW5nIHtcbiAgY29uc3QgYWNjZW50ID0gaXNHb2xkZW4gPyAnI0ZERTY4QScgOiAnI0U2Qzg4Qyc7XG4gIGNvbnN0IGdsb3cgPSBpc0dvbGRlbiA/ICcjRjU5RTBCJyA6IGZhY3Rpb25Db2xvcjtcbiAgY29uc3QgYmdUb3AgPSBpc0dvbGRlbiA/ICcjNEEzMDBBJyA6ICcjMTgyODI0JztcbiAgY29uc3QgYmdCb3QgPSBpc0dvbGRlbiA/ICcjMUMxMTA0JyA6ICcjMEIxMzExJztcbiAgY29uc3QgdWlkID0gYCR7bW90aWZ9LSR7aXNHb2xkZW4gPyAnZycgOiAnbid9YDtcblxuICBsZXQgYXJ0d29yayA9ICcnO1xuICBzd2l0Y2ggKG1vdGlmKSB7XG4gICAgY2FzZSAnY29tcGFzc19hbmRfdHJpYW5nbGUnOlxuICAgICAgLy8gRXVjbGlkOiBXaXNlIEdyZWVrIG1hdGhlbWF0aWNpYW4gd2l0aCBjdXJseSBzaWx2ZXIgYmVhcmQsIGJyb256ZSBoZWFkYmFuZCwgYnJhc3MgY29tcGFzcyAmIGdvbGRlbiB0cmlhbmdsZVxuICAgICAgYXJ0d29yayA9IGBcbiAgICAgICAgPCEtLSBTdWJ0bGUgZ2VvbWV0cmljIGhhbG8gLS0+XG4gICAgICAgIDxwb2x5Z29uIHBvaW50cz1cIjE2LDc0IDg0LDc0IDUwLDEyXCIgZmlsbD1cIiR7Z2xvd31cIiBmaWxsLW9wYWNpdHk9XCIwLjE4XCIgc3Ryb2tlPVwiJHthY2NlbnR9XCIgc3Ryb2tlLXdpZHRoPVwiMVwiIG9wYWNpdHk9XCIwLjdcIi8+XG4gICAgICAgIDxjaXJjbGUgY3g9XCI1MFwiIGN5PVwiNDRcIiByPVwiMjlcIiBmaWxsPVwibm9uZVwiIHN0cm9rZT1cIiR7YWNjZW50fVwiIHN0cm9rZS13aWR0aD1cIjAuOFwiIHN0cm9rZS1kYXNoYXJyYXk9XCIyIDIuNVwiIG9wYWNpdHk9XCIwLjQ1XCIvPlxuICAgICAgICA8IS0tIFRvZ2Egc2hvdWxkZXJzIC0tPlxuICAgICAgICA8cGF0aCBkPVwiTTE4LDgyIFEyNCw2MiA1MCw2MiBRNzYsNjIgODIsODIgWlwiIGZpbGw9XCIjMUUzQThBXCIgc3Ryb2tlPVwiIzkzQzVGRFwiIHN0cm9rZS13aWR0aD1cIjEuNFwiLz5cbiAgICAgICAgPHBhdGggZD1cIk0zMCw2MyBRNTAsNzQgNjgsNjQgTDYyLDgyIEwzNiw4MiBaXCIgZmlsbD1cIiNGOEZBRkNcIiBvcGFjaXR5PVwiMC45XCIvPlxuICAgICAgICA8IS0tIEN1cmx5IHNpbHZlciBiYWNrIGhhaXIgLS0+XG4gICAgICAgIDxjaXJjbGUgY3g9XCIzMVwiIGN5PVwiMzZcIiByPVwiOFwiIGZpbGw9XCIjQ0JENUUxXCIvPlxuICAgICAgICA8Y2lyY2xlIGN4PVwiNjlcIiBjeT1cIjM2XCIgcj1cIjhcIiBmaWxsPVwiI0NCRDVFMVwiLz5cbiAgICAgICAgPGNpcmNsZSBjeD1cIjM1XCIgY3k9XCIyNFwiIHI9XCI3LjVcIiBmaWxsPVwiI0UyRThGMFwiLz5cbiAgICAgICAgPGNpcmNsZSBjeD1cIjY1XCIgY3k9XCIyNFwiIHI9XCI3LjVcIiBmaWxsPVwiI0UyRThGMFwiLz5cbiAgICAgICAgPGNpcmNsZSBjeD1cIjUwXCIgY3k9XCIyMFwiIHI9XCI5XCIgZmlsbD1cIiNFMkU4RjBcIi8+XG4gICAgICAgIDwhLS0gSGVhZCAtLT5cbiAgICAgICAgPGVsbGlwc2UgY3g9XCI1MFwiIGN5PVwiNDBcIiByeD1cIjE2LjVcIiByeT1cIjE4XCIgZmlsbD1cIiNGN0QzQUVcIiBzdHJva2U9XCIjOTI0MDBFXCIgc3Ryb2tlLXdpZHRoPVwiMS4yXCIvPlxuICAgICAgICA8IS0tIEdvbGRlbiBoZWFkYmFuZCAtLT5cbiAgICAgICAgPHBhdGggZD1cIk0zNCwzMSBRNTAsMjYgNjYsMzFcIiBmaWxsPVwibm9uZVwiIHN0cm9rZT1cIiNGQkJGMjRcIiBzdHJva2Utd2lkdGg9XCIzXCIvPlxuICAgICAgICA8IS0tIFdpc2UgZXllcyAmIGJyb3dzIC0tPlxuICAgICAgICA8cGF0aCBkPVwiTTQwLDM2IFE0NCwzNCA0NywzNlwiIGZpbGw9XCJub25lXCIgc3Ryb2tlPVwiIzY0NzQ4QlwiIHN0cm9rZS13aWR0aD1cIjEuNlwiIHN0cm9rZS1saW5lY2FwPVwicm91bmRcIi8+XG4gICAgICAgIDxwYXRoIGQ9XCJNNTMsMzYgUTU2LDM0IDYwLDM2XCIgZmlsbD1cIm5vbmVcIiBzdHJva2U9XCIjNjQ3NDhCXCIgc3Ryb2tlLXdpZHRoPVwiMS42XCIgc3Ryb2tlLWxpbmVjYXA9XCJyb3VuZFwiLz5cbiAgICAgICAgPGNpcmNsZSBjeD1cIjQzLjVcIiBjeT1cIjQwXCIgcj1cIjIuMlwiIGZpbGw9XCIjMUUyOTNCXCIvPjxjaXJjbGUgY3g9XCI0NC4zXCIgY3k9XCIzOS4yXCIgcj1cIjAuOFwiIGZpbGw9XCIjRkZGXCIvPlxuICAgICAgICA8Y2lyY2xlIGN4PVwiNTYuNVwiIGN5PVwiNDBcIiByPVwiMi4yXCIgZmlsbD1cIiMxRTI5M0JcIi8+PGNpcmNsZSBjeD1cIjU3LjNcIiBjeT1cIjM5LjJcIiByPVwiMC44XCIgZmlsbD1cIiNGRkZcIi8+XG4gICAgICAgIDwhLS0gRmxvd2luZyBjdXJseSBzaWx2ZXIgYmVhcmQgLS0+XG4gICAgICAgIDxwYXRoIGQ9XCJNMzQsNDQgUTMzLDYyIDUwLDY3IFE2Nyw2MiA2Niw0NCBRNTksNTEgNTAsNTAgUTQxLDUxIDM0LDQ0IFpcIiBmaWxsPVwiI0UyRThGMFwiIHN0cm9rZT1cIiM5NEEzQjhcIiBzdHJva2Utd2lkdGg9XCIxLjFcIi8+XG4gICAgICAgIDxwYXRoIGQ9XCJNNDQsNTAgUTUwLDU0IDU2LDUwXCIgZmlsbD1cIm5vbmVcIiBzdHJva2U9XCIjNzgzNTBGXCIgc3Ryb2tlLXdpZHRoPVwiMS41XCIgc3Ryb2tlLWxpbmVjYXA9XCJyb3VuZFwiLz5cbiAgICAgICAgPCEtLSBCcmFzcyBkcmFmdGluZyBjb21wYXNzIHByb3Agb24gcmlnaHQgLS0+XG4gICAgICAgIDxwYXRoIGQ9XCJNNzksMjYgTDcxLDYyIE03OSwyNiBMODgsNjBcIiBzdHJva2U9XCIjRkRFNjhBXCIgc3Ryb2tlLXdpZHRoPVwiMi4xXCIgc3Ryb2tlLWxpbmVjYXA9XCJyb3VuZFwiLz5cbiAgICAgICAgPGNpcmNsZSBjeD1cIjc5XCIgY3k9XCIyNlwiIHI9XCIzXCIgZmlsbD1cIiNGNTlFMEJcIiBzdHJva2U9XCIjNDUxQTAzXCIgc3Ryb2tlLXdpZHRoPVwiMVwiLz5cbiAgICAgIGA7XG4gICAgICBicmVhaztcblxuICAgIGNhc2UgJ2JhbGFuY2Vfc2NhbGVfZmxhc2snOlxuICAgICAgLy8gTGF2b2lzaWVyOiAxOHRoLWNlbnR1cnkgRnJlbmNoIGNoZW1pc3Qgd2l0aCBwb3dkZXJlZCB3aGl0ZSBwZXJpd2lnLCBlbWVyYWxkIGZsYXNrICYgYmFsYW5jZSBzY2FsZVxuICAgICAgYXJ0d29yayA9IGBcbiAgICAgICAgPCEtLSBCcmFzcyBiYWxhbmNlIGJlYW0gYmVoaW5kIC0tPlxuICAgICAgICA8bGluZSB4MT1cIjE0XCIgeTE9XCIyNFwiIHgyPVwiODZcIiB5Mj1cIjI0XCIgc3Ryb2tlPVwiJHthY2NlbnR9XCIgc3Ryb2tlLXdpZHRoPVwiMS41XCIgb3BhY2l0eT1cIjAuNjVcIi8+XG4gICAgICAgIDxjaXJjbGUgY3g9XCIxNlwiIGN5PVwiMzRcIiByPVwiNVwiIGZpbGw9XCJub25lXCIgc3Ryb2tlPVwiJHthY2NlbnR9XCIgc3Ryb2tlLXdpZHRoPVwiMVwiIG9wYWNpdHk9XCIwLjZcIi8+XG4gICAgICAgIDxjaXJjbGUgY3g9XCI4NFwiIGN5PVwiMzRcIiByPVwiNVwiIGZpbGw9XCJub25lXCIgc3Ryb2tlPVwiJHthY2NlbnR9XCIgc3Ryb2tlLXdpZHRoPVwiMVwiIG9wYWNpdHk9XCIwLjZcIi8+XG4gICAgICAgIDwhLS0gRW1lcmFsZCBjb2F0ICYgd2hpdGUgY3JhdmF0IC0tPlxuICAgICAgICA8cGF0aCBkPVwiTTE4LDgyIFEyNCw2MiA1MCw2MiBRNzYsNjIgODIsODIgWlwiIGZpbGw9XCIjMDY1RjQ2XCIgc3Ryb2tlPVwiIzZFRTdCN1wiIHN0cm9rZS13aWR0aD1cIjEuNFwiLz5cbiAgICAgICAgPHBhdGggZD1cIk00NCw2MiBMNTAsNzYgTDU2LDYyIFpcIiBmaWxsPVwiI0Y4RkFGQ1wiLz5cbiAgICAgICAgPHBhdGggZD1cIk00Niw2NiBRNTAsNzAgNTQsNjZcIiBmaWxsPVwibm9uZVwiIHN0cm9rZT1cIiNDQkQ1RTFcIiBzdHJva2Utd2lkdGg9XCIxLjRcIi8+XG4gICAgICAgIDwhLS0gUG93ZGVyZWQgMTh0aC1jIHBlcml3aWcgY3VybHMgLS0+XG4gICAgICAgIDxlbGxpcHNlIGN4PVwiMzJcIiBjeT1cIjQwXCIgcng9XCI3XCIgcnk9XCIxMlwiIGZpbGw9XCIjRjFGNUY5XCIgc3Ryb2tlPVwiIzk0QTNCOFwiIHN0cm9rZS13aWR0aD1cIjFcIi8+XG4gICAgICAgIDxlbGxpcHNlIGN4PVwiNjhcIiBjeT1cIjQwXCIgcng9XCI3XCIgcnk9XCIxMlwiIGZpbGw9XCIjRjFGNUY5XCIgc3Ryb2tlPVwiIzk0QTNCOFwiIHN0cm9rZS13aWR0aD1cIjFcIi8+XG4gICAgICAgIDxwYXRoIGQ9XCJNMzMsMzEgUTUwLDE1IDY3LDMxIFE1OCwyNyA1MCwyOCBRNDIsMjcgMzMsMzEgWlwiIGZpbGw9XCIjRjhGQUZDXCIgc3Ryb2tlPVwiIzk0QTNCOFwiIHN0cm9rZS13aWR0aD1cIjFcIi8+XG4gICAgICAgIDwhLS0gRmFjZSAtLT5cbiAgICAgICAgPGVsbGlwc2UgY3g9XCI1MFwiIGN5PVwiNDJcIiByeD1cIjE1XCIgcnk9XCIxN1wiIGZpbGw9XCIjRkRFMkM0XCIgc3Ryb2tlPVwiIzkyNDAwRVwiIHN0cm9rZS13aWR0aD1cIjEuMlwiLz5cbiAgICAgICAgPCEtLSBFeHByZXNzaXZlIGV5ZXMgJiBjbGV2ZXIgc21pbGUgLS0+XG4gICAgICAgIDxjaXJjbGUgY3g9XCI0NFwiIGN5PVwiNDFcIiByPVwiMi4yXCIgZmlsbD1cIiMxRTI5M0JcIi8+PGNpcmNsZSBjeD1cIjQ0LjhcIiBjeT1cIjQwLjJcIiByPVwiMC44XCIgZmlsbD1cIiNGRkZcIi8+XG4gICAgICAgIDxjaXJjbGUgY3g9XCI1NlwiIGN5PVwiNDFcIiByPVwiMi4yXCIgZmlsbD1cIiMxRTI5M0JcIi8+PGNpcmNsZSBjeD1cIjU2LjhcIiBjeT1cIjQwLjJcIiByPVwiMC44XCIgZmlsbD1cIiNGRkZcIi8+XG4gICAgICAgIDxjaXJjbGUgY3g9XCIzOVwiIGN5PVwiNDZcIiByPVwiMi4yXCIgZmlsbD1cIiNGREE0QUZcIiBvcGFjaXR5PVwiMC40NVwiLz5cbiAgICAgICAgPGNpcmNsZSBjeD1cIjYxXCIgY3k9XCI0NlwiIHI9XCIyLjJcIiBmaWxsPVwiI0ZEQTRBRlwiIG9wYWNpdHk9XCIwLjQ1XCIvPlxuICAgICAgICA8cGF0aCBkPVwiTTQ1LDUwIFE1MCw1NCA1NSw1MFwiIGZpbGw9XCJub25lXCIgc3Ryb2tlPVwiIzc4MzUwRlwiIHN0cm9rZS13aWR0aD1cIjEuNlwiIHN0cm9rZS1saW5lY2FwPVwicm91bmRcIi8+XG4gICAgICAgIDwhLS0gR2xvd2luZyBFcmxlbm1leWVyIGZsYXNrIHByb3AgLS0+XG4gICAgICAgIDxwYXRoIGQ9XCJNNzQsNDggTDc5LDQ4IEw4NSw2OCBRODUsNzIgODAsNzIgTDczLDcyIFE2OCw3MiA2OCw2OCBaXCIgZmlsbD1cIiMxMEI5ODFcIiBzdHJva2U9XCIjQTdGM0QwXCIgc3Ryb2tlLXdpZHRoPVwiMS4zXCIvPlxuICAgICAgICA8Y2lyY2xlIGN4PVwiNzZcIiBjeT1cIjQzXCIgcj1cIjJcIiBmaWxsPVwiIzZFRTdCN1wiLz5cbiAgICAgICAgPGNpcmNsZSBjeD1cIjgwXCIgY3k9XCIzOVwiIHI9XCIxLjRcIiBmaWxsPVwiI0E3RjNEMFwiLz5cbiAgICAgIGA7XG4gICAgICBicmVhaztcblxuICAgIGNhc2UgJ3BlYV9wb2RfZ2VuZXRpY3MnOlxuICAgICAgLy8gTWVuZGVsOiBGcmllbmRseSBtb25rIHdpdGggcm91bmQgc3BlY3RhY2xlcywgZ2VudGxlIHNtaWxlLCBkYXJrIGhhYml0ICYgYnJpZ2h0IGdyZWVuIHBlYSBwb2RcbiAgICAgIGFydHdvcmsgPSBgXG4gICAgICAgIDwhLS0gUHVubmV0dCBncmlkIGJhY2tkcm9wIC0tPlxuICAgICAgICA8cmVjdCB4PVwiMTRcIiB5PVwiMTJcIiB3aWR0aD1cIjI0XCIgaGVpZ2h0PVwiMjRcIiByeD1cIjJcIiBmaWxsPVwibm9uZVwiIHN0cm9rZT1cIiR7YWNjZW50fVwiIHN0cm9rZS13aWR0aD1cIjAuOVwiIG9wYWNpdHk9XCIwLjQ1XCIvPlxuICAgICAgICA8bGluZSB4MT1cIjI2XCIgeTE9XCIxMlwiIHgyPVwiMjZcIiB5Mj1cIjM2XCIgc3Ryb2tlPVwiJHthY2NlbnR9XCIgc3Ryb2tlLXdpZHRoPVwiMC44XCIgb3BhY2l0eT1cIjAuNDVcIi8+XG4gICAgICAgIDxsaW5lIHgxPVwiMTRcIiB5MT1cIjI0XCIgeDI9XCIzOFwiIHkyPVwiMjRcIiBzdHJva2U9XCIke2FjY2VudH1cIiBzdHJva2Utd2lkdGg9XCIwLjhcIiBvcGFjaXR5PVwiMC40NVwiLz5cbiAgICAgICAgPCEtLSBNb25rIHJvYmUgLS0+XG4gICAgICAgIDxwYXRoIGQ9XCJNMTgsODIgUTI0LDYyIDUwLDYyIFE3Niw2MiA4Miw4MiBaXCIgZmlsbD1cIiM0NTFBMDNcIiBzdHJva2U9XCIjRDk3NzA2XCIgc3Ryb2tlLXdpZHRoPVwiMS40XCIvPlxuICAgICAgICA8cGF0aCBkPVwiTTQwLDYyIFE1MCw3MCA2MCw2MlwiIGZpbGw9XCJub25lXCIgc3Ryb2tlPVwiI0ZERTY4QVwiIHN0cm9rZS13aWR0aD1cIjEuNVwiLz5cbiAgICAgICAgPCEtLSBIZWFkICYgd2FybSB0b25zdXJlIGhhaXIgLS0+XG4gICAgICAgIDxlbGxpcHNlIGN4PVwiNTBcIiBjeT1cIjQxXCIgcng9XCIxNi41XCIgcnk9XCIxOFwiIGZpbGw9XCIjRkRFMEI2XCIgc3Ryb2tlPVwiIzkyNDAwRVwiIHN0cm9rZS13aWR0aD1cIjEuMlwiLz5cbiAgICAgICAgPHBhdGggZD1cIk0zMywzOCBRMzMsMjcgMzgsMjYgTDM4LDM1IFogTTY3LDM4IFE2NywyNyA2MiwyNiBMNjIsMzUgWlwiIGZpbGw9XCIjNzgzNTBGXCIvPlxuICAgICAgICA8IS0tIFJvdW5kIHdpcmUtcmltIGdsYXNzZXMgLS0+XG4gICAgICAgIDxjaXJjbGUgY3g9XCI0M1wiIGN5PVwiNDFcIiByPVwiNS41XCIgZmlsbD1cIiNGRkZCRUJcIiBmaWxsLW9wYWNpdHk9XCIwLjIyXCIgc3Ryb2tlPVwiI0ZCQkYyNFwiIHN0cm9rZS13aWR0aD1cIjEuNVwiLz5cbiAgICAgICAgPGNpcmNsZSBjeD1cIjU3XCIgY3k9XCI0MVwiIHI9XCI1LjVcIiBmaWxsPVwiI0ZGRkJFQlwiIGZpbGwtb3BhY2l0eT1cIjAuMjJcIiBzdHJva2U9XCIjRkJCRjI0XCIgc3Ryb2tlLXdpZHRoPVwiMS41XCIvPlxuICAgICAgICA8bGluZSB4MT1cIjQ4LjVcIiB5MT1cIjQxXCIgeDI9XCI1MS41XCIgeTI9XCI0MVwiIHN0cm9rZT1cIiNGQkJGMjRcIiBzdHJva2Utd2lkdGg9XCIxLjRcIi8+XG4gICAgICAgIDxjaXJjbGUgY3g9XCI0M1wiIGN5PVwiNDFcIiByPVwiMi4xXCIgZmlsbD1cIiMxQzE5MTdcIi8+PGNpcmNsZSBjeD1cIjQzLjhcIiBjeT1cIjQwLjJcIiByPVwiMC44XCIgZmlsbD1cIiNGRkZcIi8+XG4gICAgICAgIDxjaXJjbGUgY3g9XCI1N1wiIGN5PVwiNDFcIiByPVwiMi4xXCIgZmlsbD1cIiMxQzE5MTdcIi8+PGNpcmNsZSBjeD1cIjU3LjhcIiBjeT1cIjQwLjJcIiByPVwiMC44XCIgZmlsbD1cIiNGRkZcIi8+XG4gICAgICAgIDwhLS0gR2VudGxlIHNtaWxlIC0tPlxuICAgICAgICA8cGF0aCBkPVwiTTQ0LDUwIFE1MCw1NSA1Niw1MFwiIGZpbGw9XCJub25lXCIgc3Ryb2tlPVwiIzc4MzUwRlwiIHN0cm9rZS13aWR0aD1cIjEuN1wiIHN0cm9rZS1saW5lY2FwPVwicm91bmRcIi8+XG4gICAgICAgIDwhLS0gUGVhIHBvZCBoZWxkIGluIGZyb250LXJpZ2h0IC0tPlxuICAgICAgICA8cGF0aCBkPVwiTTU4LDY5IFE3NCw1MSA5MCw1NyBRODIsNzYgNTgsNjkgWlwiIGZpbGw9XCIjMTZBMzRBXCIgc3Ryb2tlPVwiI0JCRjdEMFwiIHN0cm9rZS13aWR0aD1cIjEuM1wiLz5cbiAgICAgICAgPGNpcmNsZSBjeD1cIjY5XCIgY3k9XCI2NlwiIHI9XCIzLjZcIiBmaWxsPVwiIzg2RUZBQ1wiLz5cbiAgICAgICAgPGNpcmNsZSBjeD1cIjc3XCIgY3k9XCI2M1wiIHI9XCIzLjhcIiBmaWxsPVwiI0ZERTA0N1wiLz5cbiAgICAgICAgPGNpcmNsZSBjeD1cIjg0XCIgY3k9XCI2MVwiIHI9XCIzLjJcIiBmaWxsPVwiIzg2RUZBQ1wiLz5cbiAgICAgIGA7XG4gICAgICBicmVhaztcblxuICAgIGNhc2UgJ3BlYV9zcHJvdXQnOlxuICAgICAgLy8gRG9taW5hbnQgUGVhOiBTdXBlciBjdXRlIGNhcnRvb24gcGVhIGNoYXJhY3RlciB3aXRoIHJvc3kgY2hlZWtzICYgbGVhZnkgc3Byb3V0XG4gICAgICBhcnR3b3JrID0gYFxuICAgICAgICA8Y2lyY2xlIGN4PVwiNTBcIiBjeT1cIjUyXCIgcj1cIjIzXCIgZmlsbD1cIiMyMkM1NUVcIiBzdHJva2U9XCIjQkJGN0QwXCIgc3Ryb2tlLXdpZHRoPVwiMi4yXCIvPlxuICAgICAgICA8ZWxsaXBzZSBjeD1cIjQyXCIgY3k9XCI0MlwiIHJ4PVwiNlwiIHJ5PVwiMy41XCIgdHJhbnNmb3JtPVwicm90YXRlKC0yNSA0MiA0MilcIiBmaWxsPVwiIzg2RUZBQ1wiIG9wYWNpdHk9XCIwLjY1XCIvPlxuICAgICAgICA8IS0tIExlYWZ5IHNwcm91dCBjcm93biAtLT5cbiAgICAgICAgPHBhdGggZD1cIk01MCwyOSBRNTAsMTIgNjcsMTIgUTY0LDI2IDUwLDI5IFpcIiBmaWxsPVwiIzRBREU4MFwiIHN0cm9rZT1cIiMxNDUzMkRcIiBzdHJva2Utd2lkdGg9XCIxLjRcIi8+XG4gICAgICAgIDxwYXRoIGQ9XCJNNTAsMjkgUTQ2LDEzIDMxLDE2IFEzNiwyNyA1MCwyOSBaXCIgZmlsbD1cIiMxNkEzNEFcIiBzdHJva2U9XCIjMTQ1MzJEXCIgc3Ryb2tlLXdpZHRoPVwiMS40XCIvPlxuICAgICAgICA8IS0tIEJpZyBzaGlueSBjYXJ0b29uIGV5ZXMgLS0+XG4gICAgICAgIDxjaXJjbGUgY3g9XCI0MlwiIGN5PVwiNTFcIiByPVwiMy42XCIgZmlsbD1cIiMwNTJFMTZcIi8+PGNpcmNsZSBjeD1cIjQzLjNcIiBjeT1cIjQ5LjVcIiByPVwiMS40XCIgZmlsbD1cIiNGRkZcIi8+XG4gICAgICAgIDxjaXJjbGUgY3g9XCI1OFwiIGN5PVwiNTFcIiByPVwiMy42XCIgZmlsbD1cIiMwNTJFMTZcIi8+PGNpcmNsZSBjeD1cIjU5LjNcIiBjeT1cIjQ5LjVcIiByPVwiMS40XCIgZmlsbD1cIiNGRkZcIi8+XG4gICAgICAgIDwhLS0gUm9zeSBjaGVla3MgJiBoYXBweSBncmluIC0tPlxuICAgICAgICA8ZWxsaXBzZSBjeD1cIjM1XCIgY3k9XCI1NlwiIHJ4PVwiMy40XCIgcnk9XCIyXCIgZmlsbD1cIiNGQjcxODVcIiBvcGFjaXR5PVwiMC42NVwiLz5cbiAgICAgICAgPGVsbGlwc2UgY3g9XCI2NVwiIGN5PVwiNTZcIiByeD1cIjMuNFwiIHJ5PVwiMlwiIGZpbGw9XCIjRkI3MTg1XCIgb3BhY2l0eT1cIjAuNjVcIi8+XG4gICAgICAgIDxwYXRoIGQ9XCJNNDQsNTggUTUwLDY1IDU2LDU4XCIgZmlsbD1cIm5vbmVcIiBzdHJva2U9XCIjMDUyRTE2XCIgc3Ryb2tlLXdpZHRoPVwiMi4yXCIgc3Ryb2tlLWxpbmVjYXA9XCJyb3VuZFwiLz5cbiAgICAgIGA7XG4gICAgICBicmVhaztcblxuICAgIGNhc2UgJ2dvbGRlbl9jb2luX2hhbmQnOlxuICAgICAgLy8gQWRhbSBTbWl0aDogMTh0aC1jZW50dXJ5IFNjb3R0aXNoIGVjb25vbWlzdCB3aXRoIGN1cmxlZCBwb3dkZXJlZCB3aWcsIGJ1cmd1bmR5IGNvYXQgJiBnb2xkZW4gY29pblxuICAgICAgYXJ0d29yayA9IGBcbiAgICAgICAgPCEtLSBHbGVhbWluZyBnb2xkZW4gY29pbiBmbG9hdGluZyB0b3AtcmlnaHQgLS0+XG4gICAgICAgIDxjaXJjbGUgY3g9XCI4MFwiIGN5PVwiMjRcIiByPVwiMTAuNVwiIGZpbGw9XCIjRjU5RTBCXCIgc3Ryb2tlPVwiI0ZFRjNDN1wiIHN0cm9rZS13aWR0aD1cIjEuOFwiLz5cbiAgICAgICAgPHRleHQgeD1cIjgwXCIgeT1cIjI4LjVcIiB0ZXh0LWFuY2hvcj1cIm1pZGRsZVwiIGZpbGw9XCIjNDUxQTAzXCIgZm9udC1zaXplPVwiMTJcIiBmb250LXdlaWdodD1cImJvbGRcIiBmb250LWZhbWlseT1cInNlcmlmXCI+JDwvdGV4dD5cbiAgICAgICAgPCEtLSBCdXJndW5keSBjb2F0ICYgamFib3QgLS0+XG4gICAgICAgIDxwYXRoIGQ9XCJNMTgsODIgUTI0LDYyIDUwLDYyIFE3Niw2MiA4Miw4MiBaXCIgZmlsbD1cIiM3QzJEMTJcIiBzdHJva2U9XCIjRkJCRjI0XCIgc3Ryb2tlLXdpZHRoPVwiMS40XCIvPlxuICAgICAgICA8cGF0aCBkPVwiTTQ0LDYyIEw1MCw3NyBMNTYsNjIgWlwiIGZpbGw9XCIjRkZGQkVCXCIvPlxuICAgICAgICA8IS0tIEN1cmxlZCBHZW9yZ2lhbiB3aWcgLS0+XG4gICAgICAgIDxjaXJjbGUgY3g9XCIzMlwiIGN5PVwiMzhcIiByPVwiNy41XCIgZmlsbD1cIiNFMkU4RjBcIiBzdHJva2U9XCIjOTRBM0I4XCIgc3Ryb2tlLXdpZHRoPVwiMVwiLz5cbiAgICAgICAgPGNpcmNsZSBjeD1cIjMxXCIgY3k9XCI0N1wiIHI9XCI2XCIgZmlsbD1cIiNFMkU4RjBcIiBzdHJva2U9XCIjOTRBM0I4XCIgc3Ryb2tlLXdpZHRoPVwiMVwiLz5cbiAgICAgICAgPGNpcmNsZSBjeD1cIjY4XCIgY3k9XCIzOFwiIHI9XCI3LjVcIiBmaWxsPVwiI0UyRThGMFwiIHN0cm9rZT1cIiM5NEEzQjhcIiBzdHJva2Utd2lkdGg9XCIxXCIvPlxuICAgICAgICA8Y2lyY2xlIGN4PVwiNjlcIiBjeT1cIjQ3XCIgcj1cIjZcIiBmaWxsPVwiI0UyRThGMFwiIHN0cm9rZT1cIiM5NEEzQjhcIiBzdHJva2Utd2lkdGg9XCIxXCIvPlxuICAgICAgICA8cGF0aCBkPVwiTTM0LDMwIFE1MCwxNSA2NiwzMCBRNTAsMjUgMzQsMzAgWlwiIGZpbGw9XCIjRjhGQUZDXCIgc3Ryb2tlPVwiIzk0QTNCOFwiIHN0cm9rZS13aWR0aD1cIjFcIi8+XG4gICAgICAgIDwhLS0gRmFjZSAtLT5cbiAgICAgICAgPGVsbGlwc2UgY3g9XCI1MFwiIGN5PVwiNDJcIiByeD1cIjE1XCIgcnk9XCIxN1wiIGZpbGw9XCIjRkRFMEI2XCIgc3Ryb2tlPVwiIzkyNDAwRVwiIHN0cm9rZS13aWR0aD1cIjEuMlwiLz5cbiAgICAgICAgPGNpcmNsZSBjeD1cIjQ0XCIgY3k9XCI0MVwiIHI9XCIyLjJcIiBmaWxsPVwiIzFDMTkxN1wiLz48Y2lyY2xlIGN4PVwiNDQuOFwiIGN5PVwiNDAuMlwiIHI9XCIwLjhcIiBmaWxsPVwiI0ZGRlwiLz5cbiAgICAgICAgPGNpcmNsZSBjeD1cIjU2XCIgY3k9XCI0MVwiIHI9XCIyLjJcIiBmaWxsPVwiIzFDMTkxN1wiLz48Y2lyY2xlIGN4PVwiNTYuOFwiIGN5PVwiNDAuMlwiIHI9XCIwLjhcIiBmaWxsPVwiI0ZGRlwiLz5cbiAgICAgICAgPHBhdGggZD1cIk00NCw1MCBRNTAsNTQgNTcsNDlcIiBmaWxsPVwibm9uZVwiIHN0cm9rZT1cIiM3ODM1MEZcIiBzdHJva2Utd2lkdGg9XCIxLjZcIiBzdHJva2UtbGluZWNhcD1cInJvdW5kXCIvPlxuICAgICAgYDtcbiAgICAgIGJyZWFrO1xuXG4gICAgY2FzZSAncHJpc21fYW5kX2FwcGxlJzpcbiAgICAgIC8vIE5ld3RvbjogTG9uZyB3YXZ5IFJlc3RvcmF0aW9uIGhhaXIsIHdoaXRlIGNvbGxhciwgZmFsbGluZyByZWQgYXBwbGUgJiByYWluYm93IHByaXNtIGJlYW1cbiAgICAgIGFydHdvcmsgPSBgXG4gICAgICAgIDwhLS0gUmFpbmJvdyByZWZyYWN0aW9uIGJlYW0gLS0+XG4gICAgICAgIDxsaW5lIHgxPVwiNlwiIHkxPVwiMzBcIiB4Mj1cIjk0XCIgeTI9XCIxOFwiIHN0cm9rZT1cIiNGODcxNzFcIiBzdHJva2Utd2lkdGg9XCIxLjhcIiBvcGFjaXR5PVwiMC42NVwiLz5cbiAgICAgICAgPGxpbmUgeDE9XCI2XCIgeTE9XCIzM1wiIHgyPVwiOTRcIiB5Mj1cIjI1XCIgc3Ryb2tlPVwiI0ZBQ0MxNVwiIHN0cm9rZS13aWR0aD1cIjEuOFwiIG9wYWNpdHk9XCIwLjY1XCIvPlxuICAgICAgICA8bGluZSB4MT1cIjZcIiB5MT1cIjM2XCIgeDI9XCI5NFwiIHkyPVwiMzJcIiBzdHJva2U9XCIjMzREMzk5XCIgc3Ryb2tlLXdpZHRoPVwiMS44XCIgb3BhY2l0eT1cIjAuNjVcIi8+XG4gICAgICAgIDxsaW5lIHgxPVwiNlwiIHkxPVwiMzlcIiB4Mj1cIjk0XCIgeTI9XCIzOVwiIHN0cm9rZT1cIiM2MEE1RkFcIiBzdHJva2Utd2lkdGg9XCIxLjhcIiBvcGFjaXR5PVwiMC42NVwiLz5cbiAgICAgICAgPCEtLSBTY2hvbGFybHkgY29hdCAtLT5cbiAgICAgICAgPHBhdGggZD1cIk0xOCw4MiBRMjQsNjIgNTAsNjIgUTc2LDYyIDgyLDgyIFpcIiBmaWxsPVwiIzRDMUQ5NVwiIHN0cm9rZT1cIiNDNEI1RkRcIiBzdHJva2Utd2lkdGg9XCIxLjRcIi8+XG4gICAgICAgIDxwb2x5Z29uIHBvaW50cz1cIjQzLDYyIDUwLDc0IDU3LDYyXCIgZmlsbD1cIiNGOEZBRkNcIi8+XG4gICAgICAgIDwhLS0gTG9uZyB3YXZ5IFJlc3RvcmF0aW9uIGhhaXIgLS0+XG4gICAgICAgIDxwYXRoIGQ9XCJNMjcsNTkgUTIzLDMyIDM0LDIxIFE1MCwxMyA2NiwyMSBRNzcsMzIgNzMsNTkgUTY3LDY1IDYyLDU2IEw2MiwzNiBRNTAsMjcgMzgsMzYgTDM4LDU2IFEzMyw2NSAyNyw1OSBaXCIgZmlsbD1cIiNENkQzRDFcIiBzdHJva2U9XCIjNzg3MTZDXCIgc3Ryb2tlLXdpZHRoPVwiMS4yXCIvPlxuICAgICAgICA8IS0tIEZhY2UgLS0+XG4gICAgICAgIDxlbGxpcHNlIGN4PVwiNTBcIiBjeT1cIjQyXCIgcng9XCIxNC41XCIgcnk9XCIxNi41XCIgZmlsbD1cIiNGREUyQzRcIiBzdHJva2U9XCIjOTI0MDBFXCIgc3Ryb2tlLXdpZHRoPVwiMS4yXCIvPlxuICAgICAgICA8IS0tIEludGVuc2UgY3VyaW91cyBleWVzIC0tPlxuICAgICAgICA8cGF0aCBkPVwiTTQwLDM3IEw0NywzOC41IE02MCwzNyBMNTMsMzguNVwiIHN0cm9rZT1cIiM1NzUzNEVcIiBzdHJva2Utd2lkdGg9XCIxLjVcIiBzdHJva2UtbGluZWNhcD1cInJvdW5kXCIvPlxuICAgICAgICA8Y2lyY2xlIGN4PVwiNDRcIiBjeT1cIjQyXCIgcj1cIjIuMlwiIGZpbGw9XCIjMUUxQjRCXCIvPjxjaXJjbGUgY3g9XCI0NC44XCIgY3k9XCI0MS4yXCIgcj1cIjAuOFwiIGZpbGw9XCIjRkZGXCIvPlxuICAgICAgICA8Y2lyY2xlIGN4PVwiNTZcIiBjeT1cIjQyXCIgcj1cIjIuMlwiIGZpbGw9XCIjMUUxQjRCXCIvPjxjaXJjbGUgY3g9XCI1Ni44XCIgY3k9XCI0MS4yXCIgcj1cIjAuOFwiIGZpbGw9XCIjRkZGXCIvPlxuICAgICAgICA8cGF0aCBkPVwiTTQ2LDUwIFE1MCw1MiA1NCw1MFwiIGZpbGw9XCJub25lXCIgc3Ryb2tlPVwiIzc4MzUwRlwiIHN0cm9rZS13aWR0aD1cIjEuNVwiIHN0cm9rZS1saW5lY2FwPVwicm91bmRcIi8+XG4gICAgICAgIDwhLS0gUmVkIGZhbGxpbmcgYXBwbGUgLS0+XG4gICAgICAgIDxjaXJjbGUgY3g9XCI4MVwiIGN5PVwiNTdcIiByPVwiNy41XCIgZmlsbD1cIiNEQzI2MjZcIiBzdHJva2U9XCIjRkNBNUE1XCIgc3Ryb2tlLXdpZHRoPVwiMS4yXCIvPlxuICAgICAgICA8cGF0aCBkPVwiTTgxLDQ5LjUgUTgzLDQ0IDg3LDQ2XCIgZmlsbD1cIm5vbmVcIiBzdHJva2U9XCIjODZFRkFDXCIgc3Ryb2tlLXdpZHRoPVwiMS44XCIgc3Ryb2tlLWxpbmVjYXA9XCJyb3VuZFwiLz5cbiAgICAgICAgPGNpcmNsZSBjeD1cIjc4LjVcIiBjeT1cIjU0LjVcIiByPVwiMS44XCIgZmlsbD1cIiNGQ0E1QTVcIiBvcGFjaXR5PVwiMC43XCIvPlxuICAgICAgYDtcbiAgICAgIGJyZWFrO1xuXG4gICAgY2FzZSAnZ2xvd2luZ19yYWRpdW1fdmlhbCc6XG4gICAgICAvLyBNYXJpZSBDdXJpZTogRGFyayBzd2VwdC11cCBidW4sIGhpZ2gtY29sbGFyIGxhYiBkcmVzcywgZ2xvd2luZyBncmVlbiByYWRpdW0gdmlhbCAmIGF0b21pYyByaW5nc1xuICAgICAgYXJ0d29yayA9IGBcbiAgICAgICAgPCEtLSBBdG9taWMgb3JiaXRhbCBhdXJhIC0tPlxuICAgICAgICA8ZWxsaXBzZSBjeD1cIjUwXCIgY3k9XCI0MlwiIHJ4PVwiMzRcIiByeT1cIjExXCIgdHJhbnNmb3JtPVwicm90YXRlKC0yMiA1MCA0MilcIiBmaWxsPVwibm9uZVwiIHN0cm9rZT1cIiMzNEQzOTlcIiBzdHJva2Utd2lkdGg9XCIxXCIgb3BhY2l0eT1cIjAuNTVcIi8+XG4gICAgICAgIDxlbGxpcHNlIGN4PVwiNTBcIiBjeT1cIjQyXCIgcng9XCIzNFwiIHJ5PVwiMTFcIiB0cmFuc2Zvcm09XCJyb3RhdGUoMjIgNTAgNDIpXCIgZmlsbD1cIm5vbmVcIiBzdHJva2U9XCIjMzREMzk5XCIgc3Ryb2tlLXdpZHRoPVwiMVwiIG9wYWNpdHk9XCIwLjU1XCIvPlxuICAgICAgICA8IS0tIEhpZ2gtY29sbGFyIGRhcmsgbGFiIGRyZXNzIC0tPlxuICAgICAgICA8cGF0aCBkPVwiTTE4LDgyIFEyNCw2MiA1MCw2MiBRNzYsNjIgODIsODIgWlwiIGZpbGw9XCIjMEYxNzJBXCIgc3Ryb2tlPVwiIzM0RDM5OVwiIHN0cm9rZS13aWR0aD1cIjEuNFwiLz5cbiAgICAgICAgPHJlY3QgeD1cIjQ0XCIgeT1cIjU3XCIgd2lkdGg9XCIxMlwiIGhlaWdodD1cIjhcIiByeD1cIjNcIiBmaWxsPVwiIzFFMjkzQlwiIHN0cm9rZT1cIiM5NEEzQjhcIiBzdHJva2Utd2lkdGg9XCIxXCIvPlxuICAgICAgICA8IS0tIFRvcCBoYWlyIGJ1biAtLT5cbiAgICAgICAgPGNpcmNsZSBjeD1cIjUwXCIgY3k9XCIxN1wiIHI9XCI4XCIgZmlsbD1cIiMyOTI1MjRcIiBzdHJva2U9XCIjNTc1MzRFXCIgc3Ryb2tlLXdpZHRoPVwiMVwiLz5cbiAgICAgICAgPCEtLSBTd2VwdCBoYWlyIC0tPlxuICAgICAgICA8cGF0aCBkPVwiTTMyLDQyIFEzMiwyMCA1MCwyMCBRNjgsMjAgNjgsNDIgUTYwLDMwIDUwLDMwIFE0MCwzMCAzMiw0MiBaXCIgZmlsbD1cIiMyOTI1MjRcIi8+XG4gICAgICAgIDwhLS0gRmFjZSAtLT5cbiAgICAgICAgPGVsbGlwc2UgY3g9XCI1MFwiIGN5PVwiNDJcIiByeD1cIjE0LjVcIiByeT1cIjE2XCIgZmlsbD1cIiNGREUyQzRcIiBzdHJva2U9XCIjOTI0MDBFXCIgc3Ryb2tlLXdpZHRoPVwiMS4yXCIvPlxuICAgICAgICA8IS0tIEZvY3VzZWQgZXllcyAmIGNvbmZpZGVudCBleHByZXNzaW9uIC0tPlxuICAgICAgICA8Y2lyY2xlIGN4PVwiNDRcIiBjeT1cIjQxXCIgcj1cIjIuMlwiIGZpbGw9XCIjMDY0RTNCXCIvPjxjaXJjbGUgY3g9XCI0NC44XCIgY3k9XCI0MC4yXCIgcj1cIjAuOFwiIGZpbGw9XCIjRkZGXCIvPlxuICAgICAgICA8Y2lyY2xlIGN4PVwiNTZcIiBjeT1cIjQxXCIgcj1cIjIuMlwiIGZpbGw9XCIjMDY0RTNCXCIvPjxjaXJjbGUgY3g9XCI1Ni44XCIgY3k9XCI0MC4yXCIgcj1cIjAuOFwiIGZpbGw9XCIjRkZGXCIvPlxuICAgICAgICA8cGF0aCBkPVwiTTQ1LDQ5IFE1MCw1Mi41IDU1LDQ5XCIgZmlsbD1cIm5vbmVcIiBzdHJva2U9XCIjNzgzNTBGXCIgc3Ryb2tlLXdpZHRoPVwiMS41XCIgc3Ryb2tlLWxpbmVjYXA9XCJyb3VuZFwiLz5cbiAgICAgICAgPCEtLSBHbG93aW5nIFJhZGl1bSB2aWFsIC0tPlxuICAgICAgICA8Y2lyY2xlIGN4PVwiODBcIiBjeT1cIjU4XCIgcj1cIjExXCIgZmlsbD1cIiMzNEQzOTlcIiBvcGFjaXR5PVwiMC4yNFwiLz5cbiAgICAgICAgPHJlY3QgeD1cIjc1XCIgeT1cIjQyXCIgd2lkdGg9XCIxMFwiIGhlaWdodD1cIjI3XCIgcng9XCI1XCIgZmlsbD1cIiMwNjRFM0JcIiBzdHJva2U9XCIjQTdGM0QwXCIgc3Ryb2tlLXdpZHRoPVwiMS40XCIvPlxuICAgICAgICA8cmVjdCB4PVwiNzYuNVwiIHk9XCI1M1wiIHdpZHRoPVwiN1wiIGhlaWdodD1cIjE0LjVcIiByeD1cIjMuNVwiIGZpbGw9XCIjMzREMzk5XCIvPlxuICAgICAgICA8cmVjdCB4PVwiNzMuNVwiIHk9XCIzOVwiIHdpZHRoPVwiMTNcIiBoZWlnaHQ9XCIzLjVcIiByeD1cIjEuNVwiIGZpbGw9XCIjRkRFNjhBXCIvPlxuICAgICAgYDtcbiAgICAgIGJyZWFrO1xuXG4gICAgY2FzZSAndXB3YXJkX2NoYXJ0X2Jhcic6XG4gICAgICAvLyBLZXluZXM6IERhcHBlciAxOTMwcyBlY29ub21pc3Qgd2l0aCB3YWxydXMgbXVzdGFjaGUsIHN1aXQgJiBib3cgdGllLCByaXNpbmcgZ29sZGVuIGJhciBjaGFydFxuICAgICAgYXJ0d29yayA9IGBcbiAgICAgICAgPCEtLSBSaXNpbmcgZ29sZCBjaGFydCBiYXJzIGluIGJhY2tncm91bmQgLS0+XG4gICAgICAgIDxyZWN0IHg9XCIxMlwiIHk9XCI0OFwiIHdpZHRoPVwiN1wiIGhlaWdodD1cIjIwXCIgZmlsbD1cIiNCNDUzMDlcIiBvcGFjaXR5PVwiMC41NVwiLz5cbiAgICAgICAgPHJlY3QgeD1cIjIxXCIgeT1cIjM4XCIgd2lkdGg9XCI3XCIgaGVpZ2h0PVwiMzBcIiBmaWxsPVwiI0Q5NzcwNlwiIG9wYWNpdHk9XCIwLjU1XCIvPlxuICAgICAgICA8cmVjdCB4PVwiNzNcIiB5PVwiMjhcIiB3aWR0aD1cIjdcIiBoZWlnaHQ9XCI0MFwiIGZpbGw9XCIjRjU5RTBCXCIgb3BhY2l0eT1cIjAuNjVcIi8+XG4gICAgICAgIDxyZWN0IHg9XCI4MlwiIHk9XCIxOFwiIHdpZHRoPVwiN1wiIGhlaWdodD1cIjUwXCIgZmlsbD1cIiNGREUwNDdcIiBvcGFjaXR5PVwiMC43XCIvPlxuICAgICAgICA8IS0tIFRhaWxvcmVkIHN1aXQgJiBib3cgdGllIC0tPlxuICAgICAgICA8cGF0aCBkPVwiTTE4LDgyIFEyNCw2MiA1MCw2MiBRNzYsNjIgODIsODIgWlwiIGZpbGw9XCIjMUUyOTNCXCIgc3Ryb2tlPVwiI0ZCQkYyNFwiIHN0cm9rZS13aWR0aD1cIjEuNFwiLz5cbiAgICAgICAgPHBvbHlnb24gcG9pbnRzPVwiNDQsNjIgNTAsNzQgNTYsNjJcIiBmaWxsPVwiI0Y4RkFGQ1wiLz5cbiAgICAgICAgPHBvbHlnb24gcG9pbnRzPVwiNDMsNjUgNTAsNjggNDMsNzFcIiBmaWxsPVwiI0Q5NzcwNlwiLz5cbiAgICAgICAgPHBvbHlnb24gcG9pbnRzPVwiNTcsNjUgNTAsNjggNTcsNzFcIiBmaWxsPVwiI0Q5NzcwNlwiLz5cbiAgICAgICAgPCEtLSBIZWFkICYgbmVhdGx5IHBhcnRlZCBoYWlyIC0tPlxuICAgICAgICA8ZWxsaXBzZSBjeD1cIjUwXCIgY3k9XCI0MVwiIHJ4PVwiMTUuNVwiIHJ5PVwiMTdcIiBmaWxsPVwiI0ZERTBCNlwiIHN0cm9rZT1cIiM5MjQwMEVcIiBzdHJva2Utd2lkdGg9XCIxLjJcIi8+XG4gICAgICAgIDxwYXRoIGQ9XCJNMzQsMzYgUTM1LDIxIDUwLDIxIFE2NSwyMSA2NiwzNiBRNTksMjggNTAsMjkgUTQxLDI4IDM0LDM2IFpcIiBmaWxsPVwiIzQ0NDAzQ1wiLz5cbiAgICAgICAgPCEtLSBFeWVzIC0tPlxuICAgICAgICA8Y2lyY2xlIGN4PVwiNDRcIiBjeT1cIjQwXCIgcj1cIjIuMlwiIGZpbGw9XCIjMUMxOTE3XCIvPjxjaXJjbGUgY3g9XCI0NC44XCIgY3k9XCIzOS4yXCIgcj1cIjAuOFwiIGZpbGw9XCIjRkZGXCIvPlxuICAgICAgICA8Y2lyY2xlIGN4PVwiNTZcIiBjeT1cIjQwXCIgcj1cIjIuMlwiIGZpbGw9XCIjMUMxOTE3XCIvPjxjaXJjbGUgY3g9XCI1Ni44XCIgY3k9XCIzOS4yXCIgcj1cIjAuOFwiIGZpbGw9XCIjRkZGXCIvPlxuICAgICAgICA8IS0tIEljb25pYyB3YWxydXMgbXVzdGFjaGUgLS0+XG4gICAgICAgIDxwYXRoIGQ9XCJNMzksNDkgUTQ1LDQ1IDUwLDQ4IFE1NSw0NSA2MSw0OSBRNTcsNTQgNTAsNTEgUTQzLDU0IDM5LDQ5IFpcIiBmaWxsPVwiIzQ0NDAzQ1wiLz5cbiAgICAgIGA7XG4gICAgICBicmVhaztcblxuICAgIGNhc2UgJ2dyZWVrX2NvbHVtbl9zY3JvbGwnOlxuICAgICAgLy8gU29jcmF0ZXM6IEJhbGRpbmcgY3Jvd24sIGN1cmx5IHdoaXRlIHBoaWxvc29waGVyIGJlYXJkLCByYWlzZWQgZXllYnJvdyAmIFwiP1wiIHBhcmNobWVudCBzY3JvbGxcbiAgICAgIGFydHdvcmsgPSBgXG4gICAgICAgIDwhLS0gUGFyY2htZW50IHNjcm9sbCB3aXRoIFwiP1wiIC0tPlxuICAgICAgICA8cmVjdCB4PVwiNzBcIiB5PVwiMTRcIiB3aWR0aD1cIjE4XCIgaGVpZ2h0PVwiMjRcIiByeD1cIjNcIiBmaWxsPVwiI0ZFRjNDN1wiIHN0cm9rZT1cIiM5MjQwMEVcIiBzdHJva2Utd2lkdGg9XCIxLjJcIi8+XG4gICAgICAgIDx0ZXh0IHg9XCI3OVwiIHk9XCIzMVwiIHRleHQtYW5jaG9yPVwibWlkZGxlXCIgZmlsbD1cIiM0NzU1NjlcIiBmb250LXNpemU9XCIxNFwiIGZvbnQtd2VpZ2h0PVwiYm9sZFwiIGZvbnQtZmFtaWx5PVwic2VyaWZcIj4/PC90ZXh0PlxuICAgICAgICA8IS0tIEdyZWVrIGhpbWF0aW9uIGNsb2FrIC0tPlxuICAgICAgICA8cGF0aCBkPVwiTTE4LDgyIFEyNCw2MiA1MCw2MiBRNzYsNjIgODIsODIgWlwiIGZpbGw9XCIjNDc1NTY5XCIgc3Ryb2tlPVwiI0NCRDVFMVwiIHN0cm9rZS13aWR0aD1cIjEuNFwiLz5cbiAgICAgICAgPHBhdGggZD1cIk0yOCw2NCBRNDgsNzQgNzIsNjQgTDY2LDgyIEwzNCw4MiBaXCIgZmlsbD1cIiNFMkU4RjBcIiBvcGFjaXR5PVwiMC44NVwiLz5cbiAgICAgICAgPCEtLSBTaWRlIHR1ZnRzIG9mIGhhaXIgKGJhbGRpbmcgdG9wKSAtLT5cbiAgICAgICAgPGNpcmNsZSBjeD1cIjMzXCIgY3k9XCIzNlwiIHI9XCI2XCIgZmlsbD1cIiNFMkU4RjBcIi8+XG4gICAgICAgIDxjaXJjbGUgY3g9XCI2N1wiIGN5PVwiMzZcIiByPVwiNlwiIGZpbGw9XCIjRTJFOEYwXCIvPlxuICAgICAgICA8IS0tIERvbWVkIHBoaWxvc29waGVyIGhlYWQgLS0+XG4gICAgICAgIDxlbGxpcHNlIGN4PVwiNTBcIiBjeT1cIjM5XCIgcng9XCIxNlwiIHJ5PVwiMThcIiBmaWxsPVwiI0Y3RDNBRVwiIHN0cm9rZT1cIiM5MjQwMEVcIiBzdHJva2Utd2lkdGg9XCIxLjJcIi8+XG4gICAgICAgIDwhLS0gS25vd2luZyByYWlzZWQgYnJvdyArIGV5ZXMgLS0+XG4gICAgICAgIDxwYXRoIGQ9XCJNMzksMzQgUTQzLDMwIDQ3LDM0XCIgZmlsbD1cIm5vbmVcIiBzdHJva2U9XCIjNjQ3NDhCXCIgc3Ryb2tlLXdpZHRoPVwiMS44XCIgc3Ryb2tlLWxpbmVjYXA9XCJyb3VuZFwiLz5cbiAgICAgICAgPHBhdGggZD1cIk01MywzNSBRNTcsMzQgNjEsMzVcIiBmaWxsPVwibm9uZVwiIHN0cm9rZT1cIiM2NDc0OEJcIiBzdHJva2Utd2lkdGg9XCIxLjdcIiBzdHJva2UtbGluZWNhcD1cInJvdW5kXCIvPlxuICAgICAgICA8Y2lyY2xlIGN4PVwiNDMuNVwiIGN5PVwiMzlcIiByPVwiMi4yXCIgZmlsbD1cIiMxRTI5M0JcIi8+PGNpcmNsZSBjeD1cIjQ0LjNcIiBjeT1cIjM4LjJcIiByPVwiMC44XCIgZmlsbD1cIiNGRkZcIi8+XG4gICAgICAgIDxjaXJjbGUgY3g9XCI1Ni41XCIgY3k9XCIzOVwiIHI9XCIyLjJcIiBmaWxsPVwiIzFFMjkzQlwiLz48Y2lyY2xlIGN4PVwiNTcuM1wiIGN5PVwiMzguMlwiIHI9XCIwLjhcIiBmaWxsPVwiI0ZGRlwiLz5cbiAgICAgICAgPCEtLSBTbnViIG5vc2UgLS0+XG4gICAgICAgIDxlbGxpcHNlIGN4PVwiNTBcIiBjeT1cIjQzLjVcIiByeD1cIjNcIiByeT1cIjIuMlwiIGZpbGw9XCIjRThCODhBXCIvPlxuICAgICAgICA8IS0tIEZ1bGwgY3VybHkgd2hpdGUgYmVhcmQgLS0+XG4gICAgICAgIDxwYXRoIGQ9XCJNMzQsNDQgUTMzLDYzIDUwLDY3IFE2Nyw2MyA2Niw0NCBRNTgsNTAgNTAsNDkgUTQyLDUwIDM0LDQ0IFpcIiBmaWxsPVwiI0YxRjVGOVwiIHN0cm9rZT1cIiM5NEEzQjhcIiBzdHJva2Utd2lkdGg9XCIxLjFcIi8+XG4gICAgICAgIDxwYXRoIGQ9XCJNNDUsNTAgUTUwLDUzIDU1LDUwXCIgZmlsbD1cIm5vbmVcIiBzdHJva2U9XCIjNzgzNTBGXCIgc3Ryb2tlLXdpZHRoPVwiMS41XCIgc3Ryb2tlLWxpbmVjYXA9XCJyb3VuZFwiLz5cbiAgICAgIGA7XG4gICAgICBicmVhaztcblxuICAgIGNhc2UgJ2JlbGxfY3VydmVfc2lnbWEnOlxuICAgICAgLy8gR2F1c3M6IEljb25pYyB2ZWx2ZXQgc2t1bGxjYXAvYmVyZXQsIHNpbHZlciBzaWRlIGhhaXIsIHNoYXJwIGV5ZXMsIGdsb3dpbmcgYmx1ZSBiZWxsIGN1cnZlICYgU2lnbWFcbiAgICAgIGFydHdvcmsgPSBgXG4gICAgICAgIDwhLS0gTm9ybWFsIGRpc3RyaWJ1dGlvbiBjdXJ2ZSBiZWhpbmQgLS0+XG4gICAgICAgIDxwYXRoIGQ9XCJNOCw2NCBDMjQsNjQgMzIsMTYgNTAsMTYgQzY4LDE2IDc2LDY0IDkyLDY0XCIgZmlsbD1cIm5vbmVcIiBzdHJva2U9XCIjNjBBNUZBXCIgc3Ryb2tlLXdpZHRoPVwiMlwiIG9wYWNpdHk9XCIwLjY1XCIvPlxuICAgICAgICA8dGV4dCB4PVwiODBcIiB5PVwiMzBcIiB0ZXh0LWFuY2hvcj1cIm1pZGRsZVwiIGZpbGw9XCIjOTNDNUZEXCIgZm9udC1zaXplPVwiMTZcIiBmb250LXdlaWdodD1cImJvbGRcIiBmb250LWZhbWlseT1cInNlcmlmXCI+XHUwM0EzPC90ZXh0PlxuICAgICAgICA8IS0tIERhcmsgYWNhZGVtaWMgY29hdCAtLT5cbiAgICAgICAgPHBhdGggZD1cIk0xOCw4MiBRMjQsNjIgNTAsNjIgUTc2LDYyIDgyLDgyIFpcIiBmaWxsPVwiIzFFM0E4QVwiIHN0cm9rZT1cIiM5M0M1RkRcIiBzdHJva2Utd2lkdGg9XCIxLjRcIi8+XG4gICAgICAgIDxwb2x5Z29uIHBvaW50cz1cIjQ0LDYyIDUwLDc0IDU2LDYyXCIgZmlsbD1cIiNGOEZBRkNcIi8+XG4gICAgICAgIDwhLS0gU2lsdmVyIHNpZGUgaGFpciAtLT5cbiAgICAgICAgPGVsbGlwc2UgY3g9XCIzM1wiIGN5PVwiNDFcIiByeD1cIjUuNVwiIHJ5PVwiOVwiIGZpbGw9XCIjQ0JENUUxXCIvPlxuICAgICAgICA8ZWxsaXBzZSBjeD1cIjY3XCIgY3k9XCI0MVwiIHJ4PVwiNS41XCIgcnk9XCI5XCIgZmlsbD1cIiNDQkQ1RTFcIi8+XG4gICAgICAgIDwhLS0gSGVhZCAtLT5cbiAgICAgICAgPGVsbGlwc2UgY3g9XCI1MFwiIGN5PVwiNDJcIiByeD1cIjE1LjVcIiByeT1cIjE3XCIgZmlsbD1cIiNGREUwQjZcIiBzdHJva2U9XCIjOTI0MDBFXCIgc3Ryb2tlLXdpZHRoPVwiMS4yXCIvPlxuICAgICAgICA8IS0tIEdhdXNzJ3MgaWNvbmljIHZlbHZldCBiZXJldCAvIHNrdWxsY2FwIC0tPlxuICAgICAgICA8cGF0aCBkPVwiTTMxLDMzIFEzNCwxNiA1MCwxNiBRNjYsMTYgNjksMzMgUTUwLDI3IDMxLDMzIFpcIiBmaWxsPVwiIzFFMjkzQlwiIHN0cm9rZT1cIiM5M0M1RkRcIiBzdHJva2Utd2lkdGg9XCIxLjNcIi8+XG4gICAgICAgIDwhLS0gU2hhcnAgaW50ZWxsaWdlbnQgZXllcyAtLT5cbiAgICAgICAgPGNpcmNsZSBjeD1cIjQ0XCIgY3k9XCI0MVwiIHI9XCIyLjJcIiBmaWxsPVwiIzBGMTcyQVwiLz48Y2lyY2xlIGN4PVwiNDQuOFwiIGN5PVwiNDAuMlwiIHI9XCIwLjhcIiBmaWxsPVwiI0ZGRlwiLz5cbiAgICAgICAgPGNpcmNsZSBjeD1cIjU2XCIgY3k9XCI0MVwiIHI9XCIyLjJcIiBmaWxsPVwiIzBGMTcyQVwiLz48Y2lyY2xlIGN4PVwiNTYuOFwiIGN5PVwiNDAuMlwiIHI9XCIwLjhcIiBmaWxsPVwiI0ZGRlwiLz5cbiAgICAgICAgPHBhdGggZD1cIk00NCw1MCBRNTAsNTMgNTYsNTBcIiBmaWxsPVwibm9uZVwiIHN0cm9rZT1cIiM3ODM1MEZcIiBzdHJva2Utd2lkdGg9XCIxLjZcIiBzdHJva2UtbGluZWNhcD1cInJvdW5kXCIvPlxuICAgICAgYDtcbiAgICAgIGJyZWFrO1xuXG4gICAgY2FzZSAnbGF1cmVsX3dyZWF0aF9ib29rJzpcbiAgICAgIC8vIEFyaXN0b3RsZTogTm9ibGUgR3JlZWsgdGhpbmtlciB3ZWFyaW5nIGEgZ29sZGVuIGxhdXJlbCB3cmVhdGgsIHdoaXRlIHRvZ2EgJiBvcGVuIGdvbGRlbiBjb2RleFxuICAgICAgYXJ0d29yayA9IGBcbiAgICAgICAgPCEtLSBDbGFzc2ljIHRvZ2EgLS0+XG4gICAgICAgIDxwYXRoIGQ9XCJNMTgsODIgUTI0LDYyIDUwLDYyIFE3Niw2MiA4Miw4MiBaXCIgZmlsbD1cIiMzMzQxNTVcIiBzdHJva2U9XCIjRkRFNjhBXCIgc3Ryb2tlLXdpZHRoPVwiMS40XCIvPlxuICAgICAgICA8cGF0aCBkPVwiTTMyLDYzIEw1MCw3OCBMNjgsNjMgTDY0LDgyIEwzNiw4MiBaXCIgZmlsbD1cIiNGOEZBRkNcIi8+XG4gICAgICAgIDwhLS0gRGFyayBjdXJseSBoYWlyIC0tPlxuICAgICAgICA8Y2lyY2xlIGN4PVwiMzRcIiBjeT1cIjM0XCIgcj1cIjdcIiBmaWxsPVwiIzU3NTM0RVwiLz5cbiAgICAgICAgPGNpcmNsZSBjeD1cIjY2XCIgY3k9XCIzNFwiIHI9XCI3XCIgZmlsbD1cIiM1NzUzNEVcIi8+XG4gICAgICAgIDxjaXJjbGUgY3g9XCI1MFwiIGN5PVwiMjNcIiByPVwiMTBcIiBmaWxsPVwiIzU3NTM0RVwiLz5cbiAgICAgICAgPCEtLSBIZWFkIC0tPlxuICAgICAgICA8ZWxsaXBzZSBjeD1cIjUwXCIgY3k9XCI0MVwiIHJ4PVwiMTUuNVwiIHJ5PVwiMTdcIiBmaWxsPVwiI0Y3RDNBRVwiIHN0cm9rZT1cIiM5MjQwMEVcIiBzdHJva2Utd2lkdGg9XCIxLjJcIi8+XG4gICAgICAgIDwhLS0gR29sZGVuIExhdXJlbCBXcmVhdGggLS0+XG4gICAgICAgIDxwYXRoIGQ9XCJNMzEsMzIgUTUwLDIyIDY5LDMyXCIgZmlsbD1cIm5vbmVcIiBzdHJva2U9XCIjRjU5RTBCXCIgc3Ryb2tlLXdpZHRoPVwiMi4yXCIvPlxuICAgICAgICA8ZWxsaXBzZSBjeD1cIjM0XCIgY3k9XCIyOVwiIHJ4PVwiNFwiIHJ5PVwiMlwiIHRyYW5zZm9ybT1cInJvdGF0ZSgtMjUgMzQgMjkpXCIgZmlsbD1cIiNGREUwNDdcIi8+XG4gICAgICAgIDxlbGxpcHNlIGN4PVwiNDJcIiBjeT1cIjI1XCIgcng9XCI0XCIgcnk9XCIyXCIgdHJhbnNmb3JtPVwicm90YXRlKC0xMCA0MiAyNSlcIiBmaWxsPVwiI0ZERTA0N1wiLz5cbiAgICAgICAgPGVsbGlwc2UgY3g9XCI1OFwiIGN5PVwiMjVcIiByeD1cIjRcIiByeT1cIjJcIiB0cmFuc2Zvcm09XCJyb3RhdGUoMTAgNTggMjUpXCIgZmlsbD1cIiNGREUwNDdcIi8+XG4gICAgICAgIDxlbGxpcHNlIGN4PVwiNjZcIiBjeT1cIjI5XCIgcng9XCI0XCIgcnk9XCIyXCIgdHJhbnNmb3JtPVwicm90YXRlKDI1IDY2IDI5KVwiIGZpbGw9XCIjRkRFMDQ3XCIvPlxuICAgICAgICA8IS0tIENhbG0gd2lzZSBnYXplIC0tPlxuICAgICAgICA8Y2lyY2xlIGN4PVwiNDRcIiBjeT1cIjQwXCIgcj1cIjIuMlwiIGZpbGw9XCIjMUMxOTE3XCIvPjxjaXJjbGUgY3g9XCI0NC44XCIgY3k9XCIzOS4yXCIgcj1cIjAuOFwiIGZpbGw9XCIjRkZGXCIvPlxuICAgICAgICA8Y2lyY2xlIGN4PVwiNTZcIiBjeT1cIjQwXCIgcj1cIjIuMlwiIGZpbGw9XCIjMUMxOTE3XCIvPjxjaXJjbGUgY3g9XCI1Ni44XCIgY3k9XCIzOS4yXCIgcj1cIjAuOFwiIGZpbGw9XCIjRkZGXCIvPlxuICAgICAgICA8IS0tIE5lYXQgdHJpbW1lZCBiZWFyZCAtLT5cbiAgICAgICAgPHBhdGggZD1cIk0zNiw0NiBRMzgsNjEgNTAsNjIgUTYyLDYxIDY0LDQ2IFE1Nyw1MSA1MCw1MSBRNDMsNTEgMzYsNDYgWlwiIGZpbGw9XCIjNTc1MzRFXCIvPlxuICAgICAgICA8cGF0aCBkPVwiTTQ1LDUxIFE1MCw1NCA1NSw1MVwiIGZpbGw9XCJub25lXCIgc3Ryb2tlPVwiI0Y3RDNBRVwiIHN0cm9rZS13aWR0aD1cIjEuM1wiIHN0cm9rZS1saW5lY2FwPVwicm91bmRcIi8+XG4gICAgICAgIDwhLS0gT3BlbiBnb2xkZW4gYm9vayBiYWRnZSBib3R0b20tcmlnaHQgLS0+XG4gICAgICAgIDxwYXRoIGQ9XCJNNjgsNjIgUTc1LDU5IDgwLDYzIFE4NSw1OSA5Miw2MiBMOTIsNzYgUTg1LDczIDgwLDc3IFE3NSw3MyA2OCw3NiBaXCIgZmlsbD1cIiNGRUYzQzdcIiBzdHJva2U9XCIjRDk3NzA2XCIgc3Ryb2tlLXdpZHRoPVwiMS4yXCIvPlxuICAgICAgYDtcbiAgICAgIGJyZWFrO1xuXG4gICAgY2FzZSAncmVsYXRpdml0eV9vcmJpdF9jbG9jayc6XG4gICAgICAvLyBFaW5zdGVpbjogV2lsZCBmbHVmZnkgd2hpdGUgaGFpciwgYnVzaHkgbXVzdGFjaGUsIHR3aW5rbGluZyBwbGF5ZnVsIGV5ZXMsIHNwYWNldGltZSBvcmJpdCAmIEU9bWNcdTAwQjJcbiAgICAgIGFydHdvcmsgPSBgXG4gICAgICAgIDwhLS0gU3BhY2V0aW1lIG9yYml0IHJpbmdzIC0tPlxuICAgICAgICA8ZWxsaXBzZSBjeD1cIjUwXCIgY3k9XCI0NFwiIHJ4PVwiNDBcIiByeT1cIjEzXCIgdHJhbnNmb3JtPVwicm90YXRlKC0xOCA1MCA0NClcIiBmaWxsPVwibm9uZVwiIHN0cm9rZT1cIiNDMDg0RkNcIiBzdHJva2Utd2lkdGg9XCIxLjNcIiBvcGFjaXR5PVwiMC43XCIvPlxuICAgICAgICA8dGV4dCB4PVwiODBcIiB5PVwiMjFcIiB0ZXh0LWFuY2hvcj1cIm1pZGRsZVwiIGZpbGw9XCIjRkRFNjhBXCIgZm9udC1zaXplPVwiOS41XCIgZm9udC13ZWlnaHQ9XCJib2xkXCIgZm9udC1mYW1pbHk9XCJzZXJpZlwiPkU9bWNcdTAwQjI8L3RleHQ+XG4gICAgICAgIDwhLS0gRGFyayBzd2VhdGVyIC0tPlxuICAgICAgICA8cGF0aCBkPVwiTTE4LDgyIFEyNCw2MiA1MCw2MiBRNzYsNjIgODIsODIgWlwiIGZpbGw9XCIjM0IwNzY0XCIgc3Ryb2tlPVwiI0MwODRGQ1wiIHN0cm9rZS13aWR0aD1cIjEuNFwiLz5cbiAgICAgICAgPCEtLSBJY29uaWMgd2lsZCBmbHVmZnkgd2hpdGUgaGFpciBjbG91ZHMgLS0+XG4gICAgICAgIDxjaXJjbGUgY3g9XCIyN1wiIGN5PVwiMzhcIiByPVwiMTBcIiBmaWxsPVwiI0YxRjVGOVwiLz5cbiAgICAgICAgPGNpcmNsZSBjeD1cIjczXCIgY3k9XCIzOFwiIHI9XCIxMFwiIGZpbGw9XCIjRjFGNUY5XCIvPlxuICAgICAgICA8Y2lyY2xlIGN4PVwiMzFcIiBjeT1cIjI0XCIgcj1cIjkuNVwiIGZpbGw9XCIjRjhGQUZDXCIvPlxuICAgICAgICA8Y2lyY2xlIGN4PVwiNjlcIiBjeT1cIjI0XCIgcj1cIjkuNVwiIGZpbGw9XCIjRjhGQUZDXCIvPlxuICAgICAgICA8Y2lyY2xlIGN4PVwiNDNcIiBjeT1cIjE4XCIgcj1cIjlcIiBmaWxsPVwiI0ZGRkZGRlwiLz5cbiAgICAgICAgPGNpcmNsZSBjeD1cIjU3XCIgY3k9XCIxOFwiIHI9XCI5XCIgZmlsbD1cIiNGRkZGRkZcIi8+XG4gICAgICAgIDxjaXJjbGUgY3g9XCIyNVwiIGN5PVwiNDhcIiByPVwiN1wiIGZpbGw9XCIjRTJFOEYwXCIvPlxuICAgICAgICA8Y2lyY2xlIGN4PVwiNzVcIiBjeT1cIjQ4XCIgcj1cIjdcIiBmaWxsPVwiI0UyRThGMFwiLz5cbiAgICAgICAgPCEtLSBGYWNlIC0tPlxuICAgICAgICA8ZWxsaXBzZSBjeD1cIjUwXCIgY3k9XCI0M1wiIHJ4PVwiMTUuNVwiIHJ5PVwiMTdcIiBmaWxsPVwiI0ZERTBCNlwiIHN0cm9rZT1cIiM5MjQwMEVcIiBzdHJva2Utd2lkdGg9XCIxLjJcIi8+XG4gICAgICAgIDwhLS0gRm9yZWhlYWQgd3JpbmtsZSAmIHR3aW5rbGluZyBleWVzIC0tPlxuICAgICAgICA8cGF0aCBkPVwiTTQzLDMyIFE1MCwzMCA1NywzMlwiIGZpbGw9XCJub25lXCIgc3Ryb2tlPVwiI0Q5NzcwNlwiIHN0cm9rZS13aWR0aD1cIjAuOVwiIG9wYWNpdHk9XCIwLjZcIi8+XG4gICAgICAgIDxjaXJjbGUgY3g9XCI0My41XCIgY3k9XCI0MVwiIHI9XCIyLjVcIiBmaWxsPVwiIzFFMUI0QlwiLz48Y2lyY2xlIGN4PVwiNDQuNVwiIGN5PVwiNDBcIiByPVwiMVwiIGZpbGw9XCIjRkZGXCIvPlxuICAgICAgICA8Y2lyY2xlIGN4PVwiNTYuNVwiIGN5PVwiNDFcIiByPVwiMi41XCIgZmlsbD1cIiMxRTFCNEJcIi8+PGNpcmNsZSBjeD1cIjU3LjVcIiBjeT1cIjQwXCIgcj1cIjFcIiBmaWxsPVwiI0ZGRlwiLz5cbiAgICAgICAgPCEtLSBCdXNoeSB3aGl0ZSBtdXN0YWNoZSAmIGNoZWVreSBncmluIC0tPlxuICAgICAgICA8cGF0aCBkPVwiTTM2LDUwIFE0Myw0NSA1MCw0OSBRNTcsNDUgNjQsNTAgUTU4LDU2IDUwLDUzIFE0Miw1NiAzNiw1MCBaXCIgZmlsbD1cIiNGOEZBRkNcIiBzdHJva2U9XCIjQ0JENUUxXCIgc3Ryb2tlLXdpZHRoPVwiMC45XCIvPlxuICAgICAgICA8cGF0aCBkPVwiTTQ2LDU0IFE1MCw1OCA1NCw1NFwiIGZpbGw9XCIjRkI3MTg1XCIgc3Ryb2tlPVwiIzlGMTIzOVwiIHN0cm9rZS13aWR0aD1cIjAuOFwiLz5cbiAgICAgIGA7XG4gICAgICBicmVhaztcblxuICAgIGNhc2UgJ2V2b2x1dGlvbl90cmVlX2ZpbmNoJzpcbiAgICAgIC8vIERhcndpbjogVmVuZXJhYmxlIG5hdHVyYWxpc3Qgd2l0aCBsb25nIGZsb3dpbmcgd2hpdGUgYmVhcmQsIGRvbWVkIGZvcmVoZWFkLCB0aGljayBicm93cyAmIEdhbGFwYWdvcyBmaW5jaFxuICAgICAgYXJ0d29yayA9IGBcbiAgICAgICAgPCEtLSBWaWN0b3JpYW4gY29hdCAtLT5cbiAgICAgICAgPHBhdGggZD1cIk0xOCw4MiBRMjQsNjIgNTAsNjIgUTc2LDYyIDgyLDgyIFpcIiBmaWxsPVwiIzQ1MUEwM1wiIHN0cm9rZT1cIiNGQkJGMjRcIiBzdHJva2Utd2lkdGg9XCIxLjRcIi8+XG4gICAgICAgIDwhLS0gU2lkZSB0dWZ0cyBvZiB3aGl0ZSBoYWlyIC0tPlxuICAgICAgICA8Y2lyY2xlIGN4PVwiMzJcIiBjeT1cIjM2XCIgcj1cIjdcIiBmaWxsPVwiI0UyRThGMFwiLz5cbiAgICAgICAgPGNpcmNsZSBjeD1cIjY4XCIgY3k9XCIzNlwiIHI9XCI3XCIgZmlsbD1cIiNFMkU4RjBcIi8+XG4gICAgICAgIDwhLS0gRG9tZWQgbmF0dXJhbGlzdCBoZWFkIC0tPlxuICAgICAgICA8ZWxsaXBzZSBjeD1cIjUwXCIgY3k9XCIzN1wiIHJ4PVwiMTZcIiByeT1cIjE3LjVcIiBmaWxsPVwiI0Y3RDNBRVwiIHN0cm9rZT1cIiM5MjQwMEVcIiBzdHJva2Utd2lkdGg9XCIxLjJcIi8+XG4gICAgICAgIDwhLS0gVGhpY2sgZXhwcmVzc2l2ZSBleWVicm93cyAmIGdlbnRsZSBleWVzIC0tPlxuICAgICAgICA8cGF0aCBkPVwiTTM4LDM0IFE0MywzMSA0OCwzNFwiIGZpbGw9XCJub25lXCIgc3Ryb2tlPVwiI0NCRDVFMVwiIHN0cm9rZS13aWR0aD1cIjIuNlwiIHN0cm9rZS1saW5lY2FwPVwicm91bmRcIi8+XG4gICAgICAgIDxwYXRoIGQ9XCJNNTIsMzQgUTU3LDMxIDYyLDM0XCIgZmlsbD1cIm5vbmVcIiBzdHJva2U9XCIjQ0JENUUxXCIgc3Ryb2tlLXdpZHRoPVwiMi42XCIgc3Ryb2tlLWxpbmVjYXA9XCJyb3VuZFwiLz5cbiAgICAgICAgPGNpcmNsZSBjeD1cIjQzLjVcIiBjeT1cIjM4LjVcIiByPVwiMi4yXCIgZmlsbD1cIiMxQzE5MTdcIi8+PGNpcmNsZSBjeD1cIjQ0LjNcIiBjeT1cIjM3LjdcIiByPVwiMC44XCIgZmlsbD1cIiNGRkZcIi8+XG4gICAgICAgIDxjaXJjbGUgY3g9XCI1Ni41XCIgY3k9XCIzOC41XCIgcj1cIjIuMlwiIGZpbGw9XCIjMUMxOTE3XCIvPjxjaXJjbGUgY3g9XCI1Ny4zXCIgY3k9XCIzNy43XCIgcj1cIjAuOFwiIGZpbGw9XCIjRkZGXCIvPlxuICAgICAgICA8IS0tIExvbmcgZmxvd2luZyB3aGl0ZSBiZWFyZCAtLT5cbiAgICAgICAgPHBhdGggZD1cIk0zMyw0MyBRMzEsNzMgNTAsNzkgUTY5LDczIDY3LDQzIFE1OCw1MCA1MCw0OSBRNDIsNTAgMzMsNDMgWlwiIGZpbGw9XCIjRjhGQUZDXCIgc3Ryb2tlPVwiI0NCRDVFMVwiIHN0cm9rZS13aWR0aD1cIjEuMlwiLz5cbiAgICAgICAgPHBhdGggZD1cIk00NCw1MCBRNTAsNTMgNTYsNTBcIiBmaWxsPVwibm9uZVwiIHN0cm9rZT1cIiM3ODM1MEZcIiBzdHJva2Utd2lkdGg9XCIxLjRcIiBzdHJva2UtbGluZWNhcD1cInJvdW5kXCIvPlxuICAgICAgICA8IS0tIEN1dGUgR2FsYXBhZ29zIGZpbmNoIHBlcmNoZWQgb24gcmlnaHQgc2hvdWxkZXIgLS0+XG4gICAgICAgIDxlbGxpcHNlIGN4PVwiNzlcIiBjeT1cIjU2XCIgcng9XCI4XCIgcnk9XCI2XCIgZmlsbD1cIiNGNTlFMEJcIiBzdHJva2U9XCIjNzgzNTBGXCIgc3Ryb2tlLXdpZHRoPVwiMS4xXCIvPlxuICAgICAgICA8cG9seWdvbiBwb2ludHM9XCI4Niw1NSA5Myw1NCA4Nyw1OVwiIGZpbGw9XCIjRUE1ODBDXCIvPlxuICAgICAgICA8Y2lyY2xlIGN4PVwiODJcIiBjeT1cIjU0XCIgcj1cIjEuM1wiIGZpbGw9XCIjMUMxOTE3XCIvPlxuICAgICAgICA8cGF0aCBkPVwiTTc0LDU4IFE3Nyw2MiA4MSw1OVwiIGZpbGw9XCJub25lXCIgc3Ryb2tlPVwiI0ZFRjNDN1wiIHN0cm9rZS13aWR0aD1cIjEuMlwiLz5cbiAgICAgIGA7XG4gICAgICBicmVhaztcblxuICAgIGRlZmF1bHQ6XG4gICAgICBhcnR3b3JrID0gYFxuICAgICAgICA8Y2lyY2xlIGN4PVwiNTBcIiBjeT1cIjQyXCIgcj1cIjIwXCIgZmlsbD1cIiR7Z2xvd31cIiBmaWxsLW9wYWNpdHk9XCIwLjNcIiBzdHJva2U9XCIke2FjY2VudH1cIiBzdHJva2Utd2lkdGg9XCIyXCIvPlxuICAgICAgICA8dGV4dCB4PVwiNTBcIiB5PVwiNDlcIiB0ZXh0LWFuY2hvcj1cIm1pZGRsZVwiIGZpbGw9XCIke2FjY2VudH1cIiBmb250LXNpemU9XCIyMFwiIGZvbnQtZmFtaWx5PVwic2VyaWZcIj5cdTI2MDU8L3RleHQ+XG4gICAgICBgO1xuICB9XG5cbiAgcmV0dXJuIGBcbiAgICA8c3ZnIHZpZXdCb3g9XCIwIDAgMTAwIDg0XCIgY2xhc3M9XCJ0YXJvdC1zdmdcIiBhcmlhLWhpZGRlbj1cInRydWVcIj5cbiAgICAgIDxkZWZzPlxuICAgICAgICA8bGluZWFyR3JhZGllbnQgaWQ9XCJiZy0ke3VpZH1cIiB4MT1cIjBcIiB5MT1cIjBcIiB4Mj1cIjBcIiB5Mj1cIjFcIj5cbiAgICAgICAgICA8c3RvcCBvZmZzZXQ9XCIwJVwiIHN0b3AtY29sb3I9XCIke2JnVG9wfVwiLz5cbiAgICAgICAgICA8c3RvcCBvZmZzZXQ9XCIxMDAlXCIgc3RvcC1jb2xvcj1cIiR7YmdCb3R9XCIvPlxuICAgICAgICA8L2xpbmVhckdyYWRpZW50PlxuICAgICAgPC9kZWZzPlxuICAgICAgPHJlY3QgeD1cIjFcIiB5PVwiMVwiIHdpZHRoPVwiOThcIiBoZWlnaHQ9XCI4MlwiIHJ4PVwiOFwiIGZpbGw9XCJ1cmwoI2JnLSR7dWlkfSlcIiBzdHJva2U9XCIke2FjY2VudH1cIiBzdHJva2Utd2lkdGg9XCIxLjNcIiBvcGFjaXR5PVwiMC45NlwiLz5cbiAgICAgICR7YXJ0d29ya31cbiAgICA8L3N2Zz5cbiAgYDtcbn1cblxuLyoqXG4gKiBDaGFyaXNtYXRpYyBUYXZlcm4gTWFuYWdlciBwb3J0cmFpdCAobW9ub2NsZSwgc2Nob2xhciB2ZXN0LCBib3cgdGllLCBleHByZXNzaXZlIGV5ZXMgJiBzbWlsZSlcbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlbmRlclRhdmVybk1hbmFnZXJTdmcobW9vZDogTWFuYWdlck1vb2QpOiBzdHJpbmcge1xuICBjb25zdCBtb3V0aCA9XG4gICAgbW9vZCA9PT0gJ2FtYXplZCdcbiAgICAgID8gJzxlbGxpcHNlIGN4PVwiNTBcIiBjeT1cIjY0XCIgcng9XCI1LjVcIiByeT1cIjYuNVwiIGZpbGw9XCIjN0MyRDEyXCIgc3Ryb2tlPVwiI0ZERTY4QVwiIHN0cm9rZS13aWR0aD1cIjEuMlwiLz4nXG4gICAgICA6IG1vb2QgPT09ICdzbWlyaydcbiAgICAgICAgPyAnPHBhdGggZD1cIk00MSw2MyBRNTEsNjkgNjEsNjBcIiBmaWxsPVwibm9uZVwiIHN0cm9rZT1cIiM0NTFBMDNcIiBzdHJva2Utd2lkdGg9XCIyLjRcIiBzdHJva2UtbGluZWNhcD1cInJvdW5kXCIvPidcbiAgICAgICAgOiBtb29kID09PSAnd2luaydcbiAgICAgICAgICA/ICc8cGF0aCBkPVwiTTQwLDYyIFE1MCw3MCA2MCw2MlwiIGZpbGw9XCJub25lXCIgc3Ryb2tlPVwiIzQ1MUEwM1wiIHN0cm9rZS13aWR0aD1cIjIuNFwiIHN0cm9rZS1saW5lY2FwPVwicm91bmRcIi8+J1xuICAgICAgICAgIDogJzxwYXRoIGQ9XCJNNDIsNjMgUTUwLDY4IDU4LDYzXCIgZmlsbD1cIm5vbmVcIiBzdHJva2U9XCIjNDUxQTAzXCIgc3Ryb2tlLXdpZHRoPVwiMi4yXCIgc3Ryb2tlLWxpbmVjYXA9XCJyb3VuZFwiLz4nO1xuXG4gIGNvbnN0IGxlZnRFeWUgPVxuICAgIG1vb2QgPT09ICd3aW5rJ1xuICAgICAgPyAnPHBhdGggZD1cIk0zNSw0NiBRNDAsNDIgNDUsNDZcIiBmaWxsPVwibm9uZVwiIHN0cm9rZT1cIiMxQzE5MTdcIiBzdHJva2Utd2lkdGg9XCIyLjNcIiBzdHJva2UtbGluZWNhcD1cInJvdW5kXCIvPidcbiAgICAgIDogJzxjaXJjbGUgY3g9XCI0MFwiIGN5PVwiNDZcIiByPVwiM1wiIGZpbGw9XCIjMUMxOTE3XCIvPjxjaXJjbGUgY3g9XCI0MVwiIGN5PVwiNDVcIiByPVwiMVwiIGZpbGw9XCIjRkZGXCIvPic7XG5cbiAgY29uc3QgcmlnaHRFeWUgPVxuICAgIG1vb2QgPT09ICdhbWF6ZWQnXG4gICAgICA/ICc8Y2lyY2xlIGN4PVwiNjBcIiBjeT1cIjQ2XCIgcj1cIjRcIiBmaWxsPVwiIzFDMTkxN1wiLz48Y2lyY2xlIGN4PVwiNjEuMlwiIGN5PVwiNDQuNVwiIHI9XCIxLjRcIiBmaWxsPVwiI0ZGRlwiLz4nXG4gICAgICA6ICc8Y2lyY2xlIGN4PVwiNjBcIiBjeT1cIjQ2XCIgcj1cIjNcIiBmaWxsPVwiIzFDMTkxN1wiLz48Y2lyY2xlIGN4PVwiNjFcIiBjeT1cIjQ1XCIgcj1cIjFcIiBmaWxsPVwiI0ZGRlwiLz4nO1xuXG4gIHJldHVybiBgXG4gICAgPHN2ZyB2aWV3Qm94PVwiMCAwIDEwMCAxMDBcIiBjbGFzcz1cIm1hbmFnZXItc3ZnXCIgYXJpYS1oaWRkZW49XCJ0cnVlXCI+XG4gICAgICA8ZGVmcz5cbiAgICAgICAgPHJhZGlhbEdyYWRpZW50IGlkPVwibWdyLWJnXCIgY3g9XCI1MCVcIiBjeT1cIjQwJVwiIHI9XCI1NSVcIj5cbiAgICAgICAgICA8c3RvcCBvZmZzZXQ9XCIwJVwiIHN0b3AtY29sb3I9XCIjM0YyRTFBXCIvPlxuICAgICAgICAgIDxzdG9wIG9mZnNldD1cIjEwMCVcIiBzdG9wLWNvbG9yPVwiIzE3MTIwQ1wiLz5cbiAgICAgICAgPC9yYWRpYWxHcmFkaWVudD5cbiAgICAgIDwvZGVmcz5cbiAgICAgIDxjaXJjbGUgY3g9XCI1MFwiIGN5PVwiNTBcIiByPVwiNDdcIiBmaWxsPVwidXJsKCNtZ3ItYmcpXCIgc3Ryb2tlPVwiI0Q0QUYzN1wiIHN0cm9rZS13aWR0aD1cIjNcIi8+XG4gICAgICA8Y2lyY2xlIGN4PVwiNTBcIiBjeT1cIjUwXCIgcj1cIjQyXCIgZmlsbD1cIm5vbmVcIiBzdHJva2U9XCIjRkRFNjhBXCIgc3Ryb2tlLXdpZHRoPVwiMC45XCIgc3Ryb2tlLWRhc2hhcnJheT1cIjMgM1wiIG9wYWNpdHk9XCIwLjZcIi8+XG4gICAgICA8cGF0aCBkPVwiTTE4LDkyIFEyNCw3NCA1MCw3NCBRNzYsNzQgODIsOTIgWlwiIGZpbGw9XCIjMUUyOTNCXCIgc3Ryb2tlPVwiI0Q0QUYzN1wiIHN0cm9rZS13aWR0aD1cIjEuNVwiLz5cbiAgICAgIDxwb2x5Z29uIHBvaW50cz1cIjQ0LDc0IDUwLDg2IDU2LDc0XCIgZmlsbD1cIiNGOEZBRkNcIi8+XG4gICAgICA8cG9seWdvbiBwb2ludHM9XCI0Miw3NiA1MCw4MCA0Miw4NFwiIGZpbGw9XCIjQjkxQzFDXCIvPlxuICAgICAgPHBvbHlnb24gcG9pbnRzPVwiNTgsNzYgNTAsODAgNTgsODRcIiBmaWxsPVwiI0I5MUMxQ1wiLz5cbiAgICAgIDxjaXJjbGUgY3g9XCI1MFwiIGN5PVwiODBcIiByPVwiMi4yXCIgZmlsbD1cIiNGREU2OEFcIi8+XG4gICAgICA8ZWxsaXBzZSBjeD1cIjUwXCIgY3k9XCI0OVwiIHJ4PVwiMjFcIiByeT1cIjIzXCIgZmlsbD1cIiNGREUwQjZcIiBzdHJva2U9XCIjOTI0MDBFXCIgc3Ryb2tlLXdpZHRoPVwiMS41XCIvPlxuICAgICAgPHBhdGggZD1cIk0yOCw0NCBRMjgsMjIgNTAsMjIgUTcyLDIyIDcyLDQ0IFE2NCwzNCA1MCwzNCBRMzYsMzQgMjgsNDQgWlwiIGZpbGw9XCIjNDQ0MDNDXCIvPlxuICAgICAgPHBhdGggZD1cIk0yNCwzMyBRNTAsMTUgNzYsMzMgTDcyLDM3IFE1MCwyNSAyOCwzNyBaXCIgZmlsbD1cIiM3ODM1MEZcIiBzdHJva2U9XCIjRDRBRjM3XCIgc3Ryb2tlLXdpZHRoPVwiMS40XCIvPlxuICAgICAgJHtsZWZ0RXllfVxuICAgICAgJHtyaWdodEV5ZX1cbiAgICAgIDxjaXJjbGUgY3g9XCI2MFwiIGN5PVwiNDZcIiByPVwiOC41XCIgZmlsbD1cIiMzOEJERjhcIiBmaWxsLW9wYWNpdHk9XCIwLjE2XCIgc3Ryb2tlPVwiI0ZCQkYyNFwiIHN0cm9rZS13aWR0aD1cIjJcIi8+XG4gICAgICA8cGF0aCBkPVwiTTY4LDUwIFE3Myw2NCA3MCw3OFwiIGZpbGw9XCJub25lXCIgc3Ryb2tlPVwiI0ZCQkYyNFwiIHN0cm9rZS13aWR0aD1cIjEuMlwiIHN0cm9rZS1kYXNoYXJyYXk9XCIyIDEuNVwiLz5cbiAgICAgIDxwYXRoIGQ9XCJNMzgsNTcgUTQ0LDUzIDUwLDU2IFE1Niw1MyA2Miw1NyBRNTYsNjAgNTAsNTggUTQ0LDYwIDM4LDU3IFpcIiBmaWxsPVwiIzU3NTM0RVwiLz5cbiAgICAgICR7bW91dGh9XG4gICAgPC9zdmc+XG4gIGA7XG59XG5cbi8qKlxuICogR2VuZXJhdGVzIHZpbnRhZ2UgYWNhZGVtaWMgbWVkYWxsaW9uIFNWRyBwb3J0cmFpdHMgZm9yIHRoZSA1IFN0YXJ0aW5nIE1lbnRvcnMuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZW5kZXJNZW50b3JTdmcobWVudG9ySWQ6IE1lbnRvcklkKTogc3RyaW5nIHtcbiAgbGV0IHJpbmdDb2xvciA9ICcjRjU5RTBCJztcbiAgbGV0IGJnVG9wID0gJyMzQjI4MTQnO1xuICBsZXQgYmdCb3QgPSAnIzE1MEYwOSc7XG4gIGxldCBhcnR3b3JrID0gJyc7XG5cbiAgc3dpdGNoIChtZW50b3JJZCkge1xuICAgIGNhc2UgJ2FyY2hpbWVkZXMnOlxuICAgICAgcmluZ0NvbG9yID0gJyNGNTlFMEInO1xuICAgICAgYmdUb3AgPSAnIzQyMkIwRCc7XG4gICAgICBiZ0JvdCA9ICcjMTgxMDA2JztcbiAgICAgIGFydHdvcmsgPSBgXG4gICAgICAgIDwhLS0gR29sZGVuIGxldmVyICYgc3BpcmFsIGJlaGluZCAtLT5cbiAgICAgICAgPGxpbmUgeDE9XCIxNlwiIHkxPVwiMzBcIiB4Mj1cIjg0XCIgeTI9XCIyMFwiIHN0cm9rZT1cIiNGREU2OEFcIiBzdHJva2Utd2lkdGg9XCIxLjZcIiBvcGFjaXR5PVwiMC41NVwiLz5cbiAgICAgICAgPHBvbHlnb24gcG9pbnRzPVwiNTAsMjYgNDQsMzUgNTYsMzVcIiBmaWxsPVwiI0Y1OUUwQlwiIG9wYWNpdHk9XCIwLjZcIi8+XG4gICAgICAgIDwhLS0gVG9nYSAtLT5cbiAgICAgICAgPHBhdGggZD1cIk0xOCw5MCBRMjQsNjggNTAsNjggUTc2LDY4IDgyLDkwIFpcIiBmaWxsPVwiIzkyNDAwRVwiIHN0cm9rZT1cIiNGREU2OEFcIiBzdHJva2Utd2lkdGg9XCIxLjVcIi8+XG4gICAgICAgIDxwYXRoIGQ9XCJNMzIsNjkgUTUwLDgwIDY4LDY5IEw2Miw5MCBMMzgsOTAgWlwiIGZpbGw9XCIjRkVGM0M3XCIgb3BhY2l0eT1cIjAuOVwiLz5cbiAgICAgICAgPCEtLSBXaWxkIHNpbHZlci13aGl0ZSBoYWlyICYgbGF1cmVsIC0tPlxuICAgICAgICA8Y2lyY2xlIGN4PVwiMzFcIiBjeT1cIjQyXCIgcj1cIjhcIiBmaWxsPVwiI0UyRThGMFwiLz5cbiAgICAgICAgPGNpcmNsZSBjeD1cIjY5XCIgY3k9XCI0MlwiIHI9XCI4XCIgZmlsbD1cIiNFMkU4RjBcIi8+XG4gICAgICAgIDxjaXJjbGUgY3g9XCIzNlwiIGN5PVwiMjlcIiByPVwiN1wiIGZpbGw9XCIjRjFGNUY5XCIvPlxuICAgICAgICA8Y2lyY2xlIGN4PVwiNjRcIiBjeT1cIjI5XCIgcj1cIjdcIiBmaWxsPVwiI0YxRjVGOVwiLz5cbiAgICAgICAgPCEtLSBIZWFkIC0tPlxuICAgICAgICA8ZWxsaXBzZSBjeD1cIjUwXCIgY3k9XCI0NlwiIHJ4PVwiMTdcIiByeT1cIjE5XCIgZmlsbD1cIiNGN0QzQUVcIiBzdHJva2U9XCIjOTI0MDBFXCIgc3Ryb2tlLXdpZHRoPVwiMS4zXCIvPlxuICAgICAgICA8IS0tIEV4Y2l0ZWQgZXVyZWthIGV5ZXMgLS0+XG4gICAgICAgIDxjaXJjbGUgY3g9XCI0My41XCIgY3k9XCI0NFwiIHI9XCIyLjVcIiBmaWxsPVwiIzFDMTkxN1wiLz48Y2lyY2xlIGN4PVwiNDQuNFwiIGN5PVwiNDMuMVwiIHI9XCIwLjlcIiBmaWxsPVwiI0ZGRlwiLz5cbiAgICAgICAgPGNpcmNsZSBjeD1cIjU2LjVcIiBjeT1cIjQ0XCIgcj1cIjIuNVwiIGZpbGw9XCIjMUMxOTE3XCIvPjxjaXJjbGUgY3g9XCI1Ny40XCIgY3k9XCI0My4xXCIgcj1cIjAuOVwiIGZpbGw9XCIjRkZGXCIvPlxuICAgICAgICA8IS0tIEZ1bGwgc2lsdmVyIGJlYXJkICYgaGFwcHkgZ3JpbiAtLT5cbiAgICAgICAgPHBhdGggZD1cIk0zMyw0OSBRMzMsNzAgNTAsNzQgUTY3LDcwIDY3LDQ5IFE1OSw1NiA1MCw1NSBRNDEsNTYgMzMsNDkgWlwiIGZpbGw9XCIjRTJFOEYwXCIgc3Ryb2tlPVwiIzk0QTNCOFwiIHN0cm9rZS13aWR0aD1cIjEuMVwiLz5cbiAgICAgICAgPHBhdGggZD1cIk00NCw1NSBRNTAsNjAgNTYsNTVcIiBmaWxsPVwibm9uZVwiIHN0cm9rZT1cIiM3ODM1MEZcIiBzdHJva2Utd2lkdGg9XCIxLjdcIiBzdHJva2UtbGluZWNhcD1cInJvdW5kXCIvPlxuICAgICAgICA8IS0tIEdvbGRlbiBjcm93biAvIEV1cmVrYSBzcGFyayBvbiByaWdodCAtLT5cbiAgICAgICAgPHBvbHlnb24gcG9pbnRzPVwiNzMsNjMgNzUsNTQgNzksNTkgODMsNTIgODYsNjNcIiBmaWxsPVwiI0ZCQkYyNFwiIHN0cm9rZT1cIiNGRUYwOEFcIiBzdHJva2Utd2lkdGg9XCIxXCIvPlxuICAgICAgICA8cGF0aCBkPVwiTTgwLDM1IEw4MCw0MyBNNzYsMzkgTDg0LDM5XCIgc3Ryb2tlPVwiI0ZERTA0N1wiIHN0cm9rZS13aWR0aD1cIjJcIiBzdHJva2UtbGluZWNhcD1cInJvdW5kXCIvPlxuICAgICAgYDtcbiAgICAgIGJyZWFrO1xuXG4gICAgY2FzZSAnaHlwYXRpYSc6XG4gICAgICByaW5nQ29sb3IgPSAnI0E4NTVGNyc7XG4gICAgICBiZ1RvcCA9ICcjMkUxODQ4JztcbiAgICAgIGJnQm90ID0gJyMxMjA5MUUnO1xuICAgICAgYXJ0d29yayA9IGBcbiAgICAgICAgPCEtLSBDZWxlc3RpYWwgYXN0cm9sYWJlIHJpbmdzIC0tPlxuICAgICAgICA8Y2lyY2xlIGN4PVwiNTBcIiBjeT1cIjQ0XCIgcj1cIjM0XCIgZmlsbD1cIm5vbmVcIiBzdHJva2U9XCIjRERENkZFXCIgc3Ryb2tlLXdpZHRoPVwiMVwiIHN0cm9rZS1kYXNoYXJyYXk9XCIzIDNcIiBvcGFjaXR5PVwiMC41XCIvPlxuICAgICAgICA8ZWxsaXBzZSBjeD1cIjUwXCIgY3k9XCI0NFwiIHJ4PVwiMzRcIiByeT1cIjEzXCIgdHJhbnNmb3JtPVwicm90YXRlKC0xOCA1MCA0NClcIiBmaWxsPVwibm9uZVwiIHN0cm9rZT1cIiNDMDg0RkNcIiBzdHJva2Utd2lkdGg9XCIxLjFcIiBvcGFjaXR5PVwiMC41NVwiLz5cbiAgICAgICAgPGNpcmNsZSBjeD1cIjIyXCIgY3k9XCIyNFwiIHI9XCIyXCIgZmlsbD1cIiNGREU2OEFcIi8+XG4gICAgICAgIDxjaXJjbGUgY3g9XCI3OVwiIGN5PVwiMjJcIiByPVwiMS42XCIgZmlsbD1cIiNFOUQ1RkZcIi8+XG4gICAgICAgIDwhLS0gRmxvd2luZyB2aW9sZXQtaW5kaWdvIGNoaXRvbiAtLT5cbiAgICAgICAgPHBhdGggZD1cIk0xOCw5MCBRMjQsNjggNTAsNjggUTc2LDY4IDgyLDkwIFpcIiBmaWxsPVwiIzRDMUQ5NVwiIHN0cm9rZT1cIiNEREQ2RkVcIiBzdHJva2Utd2lkdGg9XCIxLjVcIi8+XG4gICAgICAgIDxwYXRoIGQ9XCJNMzYsNjkgUTUwLDc4IDY0LDY5XCIgZmlsbD1cIm5vbmVcIiBzdHJva2U9XCIjRkRFNjhBXCIgc3Ryb2tlLXdpZHRoPVwiMS44XCIvPlxuICAgICAgICA8IS0tIERhcmsgY2xhc3NpY2FsIHdhdmVzIGhhaXIgLS0+XG4gICAgICAgIDxwYXRoIGQ9XCJNMjksNTYgUTI3LDI0IDUwLDIyIFE3MywyNCA3MSw1NiBRNjUsNjQgNjAsNjQgTDQwLDY0IFEzNSw2NCAyOSw1NiBaXCIgZmlsbD1cIiMyOTFEMUFcIi8+XG4gICAgICAgIDwhLS0gSGVhZCAtLT5cbiAgICAgICAgPGVsbGlwc2UgY3g9XCI1MFwiIGN5PVwiNDZcIiByeD1cIjE1LjVcIiByeT1cIjE4XCIgZmlsbD1cIiNGNUNGQThcIiBzdHJva2U9XCIjNzgzNTBGXCIgc3Ryb2tlLXdpZHRoPVwiMS4yXCIvPlxuICAgICAgICA8IS0tIEdvbGRlbiBkaWFkZW0gaGVhZGJhbmQgLS0+XG4gICAgICAgIDxwYXRoIGQ9XCJNMzQsMzcgUTUwLDI5IDY2LDM3XCIgZmlsbD1cIm5vbmVcIiBzdHJva2U9XCIjRkJCRjI0XCIgc3Ryb2tlLXdpZHRoPVwiMi42XCIvPlxuICAgICAgICA8Y2lyY2xlIGN4PVwiNTBcIiBjeT1cIjMyLjVcIiByPVwiMi42XCIgZmlsbD1cIiNGREUwNDdcIi8+XG4gICAgICAgIDwhLS0gQnJpZ2h0IGV5ZXMgJiBzZXJlbmUgc21pbGUgLS0+XG4gICAgICAgIDxjaXJjbGUgY3g9XCI0NFwiIGN5PVwiNDZcIiByPVwiMi4zXCIgZmlsbD1cIiMxRTFCNEJcIi8+PGNpcmNsZSBjeD1cIjQ0LjhcIiBjeT1cIjQ1LjJcIiByPVwiMC44XCIgZmlsbD1cIiNGRkZcIi8+XG4gICAgICAgIDxjaXJjbGUgY3g9XCI1NlwiIGN5PVwiNDZcIiByPVwiMi4zXCIgZmlsbD1cIiMxRTFCNEJcIi8+PGNpcmNsZSBjeD1cIjU2LjhcIiBjeT1cIjQ1LjJcIiByPVwiMC44XCIgZmlsbD1cIiNGRkZcIi8+XG4gICAgICAgIDxwYXRoIGQ9XCJNNDUsNTQgUTUwLDU4IDU1LDU0XCIgZmlsbD1cIm5vbmVcIiBzdHJva2U9XCIjNzgzNTBGXCIgc3Ryb2tlLXdpZHRoPVwiMS41XCIgc3Ryb2tlLWxpbmVjYXA9XCJyb3VuZFwiLz5cbiAgICAgICAgPCEtLSBCcmFzcyBhc3Ryb2xhYmUgcHJvcCAtLT5cbiAgICAgICAgPGNpcmNsZSBjeD1cIjc3XCIgY3k9XCI2NFwiIHI9XCI5LjVcIiBmaWxsPVwibm9uZVwiIHN0cm9rZT1cIiNGREU2OEFcIiBzdHJva2Utd2lkdGg9XCIxLjhcIi8+XG4gICAgICAgIDxsaW5lIHgxPVwiNzBcIiB5MT1cIjcxXCIgeDI9XCI4NFwiIHkyPVwiNTdcIiBzdHJva2U9XCIjRkJCRjI0XCIgc3Ryb2tlLXdpZHRoPVwiMS41XCIvPlxuICAgICAgYDtcbiAgICAgIGJyZWFrO1xuXG4gICAgY2FzZSAnYWRhX2xvdmVsYWNlJzpcbiAgICAgIHJpbmdDb2xvciA9ICcjMzhCREY4JztcbiAgICAgIGJnVG9wID0gJyMxMjMzNEEnO1xuICAgICAgYmdCb3QgPSAnIzA5MTYyMic7XG4gICAgICBhcnR3b3JrID0gYFxuICAgICAgICA8IS0tIEFuYWx5dGljYWwgRW5naW5lIGJyYXNzIGdlYXJzIC0tPlxuICAgICAgICA8Y2lyY2xlIGN4PVwiMjRcIiBjeT1cIjMwXCIgcj1cIjEwXCIgZmlsbD1cIm5vbmVcIiBzdHJva2U9XCIjN0REM0ZDXCIgc3Ryb2tlLXdpZHRoPVwiMi4yXCIgc3Ryb2tlLWRhc2hhcnJheT1cIjQgM1wiIG9wYWNpdHk9XCIwLjY1XCIvPlxuICAgICAgICA8Y2lyY2xlIGN4PVwiNzhcIiBjeT1cIjMyXCIgcj1cIjhcIiBmaWxsPVwibm9uZVwiIHN0cm9rZT1cIiNGREU2OEFcIiBzdHJva2Utd2lkdGg9XCIyXCIgc3Ryb2tlLWRhc2hhcnJheT1cIjMuNSAyLjVcIiBvcGFjaXR5PVwiMC42NVwiLz5cbiAgICAgICAgPCEtLSBWaWN0b3JpYW4gY29iYWx0IGdvd24gLS0+XG4gICAgICAgIDxwYXRoIGQ9XCJNMTgsOTAgUTI0LDY3IDUwLDY3IFE3Niw2NyA4Miw5MCBaXCIgZmlsbD1cIiMwMzY5QTFcIiBzdHJva2U9XCIjQkFFNkZEXCIgc3Ryb2tlLXdpZHRoPVwiMS41XCIvPlxuICAgICAgICA8cGF0aCBkPVwiTTM5LDY4IFE1MCw3NiA2MSw2OFwiIGZpbGw9XCJub25lXCIgc3Ryb2tlPVwiI0Y4RkFGQ1wiIHN0cm9rZS13aWR0aD1cIjIuMlwiLz5cbiAgICAgICAgPCEtLSBWaWN0b3JpYW4gcmluZ2xldHMgaGFpciAtLT5cbiAgICAgICAgPGNpcmNsZSBjeD1cIjMxXCIgY3k9XCI0N1wiIHI9XCI3LjVcIiBmaWxsPVwiIzNCMjMxNFwiLz5cbiAgICAgICAgPGNpcmNsZSBjeD1cIjY5XCIgY3k9XCI0N1wiIHI9XCI3LjVcIiBmaWxsPVwiIzNCMjMxNFwiLz5cbiAgICAgICAgPHBhdGggZD1cIk0zMyw0MCBRNTAsMjAgNjcsNDAgUTU4LDMxIDUwLDMyIFE0MiwzMSAzMyw0MCBaXCIgZmlsbD1cIiMzQjIzMTRcIi8+XG4gICAgICAgIDwhLS0gSGVhZCAtLT5cbiAgICAgICAgPGVsbGlwc2UgY3g9XCI1MFwiIGN5PVwiNDZcIiByeD1cIjE1XCIgcnk9XCIxNy41XCIgZmlsbD1cIiNGREUyQzhcIiBzdHJva2U9XCIjOTI0MDBFXCIgc3Ryb2tlLXdpZHRoPVwiMS4yXCIvPlxuICAgICAgICA8IS0tIENsZXZlciBleWVzICYgY29uZmlkZW50IHNtaWxlIC0tPlxuICAgICAgICA8Y2lyY2xlIGN4PVwiNDRcIiBjeT1cIjQ1XCIgcj1cIjIuM1wiIGZpbGw9XCIjMEYxNzJBXCIvPjxjaXJjbGUgY3g9XCI0NC44XCIgY3k9XCI0NC4yXCIgcj1cIjAuOFwiIGZpbGw9XCIjRkZGXCIvPlxuICAgICAgICA8Y2lyY2xlIGN4PVwiNTZcIiBjeT1cIjQ1XCIgcj1cIjIuM1wiIGZpbGw9XCIjMEYxNzJBXCIvPjxjaXJjbGUgY3g9XCI1Ni44XCIgY3k9XCI0NC4yXCIgcj1cIjAuOFwiIGZpbGw9XCIjRkZGXCIvPlxuICAgICAgICA8cGF0aCBkPVwiTTQ1LDU0IFE1MCw1Ny41IDU1LDU0XCIgZmlsbD1cIm5vbmVcIiBzdHJva2U9XCIjNzgzNTBGXCIgc3Ryb2tlLXdpZHRoPVwiMS41XCIgc3Ryb2tlLWxpbmVjYXA9XCJyb3VuZFwiLz5cbiAgICAgICAgPCEtLSBQdW5jaCBjYXJkIHByb3AgLS0+XG4gICAgICAgIDxyZWN0IHg9XCI2OFwiIHk9XCI1NVwiIHdpZHRoPVwiMThcIiBoZWlnaHQ9XCIyMlwiIHJ4PVwiMlwiIGZpbGw9XCIjRkVGM0M3XCIgc3Ryb2tlPVwiI0Y1OUUwQlwiIHN0cm9rZS13aWR0aD1cIjEuM1wiLz5cbiAgICAgICAgPGNpcmNsZSBjeD1cIjczXCIgY3k9XCI2MVwiIHI9XCIxLjRcIiBmaWxsPVwiIzAzNjlBMVwiLz5cbiAgICAgICAgPGNpcmNsZSBjeD1cIjgwXCIgY3k9XCI2MVwiIHI9XCIxLjRcIiBmaWxsPVwiIzAzNjlBMVwiLz5cbiAgICAgICAgPGNpcmNsZSBjeD1cIjc2XCIgY3k9XCI2N1wiIHI9XCIxLjRcIiBmaWxsPVwiIzAzNjlBMVwiLz5cbiAgICAgICAgPGNpcmNsZSBjeD1cIjczXCIgY3k9XCI3MlwiIHI9XCIxLjRcIiBmaWxsPVwiIzAzNjlBMVwiLz5cbiAgICAgIGA7XG4gICAgICBicmVhaztcblxuICAgIGNhc2UgJ2libl9hbF9oYXl0aGFtJzpcbiAgICAgIHJpbmdDb2xvciA9ICcjMTBCOTgxJztcbiAgICAgIGJnVG9wID0gJyMxMDNBMkQnO1xuICAgICAgYmdCb3QgPSAnIzA3MTkxMyc7XG4gICAgICBhcnR3b3JrID0gYFxuICAgICAgICA8IS0tIFJlZnJhY3RlZCBsaWdodCByYXlzIC0tPlxuICAgICAgICA8bGluZSB4MT1cIjEyXCIgeTE9XCIzNlwiIHgyPVwiMzZcIiB5Mj1cIjMwXCIgc3Ryb2tlPVwiI0Y4RkFGQ1wiIHN0cm9rZS13aWR0aD1cIjJcIiBvcGFjaXR5PVwiMC42XCIvPlxuICAgICAgICA8bGluZSB4MT1cIjY2XCIgeTE9XCIyNlwiIHgyPVwiODhcIiB5Mj1cIjIwXCIgc3Ryb2tlPVwiIzM4QkRGOFwiIHN0cm9rZS13aWR0aD1cIjEuOFwiIG9wYWNpdHk9XCIwLjdcIi8+XG4gICAgICAgIDxsaW5lIHgxPVwiNjZcIiB5MT1cIjI5XCIgeDI9XCI4OFwiIHkyPVwiMjdcIiBzdHJva2U9XCIjMzREMzk5XCIgc3Ryb2tlLXdpZHRoPVwiMS44XCIgb3BhY2l0eT1cIjAuN1wiLz5cbiAgICAgICAgPGxpbmUgeDE9XCI2NlwiIHkxPVwiMzJcIiB4Mj1cIjg4XCIgeTI9XCIzNFwiIHN0cm9rZT1cIiNGQkJGMjRcIiBzdHJva2Utd2lkdGg9XCIxLjhcIiBvcGFjaXR5PVwiMC43XCIvPlxuICAgICAgICA8IS0tIEVtZXJhbGQgcm9iZSAtLT5cbiAgICAgICAgPHBhdGggZD1cIk0xOCw5MCBRMjQsNjggNTAsNjggUTc2LDY4IDgyLDkwIFpcIiBmaWxsPVwiIzA2NUY0NlwiIHN0cm9rZT1cIiM2RUU3QjdcIiBzdHJva2Utd2lkdGg9XCIxLjVcIi8+XG4gICAgICAgIDxwYXRoIGQ9XCJNNDIsNjggTDUwLDgyIEw1OCw2OFwiIGZpbGw9XCIjRDFGQUU1XCIgb3BhY2l0eT1cIjAuODVcIi8+XG4gICAgICAgIDwhLS0gU2Nob2xhcmx5IHdyYXBwZWQgdHVyYmFuIC0tPlxuICAgICAgICA8ZWxsaXBzZSBjeD1cIjUwXCIgY3k9XCIzMFwiIHJ4PVwiMjFcIiByeT1cIjEzXCIgZmlsbD1cIiNGOEZBRkNcIiBzdHJva2U9XCIjQ0JENUUxXCIgc3Ryb2tlLXdpZHRoPVwiMS40XCIvPlxuICAgICAgICA8cGF0aCBkPVwiTTMyLDMxIFE1MCwyNCA2OCwzMVwiIGZpbGw9XCJub25lXCIgc3Ryb2tlPVwiIzEwQjk4MVwiIHN0cm9rZS13aWR0aD1cIjIuMlwiLz5cbiAgICAgICAgPCEtLSBIZWFkIC0tPlxuICAgICAgICA8ZWxsaXBzZSBjeD1cIjUwXCIgY3k9XCI0OFwiIHJ4PVwiMTUuNVwiIHJ5PVwiMTdcIiBmaWxsPVwiI0U4Qjg4QVwiIHN0cm9rZT1cIiM3ODM1MEZcIiBzdHJva2Utd2lkdGg9XCIxLjJcIi8+XG4gICAgICAgIDwhLS0gU2hhcnAgb2JzZXJ2YW50IGV5ZXMgLS0+XG4gICAgICAgIDxjaXJjbGUgY3g9XCI0NFwiIGN5PVwiNDZcIiByPVwiMi4zXCIgZmlsbD1cIiMxQzE5MTdcIi8+PGNpcmNsZSBjeD1cIjQ0LjhcIiBjeT1cIjQ1LjJcIiByPVwiMC44XCIgZmlsbD1cIiNGRkZcIi8+XG4gICAgICAgIDxjaXJjbGUgY3g9XCI1NlwiIGN5PVwiNDZcIiByPVwiMi4zXCIgZmlsbD1cIiMxQzE5MTdcIi8+PGNpcmNsZSBjeD1cIjU2LjhcIiBjeT1cIjQ1LjJcIiByPVwiMC44XCIgZmlsbD1cIiNGRkZcIi8+XG4gICAgICAgIDwhLS0gTmVhdCBkYXJrIGJlYXJkIC0tPlxuICAgICAgICA8cGF0aCBkPVwiTTM2LDUyIFEzOCw2NyA1MCw2OSBRNjIsNjcgNjQsNTIgUTU3LDU3IDUwLDU2IFE0Myw1NyAzNiw1MiBaXCIgZmlsbD1cIiMyOTI1MjRcIi8+XG4gICAgICAgIDxwYXRoIGQ9XCJNNDUsNTYgUTUwLDU5IDU1LDU2XCIgZmlsbD1cIm5vbmVcIiBzdHJva2U9XCIjRThCODhBXCIgc3Ryb2tlLXdpZHRoPVwiMS4yXCIgc3Ryb2tlLWxpbmVjYXA9XCJyb3VuZFwiLz5cbiAgICAgICAgPCEtLSBDcnlzdGFsIHByaXNtIHByb3AgLS0+XG4gICAgICAgIDxwb2x5Z29uIHBvaW50cz1cIjc4LDUyIDY4LDcxIDg4LDcxXCIgZmlsbD1cIiMzOEJERjhcIiBmaWxsLW9wYWNpdHk9XCIwLjM1XCIgc3Ryb2tlPVwiI0JBRTZGRFwiIHN0cm9rZS13aWR0aD1cIjEuNlwiLz5cbiAgICAgIGA7XG4gICAgICBicmVhaztcblxuICAgIGNhc2UgJ3podV9jaG9uZ3poaSc6XG4gICAgICByaW5nQ29sb3IgPSAnI0VGNDQ0NCc7XG4gICAgICBiZ1RvcCA9ICcjNDQxNzE3JztcbiAgICAgIGJnQm90ID0gJyMxQTA5MDknO1xuICAgICAgYXJ0d29yayA9IGBcbiAgICAgICAgPCEtLSBJbnNjcmliZWQgY2lyY2xlLXBvbHlnb24gJiBQaSBzeW1ib2wgLS0+XG4gICAgICAgIDxjaXJjbGUgY3g9XCI1MFwiIGN5PVwiNDRcIiByPVwiMzNcIiBmaWxsPVwibm9uZVwiIHN0cm9rZT1cIiNGQ0E1QTVcIiBzdHJva2Utd2lkdGg9XCIxLjFcIiBvcGFjaXR5PVwiMC40NVwiLz5cbiAgICAgICAgPHBvbHlnb24gcG9pbnRzPVwiNTAsMTEgNzgsMjcgNzgsNjEgNTAsNzcgMjIsNjEgMjIsMjdcIiBmaWxsPVwibm9uZVwiIHN0cm9rZT1cIiNGREU2OEFcIiBzdHJva2Utd2lkdGg9XCIxXCIgb3BhY2l0eT1cIjAuNDVcIi8+XG4gICAgICAgIDx0ZXh0IHg9XCIxNlwiIHk9XCIyOVwiIGZpbGw9XCIjRkRFNjhBXCIgZm9udC1zaXplPVwiMTRcIiBmb250LWZhbWlseT1cInNlcmlmXCIgZm9udC13ZWlnaHQ9XCI3MDBcIiBvcGFjaXR5PVwiMC44NVwiPlx1MDNDMDwvdGV4dD5cbiAgICAgICAgPCEtLSBDbGFzc2ljYWwgY3JpbXNvbiBzY2hvbGFyIHJvYmUgLS0+XG4gICAgICAgIDxwYXRoIGQ9XCJNMTgsOTAgUTI0LDY4IDUwLDY4IFE3Niw2OCA4Miw5MCBaXCIgZmlsbD1cIiM5OTFCMUJcIiBzdHJva2U9XCIjRkRFNjhBXCIgc3Ryb2tlLXdpZHRoPVwiMS41XCIvPlxuICAgICAgICA8cGF0aCBkPVwiTTM4LDY4IEw1MCw4NCBMNjIsNjhcIiBmaWxsPVwibm9uZVwiIHN0cm9rZT1cIiNGREU2OEFcIiBzdHJva2Utd2lkdGg9XCIyLjJcIi8+XG4gICAgICAgIDwhLS0gQ2xhc3NpY2FsIENoaW5lc2Ugc2Nob2xhciBjYXAgKEd1YW4pIC0tPlxuICAgICAgICA8cGF0aCBkPVwiTTM0LDM1IFEzNiwyMCA1MCwyMCBRNjQsMjAgNjYsMzUgWlwiIGZpbGw9XCIjMUYyOTM3XCIgc3Ryb2tlPVwiI0ZERTY4QVwiIHN0cm9rZS13aWR0aD1cIjEuNFwiLz5cbiAgICAgICAgPGxpbmUgeDE9XCIyN1wiIHkxPVwiMzBcIiB4Mj1cIjczXCIgeTI9XCIzMFwiIHN0cm9rZT1cIiNGQkJGMjRcIiBzdHJva2Utd2lkdGg9XCIyXCIgc3Ryb2tlLWxpbmVjYXA9XCJyb3VuZFwiLz5cbiAgICAgICAgPCEtLSBIZWFkIC0tPlxuICAgICAgICA8ZWxsaXBzZSBjeD1cIjUwXCIgY3k9XCI0N1wiIHJ4PVwiMTUuNVwiIHJ5PVwiMTdcIiBmaWxsPVwiI0Y4RDhCNFwiIHN0cm9rZT1cIiM5MjQwMEVcIiBzdHJva2Utd2lkdGg9XCIxLjJcIi8+XG4gICAgICAgIDwhLS0gQ2FsbSB3aXNlIGV5ZXMgJiBmbG93aW5nIHNjaG9sYXIgYmVhcmQgLS0+XG4gICAgICAgIDxwYXRoIGQ9XCJNNDAsNDQgUTQ0LDQyIDQ3LDQ0XCIgZmlsbD1cIm5vbmVcIiBzdHJva2U9XCIjMUMxOTE3XCIgc3Ryb2tlLXdpZHRoPVwiMS43XCIgc3Ryb2tlLWxpbmVjYXA9XCJyb3VuZFwiLz5cbiAgICAgICAgPHBhdGggZD1cIk01Myw0NCBRNTYsNDIgNjAsNDRcIiBmaWxsPVwibm9uZVwiIHN0cm9rZT1cIiMxQzE5MTdcIiBzdHJva2Utd2lkdGg9XCIxLjdcIiBzdHJva2UtbGluZWNhcD1cInJvdW5kXCIvPlxuICAgICAgICA8Y2lyY2xlIGN4PVwiNDMuNVwiIGN5PVwiNDdcIiByPVwiMi4xXCIgZmlsbD1cIiMxQzE5MTdcIi8+XG4gICAgICAgIDxjaXJjbGUgY3g9XCI1Ni41XCIgY3k9XCI0N1wiIHI9XCIyLjFcIiBmaWxsPVwiIzFDMTkxN1wiLz5cbiAgICAgICAgPHBhdGggZD1cIk00MSw1NiBRNTAsNTMgNTksNTZcIiBmaWxsPVwibm9uZVwiIHN0cm9rZT1cIiM0NDQwM0NcIiBzdHJva2Utd2lkdGg9XCIxLjZcIiBzdHJva2UtbGluZWNhcD1cInJvdW5kXCIvPlxuICAgICAgICA8cGF0aCBkPVwiTTQ1LDU5IFE1MCw3NCA1NSw1OSBaXCIgZmlsbD1cIiM0NDQwM0NcIi8+XG4gICAgICAgIDwhLS0gQmFtYm9vIGNvdW50aW5nIHJvZHMgcHJvcCAtLT5cbiAgICAgICAgPGxpbmUgeDE9XCI3NFwiIHkxPVwiNTNcIiB4Mj1cIjc4XCIgeTI9XCI3M1wiIHN0cm9rZT1cIiNGREU2OEFcIiBzdHJva2Utd2lkdGg9XCIyLjJcIiBzdHJva2UtbGluZWNhcD1cInJvdW5kXCIvPlxuICAgICAgICA8bGluZSB4MT1cIjc5XCIgeTE9XCI1MlwiIHgyPVwiODNcIiB5Mj1cIjcyXCIgc3Ryb2tlPVwiI0Y1OUUwQlwiIHN0cm9rZS13aWR0aD1cIjIuMlwiIHN0cm9rZS1saW5lY2FwPVwicm91bmRcIi8+XG4gICAgICAgIDxsaW5lIHgxPVwiODRcIiB5MT1cIjU0XCIgeDI9XCI4N1wiIHkyPVwiNzNcIiBzdHJva2U9XCIjRkRFNjhBXCIgc3Ryb2tlLXdpZHRoPVwiMi4yXCIgc3Ryb2tlLWxpbmVjYXA9XCJyb3VuZFwiLz5cbiAgICAgIGA7XG4gICAgICBicmVhaztcbiAgfVxuXG4gIHJldHVybiBgXG4gICAgPHN2ZyB2aWV3Qm94PVwiMCAwIDEwMCAxMDBcIiBjbGFzcz1cIm1lbnRvci1zdmdcIiBhcmlhLWhpZGRlbj1cInRydWVcIj5cbiAgICAgIDxkZWZzPlxuICAgICAgICA8cmFkaWFsR3JhZGllbnQgaWQ9XCJtZW50b3ItYmctJHttZW50b3JJZH1cIiBjeD1cIjUwJVwiIGN5PVwiMzglXCIgcj1cIjYwJVwiPlxuICAgICAgICAgIDxzdG9wIG9mZnNldD1cIjAlXCIgc3RvcC1jb2xvcj1cIiR7YmdUb3B9XCIvPlxuICAgICAgICAgIDxzdG9wIG9mZnNldD1cIjEwMCVcIiBzdG9wLWNvbG9yPVwiJHtiZ0JvdH1cIi8+XG4gICAgICAgIDwvcmFkaWFsR3JhZGllbnQ+XG4gICAgICA8L2RlZnM+XG4gICAgICA8Y2lyY2xlIGN4PVwiNTBcIiBjeT1cIjUwXCIgcj1cIjQ3XCIgZmlsbD1cInVybCgjbWVudG9yLWJnLSR7bWVudG9ySWR9KVwiIHN0cm9rZT1cIiR7cmluZ0NvbG9yfVwiIHN0cm9rZS13aWR0aD1cIjNcIi8+XG4gICAgICA8Y2lyY2xlIGN4PVwiNTBcIiBjeT1cIjUwXCIgcj1cIjQyXCIgZmlsbD1cIm5vbmVcIiBzdHJva2U9XCIjRkRFNjhBXCIgc3Ryb2tlLXdpZHRoPVwiMC45XCIgc3Ryb2tlLWRhc2hhcnJheT1cIjMgM1wiIG9wYWNpdHk9XCIwLjVcIi8+XG4gICAgICAke2FydHdvcmt9XG4gICAgPC9zdmc+XG4gIGA7XG59XG5cbiIsICJpbXBvcnQgeyByZW5kZXJNZW50b3JTdmcsIHJlbmRlclRhcm90TW90aWZTdmcsIHJlbmRlclRhdmVybk1hbmFnZXJTdmcgfSBmcm9tICcuLi9hcnQvc3ZnTW90aWZzJztcbmltcG9ydCB7IENBUkRfQllfSUQsIE9QRVJBVE9SX1NQRUxMUyB9IGZyb20gJy4uL2RhdGEvY2FyZHMnO1xuaW1wb3J0IHsgTUVOVE9SX0RFRlMgfSBmcm9tICcuLi9kYXRhL21lbnRvcnMnO1xuaW1wb3J0IHsgRkFDVElPTl9MQUJFTFMsIEtFWVdPUkRfTUVUQSwgdCB9IGZyb20gJy4uL2RhdGEvaTE4bic7XG5pbXBvcnQgeyBHYW1lRW5naW5lLCBNQVhfQk9BUkQsIE1BWF9IQU5ELCBCVVlfQ09TVCB9IGZyb20gJy4uL2VuZ2luZS9nYW1lRW5naW5lJztcbmltcG9ydCB7IHNhdmVTZXR0aW5nIH0gZnJvbSAnLi4vcGxhdGZvcm0nO1xuaW1wb3J0IHR5cGUge1xuICBDYXJkRGVmaW5pdGlvbixcbiAgQ29tYmF0TG9nRW50cnksXG4gIEhhbmRJdGVtLFxuICBLZXl3b3JkLFxuICBMYW5nLFxuICBNZW50b3JJZCxcbiAgTWluaW9uSW5zdGFuY2UsXG4gIE1pbmlvblNuYXBzaG90LFxuICBPcGVyYXRvclNwZWxsSWQsXG4gIFJvdW5kSGlzdG9yeVJlY29yZCxcbiAgVGFibGVUaGVtZUlkLFxufSBmcm9tICcuLi90eXBlcyc7XG5cbnR5cGUgRHJhZ1BheWxvYWQgPVxuICB8IHsgc291cmNlOiAnc2hvcCc7IHVpZDogc3RyaW5nIH1cbiAgfCB7IHNvdXJjZTogJ2hhbmQtbWluaW9uJzsgdWlkOiBzdHJpbmcgfVxuICB8IHsgc291cmNlOiAnaGFuZC1zcGVsbCc7IHVpZDogc3RyaW5nIH1cbiAgfCB7IHNvdXJjZTogJ2JvYXJkJzsgdWlkOiBzdHJpbmc7IGluZGV4OiBudW1iZXIgfTtcblxudHlwZSBHdWlkZVRhYiA9ICdiYXNpY3MnIHwgJ3N0cmF0ZWd5JyB8ICdjb21ib3MnIHwgJ2ZlYXR1cmVzJyB8ICdrZXl3b3Jkcyc7XG50eXBlIEhpc3RvcnlUYWIgPSAnbG9nJyB8ICdvcHBvbmVudCc7XG5cbmludGVyZmFjZSBCb2FyZFBvaW50ZXJEcmFnIHtcbiAgcG9pbnRlcklkOiBudW1iZXI7XG4gIHVpZDogc3RyaW5nO1xuICBmcm9tSW5kZXg6IG51bWJlcjtcbiAgc3RhcnRYOiBudW1iZXI7XG4gIHN0YXJ0WTogbnVtYmVyO1xuICBvZmZzZXRYOiBudW1iZXI7XG4gIG9mZnNldFk6IG51bWJlcjtcbiAgbGFzdFg6IG51bWJlcjtcbiAgYWN0aXZlOiBib29sZWFuO1xuICBzb3VyY2VXcmFwRWw6IEhUTUxFbGVtZW50O1xuICBzb3VyY2VDYXJkRWw6IEhUTUxFbGVtZW50O1xuICBnaG9zdEVsOiBIVE1MRWxlbWVudCB8IG51bGw7XG4gIGluZGljYXRvckVsOiBIVE1MRWxlbWVudCB8IG51bGw7XG4gIHNsb3RNZXRyaWNzOiBBcnJheTx7XG4gICAgd3JhcEVsOiBIVE1MRWxlbWVudDtcbiAgICBsZWZ0OiBudW1iZXI7XG4gICAgcmlnaHQ6IG51bWJlcjtcbiAgICBjZW50ZXJYOiBudW1iZXI7XG4gIH0+O1xuICB0YXJnZXRJbmRleDogbnVtYmVyO1xuICBvdmVyU2VsbFpvbmU6IGJvb2xlYW47XG59XG5cbmV4cG9ydCBjbGFzcyBHYW1lUmVuZGVyZXIge1xuICBwcml2YXRlIHJvb3Q6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVuZ2luZTogR2FtZUVuZ2luZTtcbiAgcHJpdmF0ZSBzaG93R3VpZGUgPSBmYWxzZTtcbiAgcHJpdmF0ZSBndWlkZVRhYjogR3VpZGVUYWIgPSAnYmFzaWNzJztcbiAgcHJpdmF0ZSBzaG93SGlzdG9yeSA9IGZhbHNlO1xuICBwcml2YXRlIGhpc3RvcnlUYWI6IEhpc3RvcnlUYWIgPSAnbG9nJztcbiAgcHJpdmF0ZSBzZWxlY3RlZEhpc3RvcnlSb3VuZDogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgc2hvd1N0YXRzID0gZmFsc2U7XG4gIHByaXZhdGUgY29uZmlybVJlc2V0U3RhdHMgPSBmYWxzZTtcbiAgcHJpdmF0ZSBob3ZlcmVkQ2FyZDoge1xuICAgIGNhcmRJZD86IHN0cmluZztcbiAgICBpc0dvbGRlbj86IGJvb2xlYW47XG4gICAga2V5d29yZHM/OiBLZXl3b3JkW107XG4gICAgc3BlbGxJZD86IE9wZXJhdG9yU3BlbGxJZDtcbiAgICBtZW50b3JJZD86IE1lbnRvcklkO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgaG92ZXJlZEFuY2hvclJlY3Q6IERPTVJlY3QgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBkcmFnUGF5bG9hZDogRHJhZ1BheWxvYWQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBib2FyZERyYWc6IEJvYXJkUG9pbnRlckRyYWcgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBzdXBwcmVzc05leHRCb2FyZENsaWNrID0gZmFsc2U7XG4gIHByaXZhdGUgbW9iaWxlRHJhd2VyT3BlbiA9IGZhbHNlO1xuICBwcml2YXRlIGxhc3RBbmltYXRlZFN0cmlrZVNlcSA9IC0xO1xuXG4gIHByaXZhdGUgcmVhZG9ubHkgYm91bmRQb2ludGVyTW92ZSA9IChlOiBQb2ludGVyRXZlbnQpID0+IHRoaXMuaGFuZGxlQm9hcmRQb2ludGVyTW92ZShlKTtcbiAgcHJpdmF0ZSByZWFkb25seSBib3VuZFBvaW50ZXJVcCA9IChlOiBQb2ludGVyRXZlbnQpID0+IHRoaXMuaGFuZGxlQm9hcmRQb2ludGVyVXAoZSk7XG5cbiAgY29uc3RydWN0b3Iocm9vdDogSFRNTEVsZW1lbnQsIGVuZ2luZTogR2FtZUVuZ2luZSkge1xuICAgIHRoaXMucm9vdCA9IHJvb3Q7XG4gICAgdGhpcy5lbmdpbmUgPSBlbmdpbmU7XG4gICAgdGhpcy5lbmdpbmUuc3Vic2NyaWJlKCgpID0+IHRoaXMucmVuZGVyKCkpO1xuICAgIGRvY3VtZW50LmFkZEV2ZW50TGlzdGVuZXIoJ2Z1bGxzY3JlZW5jaGFuZ2UnLCAoKSA9PiB0aGlzLnJlbmRlcigpKTtcbiAgICB0aGlzLnJlbmRlcigpO1xuICB9XG5cbiAgcmVuZGVyKCk6IHZvaWQge1xuICAgIHRoaXMuY2xlYW51cEJvYXJkRHJhZygpO1xuICAgIGNvbnN0IHMgPSB0aGlzLmVuZ2luZS5zdGF0ZTtcbiAgICBjb25zdCBsYW5nID0gcy5sYW5nO1xuXG4gICAgLy8gRXhwb3NlIGNvbWJhdCBzcGVlZCBtdWx0aXBsaWVyIGFzIENTUyB2YXJpYWJsZSBzbyBhbGwgYW5pbWF0aW9ucyBzY2FsZSBzbW9vdGhseVxuICAgIHRoaXMucm9vdC5zdHlsZS5zZXRQcm9wZXJ0eSgnLS1hbmltLXNwZWVkJywgU3RyaW5nKHMuY29tYmF0U3BlZWQpKTtcbiAgICBkb2N1bWVudC5ib2R5LmNsYXNzTGlzdC50b2dnbGUoJ2JnLWJlaWdlJywgcy5iZ01vZGUgPT09ICdiZWlnZScpO1xuICAgIHRoaXMucm9vdC5kYXRhc2V0LmJnTW9kZSA9IHMuYmdNb2RlO1xuXG4gICAgY29uc3Qgc2VsZWN0ZWRIYW5kSXRlbSA9IHMuc2VsZWN0ZWRIYW5kVWlkXG4gICAgICA/IHMucGxheWVySGFuZC5maW5kKChoKSA9PiBoLnVpZCA9PT0gcy5zZWxlY3RlZEhhbmRVaWQpID8/IG51bGxcbiAgICAgIDogbnVsbDtcbiAgICBjb25zdCBpc1NwZWxsU2VsZWN0ZWQgPSBzZWxlY3RlZEhhbmRJdGVtPy5raW5kID09PSAnc3BlbGwnO1xuXG4gICAgY29uc3QgY3J5c3RhbHNIdG1sID0gQXJyYXkuZnJvbSh7IGxlbmd0aDogcy5tYXhDb21wdXRlIH0sIChfLCBpKSA9PiB7XG4gICAgICBjb25zdCBmaWxsZWQgPSBpIDwgcy5jb21wdXRlID8gJ2ZpbGxlZCcgOiAnJztcbiAgICAgIHJldHVybiBgPHNwYW4gY2xhc3M9XCJjcnlzdGFsLWRvdCAke2ZpbGxlZH1cIj48L3NwYW4+YDtcbiAgICB9KS5qb2luKCcnKTtcblxuICAgIGlmICghcy5zdGFydGVkKSB7XG4gICAgICB0aGlzLnJvb3QuaW5uZXJIVE1MID0gYFxuICAgICAgICA8bWFpbiBjbGFzcz1cInRhYmxlLW91dGVyXCIgc3R5bGU9XCJwYWRkaW5nOjE0cHg7XCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImNoYWxrYm9hcmQtdGFibGUgdGhlbWUtJHtzLnRhYmxlVGhlbWV9XCI+XG4gICAgICAgICAgICAke3RoaXMucmVuZGVyVGFibGVNb3RpZnMocy50YWJsZVRoZW1lKX1cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9tYWluPlxuICAgICAgICAke3RoaXMucmVuZGVyVGl0bGVPdmVybGF5KCl9XG4gICAgICAgICR7dGhpcy5zaG93R3VpZGUgPyB0aGlzLnJlbmRlckd1aWRlTW9kYWwoKSA6ICcnfVxuICAgICAgICAke3RoaXMuc2hvd1N0YXRzID8gdGhpcy5yZW5kZXJTdGF0c01vZGFsKCkgOiAnJ31cbiAgICAgIGA7XG4gICAgICB0aGlzLmJpbmRFdmVudHMoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCBodG1sID0gYFxuICAgICAgPGhlYWRlciBjbGFzcz1cInRvcC1odWRcIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImh1ZC1ncm91cCBodWQtcHJpbWFyeS1ncm91cFwiPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwiYnJhbmQtcGlsbFwiPlx1MjcyNiAke3QoJ3RpdGxlTWFpbicsIGxhbmcpfTwvc3Bhbj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cInN0YXQtY2hpcFwiPiR7dCgncm91bmQnLCBsYW5nKX0gPHNwYW4gY2xhc3M9XCJtb25vXCI+JHtzLnJvdW5kfS8ke3MubWF4Um91bmRzfTwvc3Bhbj48L3NwYW4+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJzdGF0LWNoaXBcIj4ke3QoJ3RpZXInLCBsYW5nKX0gPHNwYW4gY2xhc3M9XCJtb25vXCI+VCR7cy5wbGF5ZXJUaWVyfTwvc3Bhbj48L3NwYW4+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJzdGF0LWNoaXBcIj5cbiAgICAgICAgICAgICR7dCgnY29tcHV0ZScsIGxhbmcpfSA8c3BhbiBjbGFzcz1cIm1vbm9cIj4ke3MuY29tcHV0ZX0vJHtzLm1heENvbXB1dGV9PC9zcGFuPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJjb21wdXRlLWNyeXN0YWxzXCI+JHtjcnlzdGFsc0h0bWx9PC9zcGFuPlxuICAgICAgICAgIDwvc3Bhbj5cbiAgICAgICAgPC9kaXY+XG5cbiAgICAgICAgPGRpdiBjbGFzcz1cImhwLXZzLWJhclwiIGFyaWEtbGFiZWw9XCJBY2FkZW1pYyBSZXB1dGF0aW9uXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImhwLXNpZGVcIj5cbiAgICAgICAgICAgIDxzcGFuPiR7dCgneW91JywgbGFuZyl9PC9zcGFuPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJocC1oZWFydCBwbGF5ZXJcIj4ke3MucGxheWVySHB9PC9zcGFuPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwidnMtc2VwXCI+VlM8L3NwYW4+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImhwLXNpZGVcIj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiaHAtaGVhcnQgZW5lbXlcIj4ke3MuYWlIcH08L3NwYW4+XG4gICAgICAgICAgICA8c3Bhbj4ke3QoJ3JpdmFsJywgbGFuZyl9IChUJHtzLmFpVGllcn0pPC9zcGFuPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2Rpdj5cblxuICAgICAgICA8ZGl2IGNsYXNzPVwiaHVkLWdyb3VwIGh1ZC1zZWNvbmRhcnktZ3JvdXBcIj5cbiAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiaHVkLWJ0biBzdGF0cy1idG5cIiBkYXRhLWFjdGlvbj1cIm9wZW4tc3RhdHNcIj4ke3QoJ3N0YXRzQnRuJywgbGFuZyl9PC9idXR0b24+XG4gICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImh1ZC1idG4gaGlzdG9yeS1idG5cIiBkYXRhLWFjdGlvbj1cIm9wZW4taGlzdG9yeVwiPlxuICAgICAgICAgICAgJHt0KCdoaXN0b3J5QnRuJywgbGFuZyl9JHtzLnJvdW5kSGlzdG9yeS5sZW5ndGggPiAwID8gYDxzcGFuIGNsYXNzPVwiaGlzdG9yeS1jb3VudC1iYWRnZVwiPiR7cy5yb3VuZEhpc3RvcnkubGVuZ3RofTwvc3Bhbj5gIDogJyd9XG4gICAgICAgICAgPC9idXR0b24+XG4gICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImh1ZC1idG4gZ3VpZGUtYnRuXCIgZGF0YS1hY3Rpb249XCJvcGVuLWd1aWRlXCI+JHt0KCdndWlkZUJ0bicsIGxhbmcpfTwvYnV0dG9uPlxuICAgICAgICAgIDxidXR0b25cbiAgICAgICAgICAgIGNsYXNzPVwiaHVkLWJ0biBiZy1tb2RlLWJ0biAke3MuYmdNb2RlID09PSAnYmVpZ2UnID8gJ2lzLWJlaWdlJyA6ICdpcy1kYXJrJ31cIlxuICAgICAgICAgICAgZGF0YS1hY3Rpb249XCJ0b2dnbGUtYmdcIlxuICAgICAgICAgICAgYXJpYS1wcmVzc2VkPVwiJHtzLmJnTW9kZSA9PT0gJ2JlaWdlJ31cIlxuICAgICAgICAgICAgdGl0bGU9XCIke3QoJ2JnTW9kZVN3aXRjaEhpbnQnLCBsYW5nKX1cIlxuICAgICAgICAgID4ke3MuYmdNb2RlID09PSAnYmVpZ2UnID8gdCgnYmdNb2RlQmVpZ2UnLCBsYW5nKSA6IHQoJ2JnTW9kZURhcmsnLCBsYW5nKX08L2J1dHRvbj5cbiAgICAgICAgICA8YnV0dG9uXG4gICAgICAgICAgICBjbGFzcz1cImh1ZC1idG4gdGhlbWUtYnRuXCJcbiAgICAgICAgICAgIGRhdGEtYWN0aW9uPVwiY3ljbGUtdGhlbWVcIlxuICAgICAgICAgICAgdGl0bGU9XCIke3QoJ3RoZW1lU3dpdGNoSGludCcsIGxhbmcpfTogJHt0KGB0aGVtZV8ke3MudGFibGVUaGVtZX1gLCBsYW5nKX1cIlxuICAgICAgICAgID5cdUQ4M0NcdURGQTg8L2J1dHRvbj5cbiAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiaHVkLWJ0biBzcGVlZC1idG5cIiBkYXRhLWFjdGlvbj1cInRvZ2dsZS1zcGVlZFwiPlx1MjZBMSAke3MuY29tYmF0U3BlZWR9eDwvYnV0dG9uPlxuICAgICAgICAgIDxidXR0b25cbiAgICAgICAgICAgIGNsYXNzPVwiaHVkLWJ0biBhdWRpby10b2dnbGUgJHtzLm11c2ljRW5hYmxlZCA/ICdhdWRpby1vbicgOiAnYXVkaW8tb2ZmJ31cIlxuICAgICAgICAgICAgZGF0YS1hY3Rpb249XCJ0b2dnbGUtbXVzaWNcIlxuICAgICAgICAgICAgYXJpYS1wcmVzc2VkPVwiJHtzLm11c2ljRW5hYmxlZH1cIlxuICAgICAgICAgICAgdGl0bGU9XCIke3MubXVzaWNFbmFibGVkID8gdCgnbXVzaWNIaW50T24nLCBsYW5nKSA6IHQoJ211c2ljSGludE9mZicsIGxhbmcpfVwiXG4gICAgICAgICAgPiR7cy5tdXNpY0VuYWJsZWQgPyB0KCdtdXNpY09uJywgbGFuZykgOiB0KCdtdXNpY09mZicsIGxhbmcpfTwvYnV0dG9uPlxuICAgICAgICAgIDxidXR0b25cbiAgICAgICAgICAgIGNsYXNzPVwiaHVkLWJ0biBhdWRpby10b2dnbGUgJHtzLnZvaWNlRW5hYmxlZCA/ICdhdWRpby1vbicgOiAnYXVkaW8tb2ZmJ31cIlxuICAgICAgICAgICAgZGF0YS1hY3Rpb249XCJ0b2dnbGUtdm9pY2VcIlxuICAgICAgICAgICAgYXJpYS1wcmVzc2VkPVwiJHtzLnZvaWNlRW5hYmxlZH1cIlxuICAgICAgICAgICAgdGl0bGU9XCIke3Mudm9pY2VFbmFibGVkID8gdCgndm9pY2VIaW50T24nLCBsYW5nKSA6IHQoJ3ZvaWNlSGludE9mZicsIGxhbmcpfVwiXG4gICAgICAgICAgPiR7cy52b2ljZUVuYWJsZWQgPyB0KCd2b2ljZU9uJywgbGFuZykgOiB0KCd2b2ljZU9mZicsIGxhbmcpfTwvYnV0dG9uPlxuICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJodWQtYnRuIGxhbmctYnRuXCIgZGF0YS1hY3Rpb249XCJ0b2dnbGUtbGFuZ1wiPiR7bGFuZyA9PT0gJ3poJyA/ICdcdTRFMkQvRU4nIDogJ0VOL1x1NEUyRCd9PC9idXR0b24+XG4gICAgICAgIDwvZGl2PlxuXG4gICAgICAgIDxidXR0b25cbiAgICAgICAgICBjbGFzcz1cImh1ZC1idG4gbW9iaWxlLWRyYXdlci10b2dnbGUgJHt0aGlzLm1vYmlsZURyYXdlck9wZW4gPyAnb3BlbicgOiAnJ31cIlxuICAgICAgICAgIGRhdGEtYWN0aW9uPVwidG9nZ2xlLW1vYmlsZS1kcmF3ZXJcIlxuICAgICAgICAgIGFyaWEtZXhwYW5kZWQ9XCIke3RoaXMubW9iaWxlRHJhd2VyT3Blbn1cIlxuICAgICAgICA+JHt0aGlzLm1vYmlsZURyYXdlck9wZW4gPyB0KCdtb2JpbGVNZW51Q2xvc2UnLCBsYW5nKSA6IHQoJ21vYmlsZU1lbnVPcGVuJywgbGFuZyl9PC9idXR0b24+XG4gICAgICA8L2hlYWRlcj5cblxuICAgICAgJHt0aGlzLm1vYmlsZURyYXdlck9wZW4gPyB0aGlzLnJlbmRlck1vYmlsZURyYXdlcigpIDogJyd9XG5cbiAgICAgIDxtYWluIGNsYXNzPVwidGFibGUtb3V0ZXJcIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImNoYWxrYm9hcmQtdGFibGUgdGhlbWUtJHtzLnRhYmxlVGhlbWV9XCIgZGF0YS1zdGFnZT1cInRhYmxlXCIgZGF0YS10aGVtZT1cIiR7cy50YWJsZVRoZW1lfVwiPlxuICAgICAgICAgICR7dGhpcy5yZW5kZXJUYWJsZU1vdGlmcyhzLnRhYmxlVGhlbWUpfVxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJjb21iYXQtZngtbGF5ZXJcIiBkYXRhLWxheWVyPVwiY29tYmF0LWZ4XCIgYXJpYS1oaWRkZW49XCJ0cnVlXCI+PC9kaXY+XG5cbiAgICAgICAgICA8IS0tIFRhdmVybiBNYW5hZ2VyIEJhbnRlciBCYXIgLS0+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cIm1hbmFnZXItYmFyXCI+XG4gICAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwibWFuYWdlci1hdmF0YXItYnRuXCIgZGF0YS1hY3Rpb249XCJwb2tlLW1hbmFnZXJcIiB0aXRsZT1cIiR7dCgnbWFuYWdlck5hbWUnLCBsYW5nKX1cIj5cbiAgICAgICAgICAgICAgJHtyZW5kZXJUYXZlcm5NYW5hZ2VyU3ZnKHMubWFuYWdlck1vb2QpfVxuICAgICAgICAgICAgPC9idXR0b24+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwic3BlZWNoLWJ1YmJsZVwiPlxuICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cIm1hbmFnZXItdGFnXCI+JHt0KCdtYW5hZ2VyTmFtZScsIGxhbmcpfTo8L3NwYW4+XG4gICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwibWFuYWdlci1xdW90ZVwiPiR7dGhpcy5lc2NhcGVIdG1sKHMuYmFudGVyVGV4dCl9PC9zcGFuPlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPC9kaXY+XG5cbiAgICAgICAgICA8IS0tIFVwcGVyIEFyZW5hIFJvdzogU2hvcCAoaW4gU0hPUF9QSEFTRSkgT1IgRW5lbXkgQm9hcmQgKGluIENPTUJBVF9QSEFTRSkgLS0+XG4gICAgICAgICAgPHNlY3Rpb24gY2xhc3M9XCJhcmVuYS1yb3dcIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJ6b25lLXdyYXBcIj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInpvbmUtaGVhZGVyXCI+XG4gICAgICAgICAgICAgICAgPHNwYW4+JHtzLnBoYXNlID09PSAnQ09NQkFUX1BIQVNFJyA/IHQoJ2VuZW15Qm9hcmRMYWJlbCcsIGxhbmcpIDogdCgnc2hvcExhYmVsJywgbGFuZyl9PC9zcGFuPlxuICAgICAgICAgICAgICAgIDxzcGFuPlxuICAgICAgICAgICAgICAgICAgJHtcbiAgICAgICAgICAgICAgICAgICAgcy5waGFzZSA9PT0gJ0NPTUJBVF9QSEFTRSdcbiAgICAgICAgICAgICAgICAgICAgICA/IGA8YnV0dG9uIGNsYXNzPVwiaW5saW5lLXNwZWVkLXBpbGxcIiBkYXRhLWFjdGlvbj1cInRvZ2dsZS1zcGVlZFwiPlx1MjZBMSAke3QoJ3NwZWVkTGFiZWwnLCBsYW5nKX0gJHtzLmNvbWJhdFNwZWVkfXg8L2J1dHRvbj4gJHtzLmNvbWJhdEVuZW15Qm9hcmQubGVuZ3RofS8ke01BWF9CT0FSRH1gXG4gICAgICAgICAgICAgICAgICAgICAgOiAocy5zaG9wRnJvemVuID8gJ1x1Mjc0NCcgOiAnJylcbiAgICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICA8L3NwYW4+XG4gICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiY2FyZHMtcm93ICR7cy5waGFzZSA9PT0gJ0NPTUJBVF9QSEFTRScgPyAndG9rZW4tcm93JyA6ICcnfSAke3MucGhhc2UgPT09ICdTSE9QX1BIQVNFJyAmJiBzLnNob3BGcm96ZW4gPyAnZnJvemVuLXNob3AnIDogJyd9XCIgZGF0YS16b25lPVwidXBwZXJcIj5cbiAgICAgICAgICAgICAgICAke1xuICAgICAgICAgICAgICAgICAgcy5waGFzZSA9PT0gJ0NPTUJBVF9QSEFTRSdcbiAgICAgICAgICAgICAgICAgICAgPyB0aGlzLnJlbmRlckNvbWJhdFJvdyhzLmNvbWJhdEVuZW15Qm9hcmQsICdlbmVteScpXG4gICAgICAgICAgICAgICAgICAgIDogdGhpcy5yZW5kZXJTaG9wUm93KClcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPC9kaXY+XG5cbiAgICAgICAgICAgICR7dGhpcy5yZW5kZXJBY3Rpb25Eb2NrKCl9XG4gICAgICAgICAgPC9zZWN0aW9uPlxuXG4gICAgICAgICAgPCEtLSBMb3dlciBBcmVuYSBSb3c6IFBsYXllciBCb2FyZCAoU2xlZWsgT3ZhbC9NZWRhbGxpb24gVG9rZW5zKSAtLT5cbiAgICAgICAgICA8c2VjdGlvbiBjbGFzcz1cImFyZW5hLXJvd1wiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInpvbmUtd3JhcFwiPlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiem9uZS1oZWFkZXJcIj5cbiAgICAgICAgICAgICAgICA8c3Bhbj4ke1xuICAgICAgICAgICAgICAgICAgcy5tZW50b3JUYXJnZXRpbmdcbiAgICAgICAgICAgICAgICAgICAgPyBgPHN0cm9uZyBjbGFzcz1cInRhcmdldC1oaW50LWhpZ2hsaWdodFwiPiR7dCgnbWVudG9yVGFyZ2V0SGludCcsIGxhbmcpfTwvc3Ryb25nPiA8YnV0dG9uIGNsYXNzPVwibWluaS1jdHJsLWJ0blwiIGRhdGEtYWN0aW9uPVwiY2FuY2VsLW1lbnRvci10YXJnZXRcIj4ke3QoJ2NhbmNlbFNlbGVjdCcsIGxhbmcpfTwvYnV0dG9uPmBcbiAgICAgICAgICAgICAgICAgICAgOiBpc1NwZWxsU2VsZWN0ZWRcbiAgICAgICAgICAgICAgICAgICAgICA/IHQoJ3NlbGVjdFRhcmdldEhpbnQnLCBsYW5nKVxuICAgICAgICAgICAgICAgICAgICAgIDogdCgncGxheWVyQm9hcmRMYWJlbCcsIGxhbmcpXG4gICAgICAgICAgICAgICAgfTwvc3Bhbj5cbiAgICAgICAgICAgICAgICA8c3Bhbj4keyhzLnBoYXNlID09PSAnQ09NQkFUX1BIQVNFJyA/IHMuY29tYmF0UGxheWVyQm9hcmQgOiBzLnBsYXllckJvYXJkKS5sZW5ndGh9LyR7TUFYX0JPQVJEfTwvc3Bhbj5cbiAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJjYXJkcy1yb3cgdG9rZW4tcm93ICR7c2VsZWN0ZWRIYW5kSXRlbT8ua2luZCA9PT0gJ21pbmlvbicgPyAnZHJvcC1yZWFkeScgOiAnJ31cIiBkYXRhLXpvbmU9XCJwbGF5ZXItYm9hcmRcIj5cbiAgICAgICAgICAgICAgICAke1xuICAgICAgICAgICAgICAgICAgcy5waGFzZSA9PT0gJ0NPTUJBVF9QSEFTRSdcbiAgICAgICAgICAgICAgICAgICAgPyB0aGlzLnJlbmRlckNvbWJhdFJvdyhzLmNvbWJhdFBsYXllckJvYXJkLCAncGxheWVyJylcbiAgICAgICAgICAgICAgICAgICAgOiB0aGlzLnJlbmRlclBsYXllckJvYXJkUm93KGlzU3BlbGxTZWxlY3RlZCB8fCBzLm1lbnRvclRhcmdldGluZylcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPC9kaXY+XG5cbiAgICAgICAgICAgICR7dGhpcy5yZW5kZXJMb3dlclNpZGVEb2NrKCl9XG4gICAgICAgICAgPC9zZWN0aW9uPlxuXG4gICAgICAgICAgJHtcbiAgICAgICAgICAgIHMuY29tYmF0QW5pbS5lZmZlY3RCYW5uZXJcbiAgICAgICAgICAgICAgPyBgPGRpdiBjbGFzcz1cImNlbnRlci1iYW5uZXJcIj4ke3RoaXMuZXNjYXBlSHRtbChzLmNvbWJhdEFuaW0uZWZmZWN0QmFubmVyKX08L2Rpdj5gXG4gICAgICAgICAgICAgIDogJydcbiAgICAgICAgICB9XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9tYWluPlxuXG4gICAgICA8IS0tIEJvdHRvbSBIYW5kIFRyYXkgLS0+XG4gICAgICA8Zm9vdGVyIGNsYXNzPVwiaGFuZC10cmF5XCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJoYW5kLWhlYWRlclwiPlxuICAgICAgICAgIDxzcGFuPiR7dCgnaGFuZExhYmVsJywgbGFuZyl9ICgke3MucGxheWVySGFuZC5sZW5ndGh9LyR7TUFYX0hBTkR9KTwvc3Bhbj5cbiAgICAgICAgICA8c3Bhbj4ke3NlbGVjdGVkSGFuZEl0ZW0/LmtpbmQgPT09ICdtaW5pb24nID8gYDxidXR0b24gY2xhc3M9XCJtaW5pLWN0cmwtYnRuXCIgZGF0YS1hY3Rpb249XCJkZXBsb3ktc2VsZWN0ZWRcIj4ke3QoJ3BsYXlTZWxlY3RlZCcsIGxhbmcpfTwvYnV0dG9uPiA8YnV0dG9uIGNsYXNzPVwibWluaS1jdHJsLWJ0blwiIGRhdGEtYWN0aW9uPVwiY2FuY2VsLXNlbGVjdFwiPiR7dCgnY2FuY2VsU2VsZWN0JywgbGFuZyl9PC9idXR0b24+YCA6ICcnfTwvc3Bhbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJoYW5kLWNhcmRzXCIgZGF0YS16b25lPVwiaGFuZFwiPlxuICAgICAgICAgICR7dGhpcy5yZW5kZXJIYW5kQ2FyZHMoKX1cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L2Zvb3Rlcj5cblxuICAgICAgJHt0aGlzLnJlbmRlclRvb2x0aXAoKX1cbiAgICAgICR7dGhpcy5lbmdpbmUudG9hc3RNZXNzYWdlID8gYDxkaXYgY2xhc3M9XCJ0b2FzdC1iYW5uZXJcIj4ke3RoaXMuZXNjYXBlSHRtbCh0aGlzLmVuZ2luZS50b2FzdE1lc3NhZ2UudGV4dCl9PC9kaXY+YCA6ICcnfVxuICAgICAgJHtzLnBoYXNlID09PSAnTUVOVE9SX1NFTEVDVCcgPyB0aGlzLnJlbmRlck1lbnRvclNlbGVjdE1vZGFsKCkgOiAnJ31cbiAgICAgICR7cy5waGFzZSA9PT0gJ0RJU0NPVkVSWV9NT0RBTCcgPyB0aGlzLnJlbmRlckRpc2NvdmVyeU1vZGFsKCkgOiAnJ31cbiAgICAgICR7cy5waGFzZSA9PT0gJ0dBTUVfT1ZFUicgPyB0aGlzLnJlbmRlckdhbWVPdmVyTW9kYWwoKSA6ICcnfVxuICAgICAgJHt0aGlzLnNob3dHdWlkZSA/IHRoaXMucmVuZGVyR3VpZGVNb2RhbCgpIDogJyd9XG4gICAgICAke3RoaXMuc2hvd0hpc3RvcnkgPyB0aGlzLnJlbmRlckhpc3RvcnlNb2RhbCgpIDogJyd9XG4gICAgICAke3RoaXMuc2hvd1N0YXRzID8gdGhpcy5yZW5kZXJTdGF0c01vZGFsKCkgOiAnJ31cbiAgICBgO1xuXG4gICAgdGhpcy5yb290LmlubmVySFRNTCA9IGh0bWw7XG4gICAgdGhpcy5iaW5kRXZlbnRzKCk7XG5cbiAgICBpZiAocy5waGFzZSA9PT0gJ0NPTUJBVF9QSEFTRScpIHtcbiAgICAgIHRoaXMuYXBwbHlDb21iYXRNb3Rpb25FZmZlY3RzKCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMubGFzdEFuaW1hdGVkU3RyaWtlU2VxID0gLTE7XG4gICAgfVxuICB9XG5cbiAgLyoqXG4gICAqIENvbXB1dGVzIGV4YWN0IHZlY3RvciBsdW5nZSBiZXR3ZWVuIGF0dGFja2VyIGFuZCB0YXJnZXQgdG9rZW5zIGFuZCBkcmF3c1xuICAgKiBjb2xsaXNpb24gc2hvY2t3YXZlcywgYXR0YWNrIGJlYW0sIGNsZWF2ZSBhcmMsIHNoaWVsZCBzaGF0dGVyLCBhbmQgcmVib3JuIHJpbmdzLlxuICAgKi9cbiAgcHJpdmF0ZSBhcHBseUNvbWJhdE1vdGlvbkVmZmVjdHMoKTogdm9pZCB7XG4gICAgY29uc3QgYW5pbSA9IHRoaXMuZW5naW5lLnN0YXRlLmNvbWJhdEFuaW07XG4gICAgY29uc3Qgc3RhZ2UgPSB0aGlzLnJvb3QucXVlcnlTZWxlY3RvcjxIVE1MRWxlbWVudD4oJ1tkYXRhLXN0YWdlPVwidGFibGVcIl0nKTtcbiAgICBjb25zdCBmeExheWVyID0gdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3I8SFRNTEVsZW1lbnQ+KCdbZGF0YS1sYXllcj1cImNvbWJhdC1meFwiXScpO1xuICAgIGlmICghc3RhZ2UgfHwgIWZ4TGF5ZXIpIHJldHVybjtcblxuICAgIGlmICghYW5pbS5hdHRhY2tlclVpZCB8fCAhYW5pbS5wcmltYXJ5RGVmZW5kZXJVaWQpIHJldHVybjtcblxuICAgIGNvbnN0IHN0YWdlUmVjdCA9IHN0YWdlLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgIGNvbnN0IGF0dGFja2VyRWwgPSBzdGFnZS5xdWVyeVNlbGVjdG9yPEhUTUxFbGVtZW50PihgW2RhdGEtY29tYmF0LXVpZD1cIiR7YW5pbS5hdHRhY2tlclVpZH1cIl1gKTtcbiAgICBjb25zdCBwcmltYXJ5RGVmRWwgPSBzdGFnZS5xdWVyeVNlbGVjdG9yPEhUTUxFbGVtZW50PihgW2RhdGEtY29tYmF0LXVpZD1cIiR7YW5pbS5wcmltYXJ5RGVmZW5kZXJVaWR9XCJdYCk7XG5cbiAgICBjb25zdCBjZW50ZXJPZiA9IChlbDogSFRNTEVsZW1lbnQpID0+IHtcbiAgICAgIGNvbnN0IHIgPSBlbC5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIHg6IHIubGVmdCAtIHN0YWdlUmVjdC5sZWZ0ICsgci53aWR0aCAvIDIsXG4gICAgICAgIHk6IHIudG9wIC0gc3RhZ2VSZWN0LnRvcCArIHIuaGVpZ2h0IC8gMixcbiAgICAgICAgdzogci53aWR0aCxcbiAgICAgICAgaDogci5oZWlnaHQsXG4gICAgICB9O1xuICAgIH07XG5cbiAgICBjb25zdCBpc0ZyZXNoU3RyaWtlID0gYW5pbS5zdHJpa2VTZXEgIT09IHRoaXMubGFzdEFuaW1hdGVkU3RyaWtlU2VxO1xuICAgIHRoaXMubGFzdEFuaW1hdGVkU3RyaWtlU2VxID0gYW5pbS5zdHJpa2VTZXE7XG5cbiAgICBpZiAoYXR0YWNrZXJFbCAmJiBwcmltYXJ5RGVmRWwpIHtcbiAgICAgIGNvbnN0IGEgPSBjZW50ZXJPZihhdHRhY2tlckVsKTtcbiAgICAgIGNvbnN0IGQgPSBjZW50ZXJPZihwcmltYXJ5RGVmRWwpO1xuICAgICAgLy8gTHVuZ2UgfjcyJSBvZiB0aGUgdmVjdG9yIHNvIHRva2VucyB2aXNpYmx5IGNvbGxpZGUgZWRnZS10by1lZGdlXG4gICAgICBjb25zdCBkeCA9IChkLnggLSBhLngpICogMC43MjtcbiAgICAgIGNvbnN0IGR5ID0gKGQueSAtIGEueSkgKiAwLjcyO1xuICAgICAgYXR0YWNrZXJFbC5zdHlsZS5zZXRQcm9wZXJ0eSgnLS1sdW5nZS14JywgYCR7ZHgudG9GaXhlZCgxKX1weGApO1xuICAgICAgYXR0YWNrZXJFbC5zdHlsZS5zZXRQcm9wZXJ0eSgnLS1sdW5nZS15JywgYCR7ZHkudG9GaXhlZCgxKX1weGApO1xuICAgICAgYXR0YWNrZXJFbC5jbGFzc0xpc3QuYWRkKCdsdW5nZS1zdHJpa2UnKTtcblxuICAgICAgY29uc3QgYmVhbUNvbG9yID1cbiAgICAgICAgYW5pbS5hdHRhY2tUeXBlID09PSAnY2xlYXZlJ1xuICAgICAgICAgID8gJyNjMDg0ZmMnXG4gICAgICAgICAgOiBhbmltLmF0dGFja1R5cGUgPT09ICdyYWRpYXRpb24nXG4gICAgICAgICAgICA/ICcjMzRkMzk5J1xuICAgICAgICAgICAgOiBhbmltLmF0dGFja1R5cGUgPT09ICdidWZmJ1xuICAgICAgICAgICAgICA/ICcjMzhiZGY4J1xuICAgICAgICAgICAgICA6IGFuaW0uYXR0YWNrZXJTaWRlID09PSAncGxheWVyJ1xuICAgICAgICAgICAgICAgID8gJyNmYmJmMjQnXG4gICAgICAgICAgICAgICAgOiAnI2Y4NzE3MSc7XG5cbiAgICAgIC8vIEJ1aWxkIFNWRyBhdHRhY2sgdHJhaWwgKyBnbG93aW5nIGF0dGFja2VyIHJpbmcgKyB0YXJnZXQgcmV0aWNsZSArIGltcGFjdCBzbGFzaCArIHNwYXJrc1xuICAgICAgY29uc3Qgc3BhcmtzOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCAxMDsgaSsrKSB7XG4gICAgICAgIGNvbnN0IGFuZ2xlID0gKE1hdGguUEkgKiAyICogaSkgLyAxMCArIDAuMjtcbiAgICAgICAgY29uc3QgcjEgPSAxMjtcbiAgICAgICAgY29uc3QgcjIgPSBpICUgMiA9PT0gMCA/IDQ0IDogMzI7XG4gICAgICAgIHNwYXJrcy5wdXNoKFxuICAgICAgICAgIGA8bGluZSB4MT1cIiR7KGQueCArIE1hdGguY29zKGFuZ2xlKSAqIHIxKS50b0ZpeGVkKDEpfVwiIHkxPVwiJHsoZC55ICsgTWF0aC5zaW4oYW5nbGUpICogcjEpLnRvRml4ZWQoMSl9XCIgeDI9XCIkeyhkLnggKyBNYXRoLmNvcyhhbmdsZSkgKiByMikudG9GaXhlZCgxKX1cIiB5Mj1cIiR7KGQueSArIE1hdGguc2luKGFuZ2xlKSAqIHIyKS50b0ZpeGVkKDEpfVwiIHN0cm9rZT1cIiR7YmVhbUNvbG9yfVwiIHN0cm9rZS13aWR0aD1cIiR7aSAlIDIgPT09IDAgPyAnMycgOiAnMid9XCIgc3Ryb2tlLWxpbmVjYXA9XCJyb3VuZFwiIGNsYXNzPVwiZngtc3BhcmtcIi8+YFxuICAgICAgICApO1xuICAgICAgfVxuXG4gICAgICAvLyBHbG93aW5nIGF0dGFja2VyIG9yaWdpbiByaW5nIHNvIGl0J3MgdW5taXN0YWthYmxlIHdobyBpbml0aWF0ZWQgdGhlIGF0dGFja1xuICAgICAgY29uc3QgYXR0YWNrZXJSaW5nU3ZnID0gYFxuICAgICAgICA8Y2lyY2xlIGN4PVwiJHthLngudG9GaXhlZCgxKX1cIiBjeT1cIiR7YS55LnRvRml4ZWQoMSl9XCIgcj1cIjQyXCIgZmlsbD1cIm5vbmVcIiBzdHJva2U9XCIke2JlYW1Db2xvcn1cIiBzdHJva2Utd2lkdGg9XCIzLjVcIiBjbGFzcz1cImZ4LWF0dGFja2VyLXJpbmdcIi8+XG4gICAgICBgO1xuXG4gICAgICAvLyBUYXJnZXQgcmV0aWNsZSAmIGltcGFjdCBzbGFzaCBjcm9zcyBvbiBwcmltYXJ5IGRlZmVuZGVyXG4gICAgICBjb25zdCB0YXJnZXRSZXRpY2xlU3ZnID0gYFxuICAgICAgICA8Y2lyY2xlIGN4PVwiJHtkLngudG9GaXhlZCgxKX1cIiBjeT1cIiR7ZC55LnRvRml4ZWQoMSl9XCIgcj1cIjQ0XCIgZmlsbD1cIm5vbmVcIiBzdHJva2U9XCIke2JlYW1Db2xvcn1cIiBzdHJva2Utd2lkdGg9XCIyLjZcIiBzdHJva2UtZGFzaGFycmF5PVwiOSA2XCIgY2xhc3M9XCJmeC10YXJnZXQtcmV0aWNsZVwiLz5cbiAgICAgICAgPGxpbmUgeDE9XCIkeyhkLnggLSAyNCkudG9GaXhlZCgxKX1cIiB5MT1cIiR7KGQueSAtIDI0KS50b0ZpeGVkKDEpfVwiIHgyPVwiJHsoZC54ICsgMjQpLnRvRml4ZWQoMSl9XCIgeTI9XCIkeyhkLnkgKyAyNCkudG9GaXhlZCgxKX1cIiBzdHJva2U9XCIjZmZmXCIgc3Ryb2tlLXdpZHRoPVwiMy42XCIgc3Ryb2tlLWxpbmVjYXA9XCJyb3VuZFwiIGNsYXNzPVwiZngtc2xhc2gtbGluZVwiLz5cbiAgICAgICAgPGxpbmUgeDE9XCIkeyhkLnggKyAyNCkudG9GaXhlZCgxKX1cIiB5MT1cIiR7KGQueSAtIDI0KS50b0ZpeGVkKDEpfVwiIHgyPVwiJHsoZC54IC0gMjQpLnRvRml4ZWQoMSl9XCIgeTI9XCIkeyhkLnkgKyAyNCkudG9GaXhlZCgxKX1cIiBzdHJva2U9XCIke2JlYW1Db2xvcn1cIiBzdHJva2Utd2lkdGg9XCIzLjJcIiBzdHJva2UtbGluZWNhcD1cInJvdW5kXCIgY2xhc3M9XCJmeC1zbGFzaC1saW5lXCIvPlxuICAgICAgYDtcblxuICAgICAgLy8gQ2xlYXZlIGNyZXNjZW50IHN3ZWVwIGFjcm9zcyB0YXJnZXQgJiBuZWlnaGJvcnNcbiAgICAgIGxldCBjbGVhdmVTdmcgPSAnJztcbiAgICAgIGlmIChhbmltLmF0dGFja1R5cGUgPT09ICdjbGVhdmUnKSB7XG4gICAgICAgIGNsZWF2ZVN2ZyA9IGBcbiAgICAgICAgICA8cGF0aCBkPVwiTSAkeyhkLnggLSAxMTUpLnRvRml4ZWQoMSl9ICR7KGQueSArIDE4KS50b0ZpeGVkKDEpfSBRICR7ZC54LnRvRml4ZWQoMSl9ICR7KGQueSAtIDM4KS50b0ZpeGVkKDEpfSAkeyhkLnggKyAxMTUpLnRvRml4ZWQoMSl9ICR7KGQueSArIDE4KS50b0ZpeGVkKDEpfVwiXG4gICAgICAgICAgICBmaWxsPVwibm9uZVwiIHN0cm9rZT1cIiNjMDg0ZmNcIiBzdHJva2Utd2lkdGg9XCI3XCIgc3Ryb2tlLWxpbmVjYXA9XCJyb3VuZFwiIGNsYXNzPVwiZngtY2xlYXZlLWFyY1wiLz5cbiAgICAgICAgICA8cGF0aCBkPVwiTSAkeyhkLnggLSAxMDUpLnRvRml4ZWQoMSl9ICR7KGQueSArIDE0KS50b0ZpeGVkKDEpfSBRICR7ZC54LnRvRml4ZWQoMSl9ICR7KGQueSAtIDI4KS50b0ZpeGVkKDEpfSAkeyhkLnggKyAxMDUpLnRvRml4ZWQoMSl9ICR7KGQueSArIDE0KS50b0ZpeGVkKDEpfVwiXG4gICAgICAgICAgICBmaWxsPVwibm9uZVwiIHN0cm9rZT1cIiNmNWQwZmVcIiBzdHJva2Utd2lkdGg9XCIyLjVcIiBzdHJva2UtbGluZWNhcD1cInJvdW5kXCIgY2xhc3M9XCJmeC1jbGVhdmUtYXJjXCIvPlxuICAgICAgICBgO1xuICAgICAgfVxuXG4gICAgICAvLyBTaGllbGQgc2hhdHRlciBidXJzdHNcbiAgICAgIGxldCBzaGllbGRTdmcgPSAnJztcbiAgICAgIGZvciAoY29uc3QgdWlkIG9mIGFuaW0uc2hpZWxkQnJva2VuVWlkcykge1xuICAgICAgICBjb25zdCBlbCA9IHN0YWdlLnF1ZXJ5U2VsZWN0b3I8SFRNTEVsZW1lbnQ+KGBbZGF0YS1jb21iYXQtdWlkPVwiJHt1aWR9XCJdYCk7XG4gICAgICAgIGlmIChlbCkge1xuICAgICAgICAgIGNvbnN0IGMgPSBjZW50ZXJPZihlbCk7XG4gICAgICAgICAgc2hpZWxkU3ZnICs9IGBcbiAgICAgICAgICAgIDxjaXJjbGUgY3g9XCIke2MueC50b0ZpeGVkKDEpfVwiIGN5PVwiJHtjLnkudG9GaXhlZCgxKX1cIiByPVwiNDBcIiBmaWxsPVwibm9uZVwiIHN0cm9rZT1cIiMzOGJkZjhcIiBzdHJva2Utd2lkdGg9XCI0LjVcIiBzdHJva2UtZGFzaGFycmF5PVwiMTAgNlwiIGNsYXNzPVwiZngtc2hpZWxkLXNoYXR0ZXJcIi8+XG4gICAgICAgICAgYDtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBSZWJvcm4gcmluZ3NcbiAgICAgIGxldCByZWJvcm5TdmcgPSAnJztcbiAgICAgIGZvciAoY29uc3QgdWlkIG9mIGFuaW0ucmVib3JuVWlkcykge1xuICAgICAgICBjb25zdCBlbCA9IHN0YWdlLnF1ZXJ5U2VsZWN0b3I8SFRNTEVsZW1lbnQ+KGBbZGF0YS1jb21iYXQtdWlkPVwiJHt1aWR9XCJdYCk7XG4gICAgICAgIGlmIChlbCkge1xuICAgICAgICAgIGNvbnN0IGMgPSBjZW50ZXJPZihlbCk7XG4gICAgICAgICAgcmVib3JuU3ZnICs9IGBcbiAgICAgICAgICAgIDxjaXJjbGUgY3g9XCIke2MueC50b0ZpeGVkKDEpfVwiIGN5PVwiJHtjLnkudG9GaXhlZCgxKX1cIiByPVwiMzZcIiBmaWxsPVwibm9uZVwiIHN0cm9rZT1cIiNmZGUwNDdcIiBzdHJva2Utd2lkdGg9XCIzLjhcIiBjbGFzcz1cImZ4LXJlYm9ybi1yaW5nXCIvPlxuICAgICAgICAgIGA7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgaWYgKGlzRnJlc2hTdHJpa2UgfHwgZnhMYXllci5pbm5lckhUTUwgPT09ICcnKSB7XG4gICAgICAgIGZ4TGF5ZXIuaW5uZXJIVE1MID0gYFxuICAgICAgICAgIDxzdmcgY2xhc3M9XCJjb21iYXQtZngtc3ZnXCIgdmlld0JveD1cIjAgMCAke01hdGgubWF4KDEsIHN0YWdlUmVjdC53aWR0aCl9ICR7TWF0aC5tYXgoMSwgc3RhZ2VSZWN0LmhlaWdodCl9XCI+XG4gICAgICAgICAgICAke2F0dGFja2VyUmluZ1N2Z31cbiAgICAgICAgICAgIDxsaW5lIHgxPVwiJHthLngudG9GaXhlZCgxKX1cIiB5MT1cIiR7YS55LnRvRml4ZWQoMSl9XCIgeDI9XCIke2QueC50b0ZpeGVkKDEpfVwiIHkyPVwiJHtkLnkudG9GaXhlZCgxKX1cIlxuICAgICAgICAgICAgICBzdHJva2U9XCIke2JlYW1Db2xvcn1cIiBzdHJva2Utd2lkdGg9XCI1LjVcIiBzdHJva2UtbGluZWNhcD1cInJvdW5kXCIgc3Ryb2tlLWRhc2hhcnJheT1cIjEyIDhcIiBjbGFzcz1cImZ4LWJlYW1cIi8+XG4gICAgICAgICAgICA8Y2lyY2xlIGN4PVwiJHtkLngudG9GaXhlZCgxKX1cIiBjeT1cIiR7ZC55LnRvRml4ZWQoMSl9XCIgcj1cIjMwXCIgZmlsbD1cIiR7YmVhbUNvbG9yfVwiIGZpbGwtb3BhY2l0eT1cIjAuMzJcIiBzdHJva2U9XCIke2JlYW1Db2xvcn1cIiBzdHJva2Utd2lkdGg9XCIzLjJcIiBjbGFzcz1cImZ4LXNob2Nrd2F2ZVwiLz5cbiAgICAgICAgICAgICR7dGFyZ2V0UmV0aWNsZVN2Z31cbiAgICAgICAgICAgICR7c3BhcmtzLmpvaW4oJycpfVxuICAgICAgICAgICAgJHtjbGVhdmVTdmd9XG4gICAgICAgICAgICAke3NoaWVsZFN2Z31cbiAgICAgICAgICAgICR7cmVib3JuU3ZnfVxuICAgICAgICAgIDwvc3ZnPlxuICAgICAgICBgO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyVGFibGVNb3RpZnModGhlbWU6IFRhYmxlVGhlbWVJZCk6IHN0cmluZyB7XG4gICAgc3dpdGNoICh0aGVtZSkge1xuICAgICAgY2FzZSAnb2JzZXJ2YXRvcnknOlxuICAgICAgICByZXR1cm4gYFxuICAgICAgICAgIDxzdmcgY2xhc3M9XCJjaGFsay1kb29kbGVzXCIgdmlld0JveD1cIjAgMCAxMDAwIDUwMFwiIHByZXNlcnZlQXNwZWN0UmF0aW89XCJub25lXCIgYXJpYS1oaWRkZW49XCJ0cnVlXCI+XG4gICAgICAgICAgICA8Y2lyY2xlIGN4PVwiNTAwXCIgY3k9XCIyNTBcIiByPVwiMTkwXCIgZmlsbD1cIm5vbmVcIiBzdHJva2U9XCIjZmRlMDQ3XCIgc3Ryb2tlLXdpZHRoPVwiMVwiIHN0cm9rZS1kYXNoYXJyYXk9XCI1IDdcIi8+XG4gICAgICAgICAgICA8Y2lyY2xlIGN4PVwiNTAwXCIgY3k9XCIyNTBcIiByPVwiMTIwXCIgZmlsbD1cIm5vbmVcIiBzdHJva2U9XCIjOTNjNWZkXCIgc3Ryb2tlLXdpZHRoPVwiMC45XCIgc3Ryb2tlLWRhc2hhcnJheT1cIjMgNlwiLz5cbiAgICAgICAgICAgIDxlbGxpcHNlIGN4PVwiNTAwXCIgY3k9XCIyNTBcIiByeD1cIjMzMFwiIHJ5PVwiMTEwXCIgdHJhbnNmb3JtPVwicm90YXRlKC0xMiA1MDAgMjUwKVwiIGZpbGw9XCJub25lXCIgc3Ryb2tlPVwiI2ZkZTY4YVwiIHN0cm9rZS13aWR0aD1cIjAuOVwiIHN0cm9rZS1kYXNoYXJyYXk9XCI0IDhcIi8+XG4gICAgICAgICAgICA8cG9seWxpbmUgcG9pbnRzPVwiODUsMTE1IDE1NSw4MCAyMjUsMTMwIDI4MCw5MFwiIGZpbGw9XCJub25lXCIgc3Ryb2tlPVwiI2JhZTZmZFwiIHN0cm9rZS13aWR0aD1cIjEuMlwiLz5cbiAgICAgICAgICAgIDxwb2x5bGluZSBwb2ludHM9XCI3NDAsOTUgODE1LDE0MCA4ODUsOTUgOTM1LDE1NVwiIGZpbGw9XCJub25lXCIgc3Ryb2tlPVwiI2ZkZTY4YVwiIHN0cm9rZS13aWR0aD1cIjEuMlwiLz5cbiAgICAgICAgICAgIDxwb2x5bGluZSBwb2ludHM9XCI5MCwzOTAgMTY1LDQyNSAyNDAsMzgwIDMwMCw0MjBcIiBmaWxsPVwibm9uZVwiIHN0cm9rZT1cIiNmZGU2OGFcIiBzdHJva2Utd2lkdGg9XCIxLjFcIi8+XG4gICAgICAgICAgICA8cG9seWxpbmUgcG9pbnRzPVwiNzMwLDQxNSA4MDUsMzc1IDg3NSw0MjUgOTQwLDM4NVwiIGZpbGw9XCJub25lXCIgc3Ryb2tlPVwiI2JhZTZmZFwiIHN0cm9rZS13aWR0aD1cIjEuMVwiLz5cbiAgICAgICAgICAgIDxjaXJjbGUgY3g9XCI4NVwiIGN5PVwiMTE1XCIgcj1cIjNcIiBmaWxsPVwiI2ZlZjA4YVwiLz48Y2lyY2xlIGN4PVwiMTU1XCIgY3k9XCI4MFwiIHI9XCIzLjhcIiBmaWxsPVwiI2ZmZlwiLz5cbiAgICAgICAgICAgIDxjaXJjbGUgY3g9XCIyMjVcIiBjeT1cIjEzMFwiIHI9XCIyLjhcIiBmaWxsPVwiI2JhZTZmZFwiLz48Y2lyY2xlIGN4PVwiMjgwXCIgY3k9XCI5MFwiIHI9XCIzLjJcIiBmaWxsPVwiI2ZlZjA4YVwiLz5cbiAgICAgICAgICAgIDxjaXJjbGUgY3g9XCI3NDBcIiBjeT1cIjk1XCIgcj1cIjMuNVwiIGZpbGw9XCIjZmVmMDhhXCIvPjxjaXJjbGUgY3g9XCI4MTVcIiBjeT1cIjE0MFwiIHI9XCIyLjhcIiBmaWxsPVwiI2ZmZlwiLz5cbiAgICAgICAgICAgIDxjaXJjbGUgY3g9XCI4ODVcIiBjeT1cIjk1XCIgcj1cIjMuNlwiIGZpbGw9XCIjYmFlNmZkXCIvPjxjaXJjbGUgY3g9XCI5MzVcIiBjeT1cIjE1NVwiIHI9XCIyLjZcIiBmaWxsPVwiI2ZlZjA4YVwiLz5cbiAgICAgICAgICAgIDxjaXJjbGUgY3g9XCIxNjVcIiBjeT1cIjQyNVwiIHI9XCIzLjJcIiBmaWxsPVwiI2ZlZjA4YVwiLz48Y2lyY2xlIGN4PVwiODA1XCIgY3k9XCIzNzVcIiByPVwiMy41XCIgZmlsbD1cIiNmZmZcIi8+XG4gICAgICAgICAgPC9zdmc+XG4gICAgICAgIGA7XG4gICAgICBjYXNlICdhbGNoZW1pc3Rfb2FrJzpcbiAgICAgICAgcmV0dXJuIGBcbiAgICAgICAgICA8c3ZnIGNsYXNzPVwiY2hhbGstZG9vZGxlc1wiIHZpZXdCb3g9XCIwIDAgMTAwMCA1MDBcIiBwcmVzZXJ2ZUFzcGVjdFJhdGlvPVwibm9uZVwiIGFyaWEtaGlkZGVuPVwidHJ1ZVwiPlxuICAgICAgICAgICAgPGNpcmNsZSBjeD1cIjUwMFwiIGN5PVwiMjUwXCIgcj1cIjE2NVwiIGZpbGw9XCJub25lXCIgc3Ryb2tlPVwiI2ZiYmYyNFwiIHN0cm9rZS13aWR0aD1cIjEuM1wiLz5cbiAgICAgICAgICAgIDxjaXJjbGUgY3g9XCI1MDBcIiBjeT1cIjI1MFwiIHI9XCIxNTBcIiBmaWxsPVwibm9uZVwiIHN0cm9rZT1cIiMzNGQzOTlcIiBzdHJva2Utd2lkdGg9XCIwLjlcIiBzdHJva2UtZGFzaGFycmF5PVwiNiA1XCIvPlxuICAgICAgICAgICAgPHBvbHlnb24gcG9pbnRzPVwiNTAwLDkwIDYzOCwzMzAgMzYyLDMzMFwiIGZpbGw9XCJub25lXCIgc3Ryb2tlPVwiI2ZiYmYyNFwiIHN0cm9rZS13aWR0aD1cIjFcIi8+XG4gICAgICAgICAgICA8cG9seWdvbiBwb2ludHM9XCI1MDAsNDEwIDYzOCwxNzAgMzYyLDE3MFwiIGZpbGw9XCJub25lXCIgc3Ryb2tlPVwiIzM0ZDM5OVwiIHN0cm9rZS13aWR0aD1cIjAuOVwiLz5cbiAgICAgICAgICAgIDxjaXJjbGUgY3g9XCIxMTVcIiBjeT1cIjExNVwiIHI9XCI0NFwiIGZpbGw9XCJub25lXCIgc3Ryb2tlPVwiI2Y1OWUwYlwiIHN0cm9rZS13aWR0aD1cIjFcIiBzdHJva2UtZGFzaGFycmF5PVwiNCA1XCIvPlxuICAgICAgICAgICAgPGNpcmNsZSBjeD1cIjg4NVwiIGN5PVwiMTE1XCIgcj1cIjQ0XCIgZmlsbD1cIm5vbmVcIiBzdHJva2U9XCIjMzRkMzk5XCIgc3Ryb2tlLXdpZHRoPVwiMVwiIHN0cm9rZS1kYXNoYXJyYXk9XCI0IDVcIi8+XG4gICAgICAgICAgICA8Y2lyY2xlIGN4PVwiMTE1XCIgY3k9XCIzOTBcIiByPVwiNDRcIiBmaWxsPVwibm9uZVwiIHN0cm9rZT1cIiMzNGQzOTlcIiBzdHJva2Utd2lkdGg9XCIxXCIgc3Ryb2tlLWRhc2hhcnJheT1cIjQgNVwiLz5cbiAgICAgICAgICAgIDxjaXJjbGUgY3g9XCI4ODVcIiBjeT1cIjM5MFwiIHI9XCI0NFwiIGZpbGw9XCJub25lXCIgc3Ryb2tlPVwiI2Y1OWUwYlwiIHN0cm9rZS13aWR0aD1cIjFcIiBzdHJva2UtZGFzaGFycmF5PVwiNCA1XCIvPlxuICAgICAgICAgICAgPHRleHQgeD1cIjk1XCIgeT1cIjEyMlwiIGZpbGw9XCIjZmRlNjhhXCIgZm9udC1zaXplPVwiMThcIiBmb250LWZhbWlseT1cInNlcmlmXCI+XHUyNjk3IEF1PC90ZXh0PlxuICAgICAgICAgICAgPHRleHQgeD1cIjg2MlwiIHk9XCIxMjJcIiBmaWxsPVwiIzZlZTdiN1wiIGZvbnQtc2l6ZT1cIjE4XCIgZm9udC1mYW1pbHk9XCJzZXJpZlwiPkhnIFx1MjYzRjwvdGV4dD5cbiAgICAgICAgICA8L3N2Zz5cbiAgICAgICAgYDtcbiAgICAgIGNhc2UgJ2JvdGFuaWNhbCc6XG4gICAgICAgIHJldHVybiBgXG4gICAgICAgICAgPHN2ZyBjbGFzcz1cImNoYWxrLWRvb2RsZXNcIiB2aWV3Qm94PVwiMCAwIDEwMDAgNTAwXCIgcHJlc2VydmVBc3BlY3RSYXRpbz1cIm5vbmVcIiBhcmlhLWhpZGRlbj1cInRydWVcIj5cbiAgICAgICAgICAgIDxwYXRoIGQ9XCJNIDQwLDQ3MCBRIDExMCwzNjAgMjIwLDM0MCBRIDE0MCw0MjAgNDAsNDcwIFpcIiBmaWxsPVwiIzg2ZWZhY1wiIGZpbGwtb3BhY2l0eT1cIjAuMzVcIiBzdHJva2U9XCIjZmRlNjhhXCIgc3Ryb2tlLXdpZHRoPVwiMVwiLz5cbiAgICAgICAgICAgIDxwYXRoIGQ9XCJNIDk2MCw0NzAgUSA4OTAsMzYwIDc4MCwzNDAgUSA4NjAsNDIwIDk2MCw0NzAgWlwiIGZpbGw9XCIjODZlZmFjXCIgZmlsbC1vcGFjaXR5PVwiMC4zNVwiIHN0cm9rZT1cIiNmZGU2OGFcIiBzdHJva2Utd2lkdGg9XCIxXCIvPlxuICAgICAgICAgICAgPHBhdGggZD1cIk0gNDAsNDAgUSAxMzAsMTE1IDIxNSwxMjAgUSAxMjAsMTY1IDQwLDQwIFpcIiBmaWxsPVwiIzRhZGU4MFwiIGZpbGwtb3BhY2l0eT1cIjAuMjhcIiBzdHJva2U9XCIjZmRlNjhhXCIgc3Ryb2tlLXdpZHRoPVwiMVwiLz5cbiAgICAgICAgICAgIDxwYXRoIGQ9XCJNIDk2MCw0MCBRIDg3MCwxMTUgNzg1LDEyMCBRIDg4MCwxNjUgOTYwLDQwIFpcIiBmaWxsPVwiIzRhZGU4MFwiIGZpbGwtb3BhY2l0eT1cIjAuMjhcIiBzdHJva2U9XCIjZmRlNjhhXCIgc3Ryb2tlLXdpZHRoPVwiMVwiLz5cbiAgICAgICAgICAgIDxjaXJjbGUgY3g9XCI1MDBcIiBjeT1cIjI1MFwiIHI9XCIxNTVcIiBmaWxsPVwibm9uZVwiIHN0cm9rZT1cIiNmZGU2OGFcIiBzdHJva2Utd2lkdGg9XCIxXCIgc3Ryb2tlLWRhc2hhcnJheT1cIjUgNlwiLz5cbiAgICAgICAgICAgIDxwYXRoIGQ9XCJNIDUwMCwyNTAgQSAyNSwyNSAwIDAsMSA1MjUsMjc1IEEgNDUsNDUgMCAwLDEgNDgwLDMyMCBBIDc1LDc1IDAgMCwxIDQwNSwyNDUgQSAxMjAsMTIwIDAgMCwxIDUyNSwxMjVcIiBmaWxsPVwibm9uZVwiIHN0cm9rZT1cIiNiYmY3ZDBcIiBzdHJva2Utd2lkdGg9XCIxLjJcIiBzdHJva2UtZGFzaGFycmF5PVwiNCA1XCIvPlxuICAgICAgICAgICAgPHRleHQgeD1cIjY4XCIgeT1cIjI1NVwiIGZpbGw9XCIjZmRlNjhhXCIgZm9udC1zaXplPVwiMThcIiBmb250LWZhbWlseT1cInNlcmlmXCI+XHUwM0M2ID0gMS42MTg8L3RleHQ+XG4gICAgICAgICAgICA8dGV4dCB4PVwiODUwXCIgeT1cIjI1NVwiIGZpbGw9XCIjYmJmN2QwXCIgZm9udC1zaXplPVwiMThcIiBmb250LWZhbWlseT1cInNlcmlmXCI+XHVEODNDXHVERjNGIEZsb3JhPC90ZXh0PlxuICAgICAgICAgIDwvc3ZnPlxuICAgICAgICBgO1xuICAgICAgY2FzZSAnY2hhbGtib2FyZCc6XG4gICAgICBkZWZhdWx0OlxuICAgICAgICByZXR1cm4gYFxuICAgICAgICAgIDxzdmcgY2xhc3M9XCJjaGFsay1kb29kbGVzXCIgdmlld0JveD1cIjAgMCAxMDAwIDUwMFwiIHByZXNlcnZlQXNwZWN0UmF0aW89XCJub25lXCIgYXJpYS1oaWRkZW49XCJ0cnVlXCI+XG4gICAgICAgICAgICA8dGV4dCB4PVwiNDVcIiB5PVwiMTIwXCIgZmlsbD1cIiNlMmYxZThcIiBmb250LXNpemU9XCIyMlwiIGZvbnQtZmFtaWx5PVwic2VyaWZcIj5lXntpXHUwM0MwfSArIDEgPSAwPC90ZXh0PlxuICAgICAgICAgICAgPHRleHQgeD1cIjgyMFwiIHk9XCIxMDVcIiBmaWxsPVwiI2UyZjFlOFwiIGZvbnQtc2l6ZT1cIjIwXCIgZm9udC1mYW1pbHk9XCJzZXJpZlwiPkUgPSBtY1x1MDBCMjwvdGV4dD5cbiAgICAgICAgICAgIDx0ZXh0IHg9XCI4MFwiIHk9XCI0MjBcIiBmaWxsPVwiI2UyZjFlOFwiIGZvbnQtc2l6ZT1cIjE4XCIgZm9udC1mYW1pbHk9XCJzZXJpZlwiPkYgPSBHXHUwMEI3bVx1MjA4MW1cdTIwODIvclx1MDBCMjwvdGV4dD5cbiAgICAgICAgICAgIDx0ZXh0IHg9XCI3OTBcIiB5PVwiNDI1XCIgZmlsbD1cIiNlMmYxZThcIiBmb250LXNpemU9XCIxOVwiIGZvbnQtZmFtaWx5PVwic2VyaWZcIj5cdTIyMkIgZicnKHgpIGR4PC90ZXh0PlxuICAgICAgICAgICAgPGNpcmNsZSBjeD1cIjUwMFwiIGN5PVwiMjUwXCIgcj1cIjE0NVwiIGZpbGw9XCJub25lXCIgc3Ryb2tlPVwiI2UyZjFlOFwiIHN0cm9rZS13aWR0aD1cIjFcIiBzdHJva2UtZGFzaGFycmF5PVwiNiA4XCIvPlxuICAgICAgICAgICAgPGVsbGlwc2UgY3g9XCI1MDBcIiBjeT1cIjI1MFwiIHJ4PVwiMjYwXCIgcnk9XCI5MlwiIGZpbGw9XCJub25lXCIgc3Ryb2tlPVwiI2UyZjFlOFwiIHN0cm9rZS13aWR0aD1cIjAuOVwiIHN0cm9rZS1kYXNoYXJyYXk9XCI0IDdcIi8+XG4gICAgICAgICAgPC9zdmc+XG4gICAgICAgIGA7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJTaG9wUm93KCk6IHN0cmluZyB7XG4gICAgY29uc3QgcyA9IHRoaXMuZW5naW5lLnN0YXRlO1xuICAgIGNvbnN0IGxhbmcgPSBzLmxhbmc7XG4gICAgaWYgKHMuc2hvcC5sZW5ndGggPT09IDApIHtcbiAgICAgIHJldHVybiBgPGRpdiBjbGFzcz1cImVtcHR5LXNsb3QtaGludFwiPiR7dCgncmVyb2xsJywgbGFuZyl9PC9kaXY+YDtcbiAgICB9XG4gICAgcmV0dXJuIHMuc2hvcFxuICAgICAgLm1hcCgoc2xvdCkgPT4ge1xuICAgICAgICBjb25zdCBkZWYgPSBDQVJEX0JZX0lEW3Nsb3QuY2FyZElkXTtcbiAgICAgICAgcmV0dXJuIHRoaXMucmVuZGVyQ2FyZEh0bWwoe1xuICAgICAgICAgIGRlZixcbiAgICAgICAgICBhdGs6IGRlZi5hdGssXG4gICAgICAgICAgaHA6IGRlZi5ocCxcbiAgICAgICAgICBpc0dvbGRlbjogZmFsc2UsXG4gICAgICAgICAga2V5d29yZHM6IGRlZi5rZXl3b3JkcyxcbiAgICAgICAgICB1aWQ6IHNsb3QudWlkLFxuICAgICAgICAgIGNvbnRleHQ6ICdzaG9wJyxcbiAgICAgICAgICBjb3N0QmFkZ2U6IEJVWV9DT1NULFxuICAgICAgICB9KTtcbiAgICAgIH0pXG4gICAgICAuam9pbignJyk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclBsYXllckJvYXJkUm93KGlzU3BlbGxTZWxlY3RlZDogYm9vbGVhbik6IHN0cmluZyB7XG4gICAgY29uc3QgcyA9IHRoaXMuZW5naW5lLnN0YXRlO1xuICAgIGNvbnN0IGxhbmcgPSBzLmxhbmc7XG4gICAgaWYgKHMucGxheWVyQm9hcmQubGVuZ3RoID09PSAwKSB7XG4gICAgICByZXR1cm4gYDxkaXYgY2xhc3M9XCJlbXB0eS1zbG90LWhpbnRcIiBkYXRhLWFjdGlvbj1cImRlcGxveS1ib2FyZC1lbXB0eVwiPiR7dCgnZW1wdHlTbG90JywgbGFuZyl9PC9kaXY+YDtcbiAgICB9XG4gICAgcmV0dXJuIHMucGxheWVyQm9hcmRcbiAgICAgIC5tYXAoKG0sIGluZGV4KSA9PiB7XG4gICAgICAgIGNvbnN0IGRlZiA9IENBUkRfQllfSURbbS5jYXJkSWRdO1xuICAgICAgICBjb25zdCBzZWxlY3RlZCA9IHMuc2VsZWN0ZWRCb2FyZFVpZCA9PT0gbS51aWQ7XG4gICAgICAgIGNvbnN0IGRpc3BsYXlLZXl3b3JkczogS2V5d29yZFtdID1cbiAgICAgICAgICBtLnRlbXBBYnNvbHV0ZSAmJiAhbS5rZXl3b3Jkcy5pbmNsdWRlcygnYWJzb2x1dGUnKVxuICAgICAgICAgICAgPyBbLi4ubS5rZXl3b3JkcywgJ2Fic29sdXRlJ11cbiAgICAgICAgICAgIDogbS5rZXl3b3JkcztcbiAgICAgICAgcmV0dXJuIGBcbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiYm9hcmQtc2xvdC13cmFwXCIgZGF0YS1ib2FyZC1pbmRleD1cIiR7aW5kZXh9XCI+XG4gICAgICAgICAgICAke3RoaXMucmVuZGVyQ2FyZEh0bWwoe1xuICAgICAgICAgICAgICBkZWYsXG4gICAgICAgICAgICAgIGF0azogbS5hdGssXG4gICAgICAgICAgICAgIGhwOiBtLmhwLFxuICAgICAgICAgICAgICBpc0dvbGRlbjogbS5pc0dvbGRlbixcbiAgICAgICAgICAgICAga2V5d29yZHM6IGRpc3BsYXlLZXl3b3JkcyxcbiAgICAgICAgICAgICAgdWlkOiBtLnVpZCxcbiAgICAgICAgICAgICAgY29udGV4dDogJ2JvYXJkJyxcbiAgICAgICAgICAgICAgYm9hcmRJbmRleDogaW5kZXgsXG4gICAgICAgICAgICAgIHNlbGVjdGVkLFxuICAgICAgICAgICAgICBzcGVsbFRhcmdldGFibGU6IGlzU3BlbGxTZWxlY3RlZCxcbiAgICAgICAgICAgICAgYnVmZmVkQXRrOiBtLmF0a0J1ZmYgPiAwLFxuICAgICAgICAgICAgICBidWZmZWRIcDogbS5ocEJ1ZmYgPiAwLFxuICAgICAgICAgICAgfSl9XG4gICAgICAgICAgICAke1xuICAgICAgICAgICAgICBzZWxlY3RlZFxuICAgICAgICAgICAgICAgID8gYDxkaXYgY2xhc3M9XCJpbmxpbmUtYm9hcmQtY29udHJvbHNcIj5cbiAgICAgICAgICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cIm1pbmktY3RybC1idG4gZGFuZ2VyXCIgZGF0YS1hY3Rpb249XCJzZWxsLW1pbmlvblwiIGRhdGEtdWlkPVwiJHttLnVpZH1cIj5cdTI2OTYgJHt0KCdzZWxsUXVpY2tCdG4nLCBsYW5nKX08L2J1dHRvbj5cbiAgICAgICAgICAgICAgICAgIDwvZGl2PmBcbiAgICAgICAgICAgICAgICA6ICcnXG4gICAgICAgICAgICB9XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIGA7XG4gICAgICB9KVxuICAgICAgLmpvaW4oJycpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJDb21iYXRSb3coYm9hcmQ6IE1pbmlvbkluc3RhbmNlW10sIHNpZGU6ICdwbGF5ZXInIHwgJ2VuZW15Jyk6IHN0cmluZyB7XG4gICAgaWYgKGJvYXJkLmxlbmd0aCA9PT0gMCkge1xuICAgICAgcmV0dXJuIGA8ZGl2IGNsYXNzPVwiZW1wdHktc2xvdC1oaW50XCI+XHUyMDE0PC9kaXY+YDtcbiAgICB9XG4gICAgY29uc3QgYW5pbSA9IHRoaXMuZW5naW5lLnN0YXRlLmNvbWJhdEFuaW07XG4gICAgcmV0dXJuIGJvYXJkXG4gICAgICAubWFwKChtKSA9PiB7XG4gICAgICAgIGNvbnN0IGRlZiA9IENBUkRfQllfSURbbS5jYXJkSWRdO1xuICAgICAgICBjb25zdCBleHRyYUNsYXNzZXM6IHN0cmluZ1tdID0gW107XG4gICAgICAgIGlmIChhbmltLmF0dGFja2VyVWlkID09PSBtLnVpZCkge1xuICAgICAgICAgIGV4dHJhQ2xhc3Nlcy5wdXNoKHNpZGUgPT09ICdwbGF5ZXInID8gJ2F0dGFja2luZy11cCcgOiAnYXR0YWNraW5nLWRvd24nKTtcbiAgICAgICAgfVxuICAgICAgICBpZiAoYW5pbS5kZWZlbmRlclVpZHMuaW5jbHVkZXMobS51aWQpKSB7XG4gICAgICAgICAgZXh0cmFDbGFzc2VzLnB1c2goJ2RlZmVuZGluZy1oaXQnKTtcbiAgICAgICAgfVxuICAgICAgICBpZiAoYW5pbS5zaGllbGRCcm9rZW5VaWRzLmluY2x1ZGVzKG0udWlkKSkge1xuICAgICAgICAgIGV4dHJhQ2xhc3Nlcy5wdXNoKCdzaGllbGQtYnJva2VuLWZsYXNoJyk7XG4gICAgICAgIH1cbiAgICAgICAgaWYgKGFuaW0ucmVib3JuVWlkcy5pbmNsdWRlcyhtLnVpZCkpIHtcbiAgICAgICAgICBleHRyYUNsYXNzZXMucHVzaCgncmVib3JuLXBvcCcpO1xuICAgICAgICB9XG4gICAgICAgIHJldHVybiB0aGlzLnJlbmRlckNhcmRIdG1sKHtcbiAgICAgICAgICBkZWYsXG4gICAgICAgICAgYXRrOiBtLmF0ayxcbiAgICAgICAgICBocDogTWF0aC5tYXgoMCwgbS5ocCksXG4gICAgICAgICAgaXNHb2xkZW46IG0uaXNHb2xkZW4sXG4gICAgICAgICAga2V5d29yZHM6IG0ua2V5d29yZHMsXG4gICAgICAgICAgdWlkOiBtLnVpZCxcbiAgICAgICAgICBjb250ZXh0OiAnY29tYmF0JyxcbiAgICAgICAgICBleHRyYUNsYXNzOiBleHRyYUNsYXNzZXMuam9pbignICcpLFxuICAgICAgICAgIGJ1ZmZlZEF0azogbS5hdGsgPiBtLmJhc2VBdGsgKiAobS5pc0dvbGRlbiA/IDIgOiAxKSxcbiAgICAgICAgICBidWZmZWRIcDogbS5ocCA+IG0uYmFzZUhwICogKG0uaXNHb2xkZW4gPyAyIDogMSksXG4gICAgICAgIH0pO1xuICAgICAgfSlcbiAgICAgIC5qb2luKCcnKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVySGFuZENhcmRzKCk6IHN0cmluZyB7XG4gICAgY29uc3QgcyA9IHRoaXMuZW5naW5lLnN0YXRlO1xuICAgIGNvbnN0IGxhbmcgPSBzLmxhbmc7XG4gICAgaWYgKHMucGxheWVySGFuZC5sZW5ndGggPT09IDApIHtcbiAgICAgIHJldHVybiBgPGRpdiBjbGFzcz1cImVtcHR5LXNsb3QtaGludFwiPiR7dCgnYnV5SGludCcsIGxhbmcpfTwvZGl2PmA7XG4gICAgfVxuICAgIHJldHVybiBzLnBsYXllckhhbmQubWFwKChpdGVtKSA9PiB0aGlzLnJlbmRlckhhbmRJdGVtKGl0ZW0pKS5qb2luKCcnKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVySGFuZEl0ZW0oaXRlbTogSGFuZEl0ZW0pOiBzdHJpbmcge1xuICAgIGNvbnN0IHMgPSB0aGlzLmVuZ2luZS5zdGF0ZTtcbiAgICBjb25zdCBsYW5nID0gcy5sYW5nO1xuICAgIGNvbnN0IHNlbGVjdGVkID0gcy5zZWxlY3RlZEhhbmRVaWQgPT09IGl0ZW0udWlkO1xuICAgIGlmIChpdGVtLmtpbmQgPT09ICdtaW5pb24nKSB7XG4gICAgICBjb25zdCBtID0gaXRlbS5taW5pb247XG4gICAgICBjb25zdCBkZWYgPSBDQVJEX0JZX0lEW20uY2FyZElkXTtcbiAgICAgIHJldHVybiB0aGlzLnJlbmRlckNhcmRIdG1sKHtcbiAgICAgICAgZGVmLFxuICAgICAgICBhdGs6IG0uYXRrLFxuICAgICAgICBocDogbS5ocCxcbiAgICAgICAgaXNHb2xkZW46IG0uaXNHb2xkZW4sXG4gICAgICAgIGtleXdvcmRzOiBtLmtleXdvcmRzLFxuICAgICAgICB1aWQ6IGl0ZW0udWlkLFxuICAgICAgICBjb250ZXh0OiAnaGFuZC1taW5pb24nLFxuICAgICAgICBzZWxlY3RlZCxcbiAgICAgICAgYnVmZmVkQXRrOiBtLmF0a0J1ZmYgPiAwLFxuICAgICAgICBidWZmZWRIcDogbS5ocEJ1ZmYgPiAwLFxuICAgICAgfSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnN0IHNwID0gT1BFUkFUT1JfU1BFTExTW2l0ZW0uc3BlbGxJZF07XG4gICAgICByZXR1cm4gYFxuICAgICAgICA8ZGl2XG4gICAgICAgICAgY2xhc3M9XCJjYXJkIHNwZWxsLWNhcmQgJHtzZWxlY3RlZCA/ICdzZWxlY3RlZCcgOiAnJ31cIlxuICAgICAgICAgIHN0eWxlPVwiLS1zcGVsbC1jb2xvcjogJHtzcC5jb2xvcn1cIlxuICAgICAgICAgIGRyYWdnYWJsZT1cInRydWVcIlxuICAgICAgICAgIGRhdGEtaGFuZC1zcGVsbD1cIiR7aXRlbS51aWR9XCJcbiAgICAgICAgICBkYXRhLXNwZWxsLWlkPVwiJHtpdGVtLnNwZWxsSWR9XCJcbiAgICAgICAgPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJjYXJkLXRvcC1tZXRhXCI+XG4gICAgICAgICAgICA8c3BhbiBzdHlsZT1cImNvbG9yOiR7c3AuY29sb3J9XCI+JHt0KCdzcGVsbFRhZycsIGxhbmcpfTwvc3Bhbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwic3BlbGwtc3ltYm9sLWJveFwiPiR7c3Auc3ltYm9sfTwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJjYXJkLW5hbWVcIj4ke3RoaXMuZXNjYXBlSHRtbChsYW5nID09PSAnemgnID8gc3AubmFtZVpoIDogc3AubmFtZSl9PC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgYDtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckNhcmRIdG1sKG9wdHM6IHtcbiAgICBkZWY6IENhcmREZWZpbml0aW9uO1xuICAgIGF0azogbnVtYmVyO1xuICAgIGhwOiBudW1iZXI7XG4gICAgaXNHb2xkZW46IGJvb2xlYW47XG4gICAga2V5d29yZHM6IEtleXdvcmRbXTtcbiAgICB1aWQ6IHN0cmluZztcbiAgICBjb250ZXh0OiAnc2hvcCcgfCAnYm9hcmQnIHwgJ2hhbmQtbWluaW9uJyB8ICdjb21iYXQnO1xuICAgIGJvYXJkSW5kZXg/OiBudW1iZXI7XG4gICAgY29zdEJhZGdlPzogbnVtYmVyO1xuICAgIHNlbGVjdGVkPzogYm9vbGVhbjtcbiAgICBzcGVsbFRhcmdldGFibGU/OiBib29sZWFuO1xuICAgIGV4dHJhQ2xhc3M/OiBzdHJpbmc7XG4gICAgYnVmZmVkQXRrPzogYm9vbGVhbjtcbiAgICBidWZmZWRIcD86IGJvb2xlYW47XG4gIH0pOiBzdHJpbmcge1xuICAgIGNvbnN0IGxhbmcgPSB0aGlzLmVuZ2luZS5zdGF0ZS5sYW5nO1xuICAgIGNvbnN0IG5hbWUgPSBsYW5nID09PSAnemgnID8gb3B0cy5kZWYubmFtZVpoIDogb3B0cy5kZWYubmFtZTtcbiAgICBjb25zdCBzdGFycyA9ICdcdTI2MDUnLnJlcGVhdChvcHRzLmRlZi50aWVyKTtcbiAgICBjb25zdCBoYXNBYnNvbHV0ZSA9IG9wdHMua2V5d29yZHMuaW5jbHVkZXMoJ2Fic29sdXRlJyk7XG4gICAgY29uc3QgaGFzQXR0cmFjdG9yID0gb3B0cy5rZXl3b3Jkcy5pbmNsdWRlcygnYXR0cmFjdG9yJyk7XG4gICAgY29uc3QgaXNCb2FyZFRva2VuID0gb3B0cy5jb250ZXh0ID09PSAnYm9hcmQnIHx8IG9wdHMuY29udGV4dCA9PT0gJ2NvbWJhdCc7XG5cbiAgICBjb25zdCBjbGFzc2VzID0gW1xuICAgICAgJ2NhcmQnLFxuICAgICAgaXNCb2FyZFRva2VuID8gJ2JvYXJkLXRva2VuJyA6ICcnLFxuICAgICAgb3B0cy5pc0dvbGRlbiA/ICdnb2xkZW4nIDogJycsXG4gICAgICBoYXNBYnNvbHV0ZSA/ICdoYXMtYWJzb2x1dGUnIDogJycsXG4gICAgICBoYXNBdHRyYWN0b3IgPyAnaGFzLWF0dHJhY3RvcicgOiAnJyxcbiAgICAgIG9wdHMuc2VsZWN0ZWQgPyAnc2VsZWN0ZWQnIDogJycsXG4gICAgICBvcHRzLnNwZWxsVGFyZ2V0YWJsZSA/ICdzcGVsbC10YXJnZXRhYmxlJyA6ICcnLFxuICAgICAgb3B0cy5leHRyYUNsYXNzID8/ICcnLFxuICAgIF1cbiAgICAgIC5maWx0ZXIoQm9vbGVhbilcbiAgICAgIC5qb2luKCcgJyk7XG5cbiAgICBjb25zdCBrd0h0bWwgPSBvcHRzLmtleXdvcmRzXG4gICAgICAubWFwKChrdykgPT4ge1xuICAgICAgICBjb25zdCBtZXRhID0gS0VZV09SRF9NRVRBW2t3XTtcbiAgICAgICAgcmV0dXJuIGA8c3BhbiBjbGFzcz1cImt3LWJhZGdlXCIgc3R5bGU9XCItLWt3LWNvbG9yOiR7bWV0YS5jb2xvcn1cIj4ke21ldGEuc3ltYm9sfTwvc3Bhbj5gO1xuICAgICAgfSlcbiAgICAgIC5qb2luKCcnKTtcblxuICAgIGNvbnN0IGZsb2F0cyA9IHRoaXMuZW5naW5lLmZsb2F0aW5nVGV4dHNcbiAgICAgIC5maWx0ZXIoKGYpID0+IGYudGFyZ2V0VWlkID09PSBvcHRzLnVpZClcbiAgICAgIC5tYXAoXG4gICAgICAgIChmKSA9PlxuICAgICAgICAgIGA8ZGl2IGNsYXNzPVwiZmxvYXQtcG9wXCIgc3R5bGU9XCJjb2xvcjoke2YuY29sb3J9XCI+JHt0aGlzLmVzY2FwZUh0bWwoZi50ZXh0KX08L2Rpdj5gXG4gICAgICApXG4gICAgICAuam9pbignJyk7XG5cbiAgICBjb25zdCBkcmFnZ2FibGUgPVxuICAgICAgb3B0cy5jb250ZXh0ID09PSAnc2hvcCcgfHwgb3B0cy5jb250ZXh0ID09PSAnaGFuZC1taW5pb24nID8gJ2RyYWdnYWJsZT1cInRydWVcIicgOiAnJztcbiAgICBjb25zdCBkYXRhQXR0cnMgPVxuICAgICAgb3B0cy5jb250ZXh0ID09PSAnc2hvcCdcbiAgICAgICAgPyBgZGF0YS1zaG9wLXVpZD1cIiR7b3B0cy51aWR9XCJgXG4gICAgICAgIDogb3B0cy5jb250ZXh0ID09PSAnYm9hcmQnXG4gICAgICAgICAgPyBgZGF0YS1ib2FyZC11aWQ9XCIke29wdHMudWlkfVwiIGRhdGEtYm9hcmQtaW5kZXg9XCIke29wdHMuYm9hcmRJbmRleCA/PyAwfVwiYFxuICAgICAgICAgIDogb3B0cy5jb250ZXh0ID09PSAnaGFuZC1taW5pb24nXG4gICAgICAgICAgICA/IGBkYXRhLWhhbmQtbWluaW9uPVwiJHtvcHRzLnVpZH1cImBcbiAgICAgICAgICAgIDogYGRhdGEtY29tYmF0LXVpZD1cIiR7b3B0cy51aWR9XCJgO1xuXG4gICAgaWYgKGlzQm9hcmRUb2tlbikge1xuICAgICAgLy8gU2xlZWsgT3ZhbC9NZWRhbGxpb24gQm9hcmQgVG9rZW5cbiAgICAgIHJldHVybiBgXG4gICAgICAgIDxkaXZcbiAgICAgICAgICBjbGFzcz1cIiR7Y2xhc3Nlc31cIlxuICAgICAgICAgIHN0eWxlPVwiLS1mYWN0aW9uLWNvbG9yOiR7b3B0cy5kZWYuY29sb3J9XCJcbiAgICAgICAgICAke2RyYWdnYWJsZX1cbiAgICAgICAgICAke2RhdGFBdHRyc31cbiAgICAgICAgICBkYXRhLWNhcmQtaWQ9XCIke29wdHMuZGVmLmlkfVwiXG4gICAgICAgICAgZGF0YS1pcy1nb2xkZW49XCIke29wdHMuaXNHb2xkZW4gPyAnMScgOiAnMCd9XCJcbiAgICAgICAgICBkYXRhLWt3cz1cIiR7b3B0cy5rZXl3b3Jkcy5qb2luKCcsJyl9XCJcbiAgICAgICAgPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJ0b2tlbi1yaW1cIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJ0b2tlbi1wb3J0cmFpdFwiPlxuICAgICAgICAgICAgICAke3JlbmRlclRhcm90TW90aWZTdmcob3B0cy5kZWYuc3ZnTW90aWYsIG9wdHMuZGVmLmNvbG9yLCBvcHRzLmlzR29sZGVuKX1cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInRva2VuLXRpZXItcGlsbFwiPiR7b3B0cy5pc0dvbGRlbiA/ICdcdTI3MjYgJyA6ICcnfSR7c3RhcnN9PC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwidG9rZW4tbmFtZS1wbGF0ZVwiPiR7dGhpcy5lc2NhcGVIdG1sKG5hbWUpfTwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICR7a3dIdG1sID8gYDxkaXYgY2xhc3M9XCJ0b2tlbi1rdy1zdHJpcFwiPiR7a3dIdG1sfTwvZGl2PmAgOiAnJ31cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cInN0YXQtb3JiIGF0ayB0b2tlbi1zdGF0LWF0ayAke29wdHMuYnVmZmVkQXRrID8gJ2J1ZmZlZCcgOiAnJ31cIj4ke29wdHMuYXRrfTwvc3Bhbj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cInN0YXQtb3JiIGhwIHRva2VuLXN0YXQtaHAgJHtvcHRzLmJ1ZmZlZEhwID8gJ2J1ZmZlZCcgOiAnJ31cIj4ke29wdHMuaHB9PC9zcGFuPlxuICAgICAgICAgICR7ZmxvYXRzfVxuICAgICAgICA8L2Rpdj5cbiAgICAgIGA7XG4gICAgfVxuXG4gICAgcmV0dXJuIGBcbiAgICAgIDxkaXZcbiAgICAgICAgY2xhc3M9XCIke2NsYXNzZXN9XCJcbiAgICAgICAgc3R5bGU9XCItLWZhY3Rpb24tY29sb3I6JHtvcHRzLmRlZi5jb2xvcn1cIlxuICAgICAgICAke2RyYWdnYWJsZX1cbiAgICAgICAgJHtkYXRhQXR0cnN9XG4gICAgICAgIGRhdGEtY2FyZC1pZD1cIiR7b3B0cy5kZWYuaWR9XCJcbiAgICAgICAgZGF0YS1pcy1nb2xkZW49XCIke29wdHMuaXNHb2xkZW4gPyAnMScgOiAnMCd9XCJcbiAgICAgICAgZGF0YS1rd3M9XCIke29wdHMua2V5d29yZHMuam9pbignLCcpfVwiXG4gICAgICA+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJjYXJkLXRvcC1tZXRhXCI+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJ0aWVyLXN0YXJzXCI+JHtzdGFyc308L3NwYW4+XG4gICAgICAgICAgJHtcbiAgICAgICAgICAgIG9wdHMuY29zdEJhZGdlICE9PSB1bmRlZmluZWRcbiAgICAgICAgICAgICAgPyBgPHNwYW4gY2xhc3M9XCJjb3N0LWJhZGdlXCI+JHtvcHRzLmNvc3RCYWRnZX08L3NwYW4+YFxuICAgICAgICAgICAgICA6IG9wdHMuaXNHb2xkZW5cbiAgICAgICAgICAgICAgICA/IGA8c3BhbiBjbGFzcz1cImdvbGRlbi1jcm93blwiPlx1MjcyNiAke3QoJ2dvbGRlblRhZycsIGxhbmcpfTwvc3Bhbj5gXG4gICAgICAgICAgICAgICAgOiAnJ1xuICAgICAgICAgIH1cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJjYXJkLWFydFwiPlxuICAgICAgICAgICR7cmVuZGVyVGFyb3RNb3RpZlN2ZyhvcHRzLmRlZi5zdmdNb3RpZiwgb3B0cy5kZWYuY29sb3IsIG9wdHMuaXNHb2xkZW4pfVxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImNhcmQtbmFtZVwiPiR7dGhpcy5lc2NhcGVIdG1sKG5hbWUpfTwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwiY2FyZC1rZXl3b3Jkc1wiPiR7a3dIdG1sfTwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwiY2FyZC1zdGF0c1wiPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwic3RhdC1vcmIgYXRrICR7b3B0cy5idWZmZWRBdGsgPyAnYnVmZmVkJyA6ICcnfVwiPiR7b3B0cy5hdGt9PC9zcGFuPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwic3RhdC1vcmIgaHAgJHtvcHRzLmJ1ZmZlZEhwID8gJ2J1ZmZlZCcgOiAnJ31cIj4ke29wdHMuaHB9PC9zcGFuPlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgJHtmbG9hdHN9XG4gICAgICA8L2Rpdj5cbiAgICBgO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJBY3Rpb25Eb2NrKCk6IHN0cmluZyB7XG4gICAgY29uc3QgcyA9IHRoaXMuZW5naW5lLnN0YXRlO1xuICAgIGNvbnN0IGxhbmcgPSBzLmxhbmc7XG4gICAgY29uc3QgaW5TaG9wID0gcy5waGFzZSA9PT0gJ1NIT1BfUEhBU0UnO1xuICAgIGNvbnN0IGNhblVwZ3JhZGUgPSBpblNob3AgJiYgcy5wbGF5ZXJUaWVyIDwgNCAmJiBzLmNvbXB1dGUgPj0gcy51cGdyYWRlQ29zdDtcblxuICAgIHJldHVybiBgXG4gICAgICA8YXNpZGUgY2xhc3M9XCJhY3Rpb24tZG9ja1wiPlxuICAgICAgICA8YnV0dG9uIGNsYXNzPVwiZG9jay1idG5cIiBkYXRhLWFjdGlvbj1cInJlcm9sbFwiICR7IWluU2hvcCB8fCBzLmNvbXB1dGUgPCAxID8gJ2Rpc2FibGVkJyA6ICcnfT5cbiAgICAgICAgICA8c3Bhbj5cdTIxQkIgJHt0KCdyZXJvbGwnLCBsYW5nKX08L3NwYW4+XG4gICAgICAgIDwvYnV0dG9uPlxuICAgICAgICA8YnV0dG9uIGNsYXNzPVwiZG9jay1idG4gJHtzLnNob3BGcm96ZW4gPyAnZnJlZXplLWFjdGl2ZScgOiAnJ31cIiBkYXRhLWFjdGlvbj1cImZyZWV6ZVwiICR7IWluU2hvcCA/ICdkaXNhYmxlZCcgOiAnJ30+XG4gICAgICAgICAgPHNwYW4+XHUyNzQ0ICR7cy5zaG9wRnJvemVuID8gdCgndW5mcmVlemUnLCBsYW5nKSA6IHQoJ2ZyZWV6ZScsIGxhbmcpfTwvc3Bhbj5cbiAgICAgICAgPC9idXR0b24+XG4gICAgICAgIDxidXR0b24gY2xhc3M9XCJkb2NrLWJ0blwiIGRhdGEtYWN0aW9uPVwidXBncmFkZVwiICR7IWNhblVwZ3JhZGUgPyAnZGlzYWJsZWQnIDogJyd9PlxuICAgICAgICAgIDxzcGFuPlx1MjVCMiAke3MucGxheWVyVGllciA+PSA0ID8gdCgnbWF4VGllcicsIGxhbmcpIDogYCR7dCgndXBncmFkZScsIGxhbmcpfSAoJHtzLnVwZ3JhZGVDb3N0fSlgfTwvc3Bhbj5cbiAgICAgICAgPC9idXR0b24+XG4gICAgICAgIDxidXR0b24gY2xhc3M9XCJkb2NrLWJ0biBwcmltYXJ5LWZpZ2h0XCIgZGF0YS1hY3Rpb249XCJzdGFydC1jb21iYXRcIiAkeyFpblNob3AgPyAnZGlzYWJsZWQnIDogJyd9PlxuICAgICAgICAgIDxzcGFuPlx1MjY5NCAke2luU2hvcCA/IHQoJ2ZpZ2h0JywgbGFuZykgOiB0KCdpbkNvbWJhdCcsIGxhbmcpfTwvc3Bhbj5cbiAgICAgICAgPC9idXR0b24+XG4gICAgICA8L2FzaWRlPlxuICAgIGA7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckxvd2VyU2lkZURvY2soKTogc3RyaW5nIHtcbiAgICByZXR1cm4gYFxuICAgICAgPGFzaWRlIGNsYXNzPVwibG93ZXItc2lkZS1kb2NrXCI+XG4gICAgICAgICR7dGhpcy5yZW5kZXJNZW50b3JIdWRXaWRnZXQoKX1cbiAgICAgICAgJHt0aGlzLnJlbmRlclNlbGxab25lKCl9XG4gICAgICA8L2FzaWRlPlxuICAgIGA7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlck1lbnRvckh1ZFdpZGdldCgpOiBzdHJpbmcge1xuICAgIGNvbnN0IHMgPSB0aGlzLmVuZ2luZS5zdGF0ZTtcbiAgICBjb25zdCBsYW5nID0gcy5sYW5nO1xuICAgIGlmICghcy5zZWxlY3RlZE1lbnRvcikgcmV0dXJuICcnO1xuICAgIGNvbnN0IG0gPSBNRU5UT1JfREVGU1tzLnNlbGVjdGVkTWVudG9yXTtcbiAgICBjb25zdCBpblNob3AgPSBzLnBoYXNlID09PSAnU0hPUF9QSEFTRSc7XG4gICAgY29uc3QgbmFtZSA9IGxhbmcgPT09ICd6aCcgPyBtLm5hbWVaaCA6IG0ubmFtZTtcbiAgICBjb25zdCBza2lsbE5hbWUgPSBsYW5nID09PSAnemgnID8gbS5za2lsbE5hbWVaaCA6IG0uc2tpbGxOYW1lO1xuICAgIGNvbnN0IHNraWxsRGVzYyA9IGxhbmcgPT09ICd6aCcgPyBtLnNraWxsRGVzY1poIDogbS5za2lsbERlc2M7XG5cbiAgICBpZiAobS5raW5kID09PSAncGFzc2l2ZScpIHtcbiAgICAgIHJldHVybiBgXG4gICAgICAgIDxkaXZcbiAgICAgICAgICBjbGFzcz1cIm1lbnRvci1odWQtd2lkZ2V0IHBhc3NpdmVcIlxuICAgICAgICAgIHN0eWxlPVwiLS1tZW50b3ItY29sb3I6JHttLmNvbG9yfVwiXG4gICAgICAgICAgZGF0YS1tZW50b3ItaWQ9XCIke20uaWR9XCJcbiAgICAgICAgICB0aXRsZT1cIiR7dGhpcy5lc2NhcGVIdG1sKHNraWxsRGVzYyl9XCJcbiAgICAgICAgPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJtZW50b3ItaHVkLWF2YXRhclwiPiR7cmVuZGVyTWVudG9yU3ZnKG0uaWQpfTwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJtZW50b3ItaHVkLWluZm9cIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJtZW50b3ItaHVkLW5hbWVcIj4ke3RoaXMuZXNjYXBlSHRtbChuYW1lKX08L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJtZW50b3ItaHVkLXNraWxsXCI+JHt0aGlzLmVzY2FwZUh0bWwoc2tpbGxOYW1lKX08L2Rpdj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwibWVudG9yLXN0YXR1cy1waWxsIHBhc3NpdmUtcGlsbFwiPiR7dCgnbWVudG9yUGFzc2l2ZVRhZycsIGxhbmcpfTwvc3Bhbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICBgO1xuICAgIH1cblxuICAgIGNvbnN0IGNhblVzZSA9XG4gICAgICBpblNob3AgJiZcbiAgICAgICFzLm1lbnRvclNraWxsVXNlZCAmJlxuICAgICAgcy5jb21wdXRlID49IG0uY29zdCAmJlxuICAgICAgKCFtLm5lZWRzVGFyZ2V0IHx8IHMucGxheWVyQm9hcmQubGVuZ3RoID4gMCk7XG4gICAgY29uc3QgY29zdExhYmVsID0gbS5jb3N0ID09PSAwID8gdCgnbWVudG9yRnJlZScsIGxhbmcpIDogYFx1MjZBMSR7bS5jb3N0fWA7XG4gICAgY29uc3QgYnRuQ2xhc3NlcyA9IFtcbiAgICAgICdtZW50b3ItaHVkLXdpZGdldCcsXG4gICAgICAnYWN0aXZlLXNraWxsJyxcbiAgICAgIHMubWVudG9yVGFyZ2V0aW5nID8gJ3RhcmdldGluZycgOiAnJyxcbiAgICAgIHMubWVudG9yU2tpbGxVc2VkID8gJ3VzZWQnIDogJycsXG4gICAgICBjYW5Vc2UgPyAncmVhZHknIDogJycsXG4gICAgXVxuICAgICAgLmZpbHRlcihCb29sZWFuKVxuICAgICAgLmpvaW4oJyAnKTtcblxuICAgIHJldHVybiBgXG4gICAgICA8YnV0dG9uXG4gICAgICAgIGNsYXNzPVwiJHtidG5DbGFzc2VzfVwiXG4gICAgICAgIHN0eWxlPVwiLS1tZW50b3ItY29sb3I6JHttLmNvbG9yfVwiXG4gICAgICAgIGRhdGEtYWN0aW9uPVwiYWN0aXZhdGUtbWVudG9yLXNraWxsXCJcbiAgICAgICAgZGF0YS1tZW50b3ItaWQ9XCIke20uaWR9XCJcbiAgICAgICAgdGl0bGU9XCIke3RoaXMuZXNjYXBlSHRtbChza2lsbERlc2MpfVwiXG4gICAgICAgICR7IWluU2hvcCB8fCBzLm1lbnRvclNraWxsVXNlZCA/ICdkaXNhYmxlZCcgOiAnJ31cbiAgICAgID5cbiAgICAgICAgPGRpdiBjbGFzcz1cIm1lbnRvci1odWQtYXZhdGFyXCI+JHtyZW5kZXJNZW50b3JTdmcobS5pZCl9PC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJtZW50b3ItaHVkLWluZm9cIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibWVudG9yLWh1ZC1uYW1lXCI+JHt0aGlzLmVzY2FwZUh0bWwobmFtZSl9PC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cIm1lbnRvci1odWQtc2tpbGxcIj4ke3RoaXMuZXNjYXBlSHRtbChza2lsbE5hbWUpfTwvZGl2PlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwibWVudG9yLXN0YXR1cy1waWxsICR7cy5tZW50b3JTa2lsbFVzZWQgPyAndXNlZC1waWxsJyA6IHMubWVudG9yVGFyZ2V0aW5nID8gJ3RhcmdldC1waWxsJyA6ICdjb3N0LXBpbGwnfVwiPlxuICAgICAgICAgICAgJHtzLm1lbnRvclNraWxsVXNlZCA/IHQoJ21lbnRvclVzZWQnLCBsYW5nKSA6IHMubWVudG9yVGFyZ2V0aW5nID8gdCgnY2FuY2VsU2VsZWN0JywgbGFuZykgOiBjb3N0TGFiZWx9XG4gICAgICAgICAgPC9zcGFuPlxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvYnV0dG9uPlxuICAgIGA7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclNlbGxab25lKCk6IHN0cmluZyB7XG4gICAgY29uc3QgcyA9IHRoaXMuZW5naW5lLnN0YXRlO1xuICAgIGNvbnN0IGxhbmcgPSBzLmxhbmc7XG4gICAgY29uc3QgYWN0aXZlID0gQm9vbGVhbihzLnNlbGVjdGVkQm9hcmRVaWQpICYmIHMucGhhc2UgPT09ICdTSE9QX1BIQVNFJztcbiAgICByZXR1cm4gYFxuICAgICAgPGRpdiBjbGFzcz1cInNlbGwtZHJvcHpvbmUgJHthY3RpdmUgPyAnYWN0aXZlJyA6ICcnfVwiIGRhdGEtem9uZT1cInNlbGwtem9uZVwiPlxuICAgICAgICA8c3BhbiBjbGFzcz1cInNlbGwtaWNvblwiPlx1MjY5Njwvc3Bhbj5cbiAgICAgICAgPHNwYW4+JHt0KCdzZWxsWm9uZScsIGxhbmcpfTwvc3Bhbj5cbiAgICAgICAgJHtcbiAgICAgICAgICBhY3RpdmVcbiAgICAgICAgICAgID8gYDxidXR0b24gY2xhc3M9XCJtaW5pLWN0cmwtYnRuIGRhbmdlclwiIGRhdGEtYWN0aW9uPVwic2VsbC1zZWxlY3RlZFwiPiR7dCgnc2VsbFNlbGVjdGVkJywgbGFuZyl9PC9idXR0b24+YFxuICAgICAgICAgICAgOiAnJ1xuICAgICAgICB9XG4gICAgICA8L2Rpdj5cbiAgICBgO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJNb2JpbGVEcmF3ZXIoKTogc3RyaW5nIHtcbiAgICBjb25zdCBzID0gdGhpcy5lbmdpbmUuc3RhdGU7XG4gICAgY29uc3QgbGFuZyA9IHMubGFuZztcbiAgICBjb25zdCBpc0Z1bGxzY3JlZW4gPSBCb29sZWFuKGRvY3VtZW50LmZ1bGxzY3JlZW5FbGVtZW50KTtcblxuICAgIHJldHVybiBgXG4gICAgICA8ZGl2IGNsYXNzPVwibW9iaWxlLWRyYXdlci1iYWNrZHJvcFwiIGRhdGEtYWN0aW9uPVwiY2xvc2UtbW9iaWxlLWRyYXdlclwiPjwvZGl2PlxuICAgICAgPGFzaWRlIGNsYXNzPVwibW9iaWxlLWRyYXdlclwiIHJvbGU9XCJkaWFsb2dcIiBhcmlhLWxhYmVsPVwiJHt0KCdtb2JpbGVEcmF3ZXJUaXRsZScsIGxhbmcpfVwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwibW9iaWxlLWRyYXdlci1oZWFkZXJcIj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cIm1vYmlsZS1kcmF3ZXItdGl0bGVcIj4ke3QoJ21vYmlsZURyYXdlclRpdGxlJywgbGFuZyl9PC9zcGFuPlxuICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJodWQtYnRuIG1vYmlsZS1kcmF3ZXItY2xvc2VcIiBkYXRhLWFjdGlvbj1cImNsb3NlLW1vYmlsZS1kcmF3ZXJcIj5cdTI3MTU8L2J1dHRvbj5cbiAgICAgICAgPC9kaXY+XG5cbiAgICAgICAgPGRpdiBjbGFzcz1cIm1vYmlsZS1kcmF3ZXItYmFudGVyXCI+XG4gICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cIm1hbmFnZXItYXZhdGFyLWJ0blwiIGRhdGEtYWN0aW9uPVwicG9rZS1tYW5hZ2VyXCIgdGl0bGU9XCIke3QoJ21hbmFnZXJOYW1lJywgbGFuZyl9XCI+XG4gICAgICAgICAgICAke3JlbmRlclRhdmVybk1hbmFnZXJTdmcocy5tYW5hZ2VyTW9vZCl9XG4gICAgICAgICAgPC9idXR0b24+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cIm1vYmlsZS1kcmF3ZXItcXVvdGVcIj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwibWFuYWdlci10YWdcIj4ke3QoJ21hbmFnZXJOYW1lJywgbGFuZyl9PC9zcGFuPlxuICAgICAgICAgICAgPGRpdj4ke3RoaXMuZXNjYXBlSHRtbChzLmJhbnRlclRleHQpfTwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2Rpdj5cblxuICAgICAgICA8ZGl2IGNsYXNzPVwibW9iaWxlLWRyYXdlci1ncmlkXCI+XG4gICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImh1ZC1idG4gc3RhdHMtYnRuXCIgZGF0YS1hY3Rpb249XCJvcGVuLXN0YXRzXCI+JHt0KCdzdGF0c0J0bicsIGxhbmcpfTwvYnV0dG9uPlxuICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJodWQtYnRuIGhpc3RvcnktYnRuXCIgZGF0YS1hY3Rpb249XCJvcGVuLWhpc3RvcnlcIj5cbiAgICAgICAgICAgICR7dCgnaGlzdG9yeUJ0bicsIGxhbmcpfSR7cy5yb3VuZEhpc3RvcnkubGVuZ3RoID4gMCA/IGAgKCR7cy5yb3VuZEhpc3RvcnkubGVuZ3RofSlgIDogJyd9XG4gICAgICAgICAgPC9idXR0b24+XG4gICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImh1ZC1idG4gZ3VpZGUtYnRuXCIgZGF0YS1hY3Rpb249XCJvcGVuLWd1aWRlXCI+JHt0KCdndWlkZUJ0bicsIGxhbmcpfTwvYnV0dG9uPlxuICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJodWQtYnRuIGxhbmRzY2FwZS1idG4gJHtpc0Z1bGxzY3JlZW4gPyAnYWN0aXZlJyA6ICcnfVwiIGRhdGEtYWN0aW9uPVwidG9nZ2xlLWxhbmRzY2FwZVwiIHRpdGxlPVwiJHt0KCdsYW5kc2NhcGVIaW50JywgbGFuZyl9XCI+XG4gICAgICAgICAgICAke2lzRnVsbHNjcmVlbiA/IHQoJ2xhbmRzY2FwZUV4aXRCdG4nLCBsYW5nKSA6IHQoJ2xhbmRzY2FwZUJ0bicsIGxhbmcpfVxuICAgICAgICAgIDwvYnV0dG9uPlxuICAgICAgICAgIDxidXR0b25cbiAgICAgICAgICAgIGNsYXNzPVwiaHVkLWJ0biBiZy1tb2RlLWJ0biAke3MuYmdNb2RlID09PSAnYmVpZ2UnID8gJ2lzLWJlaWdlJyA6ICdpcy1kYXJrJ31cIlxuICAgICAgICAgICAgZGF0YS1hY3Rpb249XCJ0b2dnbGUtYmdcIlxuICAgICAgICAgICAgYXJpYS1wcmVzc2VkPVwiJHtzLmJnTW9kZSA9PT0gJ2JlaWdlJ31cIlxuICAgICAgICAgID4ke3MuYmdNb2RlID09PSAnYmVpZ2UnID8gdCgnYmdNb2RlQmVpZ2UnLCBsYW5nKSA6IHQoJ2JnTW9kZURhcmsnLCBsYW5nKX08L2J1dHRvbj5cbiAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiaHVkLWJ0biB0aGVtZS1idG5cIiBkYXRhLWFjdGlvbj1cImN5Y2xlLXRoZW1lXCI+XG4gICAgICAgICAgICBcdUQ4M0NcdURGQTggJHt0KGB0aGVtZV8ke3MudGFibGVUaGVtZX1gLCBsYW5nKX1cbiAgICAgICAgICA8L2J1dHRvbj5cbiAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiaHVkLWJ0biBzcGVlZC1idG5cIiBkYXRhLWFjdGlvbj1cInRvZ2dsZS1zcGVlZFwiPlx1MjZBMSAke3QoJ3NwZWVkTGFiZWwnLCBsYW5nKX0gJHtzLmNvbWJhdFNwZWVkfXg8L2J1dHRvbj5cbiAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiaHVkLWJ0biBsYW5nLWJ0blwiIGRhdGEtYWN0aW9uPVwidG9nZ2xlLWxhbmdcIj4ke2xhbmcgPT09ICd6aCcgPyAnXHVEODNDXHVERjEwIFx1NEUyRCAvIEVOJyA6ICdcdUQ4M0NcdURGMTAgRU4gLyBcdTRFMkQnfTwvYnV0dG9uPlxuICAgICAgICAgIDxidXR0b25cbiAgICAgICAgICAgIGNsYXNzPVwiaHVkLWJ0biBhdWRpby10b2dnbGUgJHtzLm11c2ljRW5hYmxlZCA/ICdhdWRpby1vbicgOiAnYXVkaW8tb2ZmJ31cIlxuICAgICAgICAgICAgZGF0YS1hY3Rpb249XCJ0b2dnbGUtbXVzaWNcIlxuICAgICAgICAgICAgYXJpYS1wcmVzc2VkPVwiJHtzLm11c2ljRW5hYmxlZH1cIlxuICAgICAgICAgID4ke3MubXVzaWNFbmFibGVkID8gdCgnbXVzaWNPbicsIGxhbmcpIDogdCgnbXVzaWNPZmYnLCBsYW5nKX08L2J1dHRvbj5cbiAgICAgICAgICA8YnV0dG9uXG4gICAgICAgICAgICBjbGFzcz1cImh1ZC1idG4gYXVkaW8tdG9nZ2xlICR7cy52b2ljZUVuYWJsZWQgPyAnYXVkaW8tb24nIDogJ2F1ZGlvLW9mZid9XCJcbiAgICAgICAgICAgIGRhdGEtYWN0aW9uPVwidG9nZ2xlLXZvaWNlXCJcbiAgICAgICAgICAgIGFyaWEtcHJlc3NlZD1cIiR7cy52b2ljZUVuYWJsZWR9XCJcbiAgICAgICAgICA+JHtzLnZvaWNlRW5hYmxlZCA/IHQoJ3ZvaWNlT24nLCBsYW5nKSA6IHQoJ3ZvaWNlT2ZmJywgbGFuZyl9PC9idXR0b24+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9hc2lkZT5cbiAgICBgO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJNZW50b3JTZWxlY3RNb2RhbCgpOiBzdHJpbmcge1xuICAgIGNvbnN0IHMgPSB0aGlzLmVuZ2luZS5zdGF0ZTtcbiAgICBjb25zdCBsYW5nID0gcy5sYW5nO1xuICAgIHJldHVybiBgXG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtYmFja2Ryb3BcIiBkYXRhLW92ZXJsYXk9XCJtZW50b3Itc2VsZWN0XCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1wYW5lbCBkaXNjb3ZlcnktcGFuZWwgbWVudG9yLXNlbGVjdC1wYW5lbFwiPlxuICAgICAgICAgIDxoMiBjbGFzcz1cInRpdGxlLWVtYmxlbVwiIHN0eWxlPVwiZm9udC1zaXplOjI0cHhcIj4ke3QoJ21lbnRvclNlbGVjdFRpdGxlJywgbGFuZyl9PC9oMj5cbiAgICAgICAgICA8cCBjbGFzcz1cInRpdGxlLXN1YlwiIHN0eWxlPVwibWFyZ2luLWJvdHRvbToxMHB4XCI+JHt0KCdtZW50b3JTZWxlY3RTdWInLCBsYW5nKX08L3A+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImRpc2NvdmVyeS1ncmlkIG1lbnRvci1ncmlkXCI+XG4gICAgICAgICAgICAke3MubWVudG9yQ2hvaWNlc1xuICAgICAgICAgICAgICAubWFwKChtZW50b3JJZCkgPT4ge1xuICAgICAgICAgICAgICAgIGNvbnN0IG0gPSBNRU5UT1JfREVGU1ttZW50b3JJZF07XG4gICAgICAgICAgICAgICAgY29uc3QgYmFkZ2VUZXh0ID1cbiAgICAgICAgICAgICAgICAgIG0ua2luZCA9PT0gJ3Bhc3NpdmUnXG4gICAgICAgICAgICAgICAgICAgID8gdCgnbWVudG9yUGFzc2l2ZVRhZycsIGxhbmcpXG4gICAgICAgICAgICAgICAgICAgIDogYCR7dCgnbWVudG9yQWN0aXZlVGFnJywgbGFuZyl9IFx1MDBCNyAke20uY29zdCA9PT0gMCA/IHQoJ21lbnRvckZyZWUnLCBsYW5nKSA6IGBcdTI2QTEke20uY29zdH1gfWA7XG4gICAgICAgICAgICAgICAgcmV0dXJuIGBcbiAgICAgICAgICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJkaXNjb3ZlcnktY2FyZCBtZW50b3ItY2hvaWNlXCIgc3R5bGU9XCItLXNwZWxsLWNvbG9yOiR7bS5jb2xvcn1cIiBkYXRhLXBpY2stbWVudG9yPVwiJHttLmlkfVwiPlxuICAgICAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwibWVudG9yLWNob2ljZS1iYWRnZSAke20ua2luZH1cIj4ke2JhZGdlVGV4dH08L2Rpdj5cbiAgICAgICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cIm1lbnRvci1jaG9pY2UtcG9ydHJhaXRcIj5cbiAgICAgICAgICAgICAgICAgICAgICAke3JlbmRlck1lbnRvclN2ZyhtLmlkKX1cbiAgICAgICAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJkaXNjb3ZlcnktbmFtZVwiPiR7dGhpcy5lc2NhcGVIdG1sKGxhbmcgPT09ICd6aCcgPyBtLm5hbWVaaCA6IG0ubmFtZSl9PC9kaXY+XG4gICAgICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJtZW50b3ItY2hvaWNlLXRpdGxlXCI+JHt0aGlzLmVzY2FwZUh0bWwobGFuZyA9PT0gJ3poJyA/IG0udGl0bGVaaCA6IG0udGl0bGUpfTwvZGl2PlxuICAgICAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwibWVudG9yLWNob2ljZS1za2lsbFwiIHN0eWxlPVwiY29sb3I6JHttLmNvbG9yfVwiPiR7dGhpcy5lc2NhcGVIdG1sKGxhbmcgPT09ICd6aCcgPyBtLnNraWxsTmFtZVpoIDogbS5za2lsbE5hbWUpfTwvZGl2PlxuICAgICAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiZGlzY292ZXJ5LWRlc2NcIj4ke3RoaXMuZXNjYXBlSHRtbChsYW5nID09PSAnemgnID8gbS5za2lsbERlc2NaaCA6IG0uc2tpbGxEZXNjKX08L2Rpdj5cbiAgICAgICAgICAgICAgICAgIDwvYnV0dG9uPlxuICAgICAgICAgICAgICAgIGA7XG4gICAgICAgICAgICAgIH0pXG4gICAgICAgICAgICAgIC5qb2luKCcnKX1cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICBgO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJUb29sdGlwKCk6IHN0cmluZyB7XG4gICAgaWYgKCF0aGlzLmhvdmVyZWRDYXJkKSByZXR1cm4gJyc7XG4gICAgY29uc3QgbGFuZyA9IHRoaXMuZW5naW5lLnN0YXRlLmxhbmc7XG5cbiAgICBpZiAodGhpcy5ob3ZlcmVkQ2FyZC5tZW50b3JJZCkge1xuICAgICAgY29uc3QgbSA9IE1FTlRPUl9ERUZTW3RoaXMuaG92ZXJlZENhcmQubWVudG9ySWRdO1xuICAgICAgcmV0dXJuIGBcbiAgICAgICAgPGRpdiBjbGFzcz1cImNhcmQtdG9vbHRpcFwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJ0dC10aXRsZVwiPlxuICAgICAgICAgICAgPHNwYW4+JHt0aGlzLmVzY2FwZUh0bWwobGFuZyA9PT0gJ3poJyA/IG0ubmFtZVpoIDogbS5uYW1lKX08L3NwYW4+XG4gICAgICAgICAgICA8c3BhbiBzdHlsZT1cImNvbG9yOiR7bS5jb2xvcn1cIj4ke20ua2luZCA9PT0gJ3Bhc3NpdmUnID8gdCgnbWVudG9yUGFzc2l2ZVRhZycsIGxhbmcpIDogbS5jb3N0ID09PSAwID8gdCgnbWVudG9yRnJlZScsIGxhbmcpIDogYFx1MjZBMSR7bS5jb3N0fWB9PC9zcGFuPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJ0dC1mYWN0aW9uXCI+JHt0aGlzLmVzY2FwZUh0bWwobGFuZyA9PT0gJ3poJyA/IG0udGl0bGVaaCA6IG0udGl0bGUpfSBcdTAwQjcgJHt0aGlzLmVzY2FwZUh0bWwobGFuZyA9PT0gJ3poJyA/IG0uc2tpbGxOYW1lWmggOiBtLnNraWxsTmFtZSl9PC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInR0LWFiaWxpdHlcIj4ke3RoaXMuZXNjYXBlSHRtbChsYW5nID09PSAnemgnID8gbS5za2lsbERlc2NaaCA6IG0uc2tpbGxEZXNjKX08L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICBgO1xuICAgIH1cblxuICAgIGlmICh0aGlzLmhvdmVyZWRDYXJkLnNwZWxsSWQpIHtcbiAgICAgIGNvbnN0IHNwID0gT1BFUkFUT1JfU1BFTExTW3RoaXMuaG92ZXJlZENhcmQuc3BlbGxJZF07XG4gICAgICByZXR1cm4gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwiY2FyZC10b29sdGlwXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInR0LXRpdGxlXCI+XG4gICAgICAgICAgICA8c3Bhbj4ke3RoaXMuZXNjYXBlSHRtbChsYW5nID09PSAnemgnID8gc3AubmFtZVpoIDogc3AubmFtZSl9PC9zcGFuPlxuICAgICAgICAgICAgPHNwYW4gc3R5bGU9XCJjb2xvcjoke3NwLmNvbG9yfVwiPiR7c3Auc3ltYm9sfTwvc3Bhbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwidHQtZmFjdGlvblwiPiR7dCgnc3BlbGxUYWcnLCBsYW5nKX08L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwidHQtYWJpbGl0eVwiPiR7dGhpcy5lc2NhcGVIdG1sKGxhbmcgPT09ICd6aCcgPyBzcC5kZXNjWmggOiBzcC5kZXNjKX08L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICBgO1xuICAgIH1cblxuICAgIGlmICghdGhpcy5ob3ZlcmVkQ2FyZC5jYXJkSWQpIHJldHVybiAnJztcbiAgICBjb25zdCBkZWYgPSBDQVJEX0JZX0lEW3RoaXMuaG92ZXJlZENhcmQuY2FyZElkXTtcbiAgICBpZiAoIWRlZikgcmV0dXJuICcnO1xuICAgIGNvbnN0IGlzR29sZGVuID0gQm9vbGVhbih0aGlzLmhvdmVyZWRDYXJkLmlzR29sZGVuKTtcbiAgICBjb25zdCBhYmlsaXR5ID0gaXNHb2xkZW5cbiAgICAgID8gbGFuZyA9PT0gJ3poJ1xuICAgICAgICA/IGRlZi5nb2xkZW5BYmlsaXR5WmhcbiAgICAgICAgOiBkZWYuZ29sZGVuQWJpbGl0eVxuICAgICAgOiBsYW5nID09PSAnemgnXG4gICAgICAgID8gZGVmLmFiaWxpdHlaaFxuICAgICAgICA6IGRlZi5hYmlsaXR5O1xuICAgIGNvbnN0IGt3cyA9IHRoaXMuaG92ZXJlZENhcmQua2V5d29yZHMgPz8gZGVmLmtleXdvcmRzO1xuXG4gICAgcmV0dXJuIGBcbiAgICAgIDxkaXYgY2xhc3M9XCJjYXJkLXRvb2x0aXBcIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInR0LXRpdGxlXCI+XG4gICAgICAgICAgPHNwYW4+JHt0aGlzLmVzY2FwZUh0bWwobGFuZyA9PT0gJ3poJyA/IGRlZi5uYW1lWmggOiBkZWYubmFtZSl9PC9zcGFuPlxuICAgICAgICAgIDxzcGFuPiR7J1x1MjYwNScucmVwZWF0KGRlZi50aWVyKX08L3NwYW4+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwidHQtZmFjdGlvblwiPiR7RkFDVElPTl9MQUJFTFNbZGVmLmZhY3Rpb25dW2xhbmddfSR7aXNHb2xkZW4gPyBgIFx1MDBCNyAke3QoJ2dvbGRlblRhZycsIGxhbmcpfWAgOiAnJ308L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInR0LWFiaWxpdHlcIj4ke3RoaXMuZXNjYXBlSHRtbChhYmlsaXR5KX08L2Rpdj5cbiAgICAgICAgJHtcbiAgICAgICAgICBrd3MubGVuZ3RoID4gMFxuICAgICAgICAgICAgPyBgPGRpdiBjbGFzcz1cInR0LWt3LWxpc3RcIj5cbiAgICAgICAgICAgICAgICAke2t3c1xuICAgICAgICAgICAgICAgICAgLm1hcCgoaykgPT4ge1xuICAgICAgICAgICAgICAgICAgICBjb25zdCBtZXRhID0gS0VZV09SRF9NRVRBW2tdO1xuICAgICAgICAgICAgICAgICAgICByZXR1cm4gYDxkaXYgY2xhc3M9XCJ0dC1rdy1pdGVtXCI+PHN0cm9uZyBzdHlsZT1cImNvbG9yOiR7bWV0YS5jb2xvcn1cIj4ke21ldGEuc3ltYm9sfSAke21ldGEubmFtZVtsYW5nXX06PC9zdHJvbmc+ICR7bWV0YS5kZXNjW2xhbmddfTwvZGl2PmA7XG4gICAgICAgICAgICAgICAgICB9KVxuICAgICAgICAgICAgICAgICAgLmpvaW4oJycpfVxuICAgICAgICAgICAgICA8L2Rpdj5gXG4gICAgICAgICAgICA6ICcnXG4gICAgICAgIH1cbiAgICAgIDwvZGl2PlxuICAgIGA7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclRpdGxlT3ZlcmxheSgpOiBzdHJpbmcge1xuICAgIGNvbnN0IHMgPSB0aGlzLmVuZ2luZS5zdGF0ZTtcbiAgICBjb25zdCBsYW5nID0gcy5sYW5nO1xuICAgIHJldHVybiBgXG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtYmFja2Ryb3BcIiBkYXRhLW92ZXJsYXk9XCJ0aXRsZVwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtcGFuZWxcIj5cbiAgICAgICAgICA8ZGl2IHN0eWxlPVwiZGlzcGxheTpmbGV4O2p1c3RpZnktY29udGVudDpzcGFjZS1iZXR3ZWVuO2FsaWduLWl0ZW1zOmNlbnRlcjtnYXA6OHB4O21hcmdpbi1ib3R0b206NnB4O2ZsZXgtd3JhcDp3cmFwO1wiPlxuICAgICAgICAgICAgPGRpdiBzdHlsZT1cImRpc3BsYXk6ZmxleDthbGlnbi1pdGVtczpjZW50ZXI7Z2FwOjZweDtcIj5cbiAgICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImh1ZC1idG4gZ3VpZGUtYnRuXCIgZGF0YS1hY3Rpb249XCJvcGVuLWd1aWRlXCI+JHt0KCdndWlkZUJ0bicsIGxhbmcpfTwvYnV0dG9uPlxuICAgICAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiaHVkLWJ0biBzdGF0cy1idG5cIiBkYXRhLWFjdGlvbj1cIm9wZW4tc3RhdHNcIj4ke3QoJ3N0YXRzQnRuJywgbGFuZyl9PC9idXR0b24+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgc3R5bGU9XCJkaXNwbGF5OmZsZXg7YWxpZ24taXRlbXM6Y2VudGVyO2dhcDo2cHg7XCI+XG4gICAgICAgICAgICAgIDxidXR0b25cbiAgICAgICAgICAgICAgICBjbGFzcz1cImh1ZC1idG4gYmctbW9kZS1idG4gJHtzLmJnTW9kZSA9PT0gJ2JlaWdlJyA/ICdpcy1iZWlnZScgOiAnaXMtZGFyayd9XCJcbiAgICAgICAgICAgICAgICBkYXRhLWFjdGlvbj1cInRvZ2dsZS1iZ1wiXG4gICAgICAgICAgICAgICAgYXJpYS1wcmVzc2VkPVwiJHtzLmJnTW9kZSA9PT0gJ2JlaWdlJ31cIlxuICAgICAgICAgICAgICAgIHRpdGxlPVwiJHt0KCdiZ01vZGVTd2l0Y2hIaW50JywgbGFuZyl9XCJcbiAgICAgICAgICAgICAgPiR7cy5iZ01vZGUgPT09ICdiZWlnZScgPyB0KCdiZ01vZGVCZWlnZScsIGxhbmcpIDogdCgnYmdNb2RlRGFyaycsIGxhbmcpfTwvYnV0dG9uPlxuICAgICAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiaHVkLWJ0biBsYW5nLWJ0blwiIGRhdGEtYWN0aW9uPVwidG9nZ2xlLWxhbmdcIj4ke2xhbmcgPT09ICd6aCcgPyAnXHU0RTJEXHU2NTg3IC8gRU4nIDogJ0VOIC8gXHU0RTJEXHU2NTg3J308L2J1dHRvbj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxkaXYgc3R5bGU9XCJ3aWR0aDo3NHB4O2hlaWdodDo3NHB4O21hcmdpbjowIGF1dG8gMTBweDtcIj5cbiAgICAgICAgICAgICR7cmVuZGVyVGF2ZXJuTWFuYWdlclN2Zygnc21pcmsnKX1cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8aDEgY2xhc3M9XCJ0aXRsZS1lbWJsZW1cIj4ke3QoJ3RpdGxlTWFpbicsIGxhbmcpfTwvaDE+XG4gICAgICAgICAgPHAgY2xhc3M9XCJ0aXRsZS1zdWJcIj4ke3QoJ3RpdGxlU3ViJywgbGFuZyl9PC9wPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJ0aXRsZS1ydWxlcy1ib3hcIj4ke3QoJ3J1bGVzU3VtbWFyeScsIGxhbmcpfTwvZGl2PlxuICAgICAgICAgIDxidXR0b24gaWQ9XCJzdGFydC1idG5cIiBhcmlhLWxhYmVsPVwiU3RhcnQgR2FtZVwiIGNsYXNzPVwiY3RhLXByaW1hcnlcIiBkYXRhLWFjdGlvbj1cInN0YXJ0LWdhbWVcIj4ke3QoJ3N0YXJ0QnRuJywgbGFuZyl9PC9idXR0b24+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgYDtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyRGlzY292ZXJ5TW9kYWwoKTogc3RyaW5nIHtcbiAgICBjb25zdCBzID0gdGhpcy5lbmdpbmUuc3RhdGU7XG4gICAgY29uc3QgbGFuZyA9IHMubGFuZztcblxuICAgIGlmIChzLmRpc2NvdmVyeVN0ZXAgPT09ICdtaW5pb24nKSB7XG4gICAgICByZXR1cm4gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtYmFja2Ryb3BcIiBkYXRhLW92ZXJsYXk9XCJkaXNjb3ZlcnlcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtcGFuZWwgZGlzY292ZXJ5LXBhbmVsXCI+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiZGlzY292ZXJ5LXN0ZXAtYmFkZ2VcIj4xIC8gMjwvZGl2PlxuICAgICAgICAgICAgPGgyIGNsYXNzPVwidGl0bGUtZW1ibGVtXCIgc3R5bGU9XCJmb250LXNpemU6MjRweFwiPiR7dCgnZGlzY292ZXJ5TWluaW9uVGl0bGUnLCBsYW5nKX08L2gyPlxuICAgICAgICAgICAgPHAgY2xhc3M9XCJ0aXRsZS1zdWJcIiBzdHlsZT1cIm1hcmdpbi1ib3R0b206OHB4XCI+JHt0KCdkaXNjb3ZlcnlNaW5pb25TdWInLCBsYW5nKX08L3A+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiZGlzY292ZXJ5LWdyaWRcIj5cbiAgICAgICAgICAgICAgJHtzLmRpc2NvdmVyeU1pbmlvbkNob2ljZXNcbiAgICAgICAgICAgICAgICAubWFwKChjYXJkSWQpID0+IHtcbiAgICAgICAgICAgICAgICAgIGNvbnN0IGRlZiA9IENBUkRfQllfSURbY2FyZElkXTtcbiAgICAgICAgICAgICAgICAgIGNvbnN0IGt3QmFkZ2VzID0gZGVmLmtleXdvcmRzXG4gICAgICAgICAgICAgICAgICAgIC5tYXAoKGt3KSA9PiB7XG4gICAgICAgICAgICAgICAgICAgICAgY29uc3QgbWV0YSA9IEtFWVdPUkRfTUVUQVtrd107XG4gICAgICAgICAgICAgICAgICAgICAgcmV0dXJuIGA8c3BhbiBjbGFzcz1cImt3LWJhZGdlXCIgc3R5bGU9XCItLWt3LWNvbG9yOiR7bWV0YS5jb2xvcn1cIj4ke21ldGEuc3ltYm9sfSAke21ldGEubmFtZVtsYW5nXX08L3NwYW4+YDtcbiAgICAgICAgICAgICAgICAgICAgfSlcbiAgICAgICAgICAgICAgICAgICAgLmpvaW4oJycpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuIGBcbiAgICAgICAgICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImRpc2NvdmVyeS1jYXJkIHNjaG9sYXItY2hvaWNlXCIgc3R5bGU9XCItLXNwZWxsLWNvbG9yOiR7ZGVmLmNvbG9yfVwiIGRhdGEtcGljay1taW5pb249XCIke2NhcmRJZH1cIj5cbiAgICAgICAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiZGlzY292ZXJ5LXRpZXItcm93XCI+XG4gICAgICAgICAgICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cInRpZXItc3RhcnNcIj4keydcdTI2MDUnLnJlcGVhdChkZWYudGllcil9PC9zcGFuPlxuICAgICAgICAgICAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJkaXNjb3ZlcnktZmFjdGlvblwiPiR7RkFDVElPTl9MQUJFTFNbZGVmLmZhY3Rpb25dW2xhbmddfTwvc3Bhbj5cbiAgICAgICAgICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiZGlzY292ZXJ5LXBvcnRyYWl0XCI+XG4gICAgICAgICAgICAgICAgICAgICAgICAke3JlbmRlclRhcm90TW90aWZTdmcoZGVmLnN2Z01vdGlmLCBkZWYuY29sb3IsIGZhbHNlKX1cbiAgICAgICAgICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiZGlzY292ZXJ5LW5hbWVcIj4ke3RoaXMuZXNjYXBlSHRtbChsYW5nID09PSAnemgnID8gZGVmLm5hbWVaaCA6IGRlZi5uYW1lKX08L2Rpdj5cbiAgICAgICAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiZGlzY292ZXJ5LXN0YXRzLXJvd1wiPlxuICAgICAgICAgICAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJzdGF0LW9yYiBhdGtcIj4ke2RlZi5hdGt9PC9zcGFuPlxuICAgICAgICAgICAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJzdGF0LW9yYiBocFwiPiR7ZGVmLmhwfTwvc3Bhbj5cbiAgICAgICAgICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgICAgICAgICAgICAke2t3QmFkZ2VzID8gYDxkaXYgY2xhc3M9XCJjYXJkLWtleXdvcmRzXCI+JHtrd0JhZGdlc308L2Rpdj5gIDogJyd9XG4gICAgICAgICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cImRpc2NvdmVyeS1kZXNjXCI+JHt0aGlzLmVzY2FwZUh0bWwobGFuZyA9PT0gJ3poJyA/IGRlZi5hYmlsaXR5WmggOiBkZWYuYWJpbGl0eSl9PC9kaXY+XG4gICAgICAgICAgICAgICAgICAgIDwvYnV0dG9uPlxuICAgICAgICAgICAgICAgICAgYDtcbiAgICAgICAgICAgICAgICB9KVxuICAgICAgICAgICAgICAgIC5qb2luKCcnKX1cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgIGA7XG4gICAgfVxuXG4gICAgcmV0dXJuIGBcbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1iYWNrZHJvcFwiIGRhdGEtb3ZlcmxheT1cImRpc2NvdmVyeVwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtcGFuZWwgZGlzY292ZXJ5LXBhbmVsXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImRpc2NvdmVyeS1zdGVwLWJhZGdlXCI+MiAvIDI8L2Rpdj5cbiAgICAgICAgICA8aDIgY2xhc3M9XCJ0aXRsZS1lbWJsZW1cIiBzdHlsZT1cImZvbnQtc2l6ZToyNHB4XCI+JHt0KCdkaXNjb3ZlcnlUaXRsZScsIGxhbmcpfTwvaDI+XG4gICAgICAgICAgPHAgY2xhc3M9XCJ0aXRsZS1zdWJcIiBzdHlsZT1cIm1hcmdpbi1ib3R0b206OHB4XCI+JHt0KCdkaXNjb3ZlcnlTdWInLCBsYW5nKX08L3A+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImRpc2NvdmVyeS1ncmlkXCI+XG4gICAgICAgICAgICAke3MuZGlzY292ZXJ5Q2hvaWNlc1xuICAgICAgICAgICAgICAubWFwKChpZCkgPT4ge1xuICAgICAgICAgICAgICAgIGNvbnN0IHNwID0gT1BFUkFUT1JfU1BFTExTW2lkXTtcbiAgICAgICAgICAgICAgICByZXR1cm4gYFxuICAgICAgICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImRpc2NvdmVyeS1jYXJkXCIgc3R5bGU9XCItLXNwZWxsLWNvbG9yOiR7c3AuY29sb3J9XCIgZGF0YS1waWNrLXNwZWxsPVwiJHtpZH1cIj5cbiAgICAgICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cImRpc2NvdmVyeS1zeW1ib2xcIj4ke3NwLnN5bWJvbH08L2Rpdj5cbiAgICAgICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cImRpc2NvdmVyeS1uYW1lXCI+JHt0aGlzLmVzY2FwZUh0bWwobGFuZyA9PT0gJ3poJyA/IHNwLm5hbWVaaCA6IHNwLm5hbWUpfTwvZGl2PlxuICAgICAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiZGlzY292ZXJ5LWRlc2NcIj4ke3RoaXMuZXNjYXBlSHRtbChsYW5nID09PSAnemgnID8gc3AuZGVzY1poIDogc3AuZGVzYyl9PC9kaXY+XG4gICAgICAgICAgICAgICAgICA8L2J1dHRvbj5cbiAgICAgICAgICAgICAgICBgO1xuICAgICAgICAgICAgICB9KVxuICAgICAgICAgICAgICAuam9pbignJyl9XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgYDtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyR2FtZU92ZXJNb2RhbCgpOiBzdHJpbmcge1xuICAgIGNvbnN0IHMgPSB0aGlzLmVuZ2luZS5zdGF0ZTtcbiAgICBjb25zdCBsYW5nID0gcy5sYW5nO1xuICAgIGNvbnN0IHdvbiA9IHMud2lubmVyID09PSAncGxheWVyJztcbiAgICBjb25zdCB0aXRsZUNvbG9yID1cbiAgICAgIHMuYmdNb2RlID09PSAnYmVpZ2UnXG4gICAgICAgID8gd29uXG4gICAgICAgICAgPyAnIzlhNWIwOCdcbiAgICAgICAgICA6ICcjYjkxYzFjJ1xuICAgICAgICA6IHdvblxuICAgICAgICAgID8gJyNmZGUwNDcnXG4gICAgICAgICAgOiAnI2Y4NzE3MSc7XG4gICAgcmV0dXJuIGBcbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1iYWNrZHJvcFwiIGRhdGEtb3ZlcmxheT1cImdhbWVvdmVyXCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1wYW5lbFwiPlxuICAgICAgICAgIDxoMiBjbGFzcz1cInRpdGxlLWVtYmxlbVwiIHN0eWxlPVwiY29sb3I6JHt0aXRsZUNvbG9yfVwiPlxuICAgICAgICAgICAgJHt3b24gPyB0KCd2aWN0b3J5VGl0bGUnLCBsYW5nKSA6IHQoJ2RlZmVhdFRpdGxlJywgbGFuZyl9XG4gICAgICAgICAgPC9oMj5cbiAgICAgICAgICA8cCBjbGFzcz1cInRpdGxlLXN1YlwiPiR7dChzLmdhbWVPdmVyUmVhc29uIHx8ICh3b24gPyAndmljdG9yeUJ5SHAnIDogJ2RlZmVhdEJ5SHAnKSwgbGFuZyl9PC9wPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJzdGF0cy1ncmlkXCI+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwic3RhdC1jYXJkXCI+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJzdGF0LWNhcmQtbGFiZWxcIj4ke3QoJ3N0YXRSb3VuZHMnLCBsYW5nKX08L2Rpdj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInN0YXQtY2FyZC12YWxcIj4ke3Mucm91bmR9LyR7cy5tYXhSb3VuZHN9PC9kaXY+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJzdGF0LWNhcmRcIj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInN0YXQtY2FyZC1sYWJlbFwiPiR7dCgnc3RhdFdpbnMnLCBsYW5nKX08L2Rpdj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInN0YXQtY2FyZC12YWxcIj4ke3MuYmF0dGxlc1dvbn08L2Rpdj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInN0YXQtY2FyZFwiPlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwic3RhdC1jYXJkLWxhYmVsXCI+JHt0KCdzdGF0VHJpcGxlcycsIGxhbmcpfTwvZGl2PlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwic3RhdC1jYXJkLXZhbFwiPiR7cy50cmlwbGVzTWVyZ2VkfTwvZGl2PlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwic3RhdC1jYXJkXCI+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJzdGF0LWNhcmQtbGFiZWxcIj4ke3QoJ3N0YXRGaW5hbEhwJywgbGFuZyl9PC9kaXY+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJzdGF0LWNhcmQtdmFsXCI+JHtzLnBsYXllckhwfTwvZGl2PlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImdhbWVvdmVyLWFjdGlvbnMtcm93XCI+XG4gICAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiY3RhLXByaW1hcnlcIiBkYXRhLWFjdGlvbj1cInJlc3RhcnQtZ2FtZVwiPiR7dCgncGxheUFnYWluQnRuJywgbGFuZyl9PC9idXR0b24+XG4gICAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiaHVkLWJ0biBzdGF0cy1idG5cIiBzdHlsZT1cInBhZGRpbmc6MTBweCAxNnB4O2ZvbnQtc2l6ZToxNHB4O1wiIGRhdGEtYWN0aW9uPVwib3Blbi1zdGF0c1wiPiR7dCgnc3RhdHNCdG4nLCBsYW5nKX08L2J1dHRvbj5cbiAgICAgICAgICAgICR7XG4gICAgICAgICAgICAgIHMucm91bmRIaXN0b3J5Lmxlbmd0aCA+IDBcbiAgICAgICAgICAgICAgICA/IGA8YnV0dG9uIGNsYXNzPVwiaHVkLWJ0biBoaXN0b3J5LWJ0blwiIHN0eWxlPVwicGFkZGluZzoxMHB4IDE2cHg7Zm9udC1zaXplOjE0cHg7XCIgZGF0YS1hY3Rpb249XCJvcGVuLWhpc3RvcnlcIj4ke3QoJ2hpc3RvcnlWaWV3QnRuJywgbGFuZyl9PC9idXR0b24+YFxuICAgICAgICAgICAgICAgIDogJydcbiAgICAgICAgICAgIH1cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICBgO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJHdWlkZU1vZGFsKCk6IHN0cmluZyB7XG4gICAgY29uc3QgbGFuZyA9IHRoaXMuZW5naW5lLnN0YXRlLmxhbmc7XG4gICAgY29uc3QgdGFiID0gdGhpcy5ndWlkZVRhYjtcbiAgICBjb25zdCBhbGxLZXlzID0gT2JqZWN0LmtleXMoS0VZV09SRF9NRVRBKSBhcyBLZXl3b3JkW107XG5cbiAgICBsZXQgYm9keUh0bWwgPSAnJztcbiAgICBpZiAodGFiID09PSAnYmFzaWNzJykge1xuICAgICAgYm9keUh0bWwgPVxuICAgICAgICBsYW5nID09PSAnemgnXG4gICAgICAgICAgPyBgXG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiZ3VpZGUtc2VjdGlvblwiPlxuICAgICAgICAgICAgICA8aDM+XHVEODNDXHVERkFGIFx1NkUzOFx1NjIwRlx1NzZFRVx1NjgwN1x1NEUwRVx1NkM5OVx1NzZEOFx1OEJCQVx1NjIxODwvaDM+XG4gICAgICAgICAgICAgIDxwPlx1NEY2MFx1NUMwNlx1NTcyOCA8c3Ryb25nPjEwIFx1NEUyQVx1NTZERVx1NTQwODwvc3Ryb25nPlx1NTE4NVx1N0VDNFx1NUVGQVx1NzlEMVx1NUI2Nlx1NTRGMlx1NUI2Nlx1NUJCNlx1NjIxOFx1OTYxRlx1RkYwQ1x1NEUwRVx1NUJBMVx1N0EzRlx1NEVCQSBBSSBcdTgxRUFcdTUyQThcdThCQkFcdTYyMThcdTMwMDJcdTVDMDZcdTVCRjlcdTYyNEJcdTVCNjZcdTY3MkZcdTU4RjBcdTY3MUJcdTk2NERcdTgxRjMgMFx1RkYwQ1x1NjIxNlx1NTc1QVx1NjMwMVx1NjQ5MVx1OEZDNyAxMCBcdTU2REVcdTU0MDhcdTUzNzNcdTUzRUZcdTgzQjdcdTgwRENcdUZGMDFcdTYyMThcdTY1OTdcdTk2MzZcdTZCQjVcdTkxQzdcdTc1Mjg8c3Ryb25nPlx1NkRGMVx1NjJGN1x1OEQxRFx1NkM5OVx1NzZEOFx1OTY5NFx1NzlCQjwvc3Ryb25nPlx1RkYwQ1x1NjIxOFx1NTQwRVx1NEY2MFx1NzY4NFx1OTYzNVx1NUJCOVx1NEYxQVx1NUI4Q1x1NTk3RFx1NjVFMFx1NjM1Rlx1NTczMFx1OEZENFx1NTZERVx1NjJEQlx1NTJERlx1OTYzNlx1NkJCNVx1MzAwMjwvcD5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImd1aWRlLXNlY3Rpb25cIj5cbiAgICAgICAgICAgICAgPGgzPlx1MjZBMSBcdTdCOTdcdTUyOUJcdTRFMEVcdTkxNTJcdTk5ODZcdTdFQ0ZcdTZENEVcdUZGMDhcdTkxQ0RcdTg5ODFcdUZGMDFcdUZGMDk8L2gzPlxuICAgICAgICAgICAgICA8cD48c3Ryb25nPlx1N0I5N1x1NTI5Qlx1NkJDRlx1NTZERVx1NTQwOFx1ODFFQVx1NTJBOFx1OTFDRFx1N0Y2RVx1RkYwQ1x1NEUwRFx1NEYxQVx1N0VEM1x1OEY2Q1x1RkYwMTwvc3Ryb25nPlx1N0IyQyAxIFx1NTZERVx1NTQwOFx1NTdGQVx1Nzg0MCAzIFx1NzBCOVx1N0I5N1x1NTI5Qlx1RkYwQ1x1NkI2NFx1NTQwRVx1NkJDRlx1NTZERVx1NTQwOFx1NEUwQVx1OTY1MCArMVx1RkYwOFx1NTdGQVx1Nzg0MFx1NjcwMFx1OUFEOCAxMCBcdTcwQjlcdUZGMUJcdTgyRTVcdTkwMDlcdTYyRTlcdTVCRkNcdTVFMDg8c3Ryb25nPlx1NTdDM1x1OEZCRVx1MDBCN1x1NkQxQlx1NTkyQlx1ODNCMVx1NjVBRjwvc3Ryb25nPlx1NTIxOVx1NkJDRlx1NTZERVx1NTQwOFx1OTg5RFx1NTkxNiArMSBcdTdCOTdcdTUyOUJcdUZGMDlcdTMwMDJcdThCRjdcdTVDM0RcdTkxQ0ZcdTU3MjhcdTcwQjlcdTUxRkJcdTMwMENcdTVGMDBcdTU5Q0JcdThCQkFcdTYyMThcdTMwMERcdTUyNERcdTgyQjFcdTUxNDlcdTdCOTdcdTUyOUJcdUZGMDE8L3A+XG4gICAgICAgICAgICAgIDx1bCBjbGFzcz1cImd1aWRlLWxpc3RcIj5cbiAgICAgICAgICAgICAgICA8bGk+PHN0cm9uZz5cdTYyREJcdTUyREZcdTVCNjZcdTgwMDVcdUZGMUEzIFx1N0I5N1x1NTI5Qjwvc3Ryb25nPiBcdTIwMTQgXHU3MEI5XHU1MUZCXHU2MjE2XHU2MkQ2XHU2MkZEXHU5MTUyXHU5OTg2XHU4RDI3XHU2N0I2XHU1MzYxXHU3MjRDXHU1MzczXHU1M0VGXHU4RDJEXHU1MTY1XHU2MjRCXHU3MjRDXHVGRjA4XHU2MjRCXHU3MjRDXHU0RTBBXHU5NjUwIDggXHU1RjIwXHVGRjA5XHUzMDAyPC9saT5cbiAgICAgICAgICAgICAgICA8bGk+PHN0cm9uZz5cdTUyMzdcdTY1QjBcdTkxNTJcdTk5ODZcdUZGMUExIFx1N0I5N1x1NTI5Qjwvc3Ryb25nPlx1RkYwOFx1NUZFQlx1NjM3N1x1OTUyRSA8Y29kZT5SPC9jb2RlPlx1RkYwOVx1MjAxNCBcdTY2RjRcdTYzNjJcdTRFMDBcdTYyNzlcdTY1QjBcdTVCNjZcdTgwMDVcdTMwMDI8L2xpPlxuICAgICAgICAgICAgICAgIDxsaT48c3Ryb25nPlx1NTFCQlx1N0VEM1x1OTE1Mlx1OTk4Nlx1RkYxQTAgXHU3Qjk3XHU1MjlCPC9zdHJvbmc+XHVGRjA4XHU1RkVCXHU2Mzc3XHU5NTJFIDxjb2RlPkY8L2NvZGU+XHVGRjA5XHUyMDE0IFx1OTUwMVx1NUI5QVx1NUY1M1x1NTI0RFx1OEQyN1x1NjdCNlx1NzU1OVx1NTIzMFx1NEUwQlx1NTZERVx1NTQwOFx1MzAwMjwvbGk+XG4gICAgICAgICAgICAgICAgPGxpPjxzdHJvbmc+XHU1MzQ3XHU3RUE3XHU5MTUyXHU5OTg2PC9zdHJvbmc+XHVGRjA4XHU1RkVCXHU2Mzc3XHU5NTJFIDxjb2RlPlU8L2NvZGU+XHVGRjA5XHUyMDE0IFx1NjNEMFx1NTM0N1x1NUI2Nlx1NjcyRlx1N0I0OVx1N0VBN1x1RkYwOFQxflQ0XHVGRjA5XHVGRjBDXHU4OUUzXHU5NTAxXHU2NkY0XHU5QUQ4XHU5NjM2XHU1QjY2XHU4MDA1XHU0RTBFXHU2NkY0XHU1OTFBXHU4RDI3XHU2N0I2XHU2ODNDXHU0RjREXHUzMDAyPC9saT5cbiAgICAgICAgICAgICAgPC91bD5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImd1aWRlLXNlY3Rpb25cIj5cbiAgICAgICAgICAgICAgPGgzPlx1MjcwQiBcdTYyRDZcdTYyRkRcdTYzNjJcdTRGNERcdTRFMEVcdTUxRkFcdTU1MkU8L2gzPlxuICAgICAgICAgICAgICA8dWwgY2xhc3M9XCJndWlkZS1saXN0XCI+XG4gICAgICAgICAgICAgICAgPGxpPjxzdHJvbmc+XHU4MUVBXHU3NTMxXHU2MkQ2XHU2MkZEXHU2MzYyXHU0RjREXHVGRjFBPC9zdHJvbmc+XHU2MzA5XHU0RjRGXHU1RTc2XHU1REU2XHU1M0YzXHU2MkQ2XHU1MkE4XHU2MjE4XHU1NzNBXHU0RTBBXHU3Njg0XHU1NzA2XHU1RjYyXHU1QjY2XHU4MDA1XHU1RkJEXHU3QUUwXHU1MzczXHU1M0VGXHU1QjlFXHU2NUY2XHU4QzAzXHU2NTc0XHU3QUQ5XHU0RjREXHVGRjA4XHU2NTJGXHU2MzAxXHU5RjIwXHU2ODA3XHU0RTBFXHU4OUU2XHU1QzRGXHVGRjA5XHUzMDAyPHN0cm9uZz5cdThCQkFcdTYyMThcdTYzMDlcdTRFQ0VcdTVERTZcdTUyMzBcdTUzRjNcdTk4N0FcdTVFOEZcdTRGOURcdTZCMjFcdTUxRkFcdTYyNEJcdUZGMDE8L3N0cm9uZz48L2xpPlxuICAgICAgICAgICAgICAgIDxsaT48c3Ryb25nPlx1NTFGQVx1NTUyRVx1NUI2Nlx1ODAwNVx1RkYwOCsxIFx1N0I5N1x1NTI5Qlx1RkYwOVx1RkYxQTwvc3Ryb25nPlx1NzZGNFx1NjNBNVx1NjI4QVx1NjIxOFx1NTczQVx1NEUwQVx1NzY4NFx1NUI2Nlx1ODAwNVx1NjJENlx1NTIzMFx1NTNGM1x1NEZBNzxzdHJvbmc+XHUzMDBDXHU1MUZBXHU1NTJFXHU1MzNBXHUzMDBEPC9zdHJvbmc+XHU2NzdFXHU2MjRCXHVGRjBDXHU2MjE2XHU3MEI5XHU1MUZCXHU5MDA5XHU0RTJEXHU1NDBFXHU3MEI5IDxjb2RlPlx1NTFGQVx1NTUyRSArMTwvY29kZT4gXHU2MzA5XHU5NEFFXHU1MzczXHU1M0VGXHU1NkRFXHU2NTM2IDEgXHU3MEI5XHU3Qjk3XHU1MjlCXHUzMDAyPC9saT5cbiAgICAgICAgICAgICAgPC91bD5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIGBcbiAgICAgICAgICA6IGBcbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJndWlkZS1zZWN0aW9uXCI+XG4gICAgICAgICAgICAgIDxoMz5cdUQ4M0NcdURGQUYgT2JqZWN0aXZlICZhbXA7IFNhbmRib3hlZCBDb21iYXQ8L2gzPlxuICAgICAgICAgICAgICA8cD5CdWlsZCBhIHJvc3RlciBvZiBsZWdlbmRhcnkgc2Nob2xhcnMgb3ZlciA8c3Ryb25nPjEwIFJvdW5kczwvc3Ryb25nPiBvZiBhdXRvbWF0ZWQgZGViYXRlcyBhZ2FpbnN0IHRoZSBQZWVyIFJldmlld2VyIEFJLiBEcm9wIHRoZSByaXZhbCdzIFJlcHV0YXRpb24gdG8gMCBvciBzdXJ2aXZlIGFsbCAxMCBSb3VuZHMgdG8gd2luISBDb21iYXQgcnVucyBvbiBhIDxzdHJvbmc+ZGVlcC1jbG9uZWQgc2FuZGJveDwvc3Ryb25nPlx1MjAxNHlvdXIgc2hvcCBib2FyZCBhbHdheXMgcmV0dXJucyBpbnRhY3QgYWZ0ZXJ3YXJkLjwvcD5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImd1aWRlLXNlY3Rpb25cIj5cbiAgICAgICAgICAgICAgPGgzPlx1MjZBMSBDb21wdXRlIEVjb25vbXkgKEltcG9ydGFudCEpPC9oMz5cbiAgICAgICAgICAgICAgPHA+PHN0cm9uZz5VbnVzZWQgQ29tcHV0ZSByZXNldHMgZXZlcnkgcm91bmQgYW5kIGRvZXMgTk9UIGNhcnJ5IG92ZXIhPC9zdHJvbmc+IFJvdW5kIDEgc3RhcnRzIHdpdGggMyBDb21wdXRlIGFuZCBpbmNyZWFzZXMgYnkgKzEgcGVyIHJvdW5kICh1cCB0byAxMCBiYXNlOyA8c3Ryb25nPkFkYSBMb3ZlbGFjZTwvc3Ryb25nPiBncmFudHMgKzEgZXh0cmEgZXZlcnkgcm91bmQpLiBTcGVuZCB3aXNlbHkgYmVmb3JlIGNsaWNraW5nIERlYmF0ZSE8L3A+XG4gICAgICAgICAgICAgIDx1bCBjbGFzcz1cImd1aWRlLWxpc3RcIj5cbiAgICAgICAgICAgICAgICA8bGk+PHN0cm9uZz5CdXkgU2Nob2xhciAoMyBDb21wdXRlKTo8L3N0cm9uZz4gQ2xpY2sgb3IgZHJhZyBhIFRhdmVybiBEcmFmdCBjYXJkIGludG8geW91ciBoYW5kIChtYXggOCBjYXJkcykuPC9saT5cbiAgICAgICAgICAgICAgICA8bGk+PHN0cm9uZz5SZXJvbGwgKDEgQ29tcHV0ZSwga2V5IDxjb2RlPlI8L2NvZGU+KTo8L3N0cm9uZz4gUmVmcmVzaCB0aGUgc2hvcCB3aXRoIGEgbmV3IGJhdGNoIG9mIHNjaG9sYXJzLjwvbGk+XG4gICAgICAgICAgICAgICAgPGxpPjxzdHJvbmc+RnJlZXplICgwIENvbXB1dGUsIGtleSA8Y29kZT5GPC9jb2RlPik6PC9zdHJvbmc+IExvY2sgdGhlIGN1cnJlbnQgc2hvcCBzbG90cyBmb3IgbmV4dCByb3VuZC48L2xpPlxuICAgICAgICAgICAgICAgIDxsaT48c3Ryb25nPlVwZ3JhZGUgVGllciAoa2V5IDxjb2RlPlU8L2NvZGU+KTo8L3N0cm9uZz4gQWR2YW5jZSBBY2FkZW1pYyBUaWVycyAoVDFcdTIwMTNUNCkgZm9yIHN0cm9uZ2VyIHNjaG9sYXJzIGFuZCBtb3JlIHNob3Agc2xvdHMuPC9saT5cbiAgICAgICAgICAgICAgPC91bD5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImd1aWRlLXNlY3Rpb25cIj5cbiAgICAgICAgICAgICAgPGgzPlx1MjcwQiBEcmFnLWFuZC1Ecm9wIFBvc2l0aW9uaW5nICZhbXA7IFNlbGxpbmc8L2gzPlxuICAgICAgICAgICAgICA8dWwgY2xhc3M9XCJndWlkZS1saXN0XCI+XG4gICAgICAgICAgICAgICAgPGxpPjxzdHJvbmc+UmVvcmRlciBBdHRhY2sgU2VxdWVuY2U6PC9zdHJvbmc+IFByZXNzIGFuZCBkcmFnIGFueSBib2FyZCBtZWRhbGxpb24gbGVmdCBvciByaWdodCB0byByZW9yZGVyIChtb3VzZSAmYW1wOyB0b3VjaCBzdXBwb3J0ZWQpLiA8c3Ryb25nPlVuaXRzIGF0dGFjayBmcm9tIExlZnQgdG8gUmlnaHQhPC9zdHJvbmc+PC9saT5cbiAgICAgICAgICAgICAgICA8bGk+PHN0cm9uZz5TZWxsIFNjaG9sYXIgKCsxIENvbXB1dGUpOjwvc3Ryb25nPiBEcmFnIGEgZnJpZW5kbHkgYm9hcmQgdW5pdCBkaXJlY3RseSBvbnRvIHRoZSByaWdodC1zaWRlIDxzdHJvbmc+U2VsbCBab25lPC9zdHJvbmc+LCBvciB0YXAgdG8gc2VsZWN0IGFuZCBjbGljayA8Y29kZT5TZWxsICsxPC9jb2RlPi48L2xpPlxuICAgICAgICAgICAgICA8L3VsPlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgYDtcbiAgICB9IGVsc2UgaWYgKHRhYiA9PT0gJ3N0cmF0ZWd5Jykge1xuICAgICAgYm9keUh0bWwgPVxuICAgICAgICBsYW5nID09PSAnemgnXG4gICAgICAgICAgPyBgXG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiZ3VpZGUtc2VjdGlvblwiPlxuICAgICAgICAgICAgICA8aDM+XHVEODNFXHVEREQ5IFx1NUYwMFx1NUM0MFx1NUJGQ1x1NUUwOFx1NEUwOVx1OTAwOVx1NEUwMDwvaDM+XG4gICAgICAgICAgICAgIDxwPlx1NkJDRlx1NUM0MFx1NUYwMFx1NUM0MFx1NEYxQVx1OTY4Rlx1NjczQVx1NUM1NVx1NzkzQSA8c3Ryb25nPjMgXHU0RjREXHU1QjY2XHU2NzJGXHU1QkZDXHU1RTA4PC9zdHJvbmc+XHU0RjlCXHU0RjYwXHU0RUZCXHU5MDA5IDEgXHU0RjREXHVGRjBDXHU1RTI2XHU2NzY1XHU0RTEzXHU1QzVFPHN0cm9uZz5cdTRFM0JcdTUyQThcdTYyODBcdTgwRkQ8L3N0cm9uZz5cdUZGMDhcdTYyREJcdTUyREZcdTk2MzZcdTZCQjVcdTZCQ0ZcdTU2REVcdTU0MDhcdTk2NTBcdTc1MjggMSBcdTZCMjFcdUZGMENcdTRGNERcdTRFOEVcdTYyMThcdTU3M0FcdTUzRjNcdTRGQTdcdUZGMDlcdTYyMTY8c3Ryb25nPlx1ODhBQlx1NTJBOFx1NTE0OVx1NzNBRjwvc3Ryb25nPlx1RkYxQTwvcD5cbiAgICAgICAgICAgICAgPHVsIGNsYXNzPVwiZ3VpZGUtbGlzdFwiPlxuICAgICAgICAgICAgICAgIDxsaT48c3Ryb25nPlx1OTYzRlx1NTdGQVx1N0M3M1x1NUZCN1x1RkYwOFx1NEUzQlx1NTJBOCBcdTAwQjcgMSBcdTdCOTdcdTUyOUJcdUZGMDlcdUZGMUE8L3N0cm9uZz5cdTRGN0ZcdTRFMDBcdTRGNERcdTUzQ0JcdTY1QjlcdTVCNjZcdTgwMDVcdTZDMzhcdTRFNDVcdTgzQjdcdTVGOTcgKzEvKzFcdTMwMDI8L2xpPlxuICAgICAgICAgICAgICAgIDxsaT48c3Ryb25nPlx1NUUwQ1x1NUUxNVx1ODQ4Mlx1NEU5QVx1RkYwOFx1NEUzQlx1NTJBOCBcdTAwQjcgMCBcdTdCOTdcdTUyOUJcdUZGMDlcdUZGMUE8L3N0cm9uZz5cdTZCQ0ZcdTU2REVcdTU0MDhcdTUxNERcdThEMzlcdTUyMzdcdTY1QjBcdTRFMDBcdTZCMjFcdTkxNTJcdTk5ODZcdThEMjdcdTY3QjZcdUZGMDhcdTUzRUZcdTg5RTZcdTUzRDFcdTUxRUZcdTYwNjlcdTY1QUZcdTYyMTBcdTk1N0ZcdUZGMDlcdTMwMDI8L2xpPlxuICAgICAgICAgICAgICAgIDxsaT48c3Ryb25nPlx1NkQ3N1x1NEVDMFx1NjcyOFx1RkYwOFx1NEUzQlx1NTJBOCBcdTAwQjcgMiBcdTdCOTdcdTUyOUJcdUZGMDlcdUZGMUE8L3N0cm9uZz5cdTRGN0ZcdTRFMDBcdTRGNERcdTUzQ0JcdTY1QjlcdTVCNjZcdTgwMDVcdTU3MjhcdTRFMEJcdTU3M0FcdThCQkFcdTYyMThcdTRFMkRcdTgzQjdcdTVGOTc8c3Ryb25nPlx1N0VERFx1NUJGOVx1NTAzQ1x1NjJBNFx1NzZGRSB8eHw8L3N0cm9uZz5cdTMwMDI8L2xpPlxuICAgICAgICAgICAgICAgIDxsaT48c3Ryb25nPlx1NTdDM1x1OEZCRVx1MDBCN1x1NkQxQlx1NTkyQlx1ODNCMVx1NjVBRlx1RkYwOFx1ODhBQlx1NTJBOFx1RkYwOVx1RkYxQTwvc3Ryb25nPlx1NkJDRlx1NTZERVx1NTQwOFx1NUYwMFx1NTlDQlx1NjVGNlx1OTg5RFx1NTkxNlx1ODNCN1x1NUY5NyArMSBcdTdCOTdcdTUyOUJcdTMwMDI8L2xpPlxuICAgICAgICAgICAgICAgIDxsaT48c3Ryb25nPlx1Nzk1Nlx1NTFCMlx1NEU0Qlx1RkYwOFx1ODhBQlx1NTJBOFx1RkYwOVx1RkYxQTwvc3Ryb25nPlx1NTM0N1x1N0VBN1x1OTE1Mlx1OTk4Nlx1NUI2Nlx1NjcyRlx1N0I0OVx1N0VBN1x1NjI0MFx1OTcwMFx1N0I5N1x1NTI5Qlx1NTFDRlx1NUMxMSAxIFx1NzBCOVx1MzAwMjwvbGk+XG4gICAgICAgICAgICAgIDwvdWw+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJndWlkZS1zZWN0aW9uXCI+XG4gICAgICAgICAgICAgIDxoMz5cdUQ4M0RcdURDQzggXHU5MTUyXHU5OTg2XHU3QjQ5XHU3RUE3XHVGRjA4VDF+VDRcdUZGMDlcdTRFMEVcdTUzNDdcdTdFQTdcdTgyODJcdTU5NEY8L2gzPlxuICAgICAgICAgICAgICA8cD5cdTUzNDdcdTdFQTdcdTU3RkFcdTc4NDBcdThEMzlcdTc1MjhcdUZGMUE8c3Ryb25nPjIgXHU3RUE3ID0gNCBcdTdCOTdcdTUyOUJcdTMwMDEzIFx1N0VBNyA9IDYgXHU3Qjk3XHU1MjlCXHUzMDAxNCBcdTdFQTcgPSA4IFx1N0I5N1x1NTI5Qjwvc3Ryb25nPlx1RkYwQ1x1NEUxNDxzdHJvbmc+XHU2QkNGXHU1NkRFXHU1NDA4XHU4MUVBXHU1MkE4XHU1MUNGXHU1QzExIDEgXHU3MEI5PC9zdHJvbmc+XHVGRjA4XHU2NzAwXHU0RjRFXHU5NjREXHU0RTNBIDBcdUZGMDlcdUZGMUE8L3A+XG4gICAgICAgICAgICAgIDx1bCBjbGFzcz1cImd1aWRlLWxpc3RcIj5cbiAgICAgICAgICAgICAgICA8bGk+PHN0cm9uZz5cdTdCMkMgMSBcdTU2REVcdTU0MDhcdUZGMDgzIFx1N0I5N1x1NTI5Qlx1RkYwOVx1RkYxQTwvc3Ryb25nPlx1NEU3MCAxIFx1NEY0RCAxIFx1NjYxRlx1NUI2Nlx1ODAwNVx1NEUwQVx1NTczQVx1RkYwOFx1NkIyN1x1NTFFMFx1OTFDQ1x1NUY5N1x1MzAwMVx1NUI1Rlx1NUZCN1x1NUMxNFx1MzAwMVx1NEU5QVx1NUY1M1x1MDBCN1x1NjVBRlx1NUJDNlx1NTc0N1x1NEUzQVx1NEYxOFx1OEQyOFx1NUYwMFx1NUM0MFx1RkYwOVx1MzAwMjwvbGk+XG4gICAgICAgICAgICAgICAgPGxpPjxzdHJvbmc+XHU3QjJDIDIgXHU1NkRFXHU1NDA4XHVGRjA4NCBcdTdCOTdcdTUyOUJcdUZGMENcdTUzNDcgMiBcdTdFQTdcdTk2NERcdTRFM0EgMyBcdThEMzlcdUZGMDlcdUZGMUE8L3N0cm9uZz5cdTdFQ0ZcdTUxNzg8c3Ryb25nPlx1OTAxRlx1NTM0NyAyIFx1NjcyQzwvc3Ryb25nPlx1NjVGNlx1NjczQVx1RkYwQ1x1NEUwQlx1NTZERVx1NTQwOFx1ODlFM1x1OTUwMVx1NzI1Qlx1OTg3Rlx1MzAwMVx1NUM0NVx1OTFDQ1x1NTkyQlx1NEVCQVx1MzAwMVx1NTFFRlx1NjA2OVx1NjVBRlx1NEUwRVx1ODJDRlx1NjgzQ1x1NjJDOVx1NUU5NVx1MzAwMjwvbGk+XG4gICAgICAgICAgICAgICAgPGxpPjxzdHJvbmc+XHU3QjJDIDN+NyBcdTU2REVcdTU0MDhcdUZGMUE8L3N0cm9uZz5cdTUxNDhcdTU4NkJcdTZFRTEgNH42IFx1NEUyQVx1N0FEOVx1NEY0RFx1N0EzM1x1NEY0Rlx1NjIxOFx1NTI5Qlx1RkYwQ1x1NUY4NVx1NTM0N1x1N0VBN1x1OEQzOVx1NzUyOFx1OTY0RFx1ODFGMyA8c3Ryb25nPjJ+NCBcdTdCOTdcdTUyOUI8L3N0cm9uZz5cdTY1RjZcdTY3OUNcdTY1QURcdTUzNDdcdTdFQTdcdUZGMENcdTYyQTJcdTUxNDhcdTYyRkZcdTUyMzAgVDMvVDQgXHU2ODM4XHU1RkMzXHU1OTI3XHU1NDk2XHUzMDAyPC9saT5cbiAgICAgICAgICAgICAgPC91bD5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIGBcbiAgICAgICAgICA6IGBcbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJndWlkZS1zZWN0aW9uXCI+XG4gICAgICAgICAgICAgIDxoMz5cdUQ4M0VcdURERDkgU3RhcnRpbmcgTWVudG9yIFNlbGVjdGlvbiAoUGljayAxIG9mIDMpPC9oMz5cbiAgICAgICAgICAgICAgPHA+QXQgdGhlIHN0YXJ0IG9mIGV2ZXJ5IHJ1biwgcGljayA8c3Ryb25nPjEgb2YgMyByYW5kb20gTWVudG9yczwvc3Ryb25nPiB0byBncmFudCBhIHVuaXF1ZSA8c3Ryb25nPkFjdGl2ZSBTa2lsbDwvc3Ryb25nPiAodXNhYmxlIG9uY2UgcGVyIHJvdW5kIGluIHRoZSBTaG9wIFBoYXNlIHZpYSB0aGUgcmlnaHQgZG9jaykgb3IgPHN0cm9uZz5QYXNzaXZlIEF1cmE8L3N0cm9uZz46PC9wPlxuICAgICAgICAgICAgICA8dWwgY2xhc3M9XCJndWlkZS1saXN0XCI+XG4gICAgICAgICAgICAgICAgPGxpPjxzdHJvbmc+QXJjaGltZWRlcyAoQWN0aXZlIFx1MDBCNyAxIENvbXB1dGUpOjwvc3Ryb25nPiBHaXZlIGEgZnJpZW5kbHkgc2Nob2xhciArMS8rMSBwZXJtYW5lbnRseS48L2xpPlxuICAgICAgICAgICAgICAgIDxsaT48c3Ryb25nPkh5cGF0aWEgKEFjdGl2ZSBcdTAwQjcgMCBDb21wdXRlKTo8L3N0cm9uZz4gUmVmcmVzaCB0aGUgVGF2ZXJuIFNob3AgZm9yIGZyZWUgKGFsc28gdHJpZ2dlcnMgS2V5bmVzISkuPC9saT5cbiAgICAgICAgICAgICAgICA8bGk+PHN0cm9uZz5JYm4gYWwtSGF5dGhhbSAoQWN0aXZlIFx1MDBCNyAyIENvbXB1dGUpOjwvc3Ryb25nPiBHcmFudCBhIGZyaWVuZGx5IHNjaG9sYXIgPHN0cm9uZz5BYnNvbHV0ZSAofHh8KTwvc3Ryb25nPiBmb3IgdGhlIG5leHQgY29tYmF0LjwvbGk+XG4gICAgICAgICAgICAgICAgPGxpPjxzdHJvbmc+QWRhIExvdmVsYWNlIChQYXNzaXZlKTo8L3N0cm9uZz4gU3RhcnQgZXZlcnkgcm91bmQgd2l0aCArMSBleHRyYSBDb21wdXRlLjwvbGk+XG4gICAgICAgICAgICAgICAgPGxpPjxzdHJvbmc+Wmh1IENob25nemhpIChQYXNzaXZlKTo8L3N0cm9uZz4gVXBncmFkaW5nIHRoZSBUYXZlcm4gVGllciBjb3N0cyAxIGxlc3MgQ29tcHV0ZS48L2xpPlxuICAgICAgICAgICAgICA8L3VsPlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiZ3VpZGUtc2VjdGlvblwiPlxuICAgICAgICAgICAgICA8aDM+XHVEODNEXHVEQ0M4IEFjYWRlbWljIFRpZXJzIChUMVx1MjAxM1Q0KSAmYW1wOyBVcGdyYWRlIFRlbXBvPC9oMz5cbiAgICAgICAgICAgICAgPHA+QmFzZSB1cGdyYWRlIGNvc3RzIGFyZSA8c3Ryb25nPlRpZXIgMiA9IDQsIFRpZXIgMyA9IDYsIFRpZXIgNCA9IDg8L3N0cm9uZz4sIGRlY3JlYXNpbmcgYnkgPHN0cm9uZz4xIGVhY2ggcm91bmQ8L3N0cm9uZz4gKG1pbiAwKTo8L3A+XG4gICAgICAgICAgICAgIDx1bCBjbGFzcz1cImd1aWRlLWxpc3RcIj5cbiAgICAgICAgICAgICAgICA8bGk+PHN0cm9uZz5Sb3VuZCAxICgzIENvbXB1dGUpOjwvc3Ryb25nPiBCdXkgYW5kIGRlcGxveSAxIHNjaG9sYXIgKEV1Y2xpZCwgTWVuZGVsLCBvciBBZGFtIFNtaXRoIGFyZSBzdHJvbmcgb3BlbmVycykuPC9saT5cbiAgICAgICAgICAgICAgICA8bGk+PHN0cm9uZz5Sb3VuZCAyICg0IENvbXB1dGUsIFRpZXIgMiBjb3N0cyAzKTo8L3N0cm9uZz4gQ2xhc3NpYyA8c3Ryb25nPkxldmVsIG9uIDI8L3N0cm9uZz4gdG8gdW5sb2NrIE5ld3RvbiwgTWFyaWUgQ3VyaWUsIEtleW5lcywgYW5kIFNvY3JhdGVzIGVhcmx5LjwvbGk+XG4gICAgICAgICAgICAgICAgPGxpPjxzdHJvbmc+Um91bmRzIDNcdTIwMTM3Ojwvc3Ryb25nPiBGaWxsIDRcdTIwMTM2IGJvYXJkIHNsb3RzIGZvciB0ZW1wbywgdGhlbiB1cGdyYWRlIHdoZW5ldmVyIHRoZSBjb3N0IGRyb3BzIHRvIDxzdHJvbmc+Mlx1MjAxMzQgQ29tcHV0ZTwvc3Ryb25nPiB0byByZWFjaCBUMy9UNCBwb3dlcmhvdXNlcy48L2xpPlxuICAgICAgICAgICAgICA8L3VsPlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgYDtcbiAgICB9IGVsc2UgaWYgKHRhYiA9PT0gJ2NvbWJvcycpIHtcbiAgICAgIGJvZHlIdG1sID1cbiAgICAgICAgbGFuZyA9PT0gJ3poJ1xuICAgICAgICAgID8gYFxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImd1aWRlLXNlY3Rpb25cIj5cbiAgICAgICAgICAgICAgPGgzPlx1MjcyOCBcdTRFMDlcdThGREVcdTkxRDFcdTgyNzJcdTVCOUFcdTc0MDYgJmFtcDsgXHU1M0NDXHU5MUNEXHU3Qjk3XHU1QjUwXHU1M0QxXHU3M0IwPC9oMz5cbiAgICAgICAgICAgICAgPHA+XHU1MUQxXHU5RjUwIDxzdHJvbmc+MyBcdTVGMjBcdTc2RjhcdTU0MENcdTk3NUVcdTkxRDFcdTgyNzJcdTVCNjZcdTgwMDU8L3N0cm9uZz5cdUZGMDhcdTYyMThcdTU3M0EgKyBcdTYyNEJcdTcyNENcdTU0MDhcdThCQTFcdUZGMDlcdTRGMUFcdTgxRUFcdTUyQThcdTU0MDhcdTYyMTBcdTRFM0EgMSBcdTVGMjA8c3Ryb25nPlx1OTFEMVx1ODI3Mlx1NUI5QVx1NzQwNjwvc3Ryb25nPlx1RkYwOFx1NTdGQVx1Nzg0MFx1NUM1RVx1NjAyN1x1N0ZGQlx1NTAwRCArIFx1NUI4Q1x1NjU3NFx1NEZERFx1NzU1OVx1NjI0MFx1NjcwOVx1NkMzOFx1NEU0NVx1NTg5RVx1NzZDQVx1NEUwRVx1N0I5N1x1N0IyNlx1RkYwOVx1RkYwQ1x1NUU3Nlx1NjUzRVx1NTE2NVx1NjI0Qlx1NzI0Q1x1MzAwMjwvcD5cbiAgICAgICAgICAgICAgPHA+XHU1QzA2XHU5MUQxXHU4MjcyXHU1QjlBXHU3NDA2XHU3RjZFXHU1MTY1XHU2MjE4XHU1NzNBXHU2NUY2XHVGRjBDXHU0RjFBXHU4RkRFXHU3RUVEXHU4OUU2XHU1M0QxPHN0cm9uZz5cdTRFMjRcdTZCNjVcdTUzRDFcdTczQjBcdTU5NTZcdTUyQjE8L3N0cm9uZz5cdUZGMUE8L3A+XG4gICAgICAgICAgICAgIDx1bCBjbGFzcz1cImd1aWRlLWxpc3RcIj5cbiAgICAgICAgICAgICAgICA8bGk+PHN0cm9uZz5cdTZCNjVcdTlBQTQgMVx1RkYwOFx1OUFEOFx1OTYzNlx1NUI2Nlx1ODAwNVx1NTNEMVx1NzNCMFx1RkYwOVx1RkYxQTwvc3Ryb25nPlx1NTE0RFx1OEQzOVx1NEVDRSAzIFx1NEY0RDxzdHJvbmc+XHU2NkY0XHU5QUQ4XHU0RTAwXHU5NjM2XHVGRjA4VCsxXHVGRjBDXHU2NzAwXHU5QUQ4IDQgXHU5NjM2XHVGRjA5PC9zdHJvbmc+XHU3Njg0XHU1QjY2XHU4MDA1XHU0RTJEXHU0RUZCXHU5MDA5IDEgXHU0RjREXHU1MkEwXHU1MTY1XHU2MjRCXHU3MjRDXHVGRjAxPC9saT5cbiAgICAgICAgICAgICAgICA8bGk+PHN0cm9uZz5cdTZCNjVcdTlBQTQgMlx1RkYwOFx1N0I5N1x1NUI1MFx1NkNENVx1NjcyRlx1NTNEMVx1NzNCMFx1RkYwOVx1RkYxQTwvc3Ryb25nPlx1NTE0RFx1OEQzOVx1NEVDRSAzIFx1NUYyMCA8c3Ryb25nPjAgXHU4RDM5XHU3Qjk3XHU3QjI2XHU2Q0Q1XHU2NzJGPC9zdHJvbmc+XHU0RTJEXHU0RUZCXHU5MDA5IDEgXHU1RjIwXHU1MkEwXHU1MTY1XHU2MjRCXHU3MjRDXHVGRjBDXHU2MkQ2XHU2NTNFXHU2MjE2XHU3MEI5XHU1MUZCXHU2NUJEXHU1MkEwXHU1MjMwXHU1M0NCXHU2NUI5XHU1QjY2XHU4MDA1XHU2QzM4XHU0RTQ1XHU3NTFGXHU2NTQ4XHVGRjA4XHU1OTgyXHU2MkE0XHU3NkZFIDxjb2RlPnx4fDwvY29kZT5cdTMwMDFcdTk4Q0VcdTYwMTIgPGNvZGU+ZicnPC9jb2RlPlx1MzAwMVx1NkU2RVx1NzA2RCA8Y29kZT5cdTAwRDcwPC9jb2RlPlx1MzAwMVx1NjJDOVx1NjY2RVx1NjJDOVx1NjVBRlx1NTNEOFx1NjM2Mlx1N0I0OVx1RkYwOVx1MzAwMjwvbGk+XG4gICAgICAgICAgICAgIDwvdWw+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJndWlkZS1zZWN0aW9uXCI+XG4gICAgICAgICAgICAgIDxoMz5cdUQ4M0RcdUREMjUgXHU2M0E4XHU4MzUwXHU1RjNBXHU1MjlCXHU2RDQxXHU2RDNFXHU0RTBFXHU3QUQ5XHU0RjREPC9oMz5cbiAgICAgICAgICAgICAgPHVsIGNsYXNzPVwiZ3VpZGUtbGlzdFwiPlxuICAgICAgICAgICAgICAgIDxsaT48c3Ryb25nPlx1NjIxOFx1NTQzQ1x1NjgzOFx1NzIwNlx1NkQ0MVx1RkYwOFx1NEU5QVx1OTFDQ1x1NThFQlx1NTkxQVx1NUZCNyArIFx1OUFEOFx1NjVBRiAvIFx1NUI1Rlx1NUZCN1x1NUMxNFx1RkYwOVx1RkYxQTwvc3Ryb25nPlx1NEU5QVx1OTFDQ1x1NThFQlx1NTkxQVx1NUZCN1x1NEVFNFx1NjIxOFx1NTQzQ1x1ODlFNlx1NTNEMSAyfjMgXHU2QjIxXHVGRjBDXHU5QUQ4XHU2NUFGXHU3N0FDXHU5NUY0XHU1MjM3XHU1MUZBXHU1MTY4XHU1NzNBXHU1REU4XHU5ODlEXHU1ODlFXHU3NkNBXHVGRjAxPC9saT5cbiAgICAgICAgICAgICAgICA8bGk+PHN0cm9uZz5cdTVCOEZcdTg5QzJcdTdFQ0ZcdTZENEVcdTZENDFcdUZGMDhcdTUxRUZcdTYwNjlcdTY1QUYgKyBcdTRFOUFcdTVGNTNcdTAwQjdcdTY1QUZcdTVCQzYgLyBcdTVFMENcdTVFMTVcdTg0ODJcdTRFOUFcdUZGMDlcdUZGMUE8L3N0cm9uZz5cdTk4OURcdTU5MTZcdTdCOTdcdTUyOUJcdTRFMEVcdTUxNERcdThEMzlcdTUyMzdcdTY1QjBcdTlBNzFcdTUyQThcdTUxRUZcdTYwNjlcdTY1QUZcdTZCQ0ZcdTUyMzdcdTRFMDBcdTZCMjFcdTZDMzhcdTRFNDUgKzEvKzFcdUZGMDhcdTkxRDFcdTgyNzIgKzIvKzJcdUZGMDlcdTMwMDI8L2xpPlxuICAgICAgICAgICAgICAgIDxsaT48c3Ryb25nPlx1OEZEQlx1NTMxNlx1NEVBMVx1OEJFRFx1NkQ0MVx1RkYwOFx1OEZCRVx1NUMxNFx1NjU4NyArIFx1NUI1Rlx1NUZCN1x1NUMxNCAvIFx1NjJDOVx1NzRFNlx1OTUyMVx1RkYwOVx1RkYxQTwvc3Ryb25nPlx1NTNDQlx1NjVCOVx1NTM1NVx1NEY0RFx1OTYzNVx1NEVBMVx1NEUzQVx1NTE2OFx1OTYxRlx1NTNFMFx1NTJBMCArMi8rMlx1RkYwQ1x1NTQwQ1x1NjVGNlx1NjJDOVx1NzRFNlx1OTUyMVx1NEYyMFx1OTAxMlx1NjUzQlx1NTFGQlx1NTI5Qlx1MzAwMjwvbGk+XG4gICAgICAgICAgICAgICAgPGxpPjxzdHJvbmc+XHU3QUQ5XHU0RjREXHU2Q0Q1XHU1MjE5XHVGRjFBPC9zdHJvbmc+XHU1QzA2XHU5QUQ4XHU2NTNCXHU2MjE2PHN0cm9uZz5cdTUzNzdcdTc5RUZcdTk4N0FcdTUyODhcdUZGMDhcdTcyMzFcdTU2RTBcdTY1QUZcdTU3NjZcdUZGMDk8L3N0cm9uZz5cdTY1M0VcdTY3MDBcdTVERTZcdTRGQTdcdTYyQTJcdTUxNDhcdTYyNEJcdUZGMUJcdTYyOEE8c3Ryb25nPlx1NTQzOFx1NUYxNVx1NUI1MFx1RkYwOFx1NkIyN1x1NTFFMFx1OTFDQ1x1NUY5N1x1MzAwMVx1ODJDRlx1NjgzQ1x1NjJDOVx1NUU5NVx1RkYwOTwvc3Ryb25nPlx1NjUzRVx1NTNGM1x1NEZBN1x1NEZERFx1NjJBNFx1NTQwRVx1NjM5Mlx1NjgzOFx1NUZDM1x1MzAwMjwvbGk+XG4gICAgICAgICAgICAgIDwvdWw+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICBgXG4gICAgICAgICAgOiBgXG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiZ3VpZGUtc2VjdGlvblwiPlxuICAgICAgICAgICAgICA8aDM+XHUyNzI4IFRyaXBsZSBNZXJnZSAmYW1wOyAyLVN0ZXAgRGlzY292ZXJ5PC9oMz5cbiAgICAgICAgICAgICAgPHA+Q29sbGVjdGluZyA8c3Ryb25nPjMgaWRlbnRpY2FsIG5vbi1nb2xkZW4gc2Nob2xhcnM8L3N0cm9uZz4gKGJvYXJkICsgaGFuZCkgYXV0b21hdGljYWxseSBmdXNlcyB0aGVtIGludG8gMSA8c3Ryb25nPkdvbGRlbiBTY2hvbGFyPC9zdHJvbmc+IGluIHlvdXIgaGFuZCAoMlx1MDBENyBiYXNlIHN0YXRzICsgYWxsIHBlcm1hbmVudCBidWZmcyAmYW1wOyBPcGVyYXRvcnMgcHJlc2VydmVkKS48L3A+XG4gICAgICAgICAgICAgIDxwPkRlcGxveWluZyBhIEdvbGRlbiBTY2hvbGFyIHRyaWdnZXJzIGEgPHN0cm9uZz4yLVN0ZXAgRGlzY292ZXJ5PC9zdHJvbmc+OjwvcD5cbiAgICAgICAgICAgICAgPHVsIGNsYXNzPVwiZ3VpZGUtbGlzdFwiPlxuICAgICAgICAgICAgICAgIDxsaT48c3Ryb25nPlN0ZXAgMSAoSGlnaGVyLVRpZXIgU2Nob2xhcik6PC9zdHJvbmc+IERpc2NvdmVyIDEgb2YgMyA8c3Ryb25nPkhpZ2hlci1UaWVyIFNjaG9sYXJzIChUaWVyICsgMSwgbWF4IDQpPC9zdHJvbmc+IHN0cmFpZ2h0IGludG8geW91ciBoYW5kITwvbGk+XG4gICAgICAgICAgICAgICAgPGxpPjxzdHJvbmc+U3RlcCAyIChPcGVyYXRvciBTcGVsbCk6PC9zdHJvbmc+IERpc2NvdmVyIDEgb2YgMyA8c3Ryb25nPjAtQ29zdCBPcGVyYXRvciBTcGVsbHM8L3N0cm9uZz4gdG8gcGVybWFuZW50bHkgZ3JhbnQgQWJzb2x1dGUgPGNvZGU+fHh8PC9jb2RlPiwgMm5kIERlcml2YXRpdmUgPGNvZGU+ZicnPC9jb2RlPiwgQW5uaWhpbGF0b3IgPGNvZGU+XHUwMEQ3MDwvY29kZT4sIExhcGxhY2UgVHJhbnNmb3JtLCBvciArMy8rMyE8L2xpPlxuICAgICAgICAgICAgICA8L3VsPlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiZ3VpZGUtc2VjdGlvblwiPlxuICAgICAgICAgICAgICA8aDM+XHVEODNEXHVERDI1IFNpZ25hdHVyZSBDb21ib3MgJmFtcDsgUG9zaXRpb25pbmc8L2gzPlxuICAgICAgICAgICAgICA8dWwgY2xhc3M9XCJndWlkZS1saXN0XCI+XG4gICAgICAgICAgICAgICAgPGxpPjxzdHJvbmc+QmF0dGxlY3J5IEVuZ2luZSAoQXJpc3RvdGxlICsgR2F1c3MgLyBNZW5kZWwpOjwvc3Ryb25nPiBBcmlzdG90bGUgdHJpZ2dlcnMgQmF0dGxlY3JpZXMgMlx1MDBEN1x1MjAxMzNcdTAwRDcgZm9yIG1hc3NpdmUgYm9hcmQgc2NhbGluZy48L2xpPlxuICAgICAgICAgICAgICAgIDxsaT48c3Ryb25nPlN0aW11bHVzIFJlcm9sbCAoS2V5bmVzICsgQWRhbSBTbWl0aCAvIEh5cGF0aWEpOjwvc3Ryb25nPiBFeHRyYSBDb21wdXRlICZhbXA7IGZyZWUgcmVmcmVzaGVzIHB1bXAgS2V5bmVzICgrMS8rMSBvciArMi8rMiBHb2xkZW4pIGV2ZXJ5IHJvbGwuPC9saT5cbiAgICAgICAgICAgICAgICA8bGk+PHN0cm9uZz5Fdm9sdXRpb24gU3dhcm0gKERhcndpbiArIE1lbmRlbCAvIExhdm9pc2llcik6PC9zdHJvbmc+IER5aW5nIHVuaXRzIGJ1ZmYgeW91ciB3aG9sZSB0ZWFtICsyLysyIHdoaWxlIExhdm9pc2llciB0cmFuc2ZlcnMgQVRLLjwvbGk+XG4gICAgICAgICAgICAgICAgPGxpPjxzdHJvbmc+UG9zaXRpb25pbmc6PC9zdHJvbmc+IFB1dCBoaWdoLUFUSyBvciA8c3Ryb25nPkNvbnZvbHV0aW9uIChFaW5zdGVpbik8L3N0cm9uZz4gb24gdGhlIGZhciBsZWZ0IHRvIHN0cmlrZSBmaXJzdDsgdXNlIDxzdHJvbmc+QXR0cmFjdG9ycyAoRXVjbGlkLCBTb2NyYXRlcyk8L3N0cm9uZz4gdG8gc2hpZWxkIGVuZ2luZXMuPC9saT5cbiAgICAgICAgICAgICAgPC91bD5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIGA7XG4gICAgfSBlbHNlIGlmICh0YWIgPT09ICdmZWF0dXJlcycpIHtcbiAgICAgIGJvZHlIdG1sID1cbiAgICAgICAgbGFuZyA9PT0gJ3poJ1xuICAgICAgICAgID8gYFxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImd1aWRlLXNlY3Rpb25cIj5cbiAgICAgICAgICAgICAgPGgzPlx1MjZBMSBcdTYyMThcdTY1OTdcdTUyQThcdTc1M0JcdTRFMEVcdTUwMERcdTkwMUZcdTYzQTdcdTUyMzY8L2gzPlxuICAgICAgICAgICAgICA8cD5cdTcwQjlcdTUxRkJcdTk4NzZcdTkwRThcdTYyMTZcdTYyMThcdTU3M0FcdTRFMkRcdTc2ODQgPHN0cm9uZz5cdTI2QTEgMC41eCAvIDF4IC8gMnggLyA0eDwvc3Ryb25nPiBcdTYzMDlcdTk0QUVcdUZGMENcdTUzRUZcdTk2OEZcdTY1RjZcdTUyMDdcdTYzNjI8c3Ryb25nPjAuNXggXHU2MTYyXHU1MkE4XHU0RjVDXHU3RUM2XHU4MjgyXHU1NkRFXHU2NTNFPC9zdHJvbmc+XHUzMDAxXHU2ODA3XHU1MUM2IDF4XHUzMDAxMnggXHU2MjE2IDR4IFx1Njc4MVx1OTAxRlx1OEJCQVx1NjIxOFx1RkYwQ1x1NkQ0MVx1NzU0NVx1ODlDMlx1NUJERlx1NkJDRlx1NEUwMFx1NkIyMVx1NjJBNFx1NzZGRVx1NzgzNFx1Nzg4RVx1MzAwMVx1NTM3N1x1NzlFRlx1OTg3QVx1NTI4OFx1NEUwRVx1NTkwRFx1NzUxRlx1MzAwMjwvcD5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImd1aWRlLXNlY3Rpb25cIj5cbiAgICAgICAgICAgICAgPGgzPlx1RDgzRFx1RENEQyBcdTYyMThcdTYyQTVcdTUzODZcdTUzRjJcdTRFMEVcdTVCRjlcdTYyNEJcdTk2MzVcdTVCQjlcdThCQjBcdTVGQzY8L2gzPlxuICAgICAgICAgICAgICA8cD5cdTcwQjlcdTUxRkJcdTk4NzZcdTkwRTggPHN0cm9uZz5cdUQ4M0RcdURDREMgXHU2MjE4XHU2MkE1PC9zdHJvbmc+IFx1NTNFRlx1OTY4Rlx1NjVGNlx1NTkwRFx1NzZEOFx1NEVGQlx1NjEwRlx1NTZERVx1NTQwOFx1RkYxQTwvcD5cbiAgICAgICAgICAgICAgPHVsIGNsYXNzPVwiZ3VpZGUtbGlzdFwiPlxuICAgICAgICAgICAgICAgIDxsaT48c3Ryb25nPlx1MjY5NCBcdThDMDFcdTYyNTNcdTRFODZcdThDMDFcdUZGMDhcdTYyMThcdTYyQTVcdTY1RTVcdTVGRDdcdUZGMDlcdUZGMUE8L3N0cm9uZz5cdTYzMDlcdTUxRkFcdTYyNEJcdTk4N0FcdTVFOEZcdTVCOENcdTY1NzRcdThCQjBcdTVGNTVcdTVGMDBcdTYyMThcdTYyODBcdTMwMDFcdTY1M0JcdTUxRkJcdTMwMDFcdTUzQ0RcdTUxRkJcdTMwMDFcdTk4N0FcdTUyODhcdTMwMDFcdTYyQTRcdTc2RkVcdTc4MzRcdTc4OEVcdTMwMDFcdTZFNkVcdTcwNkRcdTRFMEVcdTRFQTFcdThCRURcdTMwMDI8L2xpPlxuICAgICAgICAgICAgICAgIDxsaT48c3Ryb25nPlx1RDgzRFx1REM0MSBcdTVCRjlcdTYyNEJcdTk2MzVcdTVCQjlcdThCQjBcdTVGQzZcdUZGMUE8L3N0cm9uZz5cdTVCOENcdTY1NzRcdTRGRERcdTVCNThcdTZCQ0ZcdTRFMDBcdTU2REVcdTU0MDhcdTVCQTFcdTdBM0ZcdTRFQkEgQUkgXHU3Njg0XHU1MUZBXHU2MjE4XHU1QjY2XHU4MDA1XHUzMDAxXHU2NjFGXHU3RUE3XHUzMDAxXHU2NTNCXHU4ODQwXHU1QzVFXHU2MDI3XHU0RTBFXHU1MTczXHU5NTJFXHU4QkNEXHVGRjBDXHU0RkJGXHU0RThFXHU1OTBEXHU3NkQ4XHU1RjNBXHU1RUE2XHU1M0Q4XHU1MzE2XHUzMDAyPC9saT5cbiAgICAgICAgICAgICAgPC91bD5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImd1aWRlLXNlY3Rpb25cIj5cbiAgICAgICAgICAgICAgPGgzPlx1RDgzRFx1RENDQSBcdTc1MUZcdTZEQUZcdTYyMThcdTdFRTlcdUZGMDhcdTY3MkNcdTU3MzBcdTVCNThcdTUwQThcdUZGMDk8L2gzPlxuICAgICAgICAgICAgICA8cD5cdTcwQjlcdTUxRkJcdTk4NzZcdTkwRThcdTYyMTZcdTgzRENcdTUzNTVcdTRFMkRcdTc2ODQgPHN0cm9uZz5cdUQ4M0RcdURDQ0EgXHU2MjE4XHU3RUU5PC9zdHJvbmc+IFx1NjdFNVx1NzcwQlx1ODFFQVx1NTJBOFx1NEZERFx1NUI1OFx1ODFGM1x1NkQ0Rlx1ODlDOFx1NTY2OFx1NjcyQ1x1NTczMFx1NUI1OFx1NTBBOFx1RkYwOExvY2FsIFN0b3JhZ2VcdUZGMDlcdTc2ODRcdTc1MUZcdTZEQUZcdTY1NzBcdTYzNkVcdUZGMUFcdTYwM0JcdTVDNDBcdTY1NzBcdTMwMDFcdTgwRENcdTczODdcdTMwMDFcdTdEMkZcdThCQTFcdTkwMjBcdTYyMTBcdTRGMjRcdTVCQjNcdTMwMDFcdTUzNTVcdTU2REVcdTU0MDhcdTY3MDBcdTlBRDhcdTRGMjRcdTVCQjNcdTMwMDFcdTRFMDlcdThGREVcdTkxRDFcdTgyNzJcdTZCMjFcdTY1NzBcdTMwMDFcdTY3MDBcdTlBRDhcdTYyQjVcdThGQkVcdTU2REVcdTU0MDhcdUZGMENcdTRFRTVcdTUzQ0E8c3Ryb25nPlx1NjcwMFx1NUUzOFx1NzUyOFx1NUJGQ1x1NUUwODwvc3Ryb25nPlx1NEUwRTxzdHJvbmc+XHU2NzAwXHU1RTM4XHU3NTI4XHU1QjY2XHU4MDA1PC9zdHJvbmc+XHU2MzkyXHU4ODRDXHU2OTlDXHVGRjBDXHU1RTc2XHU2NTJGXHU2MzAxXHU0RTAwXHU5NTJFXHU5MUNEXHU3RjZFXHUzMDAyPC9wPlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiZ3VpZGUtc2VjdGlvblwiPlxuICAgICAgICAgICAgICA8aDM+XHVEODNDXHVERkE4IFx1OTdGM1x1NjU0OFx1MzAwMVx1NEUzQlx1OTg5OFx1NEUwRVx1NzlGQlx1NTJBOFx1N0FFRlx1OTAwMlx1OTE0RDwvaDM+XG4gICAgICAgICAgICAgIDx1bCBjbGFzcz1cImd1aWRlLWxpc3RcIj5cbiAgICAgICAgICAgICAgICA8bGk+PHN0cm9uZz5cdTcyRUNcdTdBQ0JcdTk3RjNcdTY1NDhcdTVGMDBcdTUxNzNcdUZGMUE8L3N0cm9uZz5cdTk4NzZcdTkwRThcdTYzRDBcdTRGOUJcdTcyRUNcdTdBQ0JcdTc2ODQgPHN0cm9uZz5cdUQ4M0NcdURGQjUgXHU4MENDXHU2NjZGXHU5N0YzXHU0RTUwPC9zdHJvbmc+IFx1NEUwRSA8c3Ryb25nPlx1RDgzRFx1RERFMyBcdTkxNTJcdTRGRERcdThCRURcdTk3RjM8L3N0cm9uZz4gXHU5NzU5XHU5N0YzXHU2MzA5XHU5NEFFXHVGRjBDXHU0RTkyXHU0RTBEXHU1RTcyXHU2MjcwXHUzMDAyPC9saT5cbiAgICAgICAgICAgICAgICA8bGk+PHN0cm9uZz40IFx1NkIzRVx1Njg0Q1x1NUUwMyArIFx1NTNDQ1x1ODBDQ1x1NjY2Rlx1NkEyMVx1NUYwRlx1RkYxQTwvc3Ryb25nPlx1NzBCOVx1NTFGQiA8c3Ryb25nPlx1RDgzQ1x1REZBODwvc3Ryb25nPiBcdTUyMDdcdTYzNjJcdTU5MERcdTUzRTRcdTlFRDFcdTY3N0ZcdTMwMDFcdTY2MUZcdThDNjFcdTg5QzJcdTY2MUZcdTUzRjBcdTMwMDFcdTcwQkNcdTkxRDFcdTZBNjFcdTY3MjhcdTY4NENcdTMwMDFcdTY5MERcdTcyNjlcdTZFMjlcdTVCQTRcdTY4NENcdUZGMUJcdTcwQjlcdTUxRkIgPHN0cm9uZz5cdTI2MDAgXHU3QzczXHU4MjcyIC8gXHVEODNDXHVERjE5IFx1NkRGMVx1ODI3Mjwvc3Ryb25nPiBcdTUyMDdcdTYzNjJcdTYyQTRcdTc3M0NcdTY2OTZcdTdDNzNcdTgyNzJcdTRFMEVcdTZERjFcdTgyNzJcdTkxNTJcdTk5ODZcdTZDMUJcdTU2RjRcdTMwMDI8L2xpPlxuICAgICAgICAgICAgICAgIDxsaT48c3Ryb25nPlx1NzlGQlx1NTJBOFx1N0FFRlx1NEYxOFx1NTMxNlx1RkYxQTwvc3Ryb25nPlx1NjI0Qlx1NjczQVx1N0FFRlx1NzBCOVx1NTFGQlx1NTNGM1x1NEUwQVx1ODlEMiA8c3Ryb25nPlx1MjY5OSBcdTY2RjRcdTU5MUE8L3N0cm9uZz4gXHU1QzU1XHU1RjAwXHU1REU1XHU1MTc3XHU2MkJEXHU1QzQ5XHVGRjBDXHU1MTg1XHU1NDJCXHU1MTY4XHU5MEU4XHU4QkJFXHU3RjZFXHUzMDAxXHU5MTUyXHU0RkREXHU2NEFEXHU2MkE1XHU0RTBFIDxzdHJvbmc+XHVEODNEXHVEQ0YxIFx1NkEyQVx1NUM0Rlx1NkUzOFx1NzNBOTwvc3Ryb25nPiBcdTUxNjhcdTVDNEZcdTUyMDdcdTYzNjJcdTYzMDlcdTk0QUVcdTMwMDI8L2xpPlxuICAgICAgICAgICAgICA8L3VsPlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgYFxuICAgICAgICAgIDogYFxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImd1aWRlLXNlY3Rpb25cIj5cbiAgICAgICAgICAgICAgPGgzPlx1MjZBMSBDb21iYXQgU3BlZWQgQ29udHJvbHM8L2gzPlxuICAgICAgICAgICAgICA8cD5UYXAgPHN0cm9uZz5cdTI2QTEgMC41eCAvIDF4IC8gMnggLyA0eDwvc3Ryb25nPiBpbiB0aGUgdG9wIGJhciBvciBjb21iYXQgaGVhZGVyIGFueXRpbWUgdG8gc3dpdGNoIGJldHdlZW4gPHN0cm9uZz4wLjV4IHNsb3ctbW90aW9uPC9zdHJvbmc+LCAxeCBub3JtYWwsIDJ4IGJyaXNrLCBhbmQgNHggdHVyYm8gZGViYXRlcy48L3A+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJndWlkZS1zZWN0aW9uXCI+XG4gICAgICAgICAgICAgIDxoMz5cdUQ4M0RcdURDREMgQmF0dGxlIEhpc3RvcnkgJmFtcDsgT3Bwb25lbnQgTWVtb3J5PC9oMz5cbiAgICAgICAgICAgICAgPHA+T3BlbiA8c3Ryb25nPlx1RDgzRFx1RENEQyBIaXN0b3J5PC9zdHJvbmc+IGFueXRpbWUgdG8gaW5zcGVjdCBhbnkgcHJldmlvdXMgb3IgYWN0aXZlIHJvdW5kOjwvcD5cbiAgICAgICAgICAgICAgPHVsIGNsYXNzPVwiZ3VpZGUtbGlzdFwiPlxuICAgICAgICAgICAgICAgIDxsaT48c3Ryb25nPlx1MjY5NCBCYXR0bGUgTG9nOjwvc3Ryb25nPiBTdGVwLWJ5LXN0ZXAgZmVlZCBvZiBzdGFydC1vZi1jb21iYXQgYWJpbGl0aWVzLCBzdHJpa2VzLCBjb3VudGVycywgY2xlYXZlcywgc2hpZWxkIGJyZWFrcywgbGV0aGFscywgYW5kIGRlYXRocmF0dGxlcy48L2xpPlxuICAgICAgICAgICAgICAgIDxsaT48c3Ryb25nPlx1RDgzRFx1REM0MSBPcHBvbmVudCBNZW1vcnk6PC9zdHJvbmc+IFNhdmVkIHNuYXBzaG90cyBvZiBldmVyeSBwYXN0IEFJIGxpbmV1cCAoc2Nob2xhcnMsIGdvbGRlbiBzdGF0dXMsIHN0YXRzLCBhbmQga2V5d29yZHMpIHNvIHlvdSBjYW4gdHJhY2sgcml2YWwgc2NhbGluZy48L2xpPlxuICAgICAgICAgICAgICA8L3VsPlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiZ3VpZGUtc2VjdGlvblwiPlxuICAgICAgICAgICAgICA8aDM+XHVEODNEXHVEQ0NBIENhcmVlciBTdGF0cyAoTG9jYWwgU3RvcmFnZSk8L2gzPlxuICAgICAgICAgICAgICA8cD5PcGVuIDxzdHJvbmc+XHVEODNEXHVEQ0NBIFN0YXRzPC9zdHJvbmc+IHRvIHZpZXcgcGVyc2lzdGVudCBsaWZldGltZSBhbmFseXRpY3MgYXV0b21hdGljYWxseSBzYXZlZCBhY3Jvc3Mgc2Vzc2lvbnM6IGdhbWVzIHBsYXllZCwgd2luIHJhdGUsIHRvdGFsICZhbXA7IGJlc3Qgc2luZ2xlLXJvdW5kIGRhbWFnZSBkZWFsdCwgZ29sZGVuIG1lcmdlcywgaGlnaGVzdCByb3VuZCByZWFjaGVkLCBwbHVzIHlvdXIgPHN0cm9uZz5GYXZvcml0ZSBNZW50b3JzPC9zdHJvbmc+IGFuZCA8c3Ryb25nPkZhdm9yaXRlIFNjaG9sYXJzPC9zdHJvbmc+IHJhbmtpbmdzICh3aXRoIGEgUmVzZXQgb3B0aW9uKS48L3A+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJndWlkZS1zZWN0aW9uXCI+XG4gICAgICAgICAgICAgIDxoMz5cdUQ4M0NcdURGQTggQXVkaW8sIFRoZW1lcyAmYW1wOyBNb2JpbGUgQ29udHJvbHM8L2gzPlxuICAgICAgICAgICAgICA8dWwgY2xhc3M9XCJndWlkZS1saXN0XCI+XG4gICAgICAgICAgICAgICAgPGxpPjxzdHJvbmc+U2VwYXJhdGUgQXVkaW8gVG9nZ2xlczo8L3N0cm9uZz4gSW5kZXBlbmRlbnRseSBtdXRlIG9yIHVubXV0ZSA8c3Ryb25nPlx1RDgzQ1x1REZCNSBNdXNpYzwvc3Ryb25nPiBhbmQgPHN0cm9uZz5cdUQ4M0RcdURERTMgVm9pY2U8L3N0cm9uZz4gKGJhcnRlbmRlciBiYW50ZXIpLjwvbGk+XG4gICAgICAgICAgICAgICAgPGxpPjxzdHJvbmc+NCBUYWJsZSBUaGVtZXMgKyBCYWNrZ3JvdW5kIE1vZGU6PC9zdHJvbmc+IENsaWNrIDxzdHJvbmc+XHVEODNDXHVERkE4PC9zdHJvbmc+IHRvIGN5Y2xlIENoYWxrYm9hcmQsIFN0YXJsaWdodCBPYnNlcnZhdG9yeSwgQWxjaGVtaXN0J3MgT2FrLCBhbmQgQm90YW5pY2FsIENvbnNlcnZhdG9yeTsgdG9nZ2xlIDxzdHJvbmc+XHUyNjAwIEJlaWdlIC8gXHVEODNDXHVERjE5IERhcms8L3N0cm9uZz4gZm9yIHdhcm0gcGFyY2htZW50IG9yIGRhcmsgdGF2ZXJuIGFtYmlhbmNlLjwvbGk+XG4gICAgICAgICAgICAgICAgPGxpPjxzdHJvbmc+TW9iaWxlIExheW91dDo8L3N0cm9uZz4gT24gcGhvbmVzLCB0YXAgPHN0cm9uZz5cdTI2OTkgTW9yZTwvc3Ryb25nPiB0byBvcGVuIHRoZSBjb2xsYXBzaWJsZSBkcmF3ZXIgd2l0aCBhbGwgY29udHJvbHMsIFN0YXRzLCBIaXN0b3J5LCBHdWlkZSwgYW5kIDxzdHJvbmc+XHVEODNEXHVEQ0YxIExhbmRzY2FwZTwvc3Ryb25nPiBmdWxsc2NyZWVuIG1vZGUuPC9saT5cbiAgICAgICAgICAgICAgPC91bD5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIGA7XG4gICAgfSBlbHNlIHtcbiAgICAgIGJvZHlIdG1sID0gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwiY29kZXgtZ3JpZFwiPlxuICAgICAgICAgICR7YWxsS2V5c1xuICAgICAgICAgICAgLm1hcCgoaykgPT4ge1xuICAgICAgICAgICAgICBjb25zdCBtID0gS0VZV09SRF9NRVRBW2tdO1xuICAgICAgICAgICAgICByZXR1cm4gYFxuICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJjb2RleC1pdGVtXCI+XG4gICAgICAgICAgICAgICAgICA8c3Ryb25nIHN0eWxlPVwiY29sb3I6JHttLmNvbG9yfVwiPiR7bS5zeW1ib2x9ICR7bS5uYW1lW2xhbmddfTwvc3Ryb25nPjxici8+XG4gICAgICAgICAgICAgICAgICA8c3Bhbj4ke20uZGVzY1tsYW5nXX08L3NwYW4+XG4gICAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICAgIGA7XG4gICAgICAgICAgICB9KVxuICAgICAgICAgICAgLmpvaW4oJycpfVxuICAgICAgICA8L2Rpdj5cbiAgICAgIGA7XG4gICAgfVxuXG4gICAgcmV0dXJuIGBcbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1iYWNrZHJvcFwiIGRhdGEtb3ZlcmxheT1cImd1aWRlXCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1wYW5lbCBndWlkZS1wYW5lbFwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJndWlkZS1oZWFkZXItcm93XCI+XG4gICAgICAgICAgICA8aDIgY2xhc3M9XCJ0aXRsZS1lbWJsZW1cIiBzdHlsZT1cImZvbnQtc2l6ZToyMnB4O21hcmdpbjowXCI+JHt0KCdndWlkZVRpdGxlJywgbGFuZyl9PC9oMj5cbiAgICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJodWQtYnRuXCIgZGF0YS1hY3Rpb249XCJjbG9zZS1ndWlkZVwiPlx1MjcxNTwvYnV0dG9uPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJndWlkZS10YWJzXCI+XG4gICAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiZ3VpZGUtdGFiLWJ0biAke3RhYiA9PT0gJ2Jhc2ljcycgPyAnYWN0aXZlJyA6ICcnfVwiIGRhdGEtZ3VpZGUtdGFiPVwiYmFzaWNzXCI+JHt0KCdndWlkZVRhYkJhc2ljcycsIGxhbmcpfTwvYnV0dG9uPlxuICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImd1aWRlLXRhYi1idG4gJHt0YWIgPT09ICdzdHJhdGVneScgPyAnYWN0aXZlJyA6ICcnfVwiIGRhdGEtZ3VpZGUtdGFiPVwic3RyYXRlZ3lcIj4ke3QoJ2d1aWRlVGFiU3RyYXRlZ3knLCBsYW5nKX08L2J1dHRvbj5cbiAgICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJndWlkZS10YWItYnRuICR7dGFiID09PSAnY29tYm9zJyA/ICdhY3RpdmUnIDogJyd9XCIgZGF0YS1ndWlkZS10YWI9XCJjb21ib3NcIj4ke3QoJ2d1aWRlVGFiQ29tYm9zJywgbGFuZyl9PC9idXR0b24+XG4gICAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiZ3VpZGUtdGFiLWJ0biAke3RhYiA9PT0gJ2ZlYXR1cmVzJyA/ICdhY3RpdmUnIDogJyd9XCIgZGF0YS1ndWlkZS10YWI9XCJmZWF0dXJlc1wiPiR7dCgnZ3VpZGVUYWJGZWF0dXJlcycsIGxhbmcpfTwvYnV0dG9uPlxuICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImd1aWRlLXRhYi1idG4gJHt0YWIgPT09ICdrZXl3b3JkcycgPyAnYWN0aXZlJyA6ICcnfVwiIGRhdGEtZ3VpZGUtdGFiPVwia2V5d29yZHNcIj4ke3QoJ2d1aWRlVGFiS2V5d29yZHMnLCBsYW5nKX08L2J1dHRvbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiZ3VpZGUtYm9keVwiPlxuICAgICAgICAgICAgJHtib2R5SHRtbH1cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiY3RhLXByaW1hcnlcIiBzdHlsZT1cInBhZGRpbmc6OHB4IDI0cHg7Zm9udC1zaXplOjE1cHg7bWFyZ2luLXRvcDoxMnB4XCIgZGF0YS1hY3Rpb249XCJjbG9zZS1ndWlkZVwiPiR7dCgnY2xvc2VCdG4nLCBsYW5nKX08L2J1dHRvbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICBgO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJIaXN0b3J5TW9kYWwoKTogc3RyaW5nIHtcbiAgICBjb25zdCBzID0gdGhpcy5lbmdpbmUuc3RhdGU7XG4gICAgY29uc3QgbGFuZyA9IHMubGFuZztcbiAgICBjb25zdCBoaXN0b3J5ID0gcy5yb3VuZEhpc3Rvcnk7XG4gICAgY29uc3QgdGFiID0gdGhpcy5oaXN0b3J5VGFiO1xuXG4gICAgLy8gUmVzb2x2ZSBhY3RpdmUgcm91bmQgcmVjb3JkIChkZWZhdWx0IHRvIGxhdGVzdCByb3VuZClcbiAgICBsZXQgYWN0aXZlUmVjOiBSb3VuZEhpc3RvcnlSZWNvcmQgfCBudWxsID0gbnVsbDtcbiAgICBpZiAoaGlzdG9yeS5sZW5ndGggPiAwKSB7XG4gICAgICBpZiAodGhpcy5zZWxlY3RlZEhpc3RvcnlSb3VuZCAhPT0gbnVsbCkge1xuICAgICAgICBhY3RpdmVSZWMgPSBoaXN0b3J5LmZpbmQoKHIpID0+IHIucm91bmQgPT09IHRoaXMuc2VsZWN0ZWRIaXN0b3J5Um91bmQpID8/IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoIWFjdGl2ZVJlYykge1xuICAgICAgICBhY3RpdmVSZWMgPSBoaXN0b3J5W2hpc3RvcnkubGVuZ3RoIC0gMV07XG4gICAgICB9XG4gICAgfVxuXG4gICAgY29uc3Qgcm91bmRQaWxsc0h0bWwgPVxuICAgICAgaGlzdG9yeS5sZW5ndGggPiAwXG4gICAgICAgID8gYDxkaXYgY2xhc3M9XCJoaXN0b3J5LXJvdW5kLWJhclwiPlxuICAgICAgICAgICAgJHtoaXN0b3J5XG4gICAgICAgICAgICAgIC5tYXAoKHJlYykgPT4ge1xuICAgICAgICAgICAgICAgIGNvbnN0IGlzQWN0aXZlID0gYWN0aXZlUmVjPy5yb3VuZCA9PT0gcmVjLnJvdW5kO1xuICAgICAgICAgICAgICAgIGNvbnN0IGRvdENsYXNzID1cbiAgICAgICAgICAgICAgICAgIHJlYy5vdXRjb21lID09PSAncGxheWVyJ1xuICAgICAgICAgICAgICAgICAgICA/ICd3aW4nXG4gICAgICAgICAgICAgICAgICAgIDogcmVjLm91dGNvbWUgPT09ICdlbmVteSdcbiAgICAgICAgICAgICAgICAgICAgICA/ICdsb3NzJ1xuICAgICAgICAgICAgICAgICAgICAgIDogcmVjLm91dGNvbWUgPT09ICd0aWUnXG4gICAgICAgICAgICAgICAgICAgICAgICA/ICd0aWUnXG4gICAgICAgICAgICAgICAgICAgICAgICA6ICdsaXZlJztcbiAgICAgICAgICAgICAgICBjb25zdCBsYWJlbCA9IGxhbmcgPT09ICd6aCcgPyBgXHU3QjJDJHtyZWMucm91bmR9XHU4RjZFYCA6IGBSJHtyZWMucm91bmR9YDtcbiAgICAgICAgICAgICAgICByZXR1cm4gYFxuICAgICAgICAgICAgICAgICAgPGJ1dHRvblxuICAgICAgICAgICAgICAgICAgICBjbGFzcz1cImhpc3Rvcnktcm91bmQtcGlsbCAke2lzQWN0aXZlID8gJ2FjdGl2ZScgOiAnJ31cIlxuICAgICAgICAgICAgICAgICAgICBkYXRhLWhpc3Rvcnktcm91bmQ9XCIke3JlYy5yb3VuZH1cIlxuICAgICAgICAgICAgICAgICAgPlxuICAgICAgICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cInJvdW5kLWRvdCAke2RvdENsYXNzfVwiPjwvc3Bhbj5cbiAgICAgICAgICAgICAgICAgICAgPHNwYW4+JHtsYWJlbH08L3NwYW4+XG4gICAgICAgICAgICAgICAgICA8L2J1dHRvbj5cbiAgICAgICAgICAgICAgICBgO1xuICAgICAgICAgICAgICB9KVxuICAgICAgICAgICAgICAuam9pbignJyl9XG4gICAgICAgICAgPC9kaXY+YFxuICAgICAgICA6ICcnO1xuXG4gICAgbGV0IGJvZHlIdG1sID0gJyc7XG4gICAgaWYgKCFhY3RpdmVSZWMpIHtcbiAgICAgIGJvZHlIdG1sID0gYDxkaXYgY2xhc3M9XCJoaXN0b3J5LWVtcHR5LXN0YXRlXCI+JHt0KCdoaXN0b3J5RW1wdHknLCBsYW5nKX08L2Rpdj5gO1xuICAgIH0gZWxzZSB7XG4gICAgICBjb25zdCBvdXRjb21lQ2xhc3MgPVxuICAgICAgICBhY3RpdmVSZWMub3V0Y29tZSA9PT0gJ3BsYXllcidcbiAgICAgICAgICA/ICd3aW4nXG4gICAgICAgICAgOiBhY3RpdmVSZWMub3V0Y29tZSA9PT0gJ2VuZW15J1xuICAgICAgICAgICAgPyAnbG9zcydcbiAgICAgICAgICAgIDogYWN0aXZlUmVjLm91dGNvbWUgPT09ICd0aWUnXG4gICAgICAgICAgICAgID8gJ3RpZSdcbiAgICAgICAgICAgICAgOiAnbGl2ZSc7XG4gICAgICBjb25zdCBvdXRjb21lTGFiZWwgPVxuICAgICAgICBhY3RpdmVSZWMub3V0Y29tZSA9PT0gJ3BsYXllcidcbiAgICAgICAgICA/IGAke3QoJ2hpc3RvcnlXaW4nLCBsYW5nKX0gKC0ke2FjdGl2ZVJlYy5kYW1hZ2V9KWBcbiAgICAgICAgICA6IGFjdGl2ZVJlYy5vdXRjb21lID09PSAnZW5lbXknXG4gICAgICAgICAgICA/IGAke3QoJ2hpc3RvcnlMb3NzJywgbGFuZyl9ICgtJHthY3RpdmVSZWMuZGFtYWdlfSlgXG4gICAgICAgICAgICA6IGFjdGl2ZVJlYy5vdXRjb21lID09PSAndGllJ1xuICAgICAgICAgICAgICA/IGAke3QoJ2hpc3RvcnlUaWUnLCBsYW5nKX0gKDApYFxuICAgICAgICAgICAgICA6IHQoJ2hpc3RvcnlJblByb2dyZXNzJywgbGFuZyk7XG5cbiAgICAgIGNvbnN0IHN1bW1hcnlIdG1sID0gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwiaGlzdG9yeS1zdW1tYXJ5LWNhcmRcIj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cImhpc3Rvcnktb3V0Y29tZS1waWxsICR7b3V0Y29tZUNsYXNzfVwiPiR7b3V0Y29tZUxhYmVsfTwvc3Bhbj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiaGlzdG9yeS1zdW1tYXJ5LW1ldGFcIj5cbiAgICAgICAgICAgIDxzcGFuPiR7dCgncm91bmQnLCBsYW5nKX0gJHthY3RpdmVSZWMucm91bmR9PC9zcGFuPlxuICAgICAgICAgICAgPHNwYW4+VCR7YWN0aXZlUmVjLnBsYXllclRpZXJ9IHZzIFQke2FjdGl2ZVJlYy5haVRpZXJ9PC9zcGFuPlxuICAgICAgICAgICAgPHNwYW4+XHUyNjY1ICR7YWN0aXZlUmVjLnBsYXllckhwQWZ0ZXJ9IDogJHthY3RpdmVSZWMuYWlIcEFmdGVyfTwvc3Bhbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICBgO1xuXG4gICAgICBpZiAodGFiID09PSAnbG9nJykge1xuICAgICAgICBjb25zdCBvcHBNaW5pQ2hpcHMgPVxuICAgICAgICAgIGFjdGl2ZVJlYy5lbmVteUxpbmV1cC5sZW5ndGggPiAwXG4gICAgICAgICAgICA/IGFjdGl2ZVJlYy5lbmVteUxpbmV1cFxuICAgICAgICAgICAgICAgIC5tYXAoKG0pID0+IHtcbiAgICAgICAgICAgICAgICAgIGNvbnN0IGRlZiA9IENBUkRfQllfSURbbS5jYXJkSWRdO1xuICAgICAgICAgICAgICAgICAgY29uc3QgbmFtZSA9IGRlZiA/IChsYW5nID09PSAnemgnID8gZGVmLm5hbWVaaCA6IGRlZi5uYW1lKSA6IG0uY2FyZElkO1xuICAgICAgICAgICAgICAgICAgY29uc3Qga3dTeW1ib2xzID0gbS5rZXl3b3Jkcy5tYXAoKGspID0+IEtFWVdPUkRfTUVUQVtrXS5zeW1ib2wpLmpvaW4oJyAnKTtcbiAgICAgICAgICAgICAgICAgIHJldHVybiBgXG4gICAgICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwibWVtb3J5LW1pbmktY2hpcCAke20uaXNHb2xkZW4gPyAnZ29sZGVuJyA6ICcnfVwiIHN0eWxlPVwiLS1mYWN0aW9uLWNvbG9yOiR7ZGVmPy5jb2xvciA/PyAnI2M4OWIzYyd9XCI+XG4gICAgICAgICAgICAgICAgICAgICAgJHttLmlzR29sZGVuID8gJ1x1MjcyNiAnIDogJyd9JHt0aGlzLmVzY2FwZUh0bWwobmFtZSl9XG4gICAgICAgICAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJtZW1vcnktbWluaS1zdGF0c1wiPiR7bS5hdGt9LyR7bS5ocH0ke2t3U3ltYm9scyA/IGAgJHtrd1N5bWJvbHN9YCA6ICcnfTwvc3Bhbj5cbiAgICAgICAgICAgICAgICAgICAgPC9zcGFuPlxuICAgICAgICAgICAgICAgICAgYDtcbiAgICAgICAgICAgICAgICB9KVxuICAgICAgICAgICAgICAgIC5qb2luKCcnKVxuICAgICAgICAgICAgOiBgPHNwYW4gY2xhc3M9XCJtZW1vcnktbm90ZVwiPiR7dCgnaGlzdG9yeUVtcHR5TGluZXVwJywgbGFuZyl9PC9zcGFuPmA7XG5cbiAgICAgICAgY29uc3QgbG9nUm93c0h0bWwgPVxuICAgICAgICAgIGFjdGl2ZVJlYy5sb2dzLmxlbmd0aCA+IDBcbiAgICAgICAgICAgID8gYDxkaXYgY2xhc3M9XCJoaXN0b3J5LWxvZy1saXN0XCI+XG4gICAgICAgICAgICAgICAgJHthY3RpdmVSZWMubG9ncy5tYXAoKGVudHJ5LCBpZHgpID0+IHRoaXMucmVuZGVySGlzdG9yeUxvZ0VudHJ5KGVudHJ5LCBpZHggKyAxLCBsYW5nKSkuam9pbignJyl9XG4gICAgICAgICAgICAgIDwvZGl2PmBcbiAgICAgICAgICAgIDogYDxkaXYgY2xhc3M9XCJoaXN0b3J5LWVtcHR5LXN0YXRlXCI+JHt0KCdoaXN0b3J5Tm9FdmVudHNZZXQnLCBsYW5nKX08L2Rpdj5gO1xuXG4gICAgICAgIGJvZHlIdG1sID0gYFxuICAgICAgICAgICR7c3VtbWFyeUh0bWx9XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImhpc3RvcnktcGVlay1ib3hcIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJoaXN0b3J5LXBlZWstaGVhZGVyXCI+XG4gICAgICAgICAgICAgIDxzcGFuPlx1RDgzRFx1REM0MSAke3QoJ2hpc3RvcnlMYXN0T3Bwb25lbnQnLCBsYW5nKX0gKFQke2FjdGl2ZVJlYy5haVRpZXJ9KTwvc3Bhbj5cbiAgICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cIm1pbmktY3RybC1idG5cIiBkYXRhLWhpc3RvcnktdGFiPVwib3Bwb25lbnRcIj4ke3QoJ2hpc3RvcnlUYWJPcHBvbmVudCcsIGxhbmcpfSBcdTIxOTI8L2J1dHRvbj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImhpc3RvcnktcGVlay1jaGlwc1wiPiR7b3BwTWluaUNoaXBzfTwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICR7bG9nUm93c0h0bWx9XG4gICAgICAgIGA7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBib2R5SHRtbCA9IGBcbiAgICAgICAgICAke3N1bW1hcnlIdG1sfVxuICAgICAgICAgIDxwIGNsYXNzPVwibWVtb3J5LW5vdGVcIj4ke3QoJ2hpc3RvcnlPcHBvbmVudE5vdGUnLCBsYW5nKX08L3A+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImhpc3RvcnktcGVlay1ib3hcIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJoaXN0b3J5LXBlZWstaGVhZGVyXCI+XG4gICAgICAgICAgICAgIDxzcGFuPlx1RDgzRFx1REM0MSAke3QoJ2hpc3RvcnlMYXN0T3Bwb25lbnQnLCBsYW5nKX0gKFQke2FjdGl2ZVJlYy5haVRpZXJ9IFx1MDBCNyAke2FjdGl2ZVJlYy5lbmVteUxpbmV1cC5sZW5ndGh9LyR7TUFYX0JPQVJEfSk8L3NwYW4+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgICR7dGhpcy5yZW5kZXJNZW1vcnlMaW5ldXBDYXJkcyhhY3RpdmVSZWMuZW5lbXlMaW5ldXAsIGxhbmcpfVxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJoaXN0b3J5LXBlZWstYm94XCI+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiaGlzdG9yeS1wZWVrLWhlYWRlclwiPlxuICAgICAgICAgICAgICA8c3Bhbj5cdUQ4M0RcdURFRTEgJHt0KCdoaXN0b3J5WW91ckxpbmV1cCcsIGxhbmcpfSAoVCR7YWN0aXZlUmVjLnBsYXllclRpZXJ9IFx1MDBCNyAke2FjdGl2ZVJlYy5wbGF5ZXJMaW5ldXAubGVuZ3RofS8ke01BWF9CT0FSRH0pPC9zcGFuPlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICAke3RoaXMucmVuZGVyTWVtb3J5TGluZXVwQ2FyZHMoYWN0aXZlUmVjLnBsYXllckxpbmV1cCwgbGFuZyl9XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIGA7XG4gICAgICB9XG4gICAgfVxuXG4gICAgcmV0dXJuIGBcbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1iYWNrZHJvcFwiIGRhdGEtb3ZlcmxheT1cImhpc3RvcnlcIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLXBhbmVsIGd1aWRlLXBhbmVsIGhpc3RvcnktcGFuZWxcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiZ3VpZGUtaGVhZGVyLXJvd1wiPlxuICAgICAgICAgICAgPGgyIGNsYXNzPVwidGl0bGUtZW1ibGVtXCIgc3R5bGU9XCJmb250LXNpemU6MjFweDttYXJnaW46MFwiPlx1RDgzRFx1RENEQyAke3QoJ2hpc3RvcnlUaXRsZScsIGxhbmcpfTwvaDI+XG4gICAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiaHVkLWJ0blwiIGRhdGEtYWN0aW9uPVwiY2xvc2UtaGlzdG9yeVwiPlx1MjcxNTwvYnV0dG9uPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJndWlkZS10YWJzXCI+XG4gICAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiZ3VpZGUtdGFiLWJ0biAke3RhYiA9PT0gJ2xvZycgPyAnYWN0aXZlJyA6ICcnfVwiIGRhdGEtaGlzdG9yeS10YWI9XCJsb2dcIj4ke3QoJ2hpc3RvcnlUYWJMb2cnLCBsYW5nKX08L2J1dHRvbj5cbiAgICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJndWlkZS10YWItYnRuICR7dGFiID09PSAnb3Bwb25lbnQnID8gJ2FjdGl2ZScgOiAnJ31cIiBkYXRhLWhpc3RvcnktdGFiPVwib3Bwb25lbnRcIj4ke3QoJ2hpc3RvcnlUYWJPcHBvbmVudCcsIGxhbmcpfTwvYnV0dG9uPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICR7cm91bmRQaWxsc0h0bWx9XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImd1aWRlLWJvZHlcIj5cbiAgICAgICAgICAgICR7Ym9keUh0bWx9XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImhpc3RvcnktbW9kYWwtZm9vdGVyXCI+XG4gICAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiY3RhLXByaW1hcnlcIiBzdHlsZT1cInBhZGRpbmc6OHB4IDI0cHg7Zm9udC1zaXplOjE1cHg7XCIgZGF0YS1hY3Rpb249XCJjbG9zZS1oaXN0b3J5XCI+JHt0KCdjbG9zZUJ0bicsIGxhbmcpfTwvYnV0dG9uPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgIGA7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlck1lbW9yeUxpbmV1cENhcmRzKGxpbmV1cDogTWluaW9uU25hcHNob3RbXSwgbGFuZzogTGFuZyk6IHN0cmluZyB7XG4gICAgaWYgKGxpbmV1cC5sZW5ndGggPT09IDApIHtcbiAgICAgIHJldHVybiBgPGRpdiBjbGFzcz1cIm1lbW9yeS1ub3RlXCI+JHt0KCdoaXN0b3J5RW1wdHlMaW5ldXAnLCBsYW5nKX08L2Rpdj5gO1xuICAgIH1cbiAgICByZXR1cm4gYFxuICAgICAgPGRpdiBjbGFzcz1cIm1lbW9yeS1saW5ldXAtZ3JpZFwiPlxuICAgICAgICAke2xpbmV1cFxuICAgICAgICAgIC5tYXAoKG0pID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGRlZiA9IENBUkRfQllfSURbbS5jYXJkSWRdO1xuICAgICAgICAgICAgaWYgKCFkZWYpIHJldHVybiAnJztcbiAgICAgICAgICAgIGNvbnN0IG5hbWUgPSBsYW5nID09PSAnemgnID8gZGVmLm5hbWVaaCA6IGRlZi5uYW1lO1xuICAgICAgICAgICAgY29uc3Qgc3RhcnMgPSAnXHUyNjA1Jy5yZXBlYXQobS50aWVyKTtcbiAgICAgICAgICAgIGNvbnN0IGt3SHRtbCA9IG0ua2V5d29yZHNcbiAgICAgICAgICAgICAgLm1hcCgoa3cpID0+IHtcbiAgICAgICAgICAgICAgICBjb25zdCBtZXRhID0gS0VZV09SRF9NRVRBW2t3XTtcbiAgICAgICAgICAgICAgICByZXR1cm4gYDxzcGFuIGNsYXNzPVwia3ctYmFkZ2VcIiBzdHlsZT1cIi0ta3ctY29sb3I6JHttZXRhLmNvbG9yfVwiPiR7bWV0YS5zeW1ib2x9PC9zcGFuPmA7XG4gICAgICAgICAgICAgIH0pXG4gICAgICAgICAgICAgIC5qb2luKCcnKTtcbiAgICAgICAgICAgIHJldHVybiBgXG4gICAgICAgICAgICAgIDxkaXZcbiAgICAgICAgICAgICAgICBjbGFzcz1cIm1lbW9yeS1jYXJkICR7bS5pc0dvbGRlbiA/ICdnb2xkZW4nIDogJyd9XCJcbiAgICAgICAgICAgICAgICBzdHlsZT1cIi0tZmFjdGlvbi1jb2xvcjoke2RlZi5jb2xvcn1cIlxuICAgICAgICAgICAgICAgIGRhdGEtY2FyZC1pZD1cIiR7ZGVmLmlkfVwiXG4gICAgICAgICAgICAgICAgZGF0YS1pcy1nb2xkZW49XCIke20uaXNHb2xkZW4gPyAnMScgOiAnMCd9XCJcbiAgICAgICAgICAgICAgICBkYXRhLWt3cz1cIiR7bS5rZXl3b3Jkcy5qb2luKCcsJyl9XCJcbiAgICAgICAgICAgICAgPlxuICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJtZW1vcnktY2FyZC10b3BcIj5cbiAgICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwidGllci1zdGFyc1wiPiR7c3RhcnN9PC9zcGFuPlxuICAgICAgICAgICAgICAgICAgJHttLmlzR29sZGVuID8gYDxzcGFuIGNsYXNzPVwiZ29sZGVuLWNyb3duXCI+XHUyNzI2PC9zcGFuPmAgOiAnJ31cbiAgICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwibWVtb3J5LWNhcmQtYXJ0XCI+XG4gICAgICAgICAgICAgICAgICAke3JlbmRlclRhcm90TW90aWZTdmcoZGVmLnN2Z01vdGlmLCBkZWYuY29sb3IsIG0uaXNHb2xkZW4pfVxuICAgICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJtZW1vcnktY2FyZC1uYW1lXCI+JHt0aGlzLmVzY2FwZUh0bWwobmFtZSl9PC9kaXY+XG4gICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cIm1lbW9yeS1jYXJkLWt3c1wiPiR7a3dIdG1sfTwvZGl2PlxuICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJtZW1vcnktY2FyZC1zdGF0c1wiPlxuICAgICAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJzdGF0LW9yYiBhdGtcIj4ke20uYXRrfTwvc3Bhbj5cbiAgICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwic3RhdC1vcmIgaHBcIj4ke20uaHB9PC9zcGFuPlxuICAgICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIGA7XG4gICAgICAgICAgfSlcbiAgICAgICAgICAuam9pbignJyl9XG4gICAgICA8L2Rpdj5cbiAgICBgO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJIaXN0b3J5TG9nRW50cnkoZW50cnk6IENvbWJhdExvZ0VudHJ5LCBzdGVwOiBudW1iZXIsIGxhbmc6IExhbmcpOiBzdHJpbmcge1xuICAgIGNvbnN0IHNpZGVUYWcgPSAoc2lkZT86ICdwbGF5ZXInIHwgJ2VuZW15JykgPT4ge1xuICAgICAgaWYgKCFzaWRlKSByZXR1cm4gJyc7XG4gICAgICBjb25zdCB0eHQgPSBzaWRlID09PSAncGxheWVyJyA/IHQoJ2hpc3RvcnlQbGF5ZXJTaWRlJywgbGFuZykgOiB0KCdoaXN0b3J5RW5lbXlTaWRlJywgbGFuZyk7XG4gICAgICByZXR1cm4gYDxzcGFuIGNsYXNzPVwibG9nLXNpZGUtdGFnICR7c2lkZX1cIj4ke3R4dH08L3NwYW4+YDtcbiAgICB9O1xuICAgIGNvbnN0IHVuaXRMYWJlbCA9IChjYXJkSWQ/OiBzdHJpbmcsIGlzR29sZGVuPzogYm9vbGVhbikgPT4ge1xuICAgICAgaWYgKCFjYXJkSWQpIHJldHVybiAnJztcbiAgICAgIGNvbnN0IGRlZiA9IENBUkRfQllfSURbY2FyZElkXTtcbiAgICAgIGNvbnN0IG5hbWUgPSBkZWYgPyAobGFuZyA9PT0gJ3poJyA/IGRlZi5uYW1lWmggOiBkZWYubmFtZSkgOiBjYXJkSWQ7XG4gICAgICByZXR1cm4gYDxzcGFuIGNsYXNzPVwibG9nLXVuaXQtbmFtZSAke2lzR29sZGVuID8gJ2dvbGRlbicgOiAnJ31cIj4ke2lzR29sZGVuID8gJ1x1MjcyNicgOiAnJ30ke3RoaXMuZXNjYXBlSHRtbChuYW1lKX08L3NwYW4+YDtcbiAgICB9O1xuICAgIGNvbnN0IHJlc3VsdEJhZGdlcyA9ICgpID0+IHtcbiAgICAgIGNvbnN0IHBhcnRzOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgaWYgKGVudHJ5LnNoaWVsZEJyb2tlbikge1xuICAgICAgICBwYXJ0cy5wdXNoKGA8c3BhbiBjbGFzcz1cImxvZy1iYWRnZSBzaGllbGRcIj58eHwgJHt0KCdibG9ja2VkVGV4dCcsIGxhbmcpfTwvc3Bhbj5gKTtcbiAgICAgIH0gZWxzZSBpZiAoZW50cnkuZGFtYWdlICE9PSB1bmRlZmluZWQgJiYgZW50cnkuZGFtYWdlID4gMCkge1xuICAgICAgICBwYXJ0cy5wdXNoKGA8c3BhbiBjbGFzcz1cImxvZy1iYWRnZSBkbWdcIj4tJHtlbnRyeS5kYW1hZ2V9PC9zcGFuPmApO1xuICAgICAgfVxuICAgICAgaWYgKGVudHJ5LmxldGhhbCkge1xuICAgICAgICBwYXJ0cy5wdXNoKGA8c3BhbiBjbGFzcz1cImxvZy1iYWRnZSBsZXRoYWxcIj5cdTAwRDcwICR7dCgnbGV0aGFsVGV4dCcsIGxhbmcpfTwvc3Bhbj5gKTtcbiAgICAgIH1cbiAgICAgIHJldHVybiBwYXJ0cy5qb2luKCcnKTtcbiAgICB9O1xuXG4gICAgY29uc3QgYWN0b3IgPSBgJHtzaWRlVGFnKGVudHJ5LmFjdG9yU2lkZSA9PT0gJ3N5c3RlbScgPyB1bmRlZmluZWQgOiBlbnRyeS5hY3RvclNpZGUpfSR7dW5pdExhYmVsKGVudHJ5LmFjdG9yQ2FyZElkLCBlbnRyeS5hY3RvckdvbGRlbil9YDtcbiAgICBjb25zdCB0YXJnZXQgPSBgJHtzaWRlVGFnKGVudHJ5LnRhcmdldFNpZGUpfSR7dW5pdExhYmVsKGVudHJ5LnRhcmdldENhcmRJZCwgZW50cnkudGFyZ2V0R29sZGVuKX1gO1xuXG4gICAgbGV0IGljb24gPSAnXHUyNjk0JztcbiAgICBsZXQgdGV4dCA9ICcnO1xuXG4gICAgc3dpdGNoIChlbnRyeS5raW5kKSB7XG4gICAgICBjYXNlICdzdGFydF9idWZmJzpcbiAgICAgICAgaWNvbiA9ICdcdTI3MjgnO1xuICAgICAgICB0ZXh0ID1cbiAgICAgICAgICBsYW5nID09PSAnemgnXG4gICAgICAgICAgICA/IGAke2FjdG9yfSBcdTVGMDBcdTYyMThcdThENEJcdTRFODggJHt0YXJnZXR9IDxzcGFuIGNsYXNzPVwibG9nLWJhZGdlIHNoaWVsZFwiPit8eHwgXHU2MkE0XHU3NkZFPC9zcGFuPmBcbiAgICAgICAgICAgIDogYCR7YWN0b3J9IGdyYW50ZWQgJHt0YXJnZXR9IDxzcGFuIGNsYXNzPVwibG9nLWJhZGdlIHNoaWVsZFwiPit8eHwgU2hpZWxkPC9zcGFuPmA7XG4gICAgICAgIGJyZWFrO1xuICAgICAgY2FzZSAnc3RhcnRfcmFkaWF0aW9uJzpcbiAgICAgICAgaWNvbiA9ICdcdTI2MjInO1xuICAgICAgICB0ZXh0ID1cbiAgICAgICAgICBsYW5nID09PSAnemgnXG4gICAgICAgICAgICA/IGAke2FjdG9yfSBcdTVGMDBcdTYyMThcdThGOTBcdTVDMDRcdTU0N0RcdTRFMkQgJHt0YXJnZXR9ICR7cmVzdWx0QmFkZ2VzKCl9YFxuICAgICAgICAgICAgOiBgJHthY3Rvcn0gcmFkaWF0ZWQgJHt0YXJnZXR9ICR7cmVzdWx0QmFkZ2VzKCl9YDtcbiAgICAgICAgYnJlYWs7XG4gICAgICBjYXNlICdzb2NyYXRlcyc6XG4gICAgICAgIGljb24gPSAnXHVEODNEXHVEQ0FDJztcbiAgICAgICAgdGV4dCA9XG4gICAgICAgICAgbGFuZyA9PT0gJ3poJ1xuICAgICAgICAgICAgPyBgJHthY3Rvcn0gXHU1M0NEXHU4QkQ4XHU1MjRBXHU1RjMxICR7dGFyZ2V0fSA8c3BhbiBjbGFzcz1cImxvZy1iYWRnZSBkbWdcIj4tJHtlbnRyeS52YWx1ZSA/PyAyfSBBVEs8L3NwYW4+YFxuICAgICAgICAgICAgOiBgJHthY3Rvcn0gcXVlc3Rpb25lZCAke3RhcmdldH0gPHNwYW4gY2xhc3M9XCJsb2ctYmFkZ2UgZG1nXCI+LSR7ZW50cnkudmFsdWUgPz8gMn0gQVRLPC9zcGFuPmA7XG4gICAgICAgIGJyZWFrO1xuICAgICAgY2FzZSAnY2xlYXZlJzpcbiAgICAgICAgaWNvbiA9ICdcdTIyMTcnO1xuICAgICAgICB0ZXh0ID1cbiAgICAgICAgICBsYW5nID09PSAnemgnXG4gICAgICAgICAgICA/IGAke2FjdG9yfSA8c3BhbiBjbGFzcz1cImxvZy1iYWRnZSBjbGVhdmVcIj5cdTk4N0FcdTUyODg8L3NwYW4+ICR7dGFyZ2V0fSAke3Jlc3VsdEJhZGdlcygpfWBcbiAgICAgICAgICAgIDogYCR7YWN0b3J9IDxzcGFuIGNsYXNzPVwibG9nLWJhZGdlIGNsZWF2ZVwiPmNsZWF2ZWQ8L3NwYW4+ICR7dGFyZ2V0fSAke3Jlc3VsdEJhZGdlcygpfWA7XG4gICAgICAgIGJyZWFrO1xuICAgICAgY2FzZSAnYXR0YWNrJzpcbiAgICAgICAgaWNvbiA9ICdcdTI2OTQnO1xuICAgICAgICB0ZXh0ID1cbiAgICAgICAgICBsYW5nID09PSAnemgnXG4gICAgICAgICAgICA/IGAke2FjdG9yfSBcdTY1M0JcdTUxRkIgJHt0YXJnZXR9ICR7cmVzdWx0QmFkZ2VzKCl9YFxuICAgICAgICAgICAgOiBgJHthY3Rvcn0gc3RydWNrICR7dGFyZ2V0fSAke3Jlc3VsdEJhZGdlcygpfWA7XG4gICAgICAgIGJyZWFrO1xuICAgICAgY2FzZSAnY291bnRlcic6XG4gICAgICAgIGljb24gPSAnXHUyMUE5JztcbiAgICAgICAgdGV4dCA9XG4gICAgICAgICAgbGFuZyA9PT0gJ3poJ1xuICAgICAgICAgICAgPyBgJHthY3Rvcn0gXHU1M0NEXHU1MUZCICR7dGFyZ2V0fSAke3Jlc3VsdEJhZGdlcygpfWBcbiAgICAgICAgICAgIDogYCR7YWN0b3J9IGNvdW50ZXJlZCAke3RhcmdldH0gJHtyZXN1bHRCYWRnZXMoKX1gO1xuICAgICAgICBicmVhaztcbiAgICAgIGNhc2UgJ3Rob3Jucyc6XG4gICAgICAgIGljb24gPSAnXHUyNkExJztcbiAgICAgICAgdGV4dCA9XG4gICAgICAgICAgbGFuZyA9PT0gJ3poJ1xuICAgICAgICAgICAgPyBgJHthY3Rvcn0gXHU0RjVDXHU3NTI4XHU1MjlCXHU1M0NEXHU0RjI0ICR7dGFyZ2V0fSAke3Jlc3VsdEJhZGdlcygpfWBcbiAgICAgICAgICAgIDogYCR7YWN0b3J9IHRob3JucyBoaXQgJHt0YXJnZXR9ICR7cmVzdWx0QmFkZ2VzKCl9YDtcbiAgICAgICAgYnJlYWs7XG4gICAgICBjYXNlICdyZWJvcm4nOlxuICAgICAgICBpY29uID0gJ1x1MjFCQic7XG4gICAgICAgIHRleHQgPVxuICAgICAgICAgIGxhbmcgPT09ICd6aCdcbiAgICAgICAgICAgID8gYCR7YWN0b3J9IFx1ODlFNlx1NTNEMSA8c3BhbiBjbGFzcz1cImxvZy1iYWRnZSByZWJvcm5cIj5cdTIxQkIgXHU5MDEyXHU1RjUyXHU1OTBEXHU3NTFGICgxIEhQKTwvc3Bhbj5gXG4gICAgICAgICAgICA6IGAke2FjdG9yfSB0cmlnZ2VyZWQgPHNwYW4gY2xhc3M9XCJsb2ctYmFkZ2UgcmVib3JuXCI+XHUyMUJCIFJlY3Vyc2lvbiAoMSBIUCk8L3NwYW4+YDtcbiAgICAgICAgYnJlYWs7XG4gICAgICBjYXNlICdkZWF0aHJhdHRsZSc6XG4gICAgICAgIGljb24gPSAnXHVEODNEXHVEQzgwJztcbiAgICAgICAgaWYgKGVudHJ5LmFjdG9yQ2FyZElkID09PSAnbGF2b2lzaWVyJykge1xuICAgICAgICAgIHRleHQgPVxuICAgICAgICAgICAgbGFuZyA9PT0gJ3poJ1xuICAgICAgICAgICAgICA/IGAke2FjdG9yfSBcdTRFQTFcdThCRURcdTRGMjBcdTkwMTIgPHNwYW4gY2xhc3M9XCJsb2ctYmFkZ2UgbGV0aGFsXCI+KyR7ZW50cnkudmFsdWUgPz8gMH0gQVRLPC9zcGFuPiBcdTdFRDkgJHt0YXJnZXR9YFxuICAgICAgICAgICAgICA6IGAke2FjdG9yfSB0cmFuc2ZlcnJlZCA8c3BhbiBjbGFzcz1cImxvZy1iYWRnZSBsZXRoYWxcIj4rJHtlbnRyeS52YWx1ZSA/PyAwfSBBVEs8L3NwYW4+IHRvICR7dGFyZ2V0fWA7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdGV4dCA9XG4gICAgICAgICAgICBsYW5nID09PSAnemgnXG4gICAgICAgICAgICAgID8gYCR7YWN0b3J9IFx1OEZEQlx1NTMxNlx1NkZDMFx1NTJCMVx1NTE2OFx1OTYxRiA8c3BhbiBjbGFzcz1cImxvZy1iYWRnZSByZWJvcm5cIj4rJHtlbnRyeS52YWx1ZSA/PyAyfS8rJHtlbnRyeS52YWx1ZSA/PyAyfTwvc3Bhbj5gXG4gICAgICAgICAgICAgIDogYCR7YWN0b3J9IGV2b2x2ZWQgYWxsIGFsbGllcyA8c3BhbiBjbGFzcz1cImxvZy1iYWRnZSByZWJvcm5cIj4rJHtlbnRyeS52YWx1ZSA/PyAyfS8rJHtlbnRyeS52YWx1ZSA/PyAyfTwvc3Bhbj5gO1xuICAgICAgICB9XG4gICAgICAgIGJyZWFrO1xuICAgICAgY2FzZSAnb3V0Y29tZSc6XG4gICAgICAgIGljb24gPSBlbnRyeS5vdXRjb21lID09PSAncGxheWVyJyA/ICdcdUQ4M0NcdURGQzYnIDogZW50cnkub3V0Y29tZSA9PT0gJ2VuZW15JyA/ICdcdUQ4M0RcdURDOTQnIDogJ1x1MjY5Nic7XG4gICAgICAgIGlmIChlbnRyeS5vdXRjb21lID09PSAncGxheWVyJykge1xuICAgICAgICAgIHRleHQgPSBgJHt0KCdyb3VuZFdpbkJhbm5lcicsIGxhbmcpfSAtJHtlbnRyeS5kYW1hZ2UgPz8gMH1gO1xuICAgICAgICB9IGVsc2UgaWYgKGVudHJ5Lm91dGNvbWUgPT09ICdlbmVteScpIHtcbiAgICAgICAgICB0ZXh0ID0gYCR7dCgncm91bmRMb3NzQmFubmVyJywgbGFuZyl9IC0ke2VudHJ5LmRhbWFnZSA/PyAwfWA7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdGV4dCA9IHQoJ3JvdW5kVGllQmFubmVyJywgbGFuZyk7XG4gICAgICAgIH1cbiAgICAgICAgYnJlYWs7XG4gICAgfVxuXG4gICAgcmV0dXJuIGBcbiAgICAgIDxkaXYgY2xhc3M9XCJoaXN0b3J5LWxvZy1yb3cgc2lkZS0ke2VudHJ5LmFjdG9yU2lkZX1cIj5cbiAgICAgICAgPHNwYW4gY2xhc3M9XCJoaXN0b3J5LXN0ZXAtbnVtXCI+IyR7c3RlcH08L3NwYW4+XG4gICAgICAgIDxzcGFuIGNsYXNzPVwiaGlzdG9yeS1sb2ctaWNvblwiPiR7aWNvbn08L3NwYW4+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJoaXN0b3J5LWxvZy10ZXh0XCI+JHt0ZXh0fTwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgYDtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyU3RhdHNNb2RhbCgpOiBzdHJpbmcge1xuICAgIGNvbnN0IGxhbmcgPSB0aGlzLmVuZ2luZS5zdGF0ZS5sYW5nO1xuICAgIGNvbnN0IHN0YXRzID0gdGhpcy5lbmdpbmUuY2FyZWVyU3RhdHM7XG4gICAgY29uc3Qgd2luUmF0ZSA9XG4gICAgICBzdGF0cy5nYW1lc1BsYXllZCA+IDAgPyBNYXRoLnJvdW5kKChzdGF0cy53aW5zIC8gc3RhdHMuZ2FtZXNQbGF5ZWQpICogMTAwKSA6IDA7XG5cbiAgICAvLyBUb3AgMyBNZW50b3JzIGJ5IHBpY2sgY291bnRcbiAgICBjb25zdCB0b3BNZW50b3JzID0gT2JqZWN0LmVudHJpZXMoc3RhdHMubWVudG9yUGlja3MpXG4gICAgICAuZmlsdGVyKChbaWQsIGNvdW50XSkgPT4gY291bnQgPiAwICYmIEJvb2xlYW4oTUVOVE9SX0RFRlNbaWQgYXMgTWVudG9ySWRdKSlcbiAgICAgIC5zb3J0KChhLCBiKSA9PiBiWzFdIC0gYVsxXSlcbiAgICAgIC5zbGljZSgwLCAzKTtcbiAgICBjb25zdCBtYXhNZW50b3JDb3VudCA9IHRvcE1lbnRvcnMubGVuZ3RoID4gMCA/IHRvcE1lbnRvcnNbMF1bMV0gOiAxO1xuXG4gICAgY29uc3QgbWVudG9yTGlzdEh0bWwgPVxuICAgICAgdG9wTWVudG9ycy5sZW5ndGggPiAwXG4gICAgICAgID8gYDxkaXYgY2xhc3M9XCJjYXJlZXItcmFuay1saXN0XCI+XG4gICAgICAgICAgICAke3RvcE1lbnRvcnNcbiAgICAgICAgICAgICAgLm1hcCgoW2lkLCBjb3VudF0pID0+IHtcbiAgICAgICAgICAgICAgICBjb25zdCBtID0gTUVOVE9SX0RFRlNbaWQgYXMgTWVudG9ySWRdO1xuICAgICAgICAgICAgICAgIGNvbnN0IG5hbWUgPSBsYW5nID09PSAnemgnID8gbS5uYW1lWmggOiBtLm5hbWU7XG4gICAgICAgICAgICAgICAgY29uc3QgcGN0ID0gTWF0aC5tYXgoMTIsIE1hdGgucm91bmQoKGNvdW50IC8gbWF4TWVudG9yQ291bnQpICogMTAwKSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuIGBcbiAgICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJjYXJlZXItcmFuay1pdGVtXCIgc3R5bGU9XCItLXJhbmstY29sb3I6JHttLmNvbG9yfVwiPlxuICAgICAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiY2FyZWVyLXJhbmstYXZhdGFyXCI+JHtyZW5kZXJNZW50b3JTdmcobS5pZCl9PC9kaXY+XG4gICAgICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJjYXJlZXItcmFuay1tZXRhXCI+XG4gICAgICAgICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cImNhcmVlci1yYW5rLXRvcFwiPlxuICAgICAgICAgICAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJjYXJlZXItcmFuay1uYW1lXCI+JHt0aGlzLmVzY2FwZUh0bWwobmFtZSl9PC9zcGFuPlxuICAgICAgICAgICAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJjYXJlZXItcmFuay1jb3VudFwiPiR7Y291bnR9ICR7dCgnc3RhdHNUaW1lc1VuaXQnLCBsYW5nKX08L3NwYW4+XG4gICAgICAgICAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cImNhcmVlci1yYW5rLWJhci10cmFja1wiPlxuICAgICAgICAgICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cImNhcmVlci1yYW5rLWJhci1maWxsXCIgc3R5bGU9XCJ3aWR0aDoke3BjdH0lXCI+PC9kaXY+XG4gICAgICAgICAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICAgICAgYDtcbiAgICAgICAgICAgICAgfSlcbiAgICAgICAgICAgICAgLmpvaW4oJycpfVxuICAgICAgICAgIDwvZGl2PmBcbiAgICAgICAgOiBgPGRpdiBjbGFzcz1cImNhcmVlci1yYW5rLWVtcHR5XCI+JHt0KCdzdGF0c05vTWVudG9yc1lldCcsIGxhbmcpfTwvZGl2PmA7XG5cbiAgICAvLyBUb3AgNSBTY2hvbGFycyBieSBwaWNrL2J1eSBjb3VudFxuICAgIGNvbnN0IHRvcENhcmRzID0gT2JqZWN0LmVudHJpZXMoc3RhdHMuY2FyZFBpY2tzKVxuICAgICAgLmZpbHRlcigoW2lkLCBjb3VudF0pID0+IGNvdW50ID4gMCAmJiBCb29sZWFuKENBUkRfQllfSURbaWRdKSlcbiAgICAgIC5zb3J0KChhLCBiKSA9PiBiWzFdIC0gYVsxXSlcbiAgICAgIC5zbGljZSgwLCA1KTtcbiAgICBjb25zdCBtYXhDYXJkQ291bnQgPSB0b3BDYXJkcy5sZW5ndGggPiAwID8gdG9wQ2FyZHNbMF1bMV0gOiAxO1xuXG4gICAgY29uc3QgY2FyZExpc3RIdG1sID1cbiAgICAgIHRvcENhcmRzLmxlbmd0aCA+IDBcbiAgICAgICAgPyBgPGRpdiBjbGFzcz1cImNhcmVlci1yYW5rLWxpc3RcIj5cbiAgICAgICAgICAgICR7dG9wQ2FyZHNcbiAgICAgICAgICAgICAgLm1hcCgoW2lkLCBjb3VudF0pID0+IHtcbiAgICAgICAgICAgICAgICBjb25zdCBkZWYgPSBDQVJEX0JZX0lEW2lkXTtcbiAgICAgICAgICAgICAgICBjb25zdCBuYW1lID0gbGFuZyA9PT0gJ3poJyA/IGRlZi5uYW1lWmggOiBkZWYubmFtZTtcbiAgICAgICAgICAgICAgICBjb25zdCBwY3QgPSBNYXRoLm1heCgxMiwgTWF0aC5yb3VuZCgoY291bnQgLyBtYXhDYXJkQ291bnQpICogMTAwKSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuIGBcbiAgICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJjYXJlZXItcmFuay1pdGVtXCIgc3R5bGU9XCItLXJhbmstY29sb3I6JHtkZWYuY29sb3J9XCI+XG4gICAgICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJjYXJlZXItcmFuay1hdmF0YXJcIj4ke3JlbmRlclRhcm90TW90aWZTdmcoZGVmLnN2Z01vdGlmLCBkZWYuY29sb3IsIGZhbHNlKX08L2Rpdj5cbiAgICAgICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cImNhcmVlci1yYW5rLW1ldGFcIj5cbiAgICAgICAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiY2FyZWVyLXJhbmstdG9wXCI+XG4gICAgICAgICAgICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cImNhcmVlci1yYW5rLW5hbWVcIj4keydcdTI2MDUnLnJlcGVhdChkZWYudGllcil9ICR7dGhpcy5lc2NhcGVIdG1sKG5hbWUpfTwvc3Bhbj5cbiAgICAgICAgICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiY2FyZWVyLXJhbmstY291bnRcIj4ke2NvdW50fSAke3QoJ3N0YXRzVGltZXNVbml0JywgbGFuZyl9PC9zcGFuPlxuICAgICAgICAgICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJjYXJlZXItcmFuay1iYXItdHJhY2tcIj5cbiAgICAgICAgICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJjYXJlZXItcmFuay1iYXItZmlsbFwiIHN0eWxlPVwid2lkdGg6JHtwY3R9JVwiPjwvZGl2PlxuICAgICAgICAgICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICAgIGA7XG4gICAgICAgICAgICAgIH0pXG4gICAgICAgICAgICAgIC5qb2luKCcnKX1cbiAgICAgICAgICA8L2Rpdj5gXG4gICAgICAgIDogYDxkaXYgY2xhc3M9XCJjYXJlZXItcmFuay1lbXB0eVwiPiR7dCgnc3RhdHNOb0NhcmRzWWV0JywgbGFuZyl9PC9kaXY+YDtcblxuICAgIGNvbnN0IHJlc2V0SHRtbCA9IHRoaXMuY29uZmlybVJlc2V0U3RhdHNcbiAgICAgID8gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwic3RhdHMtcmVzZXQtZ3JvdXBcIj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cInN0YXRzLXJlc2V0LXdhcm5cIj4ke3QoJ3N0YXRzUmVzZXRDb25maXJtJywgbGFuZyl9PC9zcGFuPlxuICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJodWQtYnRuIGRhbmdlci1idG5cIiBkYXRhLWFjdGlvbj1cImNvbmZpcm0tcmVzZXQtc3RhdHNcIj4ke3QoJ3N0YXRzUmVzZXRZZXMnLCBsYW5nKX08L2J1dHRvbj5cbiAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiaHVkLWJ0blwiIGRhdGEtYWN0aW9uPVwiY2FuY2VsLXJlc2V0LXN0YXRzXCI+JHt0KCdjYW5jZWxTZWxlY3QnLCBsYW5nKX08L2J1dHRvbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICBgXG4gICAgICA6IGA8YnV0dG9uIGNsYXNzPVwiaHVkLWJ0biBkYW5nZXItYnRuXCIgZGF0YS1hY3Rpb249XCJyZXF1ZXN0LXJlc2V0LXN0YXRzXCI+JHt0KCdzdGF0c1Jlc2V0QnRuJywgbGFuZyl9PC9idXR0b24+YDtcblxuICAgIHJldHVybiBgXG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtYmFja2Ryb3BcIiBkYXRhLW92ZXJsYXk9XCJzdGF0c1wiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtcGFuZWwgZ3VpZGUtcGFuZWwgc3RhdHMtbW9kYWwtcGFuZWxcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiZ3VpZGUtaGVhZGVyLXJvd1wiPlxuICAgICAgICAgICAgPGgyIGNsYXNzPVwidGl0bGUtZW1ibGVtXCIgc3R5bGU9XCJmb250LXNpemU6MjFweDttYXJnaW46MFwiPlx1RDgzRFx1RENDQSAke3QoJ3N0YXRzVGl0bGUnLCBsYW5nKX08L2gyPlxuICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImh1ZC1idG5cIiBkYXRhLWFjdGlvbj1cImNsb3NlLXN0YXRzXCI+XHUyNzE1PC9idXR0b24+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImd1aWRlLWJvZHlcIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJjYXJlZXIta3BpLWdyaWRcIj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cImNhcmVlci1rcGktY2FyZFwiPlxuICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJjYXJlZXIta3BpLWxhYmVsXCI+JHt0KCdzdGF0c0dhbWVzUGxheWVkJywgbGFuZyl9PC9kaXY+XG4gICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cImNhcmVlci1rcGktdmFsXCI+JHtzdGF0cy5nYW1lc1BsYXllZH08L2Rpdj5cbiAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJjYXJlZXIta3BpLWNhcmRcIj5cbiAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiY2FyZWVyLWtwaS1sYWJlbFwiPiR7dCgnc3RhdHNXaW5SYXRlJywgbGFuZyl9PC9kaXY+XG4gICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cImNhcmVlci1rcGktdmFsXCI+JHt3aW5SYXRlfSU8L2Rpdj5cbiAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiY2FyZWVyLWtwaS1zdWJcIj4ke3N0YXRzLndpbnN9IC8gJHtzdGF0cy5nYW1lc1BsYXllZH08L2Rpdj5cbiAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJjYXJlZXIta3BpLWNhcmRcIj5cbiAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiY2FyZWVyLWtwaS1sYWJlbFwiPiR7dCgnc3RhdHNUb3RhbERhbWFnZScsIGxhbmcpfTwvZGl2PlxuICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJjYXJlZXIta3BpLXZhbFwiPiR7c3RhdHMudG90YWxEYW1hZ2VEZWFsdH08L2Rpdj5cbiAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJjYXJlZXIta3BpLWNhcmRcIj5cbiAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiY2FyZWVyLWtwaS1sYWJlbFwiPiR7dCgnc3RhdHNNYXhSb3VuZERhbWFnZScsIGxhbmcpfTwvZGl2PlxuICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJjYXJlZXIta3BpLXZhbFwiPiR7c3RhdHMubWF4Um91bmREYW1hZ2V9PC9kaXY+XG4gICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiY2FyZWVyLWtwaS1jYXJkXCI+XG4gICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cImNhcmVlci1rcGktbGFiZWxcIj4ke3QoJ3N0YXRzVHJpcGxlcycsIGxhbmcpfTwvZGl2PlxuICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJjYXJlZXIta3BpLXZhbFwiPiR7c3RhdHMudHJpcGxlc01lcmdlZH08L2Rpdj5cbiAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJjYXJlZXIta3BpLWNhcmRcIj5cbiAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiY2FyZWVyLWtwaS1sYWJlbFwiPiR7dCgnc3RhdHNIaWdoZXN0Um91bmQnLCBsYW5nKX08L2Rpdj5cbiAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiY2FyZWVyLWtwaS12YWxcIj4ke3N0YXRzLmhpZ2hlc3RSb3VuZCA+IDAgPyBgUiR7c3RhdHMuaGlnaGVzdFJvdW5kfWAgOiAnXHUyMDE0J308L2Rpdj5cbiAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8L2Rpdj5cblxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImNhcmVlci1yYW5rcy1ncmlkXCI+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJjYXJlZXItcmFuay1ib3hcIj5cbiAgICAgICAgICAgICAgICA8aDMgY2xhc3M9XCJjYXJlZXItcmFuay10aXRsZVwiPlx1RDgzRVx1REREOSAke3QoJ3N0YXRzRmF2TWVudG9ycycsIGxhbmcpfTwvaDM+XG4gICAgICAgICAgICAgICAgJHttZW50b3JMaXN0SHRtbH1cbiAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJjYXJlZXItcmFuay1ib3hcIj5cbiAgICAgICAgICAgICAgICA8aDMgY2xhc3M9XCJjYXJlZXItcmFuay10aXRsZVwiPlx1RDgzQ1x1RENDRiAke3QoJ3N0YXRzRmF2Q2FyZHMnLCBsYW5nKX08L2gzPlxuICAgICAgICAgICAgICAgICR7Y2FyZExpc3RIdG1sfVxuICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDwvZGl2PlxuXG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiY2FyZWVyLXN0b3JhZ2Utbm90ZVwiPiR7dCgnc3RhdHNTdG9yYWdlTm90ZScsIGxhbmcpfTwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJzdGF0cy1tb2RhbC1mb290ZXJcIj5cbiAgICAgICAgICAgICR7cmVzZXRIdG1sfVxuICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImN0YS1wcmltYXJ5XCIgc3R5bGU9XCJwYWRkaW5nOjhweCAyNHB4O2ZvbnQtc2l6ZToxNXB4O1wiIGRhdGEtYWN0aW9uPVwiY2xvc2Utc3RhdHNcIj4ke3QoJ2Nsb3NlQnRuJywgbGFuZyl9PC9idXR0b24+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgYDtcbiAgfVxuXG4gIHByaXZhdGUgYmluZEV2ZW50cygpOiB2b2lkIHtcbiAgICAvLyBBY3Rpb24gYnV0dG9uc1xuICAgIHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxFbGVtZW50PignW2RhdGEtYWN0aW9uXScpLmZvckVhY2goKGVsKSA9PiB7XG4gICAgICBlbC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIChlKSA9PiB7XG4gICAgICAgIGUuc3RvcFByb3BhZ2F0aW9uKCk7XG4gICAgICAgIGNvbnN0IGFjdCA9IGVsLmRhdGFzZXQuYWN0aW9uO1xuICAgICAgICBzd2l0Y2ggKGFjdCkge1xuICAgICAgICAgIGNhc2UgJ3N0YXJ0LWdhbWUnOlxuICAgICAgICAgICAgdGhpcy5lbmdpbmUuc3RhcnRHYW1lKCk7XG4gICAgICAgICAgICBicmVhaztcbiAgICAgICAgICBjYXNlICdyZXN0YXJ0LWdhbWUnOlxuICAgICAgICAgICAgdGhpcy5zaG93SGlzdG9yeSA9IGZhbHNlO1xuICAgICAgICAgICAgdGhpcy5zaG93U3RhdHMgPSBmYWxzZTtcbiAgICAgICAgICAgIHRoaXMuY29uZmlybVJlc2V0U3RhdHMgPSBmYWxzZTtcbiAgICAgICAgICAgIHRoaXMuc2VsZWN0ZWRIaXN0b3J5Um91bmQgPSBudWxsO1xuICAgICAgICAgICAgdGhpcy5lbmdpbmUucmVzdGFydEdhbWUoKTtcbiAgICAgICAgICAgIGJyZWFrO1xuICAgICAgICAgIGNhc2UgJ3RvZ2dsZS1sYW5nJzoge1xuICAgICAgICAgICAgY29uc3QgbmV4dDogTGFuZyA9IHRoaXMuZW5naW5lLnN0YXRlLmxhbmcgPT09ICd6aCcgPyAnZW4nIDogJ3poJztcbiAgICAgICAgICAgIHNhdmVTZXR0aW5nKCd0b3RfbGFuZycsIG5leHQpO1xuICAgICAgICAgICAgdGhpcy5lbmdpbmUuc2V0TGFuZ3VhZ2UobmV4dCk7XG4gICAgICAgICAgICBicmVhaztcbiAgICAgICAgICB9XG4gICAgICAgICAgY2FzZSAndG9nZ2xlLWJnJzoge1xuICAgICAgICAgICAgY29uc3QgbmV4dCA9IHRoaXMuZW5naW5lLnRvZ2dsZUJnTW9kZSgpO1xuICAgICAgICAgICAgc2F2ZVNldHRpbmcoJ3RvdF9iZ19tb2RlJywgbmV4dCk7XG4gICAgICAgICAgICBicmVhaztcbiAgICAgICAgICB9XG4gICAgICAgICAgY2FzZSAnY3ljbGUtdGhlbWUnOlxuICAgICAgICAgICAgdGhpcy5lbmdpbmUuY3ljbGVUYWJsZVRoZW1lKCk7XG4gICAgICAgICAgICBicmVhaztcbiAgICAgICAgICBjYXNlICd0b2dnbGUtc3BlZWQnOlxuICAgICAgICAgICAgdGhpcy5lbmdpbmUudG9nZ2xlQ29tYmF0U3BlZWQoKTtcbiAgICAgICAgICAgIGJyZWFrO1xuICAgICAgICAgIGNhc2UgJ3RvZ2dsZS1tdXNpYyc6IHtcbiAgICAgICAgICAgIGNvbnN0IG5leHQgPSB0aGlzLmVuZ2luZS50b2dnbGVNdXNpYygpO1xuICAgICAgICAgICAgc2F2ZVNldHRpbmcoJ3RvdF9tdXNpYycsIG5leHQgPyAnMScgOiAnMCcpO1xuICAgICAgICAgICAgYnJlYWs7XG4gICAgICAgICAgfVxuICAgICAgICAgIGNhc2UgJ3RvZ2dsZS12b2ljZSc6IHtcbiAgICAgICAgICAgIGNvbnN0IG5leHQgPSB0aGlzLmVuZ2luZS50b2dnbGVWb2ljZSgpO1xuICAgICAgICAgICAgc2F2ZVNldHRpbmcoJ3RvdF92b2ljZScsIG5leHQgPyAnMScgOiAnMCcpO1xuICAgICAgICAgICAgYnJlYWs7XG4gICAgICAgICAgfVxuICAgICAgICAgIGNhc2UgJ2FjdGl2YXRlLW1lbnRvci1za2lsbCc6XG4gICAgICAgICAgICB0aGlzLmVuZ2luZS5hY3RpdmF0ZU1lbnRvclNraWxsKCk7XG4gICAgICAgICAgICBicmVhaztcbiAgICAgICAgICBjYXNlICdjYW5jZWwtbWVudG9yLXRhcmdldCc6XG4gICAgICAgICAgICB0aGlzLmVuZ2luZS5jYW5jZWxNZW50b3JUYXJnZXRpbmcoKTtcbiAgICAgICAgICAgIGJyZWFrO1xuICAgICAgICAgIGNhc2UgJ29wZW4tZ3VpZGUnOlxuICAgICAgICAgICAgdGhpcy5tb2JpbGVEcmF3ZXJPcGVuID0gZmFsc2U7XG4gICAgICAgICAgICB0aGlzLnNob3dIaXN0b3J5ID0gZmFsc2U7XG4gICAgICAgICAgICB0aGlzLnNob3dTdGF0cyA9IGZhbHNlO1xuICAgICAgICAgICAgdGhpcy5jb25maXJtUmVzZXRTdGF0cyA9IGZhbHNlO1xuICAgICAgICAgICAgdGhpcy5zaG93R3VpZGUgPSB0cnVlO1xuICAgICAgICAgICAgdGhpcy5yZW5kZXIoKTtcbiAgICAgICAgICAgIGJyZWFrO1xuICAgICAgICAgIGNhc2UgJ2Nsb3NlLWd1aWRlJzpcbiAgICAgICAgICAgIHRoaXMuc2hvd0d1aWRlID0gZmFsc2U7XG4gICAgICAgICAgICB0aGlzLnJlbmRlcigpO1xuICAgICAgICAgICAgYnJlYWs7XG4gICAgICAgICAgY2FzZSAnb3Blbi1oaXN0b3J5Jzoge1xuICAgICAgICAgICAgdGhpcy5tb2JpbGVEcmF3ZXJPcGVuID0gZmFsc2U7XG4gICAgICAgICAgICB0aGlzLnNob3dHdWlkZSA9IGZhbHNlO1xuICAgICAgICAgICAgdGhpcy5zaG93U3RhdHMgPSBmYWxzZTtcbiAgICAgICAgICAgIHRoaXMuY29uZmlybVJlc2V0U3RhdHMgPSBmYWxzZTtcbiAgICAgICAgICAgIHRoaXMuc2hvd0hpc3RvcnkgPSB0cnVlO1xuICAgICAgICAgICAgY29uc3QgaGlzdCA9IHRoaXMuZW5naW5lLnN0YXRlLnJvdW5kSGlzdG9yeTtcbiAgICAgICAgICAgIGlmIChoaXN0Lmxlbmd0aCA+IDApIHtcbiAgICAgICAgICAgICAgdGhpcy5zZWxlY3RlZEhpc3RvcnlSb3VuZCA9IGhpc3RbaGlzdC5sZW5ndGggLSAxXS5yb3VuZDtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHRoaXMucmVuZGVyKCk7XG4gICAgICAgICAgICBicmVhaztcbiAgICAgICAgICB9XG4gICAgICAgICAgY2FzZSAnY2xvc2UtaGlzdG9yeSc6XG4gICAgICAgICAgICB0aGlzLnNob3dIaXN0b3J5ID0gZmFsc2U7XG4gICAgICAgICAgICB0aGlzLnJlbmRlcigpO1xuICAgICAgICAgICAgYnJlYWs7XG4gICAgICAgICAgY2FzZSAnb3Blbi1zdGF0cyc6XG4gICAgICAgICAgICB0aGlzLm1vYmlsZURyYXdlck9wZW4gPSBmYWxzZTtcbiAgICAgICAgICAgIHRoaXMuc2hvd0d1aWRlID0gZmFsc2U7XG4gICAgICAgICAgICB0aGlzLnNob3dIaXN0b3J5ID0gZmFsc2U7XG4gICAgICAgICAgICB0aGlzLmNvbmZpcm1SZXNldFN0YXRzID0gZmFsc2U7XG4gICAgICAgICAgICB0aGlzLnNob3dTdGF0cyA9IHRydWU7XG4gICAgICAgICAgICB0aGlzLnJlbmRlcigpO1xuICAgICAgICAgICAgYnJlYWs7XG4gICAgICAgICAgY2FzZSAnY2xvc2Utc3RhdHMnOlxuICAgICAgICAgICAgdGhpcy5zaG93U3RhdHMgPSBmYWxzZTtcbiAgICAgICAgICAgIHRoaXMuY29uZmlybVJlc2V0U3RhdHMgPSBmYWxzZTtcbiAgICAgICAgICAgIHRoaXMucmVuZGVyKCk7XG4gICAgICAgICAgICBicmVhaztcbiAgICAgICAgICBjYXNlICdyZXF1ZXN0LXJlc2V0LXN0YXRzJzpcbiAgICAgICAgICAgIHRoaXMuY29uZmlybVJlc2V0U3RhdHMgPSB0cnVlO1xuICAgICAgICAgICAgdGhpcy5yZW5kZXIoKTtcbiAgICAgICAgICAgIGJyZWFrO1xuICAgICAgICAgIGNhc2UgJ2NhbmNlbC1yZXNldC1zdGF0cyc6XG4gICAgICAgICAgICB0aGlzLmNvbmZpcm1SZXNldFN0YXRzID0gZmFsc2U7XG4gICAgICAgICAgICB0aGlzLnJlbmRlcigpO1xuICAgICAgICAgICAgYnJlYWs7XG4gICAgICAgICAgY2FzZSAnY29uZmlybS1yZXNldC1zdGF0cyc6XG4gICAgICAgICAgICB0aGlzLmNvbmZpcm1SZXNldFN0YXRzID0gZmFsc2U7XG4gICAgICAgICAgICB0aGlzLmVuZ2luZS5yZXNldENhcmVlclN0YXRzKCk7XG4gICAgICAgICAgICBicmVhaztcbiAgICAgICAgICBjYXNlICd0b2dnbGUtbW9iaWxlLWRyYXdlcic6XG4gICAgICAgICAgICB0aGlzLm1vYmlsZURyYXdlck9wZW4gPSAhdGhpcy5tb2JpbGVEcmF3ZXJPcGVuO1xuICAgICAgICAgICAgdGhpcy5yZW5kZXIoKTtcbiAgICAgICAgICAgIGJyZWFrO1xuICAgICAgICAgIGNhc2UgJ2Nsb3NlLW1vYmlsZS1kcmF3ZXInOlxuICAgICAgICAgICAgaWYgKHRoaXMubW9iaWxlRHJhd2VyT3Blbikge1xuICAgICAgICAgICAgICB0aGlzLm1vYmlsZURyYXdlck9wZW4gPSBmYWxzZTtcbiAgICAgICAgICAgICAgdGhpcy5yZW5kZXIoKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGJyZWFrO1xuICAgICAgICAgIGNhc2UgJ3RvZ2dsZS1sYW5kc2NhcGUnOlxuICAgICAgICAgICAgdGhpcy50b2dnbGVMYW5kc2NhcGVNb2RlKCk7XG4gICAgICAgICAgICBicmVhaztcbiAgICAgICAgICBjYXNlICdwb2tlLW1hbmFnZXInOlxuICAgICAgICAgICAgdGhpcy5lbmdpbmUucG9rZU1hbmFnZXIoKTtcbiAgICAgICAgICAgIGJyZWFrO1xuICAgICAgICAgIGNhc2UgJ3Jlcm9sbCc6XG4gICAgICAgICAgICB0aGlzLmVuZ2luZS5yZXJvbGxTaG9wKCk7XG4gICAgICAgICAgICBicmVhaztcbiAgICAgICAgICBjYXNlICdmcmVlemUnOlxuICAgICAgICAgICAgdGhpcy5lbmdpbmUudG9nZ2xlRnJlZXplU2hvcCgpO1xuICAgICAgICAgICAgYnJlYWs7XG4gICAgICAgICAgY2FzZSAndXBncmFkZSc6XG4gICAgICAgICAgICB0aGlzLmVuZ2luZS51cGdyYWRlVGllcigpO1xuICAgICAgICAgICAgYnJlYWs7XG4gICAgICAgICAgY2FzZSAnc3RhcnQtY29tYmF0JzpcbiAgICAgICAgICAgIHRoaXMubW9iaWxlRHJhd2VyT3BlbiA9IGZhbHNlO1xuICAgICAgICAgICAgdGhpcy5zaG93SGlzdG9yeSA9IGZhbHNlO1xuICAgICAgICAgICAgdGhpcy5zaG93U3RhdHMgPSBmYWxzZTtcbiAgICAgICAgICAgIHRoaXMuY29uZmlybVJlc2V0U3RhdHMgPSBmYWxzZTtcbiAgICAgICAgICAgIHRoaXMuZW5naW5lLnN0YXJ0Q29tYmF0KCk7XG4gICAgICAgICAgICBicmVhaztcbiAgICAgICAgICBjYXNlICdzZWxsLXNlbGVjdGVkJzpcbiAgICAgICAgICAgIGlmICh0aGlzLmVuZ2luZS5zdGF0ZS5zZWxlY3RlZEJvYXJkVWlkKSB7XG4gICAgICAgICAgICAgIHRoaXMuZW5naW5lLnNlbGxCb2FyZE1pbmlvbih0aGlzLmVuZ2luZS5zdGF0ZS5zZWxlY3RlZEJvYXJkVWlkKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGJyZWFrO1xuICAgICAgICAgIGNhc2UgJ3NlbGwtbWluaW9uJzpcbiAgICAgICAgICAgIGlmIChlbC5kYXRhc2V0LnVpZCkge1xuICAgICAgICAgICAgICB0aGlzLmVuZ2luZS5zZWxsQm9hcmRNaW5pb24oZWwuZGF0YXNldC51aWQpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgYnJlYWs7XG4gICAgICAgICAgY2FzZSAnZGVwbG95LXNlbGVjdGVkJzpcbiAgICAgICAgICAgIGlmICh0aGlzLmVuZ2luZS5zdGF0ZS5zZWxlY3RlZEhhbmRVaWQpIHtcbiAgICAgICAgICAgICAgdGhpcy5lbmdpbmUucGxheUhhbmRNaW5pb24odGhpcy5lbmdpbmUuc3RhdGUuc2VsZWN0ZWRIYW5kVWlkKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGJyZWFrO1xuICAgICAgICAgIGNhc2UgJ2RlcGxveS1ib2FyZC1lbXB0eSc6XG4gICAgICAgICAgICBpZiAodGhpcy5lbmdpbmUuc3RhdGUuc2VsZWN0ZWRIYW5kVWlkKSB7XG4gICAgICAgICAgICAgIHRoaXMuZW5naW5lLnBsYXlIYW5kTWluaW9uKHRoaXMuZW5naW5lLnN0YXRlLnNlbGVjdGVkSGFuZFVpZCk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBicmVhaztcbiAgICAgICAgICBjYXNlICdjYW5jZWwtc2VsZWN0JzpcbiAgICAgICAgICAgIHRoaXMuZW5naW5lLnNlbGVjdEhhbmRJdGVtKG51bGwpO1xuICAgICAgICAgICAgYnJlYWs7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgLy8gU3RhcnRpbmcgTWVudG9yIHNlbGVjdGlvbiBjaG9pY2VzXG4gICAgdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEVsZW1lbnQ+KCdbZGF0YS1waWNrLW1lbnRvcl0nKS5mb3JFYWNoKChlbCkgPT4ge1xuICAgICAgZWwuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIGNvbnN0IG1lbnRvcklkID0gZWwuZGF0YXNldC5waWNrTWVudG9yIGFzIE1lbnRvcklkO1xuICAgICAgICB0aGlzLmVuZ2luZS5zZWxlY3RNZW50b3IobWVudG9ySWQpO1xuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICAvLyBHdWlkZSB0YWIgc3dpdGNoZXJcbiAgICB0aGlzLnJvb3QucXVlcnlTZWxlY3RvckFsbDxIVE1MRWxlbWVudD4oJ1tkYXRhLWd1aWRlLXRhYl0nKS5mb3JFYWNoKChlbCkgPT4ge1xuICAgICAgZWwuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgICAgICBlLnN0b3BQcm9wYWdhdGlvbigpO1xuICAgICAgICB0aGlzLmd1aWRlVGFiID0gZWwuZGF0YXNldC5ndWlkZVRhYiBhcyBHdWlkZVRhYjtcbiAgICAgICAgdGhpcy5yZW5kZXIoKTtcbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgLy8gSGlzdG9yeSB0YWIgc3dpdGNoZXJcbiAgICB0aGlzLnJvb3QucXVlcnlTZWxlY3RvckFsbDxIVE1MRWxlbWVudD4oJ1tkYXRhLWhpc3RvcnktdGFiXScpLmZvckVhY2goKGVsKSA9PiB7XG4gICAgICBlbC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIChlKSA9PiB7XG4gICAgICAgIGUuc3RvcFByb3BhZ2F0aW9uKCk7XG4gICAgICAgIHRoaXMuaGlzdG9yeVRhYiA9IGVsLmRhdGFzZXQuaGlzdG9yeVRhYiBhcyBIaXN0b3J5VGFiO1xuICAgICAgICB0aGlzLnJlbmRlcigpO1xuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICAvLyBIaXN0b3J5IHJvdW5kIHN3aXRjaGVyXG4gICAgdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEVsZW1lbnQ+KCdbZGF0YS1oaXN0b3J5LXJvdW5kXScpLmZvckVhY2goKGVsKSA9PiB7XG4gICAgICBlbC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIChlKSA9PiB7XG4gICAgICAgIGUuc3RvcFByb3BhZ2F0aW9uKCk7XG4gICAgICAgIGNvbnN0IHIgPSBOdW1iZXIoZWwuZGF0YXNldC5oaXN0b3J5Um91bmQpO1xuICAgICAgICBpZiAoIU51bWJlci5pc05hTihyKSkge1xuICAgICAgICAgIHRoaXMuc2VsZWN0ZWRIaXN0b3J5Um91bmQgPSByO1xuICAgICAgICAgIHRoaXMucmVuZGVyKCk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgLy8gQ2xvc2UgaGlzdG9yeSBtb2RhbCB3aGVuIGNsaWNraW5nIGJhY2tkcm9wXG4gICAgY29uc3QgaGlzdG9yeU92ZXJsYXkgPSB0aGlzLnJvb3QucXVlcnlTZWxlY3RvcjxIVE1MRWxlbWVudD4oJ1tkYXRhLW92ZXJsYXk9XCJoaXN0b3J5XCJdJyk7XG4gICAgaWYgKGhpc3RvcnlPdmVybGF5KSB7XG4gICAgICBoaXN0b3J5T3ZlcmxheS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIChlKSA9PiB7XG4gICAgICAgIGlmIChlLnRhcmdldCA9PT0gaGlzdG9yeU92ZXJsYXkpIHtcbiAgICAgICAgICB0aGlzLnNob3dIaXN0b3J5ID0gZmFsc2U7XG4gICAgICAgICAgdGhpcy5yZW5kZXIoKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gQ2xvc2UgZ3VpZGUgbW9kYWwgd2hlbiBjbGlja2luZyBiYWNrZHJvcFxuICAgIGNvbnN0IGd1aWRlT3ZlcmxheSA9IHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yPEhUTUxFbGVtZW50PignW2RhdGEtb3ZlcmxheT1cImd1aWRlXCJdJyk7XG4gICAgaWYgKGd1aWRlT3ZlcmxheSkge1xuICAgICAgZ3VpZGVPdmVybGF5LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKGUpID0+IHtcbiAgICAgICAgaWYgKGUudGFyZ2V0ID09PSBndWlkZU92ZXJsYXkpIHtcbiAgICAgICAgICB0aGlzLnNob3dHdWlkZSA9IGZhbHNlO1xuICAgICAgICAgIHRoaXMucmVuZGVyKCk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIENsb3NlIHN0YXRzIG1vZGFsIHdoZW4gY2xpY2tpbmcgYmFja2Ryb3BcbiAgICBjb25zdCBzdGF0c092ZXJsYXkgPSB0aGlzLnJvb3QucXVlcnlTZWxlY3RvcjxIVE1MRWxlbWVudD4oJ1tkYXRhLW92ZXJsYXk9XCJzdGF0c1wiXScpO1xuICAgIGlmIChzdGF0c092ZXJsYXkpIHtcbiAgICAgIHN0YXRzT3ZlcmxheS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIChlKSA9PiB7XG4gICAgICAgIGlmIChlLnRhcmdldCA9PT0gc3RhdHNPdmVybGF5KSB7XG4gICAgICAgICAgdGhpcy5zaG93U3RhdHMgPSBmYWxzZTtcbiAgICAgICAgICB0aGlzLmNvbmZpcm1SZXNldFN0YXRzID0gZmFsc2U7XG4gICAgICAgICAgdGhpcy5yZW5kZXIoKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gRGlzY292ZXJ5IFN0ZXAgMTogU2Nob2xhciBjaG9pY2VzXG4gICAgdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEVsZW1lbnQ+KCdbZGF0YS1waWNrLW1pbmlvbl0nKS5mb3JFYWNoKChlbCkgPT4ge1xuICAgICAgZWwuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIGNvbnN0IGNhcmRJZCA9IGVsLmRhdGFzZXQucGlja01pbmlvbiE7XG4gICAgICAgIHRoaXMuZW5naW5lLnBpY2tEaXNjb3ZlcnlNaW5pb24oY2FyZElkKTtcbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgLy8gRGlzY292ZXJ5IFN0ZXAgMjogT3BlcmF0b3IgU3BlbGwgY2hvaWNlc1xuICAgIHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxFbGVtZW50PignW2RhdGEtcGljay1zcGVsbF0nKS5mb3JFYWNoKChlbCkgPT4ge1xuICAgICAgZWwuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIGNvbnN0IGlkID0gZWwuZGF0YXNldC5waWNrU3BlbGwgYXMgT3BlcmF0b3JTcGVsbElkO1xuICAgICAgICB0aGlzLmVuZ2luZS5waWNrRGlzY292ZXJ5U3BlbGwoaWQpO1xuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICAvLyBTaG9wIGNhcmRzIChjbGljayB0byBidXkgT1IgZHJhZylcbiAgICB0aGlzLnJvb3QucXVlcnlTZWxlY3RvckFsbDxIVE1MRWxlbWVudD4oJ1tkYXRhLXNob3AtdWlkXScpLmZvckVhY2goKGVsKSA9PiB7XG4gICAgICBjb25zdCB1aWQgPSBlbC5kYXRhc2V0LnNob3BVaWQhO1xuICAgICAgZWwuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuZW5naW5lLmJ1eUZyb21TaG9wKHVpZCk7XG4gICAgICB9KTtcbiAgICAgIGVsLmFkZEV2ZW50TGlzdGVuZXIoJ2RyYWdzdGFydCcsICgpID0+IHtcbiAgICAgICAgdGhpcy5kcmFnUGF5bG9hZCA9IHsgc291cmNlOiAnc2hvcCcsIHVpZCB9O1xuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICAvLyBIYW5kIG1pbmlvbnMgKGNsaWNrIHRvIHNlbGVjdCAvIGRibGNsaWNrIHRvIHBsYXkgLyBkcmFnKVxuICAgIHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxFbGVtZW50PignW2RhdGEtaGFuZC1taW5pb25dJykuZm9yRWFjaCgoZWwpID0+IHtcbiAgICAgIGNvbnN0IHVpZCA9IGVsLmRhdGFzZXQuaGFuZE1pbmlvbiE7XG4gICAgICBlbC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgaWYgKHRoaXMuZW5naW5lLnN0YXRlLnNlbGVjdGVkSGFuZFVpZCA9PT0gdWlkKSB7XG4gICAgICAgICAgdGhpcy5lbmdpbmUucGxheUhhbmRNaW5pb24odWlkKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0aGlzLmVuZ2luZS5zZWxlY3RIYW5kSXRlbSh1aWQpO1xuICAgICAgICB9XG4gICAgICB9KTtcbiAgICAgIGVsLmFkZEV2ZW50TGlzdGVuZXIoJ2RyYWdzdGFydCcsICgpID0+IHtcbiAgICAgICAgdGhpcy5kcmFnUGF5bG9hZCA9IHsgc291cmNlOiAnaGFuZC1taW5pb24nLCB1aWQgfTtcbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgLy8gSGFuZCBzcGVsbHMgKGNsaWNrIHRvIHNlbGVjdCAvIGRyYWcgb250byBib2FyZCBtaW5pb24pXG4gICAgdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEVsZW1lbnQ+KCdbZGF0YS1oYW5kLXNwZWxsXScpLmZvckVhY2goKGVsKSA9PiB7XG4gICAgICBjb25zdCB1aWQgPSBlbC5kYXRhc2V0LmhhbmRTcGVsbCE7XG4gICAgICBlbC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5lbmdpbmUuc2VsZWN0SGFuZEl0ZW0odWlkKTtcbiAgICAgIH0pO1xuICAgICAgZWwuYWRkRXZlbnRMaXN0ZW5lcignZHJhZ3N0YXJ0JywgKCkgPT4ge1xuICAgICAgICB0aGlzLmRyYWdQYXlsb2FkID0geyBzb3VyY2U6ICdoYW5kLXNwZWxsJywgdWlkIH07XG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIC8vIFBsYXllciBib2FyZCBtaW5pb25zIChjbGljaywgc21vb3RoIHBvaW50ZXIgZHJhZy1yZW9yZGVyICYgZHJhZy10by1zZWxsLCBkcm9wIHNwZWxsL21pbmlvbilcbiAgICB0aGlzLnJvb3QucXVlcnlTZWxlY3RvckFsbDxIVE1MRWxlbWVudD4oJ1tkYXRhLWJvYXJkLXVpZF0nKS5mb3JFYWNoKChlbCkgPT4ge1xuICAgICAgY29uc3QgdWlkID0gZWwuZGF0YXNldC5ib2FyZFVpZCE7XG4gICAgICBjb25zdCBpZHggPSBOdW1iZXIoZWwuZGF0YXNldC5ib2FyZEluZGV4ID8/IDApO1xuXG4gICAgICBlbC5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIChlKSA9PiB7XG4gICAgICAgIHRoaXMuc3RhcnRCb2FyZFBvaW50ZXJEcmFnKGUsIGVsLCB1aWQsIGlkeCk7XG4gICAgICB9KTtcblxuICAgICAgZWwuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgICAgICBlLnN0b3BQcm9wYWdhdGlvbigpO1xuICAgICAgICBpZiAodGhpcy5zdXBwcmVzc05leHRCb2FyZENsaWNrKSB7XG4gICAgICAgICAgdGhpcy5zdXBwcmVzc05leHRCb2FyZENsaWNrID0gZmFsc2U7XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG4gICAgICAgIGlmICh0aGlzLmVuZ2luZS5zdGF0ZS5zZWxlY3RlZEhhbmRVaWQpIHtcbiAgICAgICAgICBjb25zdCBpdGVtID0gdGhpcy5lbmdpbmUuc3RhdGUucGxheWVySGFuZC5maW5kKFxuICAgICAgICAgICAgKGgpID0+IGgudWlkID09PSB0aGlzLmVuZ2luZS5zdGF0ZS5zZWxlY3RlZEhhbmRVaWRcbiAgICAgICAgICApO1xuICAgICAgICAgIGlmIChpdGVtPy5raW5kID09PSAnbWluaW9uJykge1xuICAgICAgICAgICAgdGhpcy5lbmdpbmUucGxheUhhbmRNaW5pb24oaXRlbS51aWQsIGlkeCk7XG4gICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICAgIHRoaXMuZW5naW5lLnNlbGVjdEJvYXJkTWluaW9uKHVpZCk7XG4gICAgICB9KTtcblxuICAgICAgZWwuYWRkRXZlbnRMaXN0ZW5lcignZHJhZ292ZXInLCAoZSkgPT4gZS5wcmV2ZW50RGVmYXVsdCgpKTtcbiAgICAgIGVsLmFkZEV2ZW50TGlzdGVuZXIoJ2Ryb3AnLCAoZSkgPT4ge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIGUuc3RvcFByb3BhZ2F0aW9uKCk7XG4gICAgICAgIGlmICghdGhpcy5kcmFnUGF5bG9hZCkgcmV0dXJuO1xuICAgICAgICBjb25zdCBwYXlsb2FkID0gdGhpcy5kcmFnUGF5bG9hZDtcbiAgICAgICAgdGhpcy5kcmFnUGF5bG9hZCA9IG51bGw7XG4gICAgICAgIGlmIChwYXlsb2FkLnNvdXJjZSA9PT0gJ2hhbmQtbWluaW9uJykge1xuICAgICAgICAgIHRoaXMuZW5naW5lLnBsYXlIYW5kTWluaW9uKHBheWxvYWQudWlkLCBpZHgpO1xuICAgICAgICB9IGVsc2UgaWYgKHBheWxvYWQuc291cmNlID09PSAnaGFuZC1zcGVsbCcpIHtcbiAgICAgICAgICB0aGlzLmVuZ2luZS5hcHBseU9wZXJhdG9yU3BlbGwocGF5bG9hZC51aWQsIHVpZCk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgLy8gQm9hcmQgcm93IGRyb3B6b25lXG4gICAgY29uc3QgYm9hcmRab25lID0gdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3I8SFRNTEVsZW1lbnQ+KCdbZGF0YS16b25lPVwicGxheWVyLWJvYXJkXCJdJyk7XG4gICAgaWYgKGJvYXJkWm9uZSkge1xuICAgICAgYm9hcmRab25lLmFkZEV2ZW50TGlzdGVuZXIoJ2RyYWdvdmVyJywgKGUpID0+IGUucHJldmVudERlZmF1bHQoKSk7XG4gICAgICBib2FyZFpvbmUuYWRkRXZlbnRMaXN0ZW5lcignZHJvcCcsIChlKSA9PiB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgaWYgKCF0aGlzLmRyYWdQYXlsb2FkKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHBheWxvYWQgPSB0aGlzLmRyYWdQYXlsb2FkO1xuICAgICAgICB0aGlzLmRyYWdQYXlsb2FkID0gbnVsbDtcbiAgICAgICAgaWYgKHBheWxvYWQuc291cmNlID09PSAnaGFuZC1taW5pb24nKSB7XG4gICAgICAgICAgdGhpcy5lbmdpbmUucGxheUhhbmRNaW5pb24ocGF5bG9hZC51aWQpO1xuICAgICAgICB9IGVsc2UgaWYgKHBheWxvYWQuc291cmNlID09PSAnc2hvcCcpIHtcbiAgICAgICAgICB0aGlzLmVuZ2luZS5idXlGcm9tU2hvcChwYXlsb2FkLnVpZCk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuICAgICAgYm9hcmRab25lLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKGUpID0+IHtcbiAgICAgICAgaWYgKGUudGFyZ2V0ID09PSBib2FyZFpvbmUgJiYgdGhpcy5lbmdpbmUuc3RhdGUuc2VsZWN0ZWRIYW5kVWlkKSB7XG4gICAgICAgICAgY29uc3QgaXRlbSA9IHRoaXMuZW5naW5lLnN0YXRlLnBsYXllckhhbmQuZmluZChcbiAgICAgICAgICAgIChoKSA9PiBoLnVpZCA9PT0gdGhpcy5lbmdpbmUuc3RhdGUuc2VsZWN0ZWRIYW5kVWlkXG4gICAgICAgICAgKTtcbiAgICAgICAgICBpZiAoaXRlbT8ua2luZCA9PT0gJ21pbmlvbicpIHtcbiAgICAgICAgICAgIHRoaXMuZW5naW5lLnBsYXlIYW5kTWluaW9uKGl0ZW0udWlkKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIEhhbmQgZHJvcHpvbmUgKGZvciBkcmFnZ2luZyBzaG9wIGNhcmRzIHRvIGJ1eSlcbiAgICBjb25zdCBoYW5kWm9uZSA9IHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yPEhUTUxFbGVtZW50PignW2RhdGEtem9uZT1cImhhbmRcIl0nKTtcbiAgICBpZiAoaGFuZFpvbmUpIHtcbiAgICAgIGhhbmRab25lLmFkZEV2ZW50TGlzdGVuZXIoJ2RyYWdvdmVyJywgKGUpID0+IGUucHJldmVudERlZmF1bHQoKSk7XG4gICAgICBoYW5kWm9uZS5hZGRFdmVudExpc3RlbmVyKCdkcm9wJywgKGUpID0+IHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICBpZiAodGhpcy5kcmFnUGF5bG9hZD8uc291cmNlID09PSAnc2hvcCcpIHtcbiAgICAgICAgICBjb25zdCB1aWQgPSB0aGlzLmRyYWdQYXlsb2FkLnVpZDtcbiAgICAgICAgICB0aGlzLmRyYWdQYXlsb2FkID0gbnVsbDtcbiAgICAgICAgICB0aGlzLmVuZ2luZS5idXlGcm9tU2hvcCh1aWQpO1xuICAgICAgICB9XG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyBTZWxsIGRyb3B6b25lIChmYWxsYmFjayBmb3IgSFRNTDUgZHJhZylcbiAgICBjb25zdCBzZWxsWm9uZSA9IHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yPEhUTUxFbGVtZW50PignW2RhdGEtem9uZT1cInNlbGwtem9uZVwiXScpO1xuICAgIGlmIChzZWxsWm9uZSkge1xuICAgICAgc2VsbFpvbmUuYWRkRXZlbnRMaXN0ZW5lcignZHJhZ292ZXInLCAoZSkgPT4gZS5wcmV2ZW50RGVmYXVsdCgpKTtcbiAgICAgIHNlbGxab25lLmFkZEV2ZW50TGlzdGVuZXIoJ2Ryb3AnLCAoZSkgPT4ge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIGlmICh0aGlzLmRyYWdQYXlsb2FkPy5zb3VyY2UgPT09ICdib2FyZCcpIHtcbiAgICAgICAgICBjb25zdCB1aWQgPSB0aGlzLmRyYWdQYXlsb2FkLnVpZDtcbiAgICAgICAgICB0aGlzLmRyYWdQYXlsb2FkID0gbnVsbDtcbiAgICAgICAgICB0aGlzLmVuZ2luZS5zZWxsQm9hcmRNaW5pb24odWlkKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gSG92ZXIgaW5zcGVjdG9yIHRvb2x0aXAgKFNob3AsIEhhbmQsIEJvYXJkIFRva2VucywgYW5kIE1lbnRvciBIVUQpXG4gICAgdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEVsZW1lbnQ+KCdbZGF0YS1jYXJkLWlkXSwgW2RhdGEtc3BlbGwtaWRdLCBbZGF0YS1tZW50b3ItaWRdJykuZm9yRWFjaCgoZWwpID0+IHtcbiAgICAgIGVsLmFkZEV2ZW50TGlzdGVuZXIoJ21vdXNlZW50ZXInLCAoKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLmJvYXJkRHJhZz8uYWN0aXZlKSByZXR1cm47XG4gICAgICAgIGlmIChlbC5kYXRhc2V0Lm1lbnRvcklkKSB7XG4gICAgICAgICAgdGhpcy5ob3ZlcmVkQ2FyZCA9IHsgbWVudG9ySWQ6IGVsLmRhdGFzZXQubWVudG9ySWQgYXMgTWVudG9ySWQgfTtcbiAgICAgICAgfSBlbHNlIGlmIChlbC5kYXRhc2V0LnNwZWxsSWQpIHtcbiAgICAgICAgICB0aGlzLmhvdmVyZWRDYXJkID0geyBzcGVsbElkOiBlbC5kYXRhc2V0LnNwZWxsSWQgYXMgT3BlcmF0b3JTcGVsbElkIH07XG4gICAgICAgIH0gZWxzZSBpZiAoZWwuZGF0YXNldC5jYXJkSWQpIHtcbiAgICAgICAgICBjb25zdCBrd3MgPSAoZWwuZGF0YXNldC5rd3MgfHwgJycpXG4gICAgICAgICAgICAuc3BsaXQoJywnKVxuICAgICAgICAgICAgLmZpbHRlcihCb29sZWFuKSBhcyBLZXl3b3JkW107XG4gICAgICAgICAgdGhpcy5ob3ZlcmVkQ2FyZCA9IHtcbiAgICAgICAgICAgIGNhcmRJZDogZWwuZGF0YXNldC5jYXJkSWQsXG4gICAgICAgICAgICBpc0dvbGRlbjogZWwuZGF0YXNldC5pc0dvbGRlbiA9PT0gJzEnLFxuICAgICAgICAgICAga2V5d29yZHM6IGt3cyxcbiAgICAgICAgICB9O1xuICAgICAgICB9XG4gICAgICAgIHRoaXMuaG92ZXJlZEFuY2hvclJlY3QgPSBlbC5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICAgICAgdGhpcy51cGRhdGVUb29sdGlwRG9tKCk7XG4gICAgICB9KTtcbiAgICAgIGVsLmFkZEV2ZW50TGlzdGVuZXIoJ21vdXNlbGVhdmUnLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuaG92ZXJlZENhcmQgPSBudWxsO1xuICAgICAgICB0aGlzLmhvdmVyZWRBbmNob3JSZWN0ID0gbnVsbDtcbiAgICAgICAgdGhpcy51cGRhdGVUb29sdGlwRG9tKCk7XG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIGlmICh0aGlzLmhvdmVyZWRDYXJkICYmIHRoaXMuaG92ZXJlZEFuY2hvclJlY3QpIHtcbiAgICAgIHRoaXMucG9zaXRpb25Ub29sdGlwKCk7XG4gICAgfVxuICB9XG5cbiAgLy8gPT09PT09PT09PT09PT09PT09PT09IFNNT09USCBQT0lOVEVSIERSQUctQU5ELURST1AgRk9SIEJPQVJEID09PT09PT09PT09PT09PT09PT09PVxuXG4gIHByaXZhdGUgc3RhcnRCb2FyZFBvaW50ZXJEcmFnKFxuICAgIGU6IFBvaW50ZXJFdmVudCxcbiAgICBjYXJkRWw6IEhUTUxFbGVtZW50LFxuICAgIHVpZDogc3RyaW5nLFxuICAgIGZyb21JbmRleDogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IHMgPSB0aGlzLmVuZ2luZS5zdGF0ZTtcbiAgICBpZiAocy5waGFzZSAhPT0gJ1NIT1BfUEhBU0UnKSByZXR1cm47XG4gICAgaWYgKGUucG9pbnRlclR5cGUgPT09ICdtb3VzZScgJiYgZS5idXR0b24gIT09IDApIHJldHVybjtcblxuICAgIC8vIERvIG5vdCBzdGFydCBkcmFnIHdoZW4gdGFyZ2V0aW5nIGEgTWVudG9yIFNraWxsIG9yIE9wZXJhdG9yIFNwZWxsXG4gICAgaWYgKHMubWVudG9yVGFyZ2V0aW5nKSByZXR1cm47XG4gICAgaWYgKHMuc2VsZWN0ZWRIYW5kVWlkKSB7XG4gICAgICBjb25zdCBzZWxlY3RlZEl0ZW0gPSBzLnBsYXllckhhbmQuZmluZCgoaCkgPT4gaC51aWQgPT09IHMuc2VsZWN0ZWRIYW5kVWlkKTtcbiAgICAgIGlmIChzZWxlY3RlZEl0ZW0/LmtpbmQgPT09ICdzcGVsbCcpIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCB3cmFwRWwgPSBjYXJkRWwuY2xvc2VzdDxIVE1MRWxlbWVudD4oJy5ib2FyZC1zbG90LXdyYXAnKTtcbiAgICBpZiAoIXdyYXBFbCkgcmV0dXJuO1xuXG4gICAgY29uc3QgcmVjdCA9IGNhcmRFbC5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICB0aGlzLmNsZWFudXBCb2FyZERyYWcoKTtcblxuICAgIHRoaXMuYm9hcmREcmFnID0ge1xuICAgICAgcG9pbnRlcklkOiBlLnBvaW50ZXJJZCxcbiAgICAgIHVpZCxcbiAgICAgIGZyb21JbmRleCxcbiAgICAgIHN0YXJ0WDogZS5jbGllbnRYLFxuICAgICAgc3RhcnRZOiBlLmNsaWVudFksXG4gICAgICBvZmZzZXRYOiBlLmNsaWVudFggLSByZWN0LmxlZnQsXG4gICAgICBvZmZzZXRZOiBlLmNsaWVudFkgLSByZWN0LnRvcCxcbiAgICAgIGxhc3RYOiBlLmNsaWVudFgsXG4gICAgICBhY3RpdmU6IGZhbHNlLFxuICAgICAgc291cmNlV3JhcEVsOiB3cmFwRWwsXG4gICAgICBzb3VyY2VDYXJkRWw6IGNhcmRFbCxcbiAgICAgIGdob3N0RWw6IG51bGwsXG4gICAgICBpbmRpY2F0b3JFbDogbnVsbCxcbiAgICAgIHNsb3RNZXRyaWNzOiBbXSxcbiAgICAgIHRhcmdldEluZGV4OiBmcm9tSW5kZXgsXG4gICAgICBvdmVyU2VsbFpvbmU6IGZhbHNlLFxuICAgIH07XG5cbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcm1vdmUnLCB0aGlzLmJvdW5kUG9pbnRlck1vdmUsIHsgcGFzc2l2ZTogZmFsc2UgfSk7XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJ1cCcsIHRoaXMuYm91bmRQb2ludGVyVXApO1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyY2FuY2VsJywgdGhpcy5ib3VuZFBvaW50ZXJVcCk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZUJvYXJkUG9pbnRlck1vdmUoZTogUG9pbnRlckV2ZW50KTogdm9pZCB7XG4gICAgY29uc3QgZHJhZyA9IHRoaXMuYm9hcmREcmFnO1xuICAgIGlmICghZHJhZyB8fCBlLnBvaW50ZXJJZCAhPT0gZHJhZy5wb2ludGVySWQpIHJldHVybjtcblxuICAgIGNvbnN0IGRpc3QgPSBNYXRoLmh5cG90KGUuY2xpZW50WCAtIGRyYWcuc3RhcnRYLCBlLmNsaWVudFkgLSBkcmFnLnN0YXJ0WSk7XG4gICAgaWYgKCFkcmFnLmFjdGl2ZSkge1xuICAgICAgaWYgKGRpc3QgPCA3KSByZXR1cm47XG5cbiAgICAgIC8vIFByb21vdGUgdG8gYWN0aXZlIGRyYWdcbiAgICAgIGRyYWcuYWN0aXZlID0gdHJ1ZTtcbiAgICAgIHRoaXMuc3VwcHJlc3NOZXh0Qm9hcmRDbGljayA9IHRydWU7XG4gICAgICB0aGlzLmhvdmVyZWRDYXJkID0gbnVsbDtcbiAgICAgIHRoaXMuaG92ZXJlZEFuY2hvclJlY3QgPSBudWxsO1xuICAgICAgdGhpcy51cGRhdGVUb29sdGlwRG9tKCk7XG5cbiAgICAgIGNvbnN0IGNhcmRSZWN0ID0gZHJhZy5zb3VyY2VDYXJkRWwuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgICBjb25zdCBnaG9zdCA9IGRyYWcuc291cmNlQ2FyZEVsLmNsb25lTm9kZSh0cnVlKSBhcyBIVE1MRWxlbWVudDtcbiAgICAgIGdob3N0LmNsYXNzTGlzdC5yZW1vdmUoJ3NlbGVjdGVkJyk7XG4gICAgICBnaG9zdC5jbGFzc0xpc3QuYWRkKCdib2FyZC1kcmFnLWdob3N0Jyk7XG4gICAgICBnaG9zdC5zdHlsZS53aWR0aCA9IGAke2NhcmRSZWN0LndpZHRofXB4YDtcbiAgICAgIGdob3N0LnN0eWxlLmhlaWdodCA9IGAke2NhcmRSZWN0LmhlaWdodH1weGA7XG4gICAgICBkb2N1bWVudC5ib2R5LmFwcGVuZENoaWxkKGdob3N0KTtcbiAgICAgIGRyYWcuZ2hvc3RFbCA9IGdob3N0O1xuXG4gICAgICBkcmFnLnNvdXJjZVdyYXBFbC5jbGFzc0xpc3QuYWRkKCdpcy1kcmFnLXNvdXJjZScpO1xuXG4gICAgICBjb25zdCBib2FyZFpvbmUgPSB0aGlzLnJvb3QucXVlcnlTZWxlY3RvcjxIVE1MRWxlbWVudD4oJ1tkYXRhLXpvbmU9XCJwbGF5ZXItYm9hcmRcIl0nKTtcbiAgICAgIGlmIChib2FyZFpvbmUpIHtcbiAgICAgICAgYm9hcmRab25lLmNsYXNzTGlzdC5hZGQoJ2lzLXJlb3JkZXJpbmcnKTtcblxuICAgICAgICAvLyBDYWNoZSB1bnNoaWZ0ZWQgc2xvdCBib3VuZHMgZm9yIGppdHRlci1mcmVlIGluc2VydGlvbiBoaXQtdGVzdGluZ1xuICAgICAgICBjb25zdCB3cmFwcyA9IEFycmF5LmZyb20oYm9hcmRab25lLnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEVsZW1lbnQ+KCcuYm9hcmQtc2xvdC13cmFwJykpO1xuICAgICAgICBkcmFnLnNsb3RNZXRyaWNzID0gd3JhcHNcbiAgICAgICAgICAuZmlsdGVyKCh3KSA9PiBOdW1iZXIody5kYXRhc2V0LmJvYXJkSW5kZXggPz8gLTEpICE9PSBkcmFnLmZyb21JbmRleClcbiAgICAgICAgICAubWFwKCh3KSA9PiB7XG4gICAgICAgICAgICBjb25zdCByID0gdy5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICAgICAgICAgIHJldHVybiB7XG4gICAgICAgICAgICAgIHdyYXBFbDogdyxcbiAgICAgICAgICAgICAgbGVmdDogci5sZWZ0LFxuICAgICAgICAgICAgICByaWdodDogci5yaWdodCxcbiAgICAgICAgICAgICAgY2VudGVyWDogci5sZWZ0ICsgci53aWR0aCAvIDIsXG4gICAgICAgICAgICB9O1xuICAgICAgICAgIH0pO1xuXG4gICAgICAgIGNvbnN0IGluZGljYXRvciA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgICBpbmRpY2F0b3IuY2xhc3NOYW1lID0gJ2JvYXJkLWRyb3AtaW5kaWNhdG9yJztcbiAgICAgICAgaW5kaWNhdG9yLnN0eWxlLmRpc3BsYXkgPSAnbm9uZSc7XG4gICAgICAgIGJvYXJkWm9uZS5hcHBlbmRDaGlsZChpbmRpY2F0b3IpO1xuICAgICAgICBkcmFnLmluZGljYXRvckVsID0gaW5kaWNhdG9yO1xuICAgICAgfVxuXG4gICAgICBjb25zdCBzZWxsWm9uZSA9IHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yPEhUTUxFbGVtZW50PignW2RhdGEtem9uZT1cInNlbGwtem9uZVwiXScpO1xuICAgICAgc2VsbFpvbmU/LmNsYXNzTGlzdC5hZGQoJ2RyYWctc2VsbC1yZWFkeScpO1xuICAgIH1cblxuICAgIGlmIChlLmNhbmNlbGFibGUpIGUucHJldmVudERlZmF1bHQoKTtcblxuICAgIC8vIE1vdmUgbGlmdGVkIGdob3N0IHdpdGggc3VidGxlIHZlbG9jaXR5IHRpbHRcbiAgICBpZiAoZHJhZy5naG9zdEVsKSB7XG4gICAgICBjb25zdCB2eCA9IE1hdGgubWF4KC0xMiwgTWF0aC5taW4oMTIsIChlLmNsaWVudFggLSBkcmFnLmxhc3RYKSAqIDAuNykpO1xuICAgICAgZHJhZy5sYXN0WCA9IGUuY2xpZW50WDtcbiAgICAgIGNvbnN0IGd4ID0gZS5jbGllbnRYIC0gZHJhZy5vZmZzZXRYO1xuICAgICAgY29uc3QgZ3kgPSBlLmNsaWVudFkgLSBkcmFnLm9mZnNldFk7XG4gICAgICBkcmFnLmdob3N0RWwuc3R5bGUudHJhbnNmb3JtID0gYHRyYW5zbGF0ZTNkKCR7Z3gudG9GaXhlZCgxKX1weCwgJHtneS50b0ZpeGVkKDEpfXB4LCAwKSBzY2FsZSgxLjA4KSByb3RhdGUoJHt2eC50b0ZpeGVkKDEpfWRlZylgO1xuICAgIH1cblxuICAgIC8vIENoZWNrIFNlbGwgWm9uZSBoaXRcbiAgICBjb25zdCBzZWxsWm9uZSA9IHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yPEhUTUxFbGVtZW50PignW2RhdGEtem9uZT1cInNlbGwtem9uZVwiXScpO1xuICAgIGxldCBpc092ZXJTZWxsID0gZmFsc2U7XG4gICAgaWYgKHNlbGxab25lKSB7XG4gICAgICBjb25zdCBzciA9IHNlbGxab25lLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgICAgY29uc3QgcGFkID0gODtcbiAgICAgIGlzT3ZlclNlbGwgPVxuICAgICAgICBlLmNsaWVudFggPj0gc3IubGVmdCAtIHBhZCAmJlxuICAgICAgICBlLmNsaWVudFggPD0gc3IucmlnaHQgKyBwYWQgJiZcbiAgICAgICAgZS5jbGllbnRZID49IHNyLnRvcCAtIHBhZCAmJlxuICAgICAgICBlLmNsaWVudFkgPD0gc3IuYm90dG9tICsgcGFkO1xuICAgICAgc2VsbFpvbmUuY2xhc3NMaXN0LnRvZ2dsZSgnZHJhZy1ob3ZlcicsIGlzT3ZlclNlbGwpO1xuICAgIH1cblxuICAgIGRyYWcub3ZlclNlbGxab25lID0gaXNPdmVyU2VsbDtcbiAgICBkcmFnLmdob3N0RWw/LmNsYXNzTGlzdC50b2dnbGUoJ292ZXItc2VsbCcsIGlzT3ZlclNlbGwpO1xuXG4gICAgaWYgKGlzT3ZlclNlbGwpIHtcbiAgICAgIGlmIChkcmFnLmluZGljYXRvckVsKSBkcmFnLmluZGljYXRvckVsLnN0eWxlLmRpc3BsYXkgPSAnbm9uZSc7XG4gICAgICBmb3IgKGNvbnN0IG0gb2YgZHJhZy5zbG90TWV0cmljcykge1xuICAgICAgICBtLndyYXBFbC5jbGFzc0xpc3QucmVtb3ZlKCdzaGlmdC1sZWZ0JywgJ3NoaWZ0LXJpZ2h0Jyk7XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gQ29tcHV0ZSB0YXJnZXQgaW5zZXJ0aW9uIGluZGV4IGFtb25nIHJlbWFpbmluZyBib2FyZCBzbG90c1xuICAgIGNvbnN0IGJvYXJkWm9uZSA9IHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yPEhUTUxFbGVtZW50PignW2RhdGEtem9uZT1cInBsYXllci1ib2FyZFwiXScpO1xuICAgIGlmICghYm9hcmRab25lIHx8IGRyYWcuc2xvdE1ldHJpY3MubGVuZ3RoID09PSAwKSB7XG4gICAgICBkcmFnLnRhcmdldEluZGV4ID0gMDtcbiAgICAgIGlmIChkcmFnLmluZGljYXRvckVsKSBkcmFnLmluZGljYXRvckVsLnN0eWxlLmRpc3BsYXkgPSAnbm9uZSc7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgbGV0IGluc2VydFBvcyA9IGRyYWcuc2xvdE1ldHJpY3MubGVuZ3RoO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgZHJhZy5zbG90TWV0cmljcy5sZW5ndGg7IGkrKykge1xuICAgICAgaWYgKGUuY2xpZW50WCA8IGRyYWcuc2xvdE1ldHJpY3NbaV0uY2VudGVyWCkge1xuICAgICAgICBpbnNlcnRQb3MgPSBpO1xuICAgICAgICBicmVhaztcbiAgICAgIH1cbiAgICB9XG4gICAgZHJhZy50YXJnZXRJbmRleCA9IGluc2VydFBvcztcblxuICAgIC8vIFBvc2l0aW9uIHRoZSBnb2xkZW4gaW5zZXJ0aW9uIGluZGljYXRvciBiYXJcbiAgICBpZiAoZHJhZy5pbmRpY2F0b3JFbCkge1xuICAgICAgY29uc3QgYm9hcmRSZWN0ID0gYm9hcmRab25lLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgICAgbGV0IGluZGljYXRvclggPSAwO1xuICAgICAgaWYgKGluc2VydFBvcyA9PT0gMCkge1xuICAgICAgICBpbmRpY2F0b3JYID0gZHJhZy5zbG90TWV0cmljc1swXS5sZWZ0IC0gYm9hcmRSZWN0LmxlZnQgLSA4O1xuICAgICAgfSBlbHNlIGlmIChpbnNlcnRQb3MgPT09IGRyYWcuc2xvdE1ldHJpY3MubGVuZ3RoKSB7XG4gICAgICAgIGluZGljYXRvclggPSBkcmFnLnNsb3RNZXRyaWNzW2RyYWcuc2xvdE1ldHJpY3MubGVuZ3RoIC0gMV0ucmlnaHQgLSBib2FyZFJlY3QubGVmdCArIDg7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBpbmRpY2F0b3JYID1cbiAgICAgICAgICAoZHJhZy5zbG90TWV0cmljc1tpbnNlcnRQb3MgLSAxXS5yaWdodCArIGRyYWcuc2xvdE1ldHJpY3NbaW5zZXJ0UG9zXS5sZWZ0KSAvIDIgLVxuICAgICAgICAgIGJvYXJkUmVjdC5sZWZ0O1xuICAgICAgfVxuICAgICAgY29uc3QgY2xhbXBlZFggPSBNYXRoLm1heCg2LCBNYXRoLm1pbihib2FyZFJlY3Qud2lkdGggLSA2LCBpbmRpY2F0b3JYKSk7XG4gICAgICBkcmFnLmluZGljYXRvckVsLnN0eWxlLmxlZnQgPSBgJHtjbGFtcGVkWC50b0ZpeGVkKDEpfXB4YDtcbiAgICAgIGRyYWcuaW5kaWNhdG9yRWwuc3R5bGUuZGlzcGxheSA9ICdibG9jayc7XG4gICAgfVxuXG4gICAgLy8gUGFydCBpbW1lZGlhdGUgbmVpZ2hib3JzIHRvIHZpc3VhbGx5IHdlbGNvbWUgdGhlIGRyb3BwZWQgY2FyZFxuICAgIGZvciAobGV0IGsgPSAwOyBrIDwgZHJhZy5zbG90TWV0cmljcy5sZW5ndGg7IGsrKykge1xuICAgICAgY29uc3Qgd3JhcCA9IGRyYWcuc2xvdE1ldHJpY3Nba10ud3JhcEVsO1xuICAgICAgaWYgKGluc2VydFBvcyAhPT0gZHJhZy5mcm9tSW5kZXgpIHtcbiAgICAgICAgd3JhcC5jbGFzc0xpc3QudG9nZ2xlKCdzaGlmdC1sZWZ0JywgayA9PT0gaW5zZXJ0UG9zIC0gMSk7XG4gICAgICAgIHdyYXAuY2xhc3NMaXN0LnRvZ2dsZSgnc2hpZnQtcmlnaHQnLCBrID09PSBpbnNlcnRQb3MpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgd3JhcC5jbGFzc0xpc3QucmVtb3ZlKCdzaGlmdC1sZWZ0JywgJ3NoaWZ0LXJpZ2h0Jyk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVCb2FyZFBvaW50ZXJVcChlOiBQb2ludGVyRXZlbnQpOiB2b2lkIHtcbiAgICBjb25zdCBkcmFnID0gdGhpcy5ib2FyZERyYWc7XG4gICAgaWYgKCFkcmFnIHx8IGUucG9pbnRlcklkICE9PSBkcmFnLnBvaW50ZXJJZCkgcmV0dXJuO1xuXG4gICAgY29uc3QgeyBhY3RpdmUsIHVpZCwgZnJvbUluZGV4LCB0YXJnZXRJbmRleCwgb3ZlclNlbGxab25lIH0gPSBkcmFnO1xuICAgIHRoaXMuY2xlYW51cEJvYXJkRHJhZygpO1xuXG4gICAgaWYgKGFjdGl2ZSkge1xuICAgICAgd2luZG93LnNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgICB0aGlzLnN1cHByZXNzTmV4dEJvYXJkQ2xpY2sgPSBmYWxzZTtcbiAgICAgIH0sIDApO1xuICAgICAgaWYgKG92ZXJTZWxsWm9uZSkge1xuICAgICAgICB0aGlzLmVuZ2luZS5zZWxsQm9hcmRNaW5pb24odWlkKTtcbiAgICAgIH0gZWxzZSBpZiAodGFyZ2V0SW5kZXggIT09IGZyb21JbmRleCkge1xuICAgICAgICB0aGlzLmVuZ2luZS5yZW9yZGVyQm9hcmQoZnJvbUluZGV4LCB0YXJnZXRJbmRleCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjbGVhbnVwQm9hcmREcmFnKCk6IHZvaWQge1xuICAgIGNvbnN0IGRyYWcgPSB0aGlzLmJvYXJkRHJhZztcbiAgICBpZiAoIWRyYWcpIHJldHVybjtcbiAgICB0aGlzLmJvYXJkRHJhZyA9IG51bGw7XG5cbiAgICB3aW5kb3cucmVtb3ZlRXZlbnRMaXN0ZW5lcigncG9pbnRlcm1vdmUnLCB0aGlzLmJvdW5kUG9pbnRlck1vdmUpO1xuICAgIHdpbmRvdy5yZW1vdmVFdmVudExpc3RlbmVyKCdwb2ludGVydXAnLCB0aGlzLmJvdW5kUG9pbnRlclVwKTtcbiAgICB3aW5kb3cucmVtb3ZlRXZlbnRMaXN0ZW5lcigncG9pbnRlcmNhbmNlbCcsIHRoaXMuYm91bmRQb2ludGVyVXApO1xuXG4gICAgZHJhZy5naG9zdEVsPy5yZW1vdmUoKTtcbiAgICBkcmFnLmluZGljYXRvckVsPy5yZW1vdmUoKTtcbiAgICBkcmFnLnNvdXJjZVdyYXBFbC5jbGFzc0xpc3QucmVtb3ZlKCdpcy1kcmFnLXNvdXJjZScpO1xuICAgIGZvciAoY29uc3QgbSBvZiBkcmFnLnNsb3RNZXRyaWNzKSB7XG4gICAgICBtLndyYXBFbC5jbGFzc0xpc3QucmVtb3ZlKCdzaGlmdC1sZWZ0JywgJ3NoaWZ0LXJpZ2h0Jyk7XG4gICAgfVxuXG4gICAgY29uc3QgYm9hcmRab25lID0gdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3I8SFRNTEVsZW1lbnQ+KCdbZGF0YS16b25lPVwicGxheWVyLWJvYXJkXCJdJyk7XG4gICAgYm9hcmRab25lPy5jbGFzc0xpc3QucmVtb3ZlKCdpcy1yZW9yZGVyaW5nJyk7XG5cbiAgICBjb25zdCBzZWxsWm9uZSA9IHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yPEhUTUxFbGVtZW50PignW2RhdGEtem9uZT1cInNlbGwtem9uZVwiXScpO1xuICAgIHNlbGxab25lPy5jbGFzc0xpc3QucmVtb3ZlKCdkcmFnLXNlbGwtcmVhZHknLCAnZHJhZy1ob3ZlcicpO1xuICB9XG5cbiAgLy8gPT09PT09PT09PT09PT09PT09PT09IE1PQklMRSBMQU5EU0NBUEUgLyBGVUxMU0NSRUVOIFRPR0dMRSA9PT09PT09PT09PT09PT09PT09PT1cblxuICBwcml2YXRlIGFzeW5jIHRvZ2dsZUxhbmRzY2FwZU1vZGUoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChkb2N1bWVudC5mdWxsc2NyZWVuRWxlbWVudCkge1xuICAgICAgICB0cnkge1xuICAgICAgICAgIChzY3JlZW4ub3JpZW50YXRpb24gYXMgeyB1bmxvY2s/OiAoKSA9PiB2b2lkIH0pPy51bmxvY2s/LigpO1xuICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAvLyBJZ25vcmUgdW5sb2NrIGVycm9ycyBvbiB1bnN1cHBvcnRlZCBicm93c2Vyc1xuICAgICAgICB9XG4gICAgICAgIGF3YWl0IGRvY3VtZW50LmV4aXRGdWxsc2NyZWVuKCk7XG4gICAgICAgIHRoaXMubW9iaWxlRHJhd2VyT3BlbiA9IGZhbHNlO1xuICAgICAgICB0aGlzLnJlbmRlcigpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IHJvb3RFbCA9IGRvY3VtZW50LmRvY3VtZW50RWxlbWVudDtcbiAgICAgIGlmICh0eXBlb2Ygcm9vdEVsLnJlcXVlc3RGdWxsc2NyZWVuID09PSAnZnVuY3Rpb24nKSB7XG4gICAgICAgIGF3YWl0IHJvb3RFbC5yZXF1ZXN0RnVsbHNjcmVlbigpO1xuICAgICAgfVxuICAgICAgY29uc3Qgb3JpZW50YXRpb24gPSBzY3JlZW4ub3JpZW50YXRpb24gYXMgeyBsb2NrPzogKG1vZGU6IHN0cmluZykgPT4gUHJvbWlzZTx2b2lkPiB9IHwgdW5kZWZpbmVkO1xuICAgICAgaWYgKG9yaWVudGF0aW9uICYmIHR5cGVvZiBvcmllbnRhdGlvbi5sb2NrID09PSAnZnVuY3Rpb24nKSB7XG4gICAgICAgIGF3YWl0IG9yaWVudGF0aW9uLmxvY2soJ2xhbmRzY2FwZScpO1xuICAgICAgICB0aGlzLm1vYmlsZURyYXdlck9wZW4gPSBmYWxzZTtcbiAgICAgICAgdGhpcy5lbmdpbmUubm90aWZ5VG9hc3QoJ2xhbmRzY2FwZUxvY2tlZCcpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICAvLyBGdWxsc2NyZWVuIHN1Y2NlZWRlZCB3aXRob3V0IG9yaWVudGF0aW9uIGxvY2sgQVBJXG4gICAgICB0aGlzLm1vYmlsZURyYXdlck9wZW4gPSBmYWxzZTtcbiAgICAgIHRoaXMuZW5naW5lLm5vdGlmeVRvYXN0KCdsYW5kc2NhcGVGYWxsYmFjaycpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gR3JhY2VmdWwgZmFsbGJhY2sgb24gaU9TIFNhZmFyaSAvIGVtYmVkZGVkIGlmcmFtZXMgLyBkZXNrdG9wXG4gICAgICB0aGlzLm1vYmlsZURyYXdlck9wZW4gPSBmYWxzZTtcbiAgICAgIHRoaXMuZW5naW5lLm5vdGlmeVRvYXN0KCdsYW5kc2NhcGVGYWxsYmFjaycpO1xuICAgIH1cbiAgfVxuXG4gIC8vID09PT09PT09PT09PT09PT09PT09PSBTTUFSVCBOT04tQkxPQ0tJTkcgVE9PTFRJUCA9PT09PT09PT09PT09PT09PT09PT1cblxuICBwcml2YXRlIHVwZGF0ZVRvb2x0aXBEb20oKTogdm9pZCB7XG4gICAgY29uc3QgZXhpc3RpbmcgPSB0aGlzLnJvb3QucXVlcnlTZWxlY3RvcignLmNhcmQtdG9vbHRpcCcpO1xuICAgIGlmIChleGlzdGluZykgZXhpc3RpbmcucmVtb3ZlKCk7XG4gICAgY29uc3QgaHRtbCA9IHRoaXMucmVuZGVyVG9vbHRpcCgpO1xuICAgIGlmIChodG1sKSB7XG4gICAgICB0aGlzLnJvb3QuaW5zZXJ0QWRqYWNlbnRIVE1MKCdiZWZvcmVlbmQnLCBodG1sKTtcbiAgICAgIHRoaXMucG9zaXRpb25Ub29sdGlwKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBwb3NpdGlvblRvb2x0aXAoKTogdm9pZCB7XG4gICAgY29uc3QgdGlwID0gdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3I8SFRNTEVsZW1lbnQ+KCcuY2FyZC10b29sdGlwJyk7XG4gICAgaWYgKCF0aXApIHJldHVybjtcblxuICAgIGNvbnN0IG1hcmdpbiA9IDEwO1xuICAgIGNvbnN0IGdhcCA9IDEwO1xuICAgIGNvbnN0IHZ3ID0gd2luZG93LmlubmVyV2lkdGg7XG4gICAgY29uc3QgdmggPSB3aW5kb3cuaW5uZXJIZWlnaHQ7XG4gICAgY29uc3QgdGlwVyA9IHRpcC5vZmZzZXRXaWR0aCB8fCAyNjQ7XG4gICAgY29uc3QgdGlwSCA9IHRpcC5vZmZzZXRIZWlnaHQgfHwgMTYwO1xuICAgIGNvbnN0IGFuY2hvciA9IHRoaXMuaG92ZXJlZEFuY2hvclJlY3Q7XG5cbiAgICBpZiAoIWFuY2hvcikge1xuICAgICAgdGlwLnN0eWxlLmxlZnQgPSBgJHttYXJnaW59cHhgO1xuICAgICAgdGlwLnN0eWxlLnRvcCA9IGAke01hdGgubWF4KG1hcmdpbiwgNTgpfXB4YDtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBGb3IgcmlnaHQtc2lkZSBkb2NrIGVsZW1lbnRzIChlLmcuLCBNZW50b3IgSFVEKSwgcGxhY2UgdG9vbHRpcCB0byB0aGUgbGVmdCBzbyBpdCBuZXZlciBjb3ZlcnMgU2VsbCBab25lXG4gICAgbGV0IGxlZnQ6IG51bWJlcjtcbiAgICBsZXQgdG9wOiBudW1iZXI7XG4gICAgaWYgKHRoaXMuaG92ZXJlZENhcmQ/Lm1lbnRvcklkKSB7XG4gICAgICBsZWZ0ID0gYW5jaG9yLmxlZnQgLSB0aXBXIC0gZ2FwO1xuICAgICAgdG9wID0gYW5jaG9yLnRvcCArIGFuY2hvci5oZWlnaHQgLyAyIC0gdGlwSCAvIDI7XG4gICAgICBpZiAobGVmdCA8IG1hcmdpbikge1xuICAgICAgICBsZWZ0ID0gdncgLSB0aXBXIC0gbWFyZ2luO1xuICAgICAgICB0b3AgPSBhbmNob3IudG9wIC0gdGlwSCAtIGdhcDtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgLy8gQ2VudGVyIGhvcml6b250YWxseSBvdmVyIHRoZSBob3ZlcmVkIGNhcmQsIHByZWZlciBBQk9WRSB0aGUgY2FyZFxuICAgICAgbGVmdCA9IGFuY2hvci5sZWZ0ICsgYW5jaG9yLndpZHRoIC8gMiAtIHRpcFcgLyAyO1xuICAgICAgdG9wID0gYW5jaG9yLnRvcCAtIHRpcEggLSBnYXA7XG4gICAgICAvLyBJZiBub3QgZW5vdWdoIHNwYWNlIGFib3ZlIChlLmcuIHRvcCBzaG9wIHJvdyksIHBsYWNlIGNsZWFubHkgYmVsb3cgdGhlIGNhcmRcbiAgICAgIGlmICh0b3AgPCBtYXJnaW4gKyA0NCkge1xuICAgICAgICB0b3AgPSBhbmNob3IuYm90dG9tICsgZ2FwO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIENsYW1wIGNsZWFubHkgd2l0aGluIHZpZXdwb3J0IGJvdW5kc1xuICAgIGxlZnQgPSBNYXRoLm1heChtYXJnaW4sIE1hdGgubWluKHZ3IC0gdGlwVyAtIG1hcmdpbiwgbGVmdCkpO1xuICAgIHRvcCA9IE1hdGgubWF4KG1hcmdpbiwgTWF0aC5taW4odmggLSB0aXBIIC0gbWFyZ2luLCB0b3ApKTtcblxuICAgIC8vIEd1YXJkIGFnYWluc3Qgb3ZlcmxhcHBpbmcgdGhlIFNlbGwgWm9uZSBhdCBib3R0b20tcmlnaHRcbiAgICBjb25zdCBzZWxsWm9uZSA9IHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yPEhUTUxFbGVtZW50PignW2RhdGEtem9uZT1cInNlbGwtem9uZVwiXScpO1xuICAgIGlmIChzZWxsWm9uZSkge1xuICAgICAgY29uc3Qgc3IgPSBzZWxsWm9uZS5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICAgIGNvbnN0IG92ZXJsYXBzU2VsbCA9XG4gICAgICAgIGxlZnQgPCBzci5yaWdodCArIDQgJiZcbiAgICAgICAgbGVmdCArIHRpcFcgPiBzci5sZWZ0IC0gNCAmJlxuICAgICAgICB0b3AgPCBzci5ib3R0b20gKyA0ICYmXG4gICAgICAgIHRvcCArIHRpcEggPiBzci50b3AgLSA0O1xuICAgICAgaWYgKG92ZXJsYXBzU2VsbCkge1xuICAgICAgICAvLyBTaGlmdCBsZWZ0IG9mIHRoZSBzZWxsIHpvbmUgaWYgcG9zc2libGUsIG90aGVyd2lzZSBhYm92ZSBpdFxuICAgICAgICBpZiAoc3IubGVmdCAtIHRpcFcgLSBnYXAgPj0gbWFyZ2luKSB7XG4gICAgICAgICAgbGVmdCA9IHNyLmxlZnQgLSB0aXBXIC0gZ2FwO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHRvcCA9IE1hdGgubWF4KG1hcmdpbiwgc3IudG9wIC0gdGlwSCAtIGdhcCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aXAuc3R5bGUubGVmdCA9IGAke01hdGgucm91bmQobGVmdCl9cHhgO1xuICAgIHRpcC5zdHlsZS50b3AgPSBgJHtNYXRoLnJvdW5kKHRvcCl9cHhgO1xuICB9XG5cbiAgcHJpdmF0ZSBlc2NhcGVIdG1sKHN0cjogc3RyaW5nKTogc3RyaW5nIHtcbiAgICByZXR1cm4gc3RyXG4gICAgICAucmVwbGFjZSgvJi9nLCAnJmFtcDsnKVxuICAgICAgLnJlcGxhY2UoLzwvZywgJyZsdDsnKVxuICAgICAgLnJlcGxhY2UoLz4vZywgJyZndDsnKVxuICAgICAgLnJlcGxhY2UoL1wiL2csICcmcXVvdDsnKTtcbiAgfVxufVxuIiwgImltcG9ydCB7IEdhbWVFbmdpbmUgfSBmcm9tICcuL2VuZ2luZS9nYW1lRW5naW5lJztcbmltcG9ydCB7XG4gIGxvYWRDYXJlZXJTdGF0c0FzeW5jLFxuICBsb2FkU2V0dGluZyxcbiAgcmVnaXN0ZXJDYXJlZXJTdGF0c0F1dG9TYXZlLFxufSBmcm9tICcuL3BsYXRmb3JtJztcbmltcG9ydCB7IEdhbWVSZW5kZXJlciB9IGZyb20gJy4vdWkvcmVuZGVyZXInO1xuaW1wb3J0IHR5cGUgeyBHYW1lSGFuZGxlLCBMYW5nIH0gZnJvbSAnLi90eXBlcyc7XG5cbmZ1bmN0aW9uIGJvb3RzdHJhcCgpOiB2b2lkIHtcbiAgY29uc3Qgcm9vdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdhcHAnKTtcbiAgaWYgKCFyb290KSByZXR1cm47XG5cbiAgY29uc3QgZW5naW5lID0gbmV3IEdhbWVFbmdpbmUoJ3poJyk7XG4gIG5ldyBHYW1lUmVuZGVyZXIocm9vdCwgZW5naW5lKTtcblxuICAvLyBIeWRyYXRlIHNhdmVkIHNldHRpbmdzICYgY2FyZWVyIHN0YXRzIGFzeW5jaHJvbm91c2x5IHdpdGhvdXQgYmxvY2tpbmcgaW5pdGlhbCBib290XG4gIGxvYWRTZXR0aW5nKCd0b3RfbGFuZycpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgaWYgKHNhdmVkID09PSAnZW4nIHx8IHNhdmVkID09PSAnemgnKSB7XG4gICAgICBlbmdpbmUuc2V0TGFuZ3VhZ2Uoc2F2ZWQgYXMgTGFuZyk7XG4gICAgfVxuICB9KTtcbiAgbG9hZFNldHRpbmcoJ3RvdF9tdXNpYycpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgaWYgKHNhdmVkID09PSAnMCcpIGVuZ2luZS5zZXRNdXNpY0VuYWJsZWQoZmFsc2UpO1xuICAgIGVsc2UgaWYgKHNhdmVkID09PSAnMScpIGVuZ2luZS5zZXRNdXNpY0VuYWJsZWQodHJ1ZSk7XG4gIH0pO1xuICBsb2FkU2V0dGluZygndG90X3ZvaWNlJykudGhlbigoc2F2ZWQpID0+IHtcbiAgICBpZiAoc2F2ZWQgPT09ICcwJykgZW5naW5lLnNldFZvaWNlRW5hYmxlZChmYWxzZSk7XG4gICAgZWxzZSBpZiAoc2F2ZWQgPT09ICcxJykgZW5naW5lLnNldFZvaWNlRW5hYmxlZCh0cnVlKTtcbiAgfSk7XG4gIGxvYWRTZXR0aW5nKCd0b3RfYmdfbW9kZScpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgaWYgKHNhdmVkID09PSAnYmVpZ2UnIHx8IHNhdmVkID09PSAnZGFyaycpIHtcbiAgICAgIGVuZ2luZS5zZXRCZ01vZGUoc2F2ZWQpO1xuICAgIH1cbiAgfSk7XG4gIGxvYWRDYXJlZXJTdGF0c0FzeW5jKCkudGhlbigobG9hZGVkKSA9PiB7XG4gICAgaWYgKGxvYWRlZCkge1xuICAgICAgZW5naW5lLmh5ZHJhdGVDYXJlZXJTdGF0cyhsb2FkZWQpO1xuICAgIH1cbiAgfSk7XG4gIHJlZ2lzdGVyQ2FyZWVyU3RhdHNBdXRvU2F2ZSgoKSA9PiBlbmdpbmUuY2FyZWVyU3RhdHMpO1xuXG4gIC8vIE1haW4gYW5pbWF0aW9uIGxvb3AgZm9yIGRldGVybWluaXN0aWMgY29tYmF0IHN0ZXBwaW5nICYgaWRsZSBiYW50ZXJcbiAgbGV0IGxhc3RUaW1lID0gcGVyZm9ybWFuY2Uubm93KCk7XG4gIGNvbnN0IGxvb3AgPSAobm93OiBudW1iZXIpID0+IHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKDAuMSwgTWF0aC5tYXgoMCwgKG5vdyAtIGxhc3RUaW1lKSAvIDEwMDApKTtcbiAgICBsYXN0VGltZSA9IG5vdztcbiAgICBlbmdpbmUudGljayhkdCk7XG4gICAgcmVxdWVzdEFuaW1hdGlvbkZyYW1lKGxvb3ApO1xuICB9O1xuICByZXF1ZXN0QW5pbWF0aW9uRnJhbWUobG9vcCk7XG5cbiAgLy8gS2V5Ym9hcmQgc2hvcnRjdXRzIGZvciBzbmFwcHkgZGVza3RvcCBwbGF5XG4gIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGUpID0+IHtcbiAgICBpZiAoIWVuZ2luZS5zdGF0ZS5zdGFydGVkIHx8IGVuZ2luZS5zdGF0ZS5waGFzZSAhPT0gJ1NIT1BfUEhBU0UnKSByZXR1cm47XG4gICAgaWYgKGUua2V5ID09PSAncicgfHwgZS5rZXkgPT09ICdSJykge1xuICAgICAgZW5naW5lLnJlcm9sbFNob3AoKTtcbiAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnZicgfHwgZS5rZXkgPT09ICdGJykge1xuICAgICAgZW5naW5lLnRvZ2dsZUZyZWV6ZVNob3AoKTtcbiAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAndScgfHwgZS5rZXkgPT09ICdVJykge1xuICAgICAgZW5naW5lLnVwZ3JhZGVUaWVyKCk7XG4gICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJyAnIHx8IGUua2V5ID09PSAnRW50ZXInKSB7XG4gICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICBlbmdpbmUuc3RhcnRDb21iYXQoKTtcbiAgICB9XG4gIH0pO1xuXG4gIC8vIEV4cG9zZSB0eXBlZCB3aW5kb3cuZ2FtZSBoYW5kbGUgZm9yIGRldGVybWluaXN0aWMgdGVzdGluZyAmIGluc3BlY3Rpb25cbiAgY29uc3QgaGFuZGxlOiBHYW1lSGFuZGxlID0ge1xuICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgIGNvbnN0IHMgPSBlbmdpbmUuc3RhdGU7XG4gICAgICBjb25zdCBzY3JlZW46ICd0aXRsZScgfCAncGxheWluZycgfCAnZ2FtZW92ZXInID0gIXMuc3RhcnRlZFxuICAgICAgICA/ICd0aXRsZSdcbiAgICAgICAgOiBzLnBoYXNlID09PSAnR0FNRV9PVkVSJ1xuICAgICAgICAgID8gJ2dhbWVvdmVyJ1xuICAgICAgICAgIDogJ3BsYXlpbmcnO1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgc2NyZWVuLFxuICAgICAgICBzY29yZTogcy5iYXR0bGVzV29uICogMTAwICsgcy50cmlwbGVzTWVyZ2VkICogMTUwICsgcy5yb3VuZCAqIDI1LFxuICAgICAgICBsaXZlczogcy5wbGF5ZXJIcCxcbiAgICAgICAgcGhhc2U6IHMucGhhc2UsXG4gICAgICAgIHJvdW5kOiBzLnJvdW5kLFxuICAgICAgICBwbGF5ZXJIcDogcy5wbGF5ZXJIcCxcbiAgICAgICAgYWlIcDogcy5haUhwLFxuICAgICAgICBjb21wdXRlOiBzLmNvbXB1dGUsXG4gICAgICAgIHBsYXllclRpZXI6IHMucGxheWVyVGllcixcbiAgICAgICAgYm9hcmRDb3VudDogcy5wbGF5ZXJCb2FyZC5sZW5ndGgsXG4gICAgICAgIGhhbmRDb3VudDogcy5wbGF5ZXJIYW5kLmxlbmd0aCxcbiAgICAgICAgbGFuZzogcy5sYW5nLFxuICAgICAgICB0YWJsZVRoZW1lOiBzLnRhYmxlVGhlbWUsXG4gICAgICAgIGJnTW9kZTogcy5iZ01vZGUsXG4gICAgICAgIGNvbWJhdFNwZWVkOiBzLmNvbWJhdFNwZWVkLFxuICAgICAgICBtdXNpY0VuYWJsZWQ6IHMubXVzaWNFbmFibGVkLFxuICAgICAgICB2b2ljZUVuYWJsZWQ6IHMudm9pY2VFbmFibGVkLFxuICAgICAgICBtZW50b3I6IHMuc2VsZWN0ZWRNZW50b3IsXG4gICAgICAgIG1lbnRvclNraWxsVXNlZDogcy5tZW50b3JTa2lsbFVzZWQsXG4gICAgICAgIGhpc3RvcnlSb3VuZHM6IHMucm91bmRIaXN0b3J5Lmxlbmd0aCxcbiAgICAgICAgY2FyZWVyU3RhdHM6IGVuZ2luZS5jYXJlZXJTdGF0cyxcbiAgICAgICAgcGxheWVyOiB7XG4gICAgICAgICAgaHA6IHMucGxheWVySHAsXG4gICAgICAgICAgdGllcjogcy5wbGF5ZXJUaWVyLFxuICAgICAgICAgIGNvbXB1dGU6IHMuY29tcHV0ZSxcbiAgICAgICAgICBib2FyZDogcy5wbGF5ZXJCb2FyZC5sZW5ndGgsXG4gICAgICAgICAgaGFuZDogcy5wbGF5ZXJIYW5kLmxlbmd0aCxcbiAgICAgICAgfSxcbiAgICAgIH07XG4gICAgfSxcbiAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICBjb25zdCBzdGVwID0gMSAvIDYwO1xuICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHNlY29uZHMgLyBzdGVwKSk7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgZW5naW5lLnRpY2soc3RlcCk7XG4gICAgICB9XG4gICAgfSxcbiAgICBwYXVzZSgpIHtcbiAgICAgIGVuZ2luZS5zZXRQYXVzZWQodHJ1ZSk7XG4gICAgfSxcbiAgICByZXN1bWUoKSB7XG4gICAgICBlbmdpbmUuc2V0UGF1c2VkKGZhbHNlKTtcbiAgICB9LFxuICAgIGdldEZ1bGxTdGF0ZSgpIHtcbiAgICAgIHJldHVybiBlbmdpbmUuc3RhdGU7XG4gICAgfSxcbiAgICBnZXRDYXJlZXJTdGF0cygpIHtcbiAgICAgIHJldHVybiBlbmdpbmUuY2FyZWVyU3RhdHM7XG4gICAgfSxcbiAgfTtcblxuICB3aW5kb3cuZ2FtZSA9IGhhbmRsZTtcbn1cblxuaWYgKGRvY3VtZW50LnJlYWR5U3RhdGUgPT09ICdsb2FkaW5nJykge1xuICBkb2N1bWVudC5hZGRFdmVudExpc3RlbmVyKCdET01Db250ZW50TG9hZGVkJywgYm9vdHN0cmFwKTtcbn0gZWxzZSB7XG4gIGJvb3RzdHJhcCgpO1xufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7QUFFTyxNQUFNLGNBQXFGO0FBQUEsSUFDaEcsR0FBRyxFQUFFLFdBQVcsR0FBRyxpQkFBaUIsRUFBRTtBQUFBLElBQ3RDLEdBQUcsRUFBRSxXQUFXLEdBQUcsaUJBQWlCLEVBQUU7QUFBQSxJQUN0QyxHQUFHLEVBQUUsV0FBVyxHQUFHLGlCQUFpQixFQUFFO0FBQUEsSUFDdEMsR0FBRyxFQUFFLFdBQVcsR0FBRyxpQkFBaUIsRUFBRTtBQUFBLEVBQ3hDO0FBTU8sTUFBTSxZQUE4QjtBQUFBLElBQ3pDO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixRQUFRO0FBQUEsTUFDUixTQUFTO0FBQUEsTUFDVCxPQUFPO0FBQUEsTUFDUCxNQUFNO0FBQUEsTUFDTixLQUFLO0FBQUEsTUFDTCxJQUFJO0FBQUEsTUFDSixVQUFVLENBQUMsYUFBYSxVQUFVO0FBQUEsTUFDbEMsU0FBUztBQUFBLE1BQ1QsV0FBVztBQUFBLE1BQ1gsZUFBZTtBQUFBLE1BQ2YsaUJBQWlCO0FBQUEsTUFDakIsVUFBVTtBQUFBLElBQ1o7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixRQUFRO0FBQUEsTUFDUixTQUFTO0FBQUEsTUFDVCxPQUFPO0FBQUEsTUFDUCxNQUFNO0FBQUEsTUFDTixLQUFLO0FBQUEsTUFDTCxJQUFJO0FBQUEsTUFDSixVQUFVLENBQUMsYUFBYTtBQUFBLE1BQ3hCLFNBQVM7QUFBQSxNQUNULFdBQVc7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O0FBQUEsUUFDQTtBQUFBLE1BQ0Y7QUFBQSxNQUNBLElBQUk7QUFBQSxRQUNGO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLElBQ0EsUUFBUTtBQUFBLE1BQ04sSUFBSTtBQUFBLFFBQ0Y7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLE1BQ0Y7QUFBQSxNQUNBLElBQUk7QUFBQSxRQUNGO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLElBQ0EsUUFBUTtBQUFBLE1BQ04sSUFBSTtBQUFBLFFBQ0Y7QUFBQSxRQUNBO0FBQUEsTUFDRjtBQUFBLE1BQ0EsSUFBSTtBQUFBLFFBQ0Y7QUFBQSxRQUNBO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxJQUNBLFNBQVM7QUFBQSxNQUNQLElBQUk7QUFBQSxRQUNGO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxNQUNGO0FBQUEsTUFDQSxJQUFJO0FBQUEsUUFDRjtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxJQUNBLFFBQVE7QUFBQSxNQUNOLElBQUk7QUFBQSxRQUNGO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxNQUNGO0FBQUEsTUFDQSxJQUFJO0FBQUEsUUFDRjtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxJQUNBLE9BQU87QUFBQSxNQUNMLElBQUk7QUFBQSxRQUNGO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxNQUNGO0FBQUEsTUFDQSxJQUFJO0FBQUEsUUFDRjtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxJQUNBLGFBQWE7QUFBQSxNQUNYLElBQUk7QUFBQSxRQUNGO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxNQUNGO0FBQUEsTUFDQSxJQUFJO0FBQUEsUUFDRjtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxJQUNBLFdBQVc7QUFBQSxNQUNULElBQUk7QUFBQSxRQUNGO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxNQUNGO0FBQUEsTUFDQSxJQUFJO0FBQUEsUUFDRjtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxJQUNBLFlBQVk7QUFBQSxNQUNWLElBQUk7QUFBQSxRQUNGO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxNQUNGO0FBQUEsTUFDQSxJQUFJO0FBQUEsUUFDRjtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxJQUNBLFdBQVc7QUFBQSxNQUNULElBQUk7QUFBQSxRQUNGO0FBQUEsUUFDQTtBQUFBLE1BQ0Y7QUFBQSxNQUNBLElBQUk7QUFBQSxRQUNGO0FBQUEsUUFDQTtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsSUFDQSxNQUFNO0FBQUEsTUFDSixJQUFJO0FBQUEsUUFDRjtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsTUFDRjtBQUFBLE1BQ0EsSUFBSTtBQUFBLFFBQ0Y7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsSUFDQSxPQUFPO0FBQUEsTUFDTCxJQUFJO0FBQUEsUUFDRjtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLE1BQ0Y7QUFBQSxNQUNBLElBQUk7QUFBQSxRQUNGO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxJQUNBLFNBQVM7QUFBQSxNQUNQLElBQUk7QUFBQSxRQUNGO0FBQUEsUUFDQTtBQUFBLE1BQ0Y7QUFBQSxNQUNBLElBQUk7QUFBQSxRQUNGO0FBQUEsUUFDQTtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsSUFDQSxRQUFRO0FBQUEsTUFDTixJQUFJO0FBQUEsUUFDRjtBQUFBLFFBQ0E7QUFBQSxNQUNGO0FBQUEsTUFDQSxJQUFJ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QUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBdUJWO0FBQUEsTUFFRixLQUFLO0FBRUgsa0JBQVU7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQW9CVjtBQUFBLE1BRUYsS0FBSztBQUVILGtCQUFVO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUF1QlY7QUFBQSxNQUVGLEtBQUs7QUFFSCxrQkFBVTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQW1CVjtBQUFBLE1BRUYsS0FBSztBQUVILGtCQUFVO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBeUJWO0FBQUEsTUFFRixLQUFLO0FBRUgsa0JBQVU7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUF5QlY7QUFBQSxNQUVGLEtBQUs7QUFFSCxrQkFBVTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQXNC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QUFBQTtBQUFBO0FBQUEsTUF1QlIsV0FBVyxRQUFRLFlBQVk7QUFDN0IsbUJBQ0UsU0FBUyxPQUNMO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLGNBc0JBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUEsTUFzQlIsV0FBVyxRQUFRLFVBQVU7QUFDM0IsbUJBQ0UsU0FBUyxPQUNMO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUEsY0FvQkE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLE1Bb0JSLFdBQVcsUUFBUSxZQUFZO0FBQzdCLG1CQUNFLFNBQVMsT0FDTDtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLGNBMEJBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQSxNQTBCUixPQUFPO0FBQ0wsbUJBQVc7QUFBQTtBQUFBLFlBRUwsUUFDQyxJQUFJLENBQUMsTUFBTTtBQUNWLGdCQUFNLElBQUksYUFBYSxDQUFDO0FBQ3hCLGlCQUFPO0FBQUE7QUFBQSx5Q0FFb0IsRUFBRSxLQUFLLEtBQUssRUFBRSxNQUFNLElBQUksRUFBRSxLQUFLLElBQUksQ0FBQztBQUFBLDBCQUNuRCxFQUFFLEtBQUssSUFBSSxDQUFDO0FBQUE7QUFBQTtBQUFBLFFBRzFCLENBQUMsRUFDQSxLQUFLLEVBQUUsQ0FBQztBQUFBO0FBQUE7QUFBQSxNQUdqQjtBQUVBLGFBQU87QUFBQTtBQUFBO0FBQUE7QUFBQSx1RUFJNEQsRUFBRSxjQUFjLElBQUksQ0FBQztBQUFBO0FBQUE7QUFBQTtBQUFBLDJDQUlqRCxRQUFRLFdBQVcsV0FBVyxFQUFFLDZCQUE2QixFQUFFLGtCQUFrQixJQUFJLENBQUM7QUFBQSwyQ0FDdEYsUUFBUSxhQUFhLFdBQVcsRUFBRSwrQkFBK0IsRUFBRSxvQkFBb0IsSUFBSSxDQUFDO0FBQUEsMkNBQzVGLFFBQVEsV0FBVyxXQUFXLEVBQUUsNkJBQTZCLEVBQUUsa0JBQWtCLElBQUksQ0FBQztBQUFBLDJDQUN0RixRQUFRLGFBQWEsV0FBVyxFQUFFLCtCQUErQixFQUFFLG9CQUFvQixJQUFJLENBQUM7QUFBQSwyQ0FDNUYsUUFBUSxhQUFhLFdBQVcsRUFBRSwrQkFBK0IsRUFBRSxvQkFBb0IsSUFBSSxDQUFDO0FBQUE7QUFBQTtBQUFBLGNBR3pILFFBQVE7QUFBQTtBQUFBLDBIQUVvRyxFQUFFLFlBQVksSUFBSSxDQUFDO0FBQUE7QUFBQTtBQUFBO0FBQUEsSUFJM0k7QUFBQSxJQUVRLHFCQUE2QjtBQUNuQyxZQUFNLElBQUksS0FBSyxPQUFPO0FBQ3RCLFlBQU0sT0FBTyxFQUFFO0FBQ2YsWUFBTSxVQUFVLEVBQUU7QUFDbEIsWUFBTSxNQUFNLEtBQUs7QUFHakIsVUFBSSxZQUF1QztBQUMzQyxVQUFJLFFBQVEsU0FBUyxHQUFHO0FBQ3RCLFlBQUksS0FBSyx5QkFBeUIsTUFBTTtBQUN0QyxzQkFBWSxRQUFRLEtBQUssQ0FBQyxNQUFNLEVBQUUsVUFBVSxLQUFLLG9CQUFvQixLQUFLO0FBQUEsUUFDNUU7QUFDQSxZQUFJLENBQUMsV0FBVztBQUNkLHNCQUFZLFFBQVEsUUFBUSxTQUFTLENBQUM7QUFBQSxRQUN4QztBQUFBLE1BQ0Y7QUFFQSxZQUFNLGlCQUNKLFFBQVEsU0FBUyxJQUNiO0FBQUEsY0FDSSxRQUNDLElBQUksQ0FBQyxRQUFRO0FBQ1osY0FBTSxXQUFXLFdBQVcsVUFBVSxJQUFJO0FBQzFDLGNBQU0sV0FDSixJQUFJLFlBQVksV0FDWixRQUNBLElBQUksWUFBWSxVQUNkLFNBQ0EsSUFBSSxZQUFZLFFBQ2QsUUFDQTtBQUNWLGNBQU0sUUFBUSxTQUFTLE9BQU8sU0FBSSxJQUFJLEtBQUssV0FBTSxJQUFJLElBQUksS0FBSztBQUM5RCxlQUFPO0FBQUE7QUFBQSxnREFFeUIsV0FBVyxXQUFXLEVBQUU7QUFBQSwwQ0FDOUIsSUFBSSxLQUFLO0FBQUE7QUFBQSw2Q0FFTixRQUFRO0FBQUEsNEJBQ3pCLEtBQUs7QUFBQTtBQUFBO0FBQUEsTUFHbkIsQ0FBQyxFQUNBLEtBQUssRUFBRSxDQUFDO0FBQUEsb0JBRWI7QUFFTixVQUFJLFdBQVc7QUFDZixVQUFJLENBQUMsV0FBVztBQUNkLG1CQUFXLG9DQUFvQyxFQUFFLGdCQUFnQixJQUFJLENBQUM7QUFBQSxNQUN4RSxPQUFPO0FBQ0wsY0FBTSxlQUNKLFVBQVUsWUFBWSxXQUNsQixRQUNBLFVBQVUsWUFBWSxVQUNwQixTQUNBLFVBQVUsWUFBWSxRQUNwQixRQUNBO0FBQ1YsY0FBTSxlQUNKLFVBQVUsWUFBWSxXQUNsQixHQUFHLEVBQUUsY0FBYyxJQUFJLENBQUMsTUFBTSxVQUFVLE1BQU0sTUFDOUMsVUFBVSxZQUFZLFVBQ3BCLEdBQUcsRUFBRSxlQUFlLElBQUksQ0FBQyxNQUFNLFVBQVUsTUFBTSxNQUMvQyxVQUFVLFlBQVksUUFDcEIsR0FBRyxFQUFFLGNBQWMsSUFBSSxDQUFDLFNBQ3hCLEVBQUUscUJBQXFCLElBQUk7QUFFckMsY0FBTSxjQUFjO0FBQUE7QUFBQSw4Q0FFb0IsWUFBWSxLQUFLLFlBQVk7QUFBQTtBQUFBLG9CQUV2RCxFQUFFLFNBQVMsSUFBSSxDQUFDLElBQUksVUFBVSxLQUFLO0FBQUEscUJBQ2xDLFVBQVUsVUFBVSxRQUFRLFVBQVUsTUFBTTtBQUFBLDJCQUMzQyxVQUFVLGFBQWEsTUFBTSxVQUFVLFNBQVM7QUFBQTtBQUFBO0FBQUE7QUFLaEUsWUFBSSxRQUFRLE9BQU87QUFDakIsZ0JBQU0sZUFDSixVQUFVLFlBQVksU0FBUyxJQUMzQixVQUFVLFlBQ1AsSUFBSSxDQUFDLE1BQU07QUFDVixrQkFBTSxNQUFNLFdBQVcsRUFBRSxNQUFNO0FBQy9CLGtCQUFNLE9BQU8sTUFBTyxTQUFTLE9BQU8sSUFBSSxTQUFTLElBQUksT0FBUSxFQUFFO0FBQy9ELGtCQUFNLFlBQVksRUFBRSxTQUFTLElBQUksQ0FBQyxNQUFNLGFBQWEsQ0FBQyxFQUFFLE1BQU0sRUFBRSxLQUFLLEdBQUc7QUFDeEUsbUJBQU87QUFBQSxvREFDMkIsRUFBRSxXQUFXLFdBQVcsRUFBRSw0QkFBNEIsS0FBSyxTQUFTLFNBQVM7QUFBQSx3QkFDekcsRUFBRSxXQUFXLFlBQU8sRUFBRSxHQUFHLEtBQUssV0FBVyxJQUFJLENBQUM7QUFBQSx3REFDZCxFQUFFLEdBQUcsSUFBSSxFQUFFLEVBQUUsR0FBRyxZQUFZLElBQUksU0FBUyxLQUFLLEVBQUU7QUFBQTtBQUFBO0FBQUEsVUFHeEYsQ0FBQyxFQUNBLEtBQUssRUFBRSxJQUNWLDZCQUE2QixFQUFFLHNCQUFzQixJQUFJLENBQUM7QUFFaEUsZ0JBQU0sY0FDSixVQUFVLEtBQUssU0FBUyxJQUNwQjtBQUFBLGtCQUNJLFVBQVUsS0FBSyxJQUFJLENBQUMsT0FBTyxRQUFRLEtBQUssc0JBQXNCLE9BQU8sTUFBTSxHQUFHLElBQUksQ0FBQyxFQUFFLEtBQUssRUFBRSxDQUFDO0FBQUEsd0JBRWpHLG9DQUFvQyxFQUFFLHNCQUFzQixJQUFJLENBQUM7QUFFdkUscUJBQVc7QUFBQSxZQUNQLFdBQVc7QUFBQTtBQUFBO0FBQUEsZ0NBR0UsRUFBRSx1QkFBdUIsSUFBSSxDQUFDLE1BQU0sVUFBVSxNQUFNO0FBQUEsMEVBQ0gsRUFBRSxzQkFBc0IsSUFBSSxDQUFDO0FBQUE7QUFBQSw4Q0FFekQsWUFBWTtBQUFBO0FBQUEsWUFFOUMsV0FBVztBQUFBO0FBQUEsUUFFakIsT0FBTztBQUNMLHFCQUFXO0FBQUEsWUFDUCxXQUFXO0FBQUEsbUNBQ1ksRUFBRSx1QkFBdUIsSUFBSSxDQUFDO0FBQUE7QUFBQTtBQUFBLGdDQUd4QyxFQUFFLHVCQUF1QixJQUFJLENBQUMsTUFBTSxVQUFVLE1BQU0sU0FBTSxVQUFVLFlBQVksTUFBTSxJQUFJLFNBQVM7QUFBQTtBQUFBLGNBRTlHLEtBQUssd0JBQXdCLFVBQVUsYUFBYSxJQUFJLENBQUM7QUFBQTtBQUFBO0FBQUE7QUFBQSxnQ0FJOUMsRUFBRSxxQkFBcUIsSUFBSSxDQUFDLE1BQU0sVUFBVSxVQUFVLFNBQU0sVUFBVSxhQUFhLE1BQU0sSUFBSSxTQUFTO0FBQUE7QUFBQSxjQUVqSCxLQUFLLHdCQUF3QixVQUFVLGNBQWMsSUFBSSxDQUFDO0FBQUE7QUFBQTtBQUFBLFFBR2xFO0FBQUEsTUFDRjtBQUVBLGFBQU87QUFBQTtBQUFBO0FBQUE7QUFBQSxpRkFJK0QsRUFBRSxnQkFBZ0IsSUFBSSxDQUFDO0FBQUE7QUFBQTtBQUFBO0FBQUEsMkNBSXRELFFBQVEsUUFBUSxXQUFXLEVBQUUsNEJBQTRCLEVBQUUsaUJBQWlCLElBQUksQ0FBQztBQUFBLDJDQUNqRixRQUFRLGFBQWEsV0FBVyxFQUFFLGlDQUFpQyxFQUFFLHNCQUFzQixJQUFJLENBQUM7QUFBQTtBQUFBLFlBRS9ILGNBQWM7QUFBQTtBQUFBLGNBRVosUUFBUTtBQUFBO0FBQUE7QUFBQSwrR0FHeUYsRUFBRSxZQUFZLElBQUksQ0FBQztBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUEsSUFLaEk7QUFBQSxJQUVRLHdCQUF3QixRQUEwQixNQUFvQjtBQUM1RSxVQUFJLE9BQU8sV0FBVyxHQUFHO0FBQ3ZCLGVBQU8sNEJBQTRCLEVBQUUsc0JBQXNCLElBQUksQ0FBQztBQUFBLE1BQ2xFO0FBQ0EsYUFBTztBQUFBO0FBQUEsVUFFRCxPQUNDLElBQUksQ0FBQyxNQUFNO0FBQ1YsY0FBTSxNQUFNLFdBQVcsRUFBRSxNQUFNO0FBQy9CLFlBQUksQ0FBQyxJQUFLLFFBQU87QUFDakIsY0FBTSxPQUFPLFNBQVMsT0FBTyxJQUFJLFNBQVMsSUFBSTtBQUM5QyxjQUFNLFFBQVEsU0FBSSxPQUFPLEVBQUUsSUFBSTtBQUMvQixjQUFNLFNBQVMsRUFBRSxTQUNkLElBQUksQ0FBQyxPQUFPO0FBQ1gsZ0JBQU0sT0FBTyxhQUFhLEVBQUU7QUFDNUIsaUJBQU8sNENBQTRDLEtBQUssS0FBSyxLQUFLLEtBQUssTUFBTTtBQUFBLFFBQy9FLENBQUMsRUFDQSxLQUFLLEVBQUU7QUFDVixlQUFPO0FBQUE7QUFBQSxxQ0FFa0IsRUFBRSxXQUFXLFdBQVcsRUFBRTtBQUFBLHlDQUN0QixJQUFJLEtBQUs7QUFBQSxnQ0FDbEIsSUFBSSxFQUFFO0FBQUEsa0NBQ0osRUFBRSxXQUFXLE1BQU0sR0FBRztBQUFBLDRCQUM1QixFQUFFLFNBQVMsS0FBSyxHQUFHLENBQUM7QUFBQTtBQUFBO0FBQUEsNkNBR0gsS0FBSztBQUFBLG9CQUM5QixFQUFFLFdBQVcsNkNBQXdDLEVBQUU7QUFBQTtBQUFBO0FBQUEsb0JBR3ZELG9CQUFvQixJQUFJLFVBQVUsSUFBSSxPQUFPLEVBQUUsUUFBUSxDQUFDO0FBQUE7QUFBQSxnREFFNUIsS0FBSyxXQUFXLElBQUksQ0FBQztBQUFBLCtDQUN0QixNQUFNO0FBQUE7QUFBQSwrQ0FFTixFQUFFLEdBQUc7QUFBQSw4Q0FDTixFQUFFLEVBQUU7QUFBQTtBQUFBO0FBQUE7QUFBQSxNQUl4QyxDQUFDLEVBQ0EsS0FBSyxFQUFFLENBQUM7QUFBQTtBQUFBO0FBQUEsSUFHakI7QUFBQSxJQUVRLHNCQUFzQixPQUF1QixNQUFjLE1BQW9CO0FBQ3JGLFlBQU0sVUFBVSxDQUFDLFNBQThCO0FBQzdDLFlBQUksQ0FBQyxLQUFNLFFBQU87QUFDbEIsY0FBTSxNQUFNLFNBQVMsV0FBVyxFQUFFLHFCQUFxQixJQUFJLElBQUksRUFBRSxvQkFBb0IsSUFBSTtBQUN6RixlQUFPLDZCQUE2QixJQUFJLEtBQUssR0FBRztBQUFBLE1BQ2xEO0FBQ0EsWUFBTSxZQUFZLENBQUMsUUFBaUIsYUFBdUI7QUFDekQsWUFBSSxDQUFDLE9BQVEsUUFBTztBQUNwQixjQUFNLE1BQU0sV0FBVyxNQUFNO0FBQzdCLGNBQU0sT0FBTyxNQUFPLFNBQVMsT0FBTyxJQUFJLFNBQVMsSUFBSSxPQUFRO0FBQzdELGVBQU8sOEJBQThCLFdBQVcsV0FBVyxFQUFFLEtBQUssV0FBVyxXQUFNLEVBQUUsR0FBRyxLQUFLLFdBQVcsSUFBSSxDQUFDO0FBQUEsTUFDL0c7QUFDQSxZQUFNLGVBQWUsTUFBTTtBQUN6QixjQUFNLFFBQWtCLENBQUM7QUFDekIsWUFBSSxNQUFNLGNBQWM7QUFDdEIsZ0JBQU0sS0FBSyxzQ0FBc0MsRUFBRSxlQUFlLElBQUksQ0FBQyxTQUFTO0FBQUEsUUFDbEYsV0FBVyxNQUFNLFdBQVcsVUFBYSxNQUFNLFNBQVMsR0FBRztBQUN6RCxnQkFBTSxLQUFLLGdDQUFnQyxNQUFNLE1BQU0sU0FBUztBQUFBLFFBQ2xFO0FBQ0EsWUFBSSxNQUFNLFFBQVE7QUFDaEIsZ0JBQU0sS0FBSyx3Q0FBcUMsRUFBRSxjQUFjLElBQUksQ0FBQyxTQUFTO0FBQUEsUUFDaEY7QUFDQSxlQUFPLE1BQU0sS0FBSyxFQUFFO0FBQUEsTUFDdEI7QUFFQSxZQUFNLFFBQVEsR0FBRyxRQUFRLE1BQU0sY0FBYyxXQUFXLFNBQVksTUFBTSxTQUFTLENBQUMsR0FBRyxVQUFVLE1BQU0sYUFBYSxNQUFNLFdBQVcsQ0FBQztBQUN0SSxZQUFNLFNBQVMsR0FBRyxRQUFRLE1BQU0sVUFBVSxDQUFDLEdBQUcsVUFBVSxNQUFNLGNBQWMsTUFBTSxZQUFZLENBQUM7QUFFL0YsVUFBSSxPQUFPO0FBQ1gsVUFBSSxPQUFPO0FBRVgsY0FBUSxNQUFNLE1BQU07QUFBQSxRQUNsQixLQUFLO0FBQ0gsaUJBQU87QUFDUCxpQkFDRSxTQUFTLE9BQ0wsR0FBRyxLQUFLLDZCQUFTLE1BQU0sNkRBQ3ZCLEdBQUcsS0FBSyxZQUFZLE1BQU07QUFDaEM7QUFBQSxRQUNGLEtBQUs7QUFDSCxpQkFBTztBQUNQLGlCQUNFLFNBQVMsT0FDTCxHQUFHLEtBQUsseUNBQVcsTUFBTSxJQUFJLGFBQWEsQ0FBQyxLQUMzQyxHQUFHLEtBQUssYUFBYSxNQUFNLElBQUksYUFBYSxDQUFDO0FBQ25EO0FBQUEsUUFDRixLQUFLO0FBQ0gsaUJBQU87QUFDUCxpQkFDRSxTQUFTLE9BQ0wsR0FBRyxLQUFLLDZCQUFTLE1BQU0saUNBQWlDLE1BQU0sU0FBUyxDQUFDLGdCQUN4RSxHQUFHLEtBQUssZUFBZSxNQUFNLGlDQUFpQyxNQUFNLFNBQVMsQ0FBQztBQUNwRjtBQUFBLFFBQ0YsS0FBSztBQUNILGlCQUFPO0FBQ1AsaUJBQ0UsU0FBUyxPQUNMLEdBQUcsS0FBSyx1REFBNkMsTUFBTSxJQUFJLGFBQWEsQ0FBQyxLQUM3RSxHQUFHLEtBQUssa0RBQWtELE1BQU0sSUFBSSxhQUFhLENBQUM7QUFDeEY7QUFBQSxRQUNGLEtBQUs7QUFDSCxpQkFBTztBQUNQLGlCQUNFLFNBQVMsT0FDTCxHQUFHLEtBQUssaUJBQU8sTUFBTSxJQUFJLGFBQWEsQ0FBQyxLQUN2QyxHQUFHLEtBQUssV0FBVyxNQUFNLElBQUksYUFBYSxDQUFDO0FBQ2pEO0FBQUEsUUFDRixLQUFLO0FBQ0gsaUJBQU87QUFDUCxpQkFDRSxTQUFTLE9BQ0wsR0FBRyxLQUFLLGlCQUFPLE1BQU0sSUFBSSxhQUFhLENBQUMsS0FDdkMsR0FBRyxLQUFLLGNBQWMsTUFBTSxJQUFJLGFBQWEsQ0FBQztBQUNwRDtBQUFBLFFBQ0YsS0FBSztBQUNILGlCQUFPO0FBQ1AsaUJBQ0UsU0FBUyxPQUNMLEdBQUcsS0FBSyxtQ0FBVSxNQUFNLElBQUksYUFBYSxDQUFDLEtBQzFDLEdBQUcsS0FBSyxlQUFlLE1BQU0sSUFBSSxhQUFhLENBQUM7QUFDckQ7QUFBQSxRQUNGLEtBQUs7QUFDSCxpQkFBTztBQUNQLGlCQUNFLFNBQVMsT0FDTCxHQUFHLEtBQUssK0ZBQ1IsR0FBRyxLQUFLO0FBQ2Q7QUFBQSxRQUNGLEtBQUs7QUFDSCxpQkFBTztBQUNQLGNBQUksTUFBTSxnQkFBZ0IsYUFBYTtBQUNyQyxtQkFDRSxTQUFTLE9BQ0wsR0FBRyxLQUFLLDZEQUF5QyxNQUFNLFNBQVMsQ0FBQyxzQkFBaUIsTUFBTSxLQUN4RixHQUFHLEtBQUssZ0RBQWdELE1BQU0sU0FBUyxDQUFDLGtCQUFrQixNQUFNO0FBQUEsVUFDeEcsT0FBTztBQUNMLG1CQUNFLFNBQVMsT0FDTCxHQUFHLEtBQUsseUVBQTJDLE1BQU0sU0FBUyxDQUFDLEtBQUssTUFBTSxTQUFTLENBQUMsWUFDeEYsR0FBRyxLQUFLLHVEQUF1RCxNQUFNLFNBQVMsQ0FBQyxLQUFLLE1BQU0sU0FBUyxDQUFDO0FBQUEsVUFDNUc7QUFDQTtBQUFBLFFBQ0YsS0FBSztBQUNILGlCQUFPLE1BQU0sWUFBWSxXQUFXLGNBQU8sTUFBTSxZQUFZLFVBQVUsY0FBTztBQUM5RSxjQUFJLE1BQU0sWUFBWSxVQUFVO0FBQzlCLG1CQUFPLEdBQUcsRUFBRSxrQkFBa0IsSUFBSSxDQUFDLEtBQUssTUFBTSxVQUFVLENBQUM7QUFBQSxVQUMzRCxXQUFXLE1BQU0sWUFBWSxTQUFTO0FBQ3BDLG1CQUFPLEdBQUcsRUFBRSxtQkFBbUIsSUFBSSxDQUFDLEtBQUssTUFBTSxVQUFVLENBQUM7QUFBQSxVQUM1RCxPQUFPO0FBQ0wsbUJBQU8sRUFBRSxrQkFBa0IsSUFBSTtBQUFBLFVBQ2pDO0FBQ0E7QUFBQSxNQUNKO0FBRUEsYUFBTztBQUFBLHlDQUM4QixNQUFNLFNBQVM7QUFBQSwwQ0FDZCxJQUFJO0FBQUEseUNBQ0wsSUFBSTtBQUFBLHdDQUNMLElBQUk7QUFBQTtBQUFBO0FBQUEsSUFHMUM7QUFBQSxJQUVRLG1CQUEyQjtBQUNqQyxZQUFNLE9BQU8sS0FBSyxPQUFPLE1BQU07QUFDL0IsWUFBTSxRQUFRLEtBQUssT0FBTztBQUMxQixZQUFNLFVBQ0osTUFBTSxjQUFjLElBQUksS0FBSyxNQUFPLE1BQU0sT0FBTyxNQUFNLGNBQWUsR0FBRyxJQUFJO0FBRy9FLFlBQU0sYUFBYSxPQUFPLFFBQVEsTUFBTSxXQUFXLEVBQ2hELE9BQU8sQ0FBQyxDQUFDLElBQUksS0FBSyxNQUFNLFFBQVEsS0FBSyxRQUFRLFlBQVksRUFBYyxDQUFDLENBQUMsRUFDekUsS0FBSyxDQUFDLEdBQUcsTUFBTSxFQUFFLENBQUMsSUFBSSxFQUFFLENBQUMsQ0FBQyxFQUMxQixNQUFNLEdBQUcsQ0FBQztBQUNiLFlBQU0saUJBQWlCLFdBQVcsU0FBUyxJQUFJLFdBQVcsQ0FBQyxFQUFFLENBQUMsSUFBSTtBQUVsRSxZQUFNLGlCQUNKLFdBQVcsU0FBUyxJQUNoQjtBQUFBLGNBQ0ksV0FDQyxJQUFJLENBQUMsQ0FBQyxJQUFJLEtBQUssTUFBTTtBQUNwQixjQUFNLElBQUksWUFBWSxFQUFjO0FBQ3BDLGNBQU0sT0FBTyxTQUFTLE9BQU8sRUFBRSxTQUFTLEVBQUU7QUFDMUMsY0FBTSxNQUFNLEtBQUssSUFBSSxJQUFJLEtBQUssTUFBTyxRQUFRLGlCQUFrQixHQUFHLENBQUM7QUFDbkUsZUFBTztBQUFBLHNFQUMrQyxFQUFFLEtBQUs7QUFBQSxzREFDdkIsZ0JBQWdCLEVBQUUsRUFBRSxDQUFDO0FBQUE7QUFBQTtBQUFBLHlEQUdsQixLQUFLLFdBQVcsSUFBSSxDQUFDO0FBQUEsMERBQ3BCLEtBQUssSUFBSSxFQUFFLGtCQUFrQixJQUFJLENBQUM7QUFBQTtBQUFBO0FBQUEseUVBR25CLEdBQUc7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLE1BSzlELENBQUMsRUFDQSxLQUFLLEVBQUUsQ0FBQztBQUFBLG9CQUViLGtDQUFrQyxFQUFFLHFCQUFxQixJQUFJLENBQUM7QUFHcEUsWUFBTSxXQUFXLE9BQU8sUUFBUSxNQUFNLFNBQVMsRUFDNUMsT0FBTyxDQUFDLENBQUMsSUFBSSxLQUFLLE1BQU0sUUFBUSxLQUFLLFFBQVEsV0FBVyxFQUFFLENBQUMsQ0FBQyxFQUM1RCxLQUFLLENBQUMsR0FBRyxNQUFNLEVBQUUsQ0FBQyxJQUFJLEVBQUUsQ0FBQyxDQUFDLEVBQzFCLE1BQU0sR0FBRyxDQUFDO0FBQ2IsWUFBTSxlQUFlLFNBQVMsU0FBUyxJQUFJLFNBQVMsQ0FBQyxFQUFFLENBQUMsSUFBSTtBQUU1RCxZQUFNLGVBQ0osU0FBUyxTQUFTLElBQ2Q7QUFBQSxjQUNJLFNBQ0MsSUFBSSxDQUFDLENBQUMsSUFBSSxLQUFLLE1BQU07QUFDcEIsY0FBTSxNQUFNLFdBQVcsRUFBRTtBQUN6QixjQUFNLE9BQU8sU0FBUyxPQUFPLElBQUksU0FBUyxJQUFJO0FBQzlDLGNBQU0sTUFBTSxLQUFLLElBQUksSUFBSSxLQUFLLE1BQU8sUUFBUSxlQUFnQixHQUFHLENBQUM7QUFDakUsZUFBTztBQUFBLHNFQUMrQyxJQUFJLEtBQUs7QUFBQSxzREFDekIsb0JBQW9CLElBQUksVUFBVSxJQUFJLE9BQU8sS0FBSyxDQUFDO0FBQUE7QUFBQTtBQUFBLHlEQUdoRCxTQUFJLE9BQU8sSUFBSSxJQUFJLENBQUMsSUFBSSxLQUFLLFdBQVcsSUFBSSxDQUFDO0FBQUEsMERBQzVDLEtBQUssSUFBSSxFQUFFLGtCQUFrQixJQUFJLENBQUM7QUFBQTtBQUFBO0FBQUEseUVBR25CLEdBQUc7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLE1BSzlELENBQUMsRUFDQSxLQUFLLEVBQUUsQ0FBQztBQUFBLG9CQUViLGtDQUFrQyxFQUFFLG1CQUFtQixJQUFJLENBQUM7QUFFbEUsWUFBTSxZQUFZLEtBQUssb0JBQ25CO0FBQUE7QUFBQSwyQ0FFbUMsRUFBRSxxQkFBcUIsSUFBSSxDQUFDO0FBQUEsaUZBQ1UsRUFBRSxpQkFBaUIsSUFBSSxDQUFDO0FBQUEscUVBQ3BDLEVBQUUsZ0JBQWdCLElBQUksQ0FBQztBQUFBO0FBQUEsVUFHcEYsd0VBQXdFLEVBQUUsaUJBQWlCLElBQUksQ0FBQztBQUVwRyxhQUFPO0FBQUE7QUFBQTtBQUFBO0FBQUEsaUZBSStELEVBQUUsY0FBYyxJQUFJLENBQUM7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUEsZ0RBTS9DLEVBQUUsb0JBQW9CLElBQUksQ0FBQztBQUFBLDhDQUM3QixNQUFNLFdBQVc7QUFBQTtBQUFBO0FBQUEsZ0RBR2YsRUFBRSxnQkFBZ0IsSUFBSSxDQUFDO0FBQUEsOENBQ3pCLE9BQU87QUFBQSw4Q0FDUCxNQUFNLElBQUksTUFBTSxNQUFNLFdBQVc7QUFBQTtBQUFBO0FBQUEsZ0RBRy9CLEVBQUUsb0JBQW9CLElBQUksQ0FBQztBQUFBLDhDQUM3QixNQUFNLGdCQUFnQjtBQUFBO0FBQUE7QUFBQSxnREFHcEIsRUFBRSx1QkFBdUIsSUFBSSxDQUFDO0FBQUEsOENBQ2hDLE1BQU0sY0FBYztBQUFBO0FBQUE7QUFBQSxnREFHbEIsRUFBRSxnQkFBZ0IsSUFBSSxDQUFDO0FBQUEsOENBQ3pCLE1BQU0sYUFBYTtBQUFBO0FBQUE7QUFBQSxnREFHakIsRUFBRSxxQkFBcUIsSUFBSSxDQUFDO0FBQUEsOENBQzlCLE1BQU0sZUFBZSxJQUFJLElBQUksTUFBTSxZQUFZLEtBQUssUUFBRztBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQSwwREFNbEQsRUFBRSxtQkFBbUIsSUFBSSxDQUFDO0FBQUEsa0JBQzNELGNBQWM7QUFBQTtBQUFBO0FBQUEsMERBR21CLEVBQUUsaUJBQWlCLElBQUksQ0FBQztBQUFBLGtCQUN6RCxZQUFZO0FBQUE7QUFBQTtBQUFBO0FBQUEsK0NBSWlCLEVBQUUsb0JBQW9CLElBQUksQ0FBQztBQUFBO0FBQUE7QUFBQSxjQUc1RCxTQUFTO0FBQUEsNkdBQ3NGLEVBQUUsWUFBWSxJQUFJLENBQUM7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLElBSzlIO0FBQUEsSUFFUSxhQUFtQjtBQUV6QixXQUFLLEtBQUssaUJBQThCLGVBQWUsRUFBRSxRQUFRLENBQUMsT0FBTztBQUN2RSxXQUFHLGlCQUFpQixTQUFTLENBQUMsTUFBTTtBQUNsQyxZQUFFLGdCQUFnQjtBQUNsQixnQkFBTSxNQUFNLEdBQUcsUUFBUTtBQUN2QixrQkFBUSxLQUFLO0FBQUEsWUFDWCxLQUFLO0FBQ0gsbUJBQUssT0FBTyxVQUFVO0FBQ3RCO0FBQUEsWUFDRixLQUFLO0FBQ0gsbUJBQUssY0FBYztBQUNuQixtQkFBSyxZQUFZO0FBQ2pCLG1CQUFLLG9CQUFvQjtBQUN6QixtQkFBSyx1QkFBdUI7QUFDNUIsbUJBQUssT0FBTyxZQUFZO0FBQ3hCO0FBQUEsWUFDRixLQUFLLGVBQWU7QUFDbEIsb0JBQU0sT0FBYSxLQUFLLE9BQU8sTUFBTSxTQUFTLE9BQU8sT0FBTztBQUM1RCwwQkFBWSxZQUFZLElBQUk7QUFDNUIsbUJBQUssT0FBTyxZQUFZLElBQUk7QUFDNUI7QUFBQSxZQUNGO0FBQUEsWUFDQSxLQUFLLGFBQWE7QUFDaEIsb0JBQU0sT0FBTyxLQUFLLE9BQU8sYUFBYTtBQUN0QywwQkFBWSxlQUFlLElBQUk7QUFDL0I7QUFBQSxZQUNGO0FBQUEsWUFDQSxLQUFLO0FBQ0gsbUJBQUssT0FBTyxnQkFBZ0I7QUFDNUI7QUFBQSxZQUNGLEtBQUs7QUFDSCxtQkFBSyxPQUFPLGtCQUFrQjtBQUM5QjtBQUFBLFlBQ0YsS0FBSyxnQkFBZ0I7QUFDbkIsb0JBQU0sT0FBTyxLQUFLLE9BQU8sWUFBWTtBQUNyQywwQkFBWSxhQUFhLE9BQU8sTUFBTSxHQUFHO0FBQ3pDO0FBQUEsWUFDRjtBQUFBLFlBQ0EsS0FBSyxnQkFBZ0I7QUFDbkIsb0JBQU0sT0FBTyxLQUFLLE9BQU8sWUFBWTtBQUNyQywwQkFBWSxhQUFhLE9BQU8sTUFBTSxHQUFHO0FBQ3pDO0FBQUEsWUFDRjtBQUFBLFlBQ0EsS0FBSztBQUNILG1CQUFLLE9BQU8sb0JBQW9CO0FBQ2hDO0FBQUEsWUFDRixLQUFLO0FBQ0gsbUJBQUssT0FBTyxzQkFBc0I7QUFDbEM7QUFBQSxZQUNGLEtBQUs7QUFDSCxtQkFBSyxtQkFBbUI7QUFDeEIsbUJBQUssY0FBYztBQUNuQixtQkFBSyxZQUFZO0FBQ2pCLG1CQUFLLG9CQUFvQjtBQUN6QixtQkFBSyxZQUFZO0FBQ2pCLG1CQUFLLE9BQU87QUFDWjtBQUFBLFlBQ0YsS0FBSztBQUNILG1CQUFLLFlBQVk7QUFDakIsbUJBQUssT0FBTztBQUNaO0FBQUEsWUFDRixLQUFLLGdCQUFnQjtBQUNuQixtQkFBSyxtQkFBbUI7QUFDeEIsbUJBQUssWUFBWTtBQUNqQixtQkFBSyxZQUFZO0FBQ2pCLG1CQUFLLG9CQUFvQjtBQUN6QixtQkFBSyxjQUFjO0FBQ25CLG9CQUFNLE9BQU8sS0FBSyxPQUFPLE1BQU07QUFDL0Isa0JBQUksS0FBSyxTQUFTLEdBQUc7QUFDbkIscUJBQUssdUJBQXVCLEtBQUssS0FBSyxTQUFTLENBQUMsRUFBRTtBQUFBLGNBQ3BEO0FBQ0EsbUJBQUssT0FBTztBQUNaO0FBQUEsWUFDRjtBQUFBLFlBQ0EsS0FBSztBQUNILG1CQUFLLGNBQWM7QUFDbkIsbUJBQUssT0FBTztBQUNaO0FBQUEsWUFDRixLQUFLO0FBQ0gsbUJBQUssbUJBQW1CO0FBQ3hCLG1CQUFLLFlBQVk7QUFDakIsbUJBQUssY0FBYztBQUNuQixtQkFBSyxvQkFBb0I7QUFDekIsbUJBQUssWUFBWTtBQUNqQixtQkFBSyxPQUFPO0FBQ1o7QUFBQSxZQUNGLEtBQUs7QUFDSCxtQkFBSyxZQUFZO0FBQ2pCLG1CQUFLLG9CQUFvQjtBQUN6QixtQkFBSyxPQUFPO0FBQ1o7QUFBQSxZQUNGLEtBQUs7QUFDSCxtQkFBSyxvQkFBb0I7QUFDekIsbUJBQUssT0FBTztBQUNaO0FBQUEsWUFDRixLQUFLO0FBQ0gsbUJBQUssb0JBQW9CO0FBQ3pCLG1CQUFLLE9BQU87QUFDWjtBQUFBLFlBQ0YsS0FBSztBQUNILG1CQUFLLG9CQUFvQjtBQUN6QixtQkFBSyxPQUFPLGlCQUFpQjtBQUM3QjtBQUFBLFlBQ0YsS0FBSztBQUNILG1CQUFLLG1CQUFtQixDQUFDLEtBQUs7QUFDOUIsbUJBQUssT0FBTztBQUNaO0FBQUEsWUFDRixLQUFLO0FBQ0gsa0JBQUksS0FBSyxrQkFBa0I7QUFDekIscUJBQUssbUJBQW1CO0FBQ3hCLHFCQUFLLE9BQU87QUFBQSxjQUNkO0FBQ0E7QUFBQSxZQUNGLEtBQUs7QUFDSCxtQkFBSyxvQkFBb0I7QUFDekI7QUFBQSxZQUNGLEtBQUs7QUFDSCxtQkFBSyxPQUFPLFlBQVk7QUFDeEI7QUFBQSxZQUNGLEtBQUs7QUFDSCxtQkFBSyxPQUFPLFdBQVc7QUFDdkI7QUFBQSxZQUNGLEtBQUs7QUFDSCxtQkFBSyxPQUFPLGlCQUFpQjtBQUM3QjtBQUFBLFlBQ0YsS0FBSztBQUNILG1CQUFLLE9BQU8sWUFBWTtBQUN4QjtBQUFBLFlBQ0YsS0FBSztBQUNILG1CQUFLLG1CQUFtQjtBQUN4QixtQkFBSyxjQUFjO0FBQ25CLG1CQUFLLFlBQVk7QUFDakIsbUJBQUssb0JBQW9CO0FBQ3pCLG1CQUFLLE9BQU8sWUFBWTtBQUN4QjtBQUFBLFlBQ0YsS0FBSztBQUNILGtCQUFJLEtBQUssT0FBTyxNQUFNLGtCQUFrQjtBQUN0QyxxQkFBSyxPQUFPLGdCQUFnQixLQUFLLE9BQU8sTUFBTSxnQkFBZ0I7QUFBQSxjQUNoRTtBQUNBO0FBQUEsWUFDRixLQUFLO0FBQ0gsa0JBQUksR0FBRyxRQUFRLEtBQUs7QUFDbEIscUJBQUssT0FBTyxnQkFBZ0IsR0FBRyxRQUFRLEdBQUc7QUFBQSxjQUM1QztBQUNBO0FBQUEsWUFDRixLQUFLO0FBQ0gsa0JBQUksS0FBSyxPQUFPLE1BQU0saUJBQWlCO0FBQ3JDLHFCQUFLLE9BQU8sZUFBZSxLQUFLLE9BQU8sTUFBTSxlQUFlO0FBQUEsY0FDOUQ7QUFDQTtBQUFBLFlBQ0YsS0FBSztBQUNILGtCQUFJLEtBQUssT0FBTyxNQUFNLGlCQUFpQjtBQUNyQyxxQkFBSyxPQUFPLGVBQWUsS0FBSyxPQUFPLE1BQU0sZUFBZTtBQUFBLGNBQzlEO0FBQ0E7QUFBQSxZQUNGLEtBQUs7QUFDSCxtQkFBSyxPQUFPLGVBQWUsSUFBSTtBQUMvQjtBQUFBLFVBQ0o7QUFBQSxRQUNGLENBQUM7QUFBQSxNQUNILENBQUM7QUFHRCxXQUFLLEtBQUssaUJBQThCLG9CQUFvQixFQUFFLFFBQVEsQ0FBQyxPQUFPO0FBQzVFLFdBQUcsaUJBQWlCLFNBQVMsTUFBTTtBQUNqQyxnQkFBTSxXQUFXLEdBQUcsUUFBUTtBQUM1QixlQUFLLE9BQU8sYUFBYSxRQUFRO0FBQUEsUUFDbkMsQ0FBQztBQUFBLE1BQ0gsQ0FBQztBQUdELFdBQUssS0FBSyxpQkFBOEIsa0JBQWtCLEVBQUUsUUFBUSxDQUFDLE9BQU87QUFDMUUsV0FBRyxpQkFBaUIsU0FBUyxDQUFDLE1BQU07QUFDbEMsWUFBRSxnQkFBZ0I7QUFDbEIsZUFBSyxXQUFXLEdBQUcsUUFBUTtBQUMzQixlQUFLLE9BQU87QUFBQSxRQUNkLENBQUM7QUFBQSxNQUNILENBQUM7QUFHRCxXQUFLLEtBQUssaUJBQThCLG9CQUFvQixFQUFFLFFBQVEsQ0FBQyxPQUFPO0FBQzVFLFdBQUcsaUJBQWlCLFNBQVMsQ0FBQyxNQUFNO0FBQ2xDLFlBQUUsZ0JBQWdCO0FBQ2xCLGVBQUssYUFBYSxHQUFHLFFBQVE7QUFDN0IsZUFBSyxPQUFPO0FBQUEsUUFDZCxDQUFDO0FBQUEsTUFDSCxDQUFDO0FBR0QsV0FBSyxLQUFLLGlCQUE4QixzQkFBc0IsRUFBRSxRQUFRLENBQUMsT0FBTztBQUM5RSxXQUFHLGlCQUFpQixTQUFTLENBQUMsTUFBTTtBQUNsQyxZQUFFLGdCQUFnQjtBQUNsQixnQkFBTSxJQUFJLE9BQU8sR0FBRyxRQUFRLFlBQVk7QUFDeEMsY0FBSSxDQUFDLE9BQU8sTUFBTSxDQUFDLEdBQUc7QUFDcEIsaUJBQUssdUJBQXVCO0FBQzVCLGlCQUFLLE9BQU87QUFBQSxVQUNkO0FBQUEsUUFDRixDQUFDO0FBQUEsTUFDSCxDQUFDO0FBR0QsWUFBTSxpQkFBaUIsS0FBSyxLQUFLLGNBQTJCLDBCQUEwQjtBQUN0RixVQUFJLGdCQUFnQjtBQUNsQix1QkFBZSxpQkFBaUIsU0FBUyxDQUFDLE1BQU07QUFDOUMsY0FBSSxFQUFFLFdBQVcsZ0JBQWdCO0FBQy9CLGlCQUFLLGNBQWM7QUFDbkIsaUJBQUssT0FBTztBQUFBLFVBQ2Q7QUFBQSxRQUNGLENBQUM7QUFBQSxNQUNIO0FBR0EsWUFBTSxlQUFlLEtBQUssS0FBSyxjQUEyQix3QkFBd0I7QUFDbEYsVUFBSSxjQUFjO0FBQ2hCLHFCQUFhLGlCQUFpQixTQUFTLENBQUMsTUFBTTtBQUM1QyxjQUFJLEVBQUUsV0FBVyxjQUFjO0FBQzdCLGlCQUFLLFlBQVk7QUFDakIsaUJBQUssT0FBTztBQUFBLFVBQ2Q7QUFBQSxRQUNGLENBQUM7QUFBQSxNQUNIO0FBR0EsWUFBTSxlQUFlLEtBQUssS0FBSyxjQUEyQix3QkFBd0I7QUFDbEYsVUFBSSxjQUFjO0FBQ2hCLHFCQUFhLGlCQUFpQixTQUFTLENBQUMsTUFBTTtBQUM1QyxjQUFJLEVBQUUsV0FBVyxjQUFjO0FBQzdCLGlCQUFLLFlBQVk7QUFDakIsaUJBQUssb0JBQW9CO0FBQ3pCLGlCQUFLLE9BQU87QUFBQSxVQUNkO0FBQUEsUUFDRixDQUFDO0FBQUEsTUFDSDtBQUdBLFdBQUssS0FBSyxpQkFBOEIsb0JBQW9CLEVBQUUsUUFBUSxDQUFDLE9BQU87QUFDNUUsV0FBRyxpQkFBaUIsU0FBUyxNQUFNO0FBQ2pDLGdCQUFNLFNBQVMsR0FBRyxRQUFRO0FBQzFCLGVBQUssT0FBTyxvQkFBb0IsTUFBTTtBQUFBLFFBQ3hDLENBQUM7QUFBQSxNQUNILENBQUM7QUFHRCxXQUFLLEtBQUssaUJBQThCLG1CQUFtQixFQUFFLFFBQVEsQ0FBQyxPQUFPO0FBQzNFLFdBQUcsaUJBQWlCLFNBQVMsTUFBTTtBQUNqQyxnQkFBTSxLQUFLLEdBQUcsUUFBUTtBQUN0QixlQUFLLE9BQU8sbUJBQW1CLEVBQUU7QUFBQSxRQUNuQyxDQUFDO0FBQUEsTUFDSCxDQUFDO0FBR0QsV0FBSyxLQUFLLGlCQUE4QixpQkFBaUIsRUFBRSxRQUFRLENBQUMsT0FBTztBQUN6RSxjQUFNLE1BQU0sR0FBRyxRQUFRO0FBQ3ZCLFdBQUcsaUJBQWlCLFNBQVMsTUFBTTtBQUNqQyxlQUFLLE9BQU8sWUFBWSxHQUFHO0FBQUEsUUFDN0IsQ0FBQztBQUNELFdBQUcsaUJBQWlCLGFBQWEsTUFBTTtBQUNyQyxlQUFLLGNBQWMsRUFBRSxRQUFRLFFBQVEsSUFBSTtBQUFBLFFBQzNDLENBQUM7QUFBQSxNQUNILENBQUM7QUFHRCxXQUFLLEtBQUssaUJBQThCLG9CQUFvQixFQUFFLFFBQVEsQ0FBQyxPQUFPO0FBQzVFLGNBQU0sTUFBTSxHQUFHLFFBQVE7QUFDdkIsV0FBRyxpQkFBaUIsU0FBUyxNQUFNO0FBQ2pDLGNBQUksS0FBSyxPQUFPLE1BQU0sb0JBQW9CLEtBQUs7QUFDN0MsaUJBQUssT0FBTyxlQUFlLEdBQUc7QUFBQSxVQUNoQyxPQUFPO0FBQ0wsaUJBQUssT0FBTyxlQUFlLEdBQUc7QUFBQSxVQUNoQztBQUFBLFFBQ0YsQ0FBQztBQUNELFdBQUcsaUJBQWlCLGFBQWEsTUFBTTtBQUNyQyxlQUFLLGNBQWMsRUFBRSxRQUFRLGVBQWUsSUFBSTtBQUFBLFFBQ2xELENBQUM7QUFBQSxNQUNILENBQUM7QUFHRCxXQUFLLEtBQUssaUJBQThCLG1CQUFtQixFQUFFLFFBQVEsQ0FBQyxPQUFPO0FBQzNFLGNBQU0sTUFBTSxHQUFHLFFBQVE7QUFDdkIsV0FBRyxpQkFBaUIsU0FBUyxNQUFNO0FBQ2pDLGVBQUssT0FBTyxlQUFlLEdBQUc7QUFBQSxRQUNoQyxDQUFDO0FBQ0QsV0FBRyxpQkFBaUIsYUFBYSxNQUFNO0FBQ3JDLGVBQUssY0FBYyxFQUFFLFFBQVEsY0FBYyxJQUFJO0FBQUEsUUFDakQsQ0FBQztBQUFBLE1BQ0gsQ0FBQztBQUdELFdBQUssS0FBSyxpQkFBOEIsa0JBQWtCLEVBQUUsUUFBUSxDQUFDLE9BQU87QUFDMUUsY0FBTSxNQUFNLEdBQUcsUUFBUTtBQUN2QixjQUFNLE1BQU0sT0FBTyxHQUFHLFFBQVEsY0FBYyxDQUFDO0FBRTdDLFdBQUcsaUJBQWlCLGVBQWUsQ0FBQyxNQUFNO0FBQ3hDLGVBQUssc0JBQXNCLEdBQUcsSUFBSSxLQUFLLEdBQUc7QUFBQSxRQUM1QyxDQUFDO0FBRUQsV0FBRyxpQkFBaUIsU0FBUyxDQUFDLE1BQU07QUFDbEMsWUFBRSxnQkFBZ0I7QUFDbEIsY0FBSSxLQUFLLHdCQUF3QjtBQUMvQixpQkFBSyx5QkFBeUI7QUFDOUI7QUFBQSxVQUNGO0FBQ0EsY0FBSSxLQUFLLE9BQU8sTUFBTSxpQkFBaUI7QUFDckMsa0JBQU0sT0FBTyxLQUFLLE9BQU8sTUFBTSxXQUFXO0FBQUEsY0FDeEMsQ0FBQyxNQUFNLEVBQUUsUUFBUSxLQUFLLE9BQU8sTUFBTTtBQUFBLFlBQ3JDO0FBQ0EsZ0JBQUksTUFBTSxTQUFTLFVBQVU7QUFDM0IsbUJBQUssT0FBTyxlQUFlLEtBQUssS0FBSyxHQUFHO0FBQ3hDO0FBQUEsWUFDRjtBQUFBLFVBQ0Y7QUFDQSxlQUFLLE9BQU8sa0JBQWtCLEdBQUc7QUFBQSxRQUNuQyxDQUFDO0FBRUQsV0FBRyxpQkFBaUIsWUFBWSxDQUFDLE1BQU0sRUFBRSxlQUFlLENBQUM7QUFDekQsV0FBRyxpQkFBaUIsUUFBUSxDQUFDLE1BQU07QUFDakMsWUFBRSxlQUFlO0FBQ2pCLFlBQUUsZ0JBQWdCO0FBQ2xCLGNBQUksQ0FBQyxLQUFLLFlBQWE7QUFDdkIsZ0JBQU0sVUFBVSxLQUFLO0FBQ3JCLGVBQUssY0FBYztBQUNuQixjQUFJLFFBQVEsV0FBVyxlQUFlO0FBQ3BDLGlCQUFLLE9BQU8sZUFBZSxRQUFRLEtBQUssR0FBRztBQUFBLFVBQzdDLFdBQVcsUUFBUSxXQUFXLGNBQWM7QUFDMUMsaUJBQUssT0FBTyxtQkFBbUIsUUFBUSxLQUFLLEdBQUc7QUFBQSxVQUNqRDtBQUFBLFFBQ0YsQ0FBQztBQUFBLE1BQ0gsQ0FBQztBQUdELFlBQU0sWUFBWSxLQUFLLEtBQUssY0FBMkIsNEJBQTRCO0FBQ25GLFVBQUksV0FBVztBQUNiLGtCQUFVLGlCQUFpQixZQUFZLENBQUMsTUFBTSxFQUFFLGVBQWUsQ0FBQztBQUNoRSxrQkFBVSxpQkFBaUIsUUFBUSxDQUFDLE1BQU07QUFDeEMsWUFBRSxlQUFlO0FBQ2pCLGNBQUksQ0FBQyxLQUFLLFlBQWE7QUFDdkIsZ0JBQU0sVUFBVSxLQUFLO0FBQ3JCLGVBQUssY0FBYztBQUNuQixjQUFJLFFBQVEsV0FBVyxlQUFlO0FBQ3BDLGlCQUFLLE9BQU8sZUFBZSxRQUFRLEdBQUc7QUFBQSxVQUN4QyxXQUFXLFFBQVEsV0FBVyxRQUFRO0FBQ3BDLGlCQUFLLE9BQU8sWUFBWSxRQUFRLEdBQUc7QUFBQSxVQUNyQztBQUFBLFFBQ0YsQ0FBQztBQUNELGtCQUFVLGlCQUFpQixTQUFTLENBQUMsTUFBTTtBQUN6QyxjQUFJLEVBQUUsV0FBVyxhQUFhLEtBQUssT0FBTyxNQUFNLGlCQUFpQjtBQUMvRCxrQkFBTSxPQUFPLEtBQUssT0FBTyxNQUFNLFdBQVc7QUFBQSxjQUN4QyxDQUFDLE1BQU0sRUFBRSxRQUFRLEtBQUssT0FBTyxNQUFNO0FBQUEsWUFDckM7QUFDQSxnQkFBSSxNQUFNLFNBQVMsVUFBVTtBQUMzQixtQkFBSyxPQUFPLGVBQWUsS0FBSyxHQUFHO0FBQUEsWUFDckM7QUFBQSxVQUNGO0FBQUEsUUFDRixDQUFDO0FBQUEsTUFDSDtBQUdBLFlBQU0sV0FBVyxLQUFLLEtBQUssY0FBMkIsb0JBQW9CO0FBQzFFLFVBQUksVUFBVTtBQUNaLGlCQUFTLGlCQUFpQixZQUFZLENBQUMsTUFBTSxFQUFFLGVBQWUsQ0FBQztBQUMvRCxpQkFBUyxpQkFBaUIsUUFBUSxDQUFDLE1BQU07QUFDdkMsWUFBRSxlQUFlO0FBQ2pCLGNBQUksS0FBSyxhQUFhLFdBQVcsUUFBUTtBQUN2QyxrQkFBTSxNQUFNLEtBQUssWUFBWTtBQUM3QixpQkFBSyxjQUFjO0FBQ25CLGlCQUFLLE9BQU8sWUFBWSxHQUFHO0FBQUEsVUFDN0I7QUFBQSxRQUNGLENBQUM7QUFBQSxNQUNIO0FBR0EsWUFBTSxXQUFXLEtBQUssS0FBSyxjQUEyQix5QkFBeUI7QUFDL0UsVUFBSSxVQUFVO0FBQ1osaUJBQVMsaUJBQWlCLFlBQVksQ0FBQyxNQUFNLEVBQUUsZUFBZSxDQUFDO0FBQy9ELGlCQUFTLGlCQUFpQixRQUFRLENBQUMsTUFBTTtBQUN2QyxZQUFFLGVBQWU7QUFDakIsY0FBSSxLQUFLLGFBQWEsV0FBVyxTQUFTO0FBQ3hDLGtCQUFNLE1BQU0sS0FBSyxZQUFZO0FBQzdCLGlCQUFLLGNBQWM7QUFDbkIsaUJBQUssT0FBTyxnQkFBZ0IsR0FBRztBQUFBLFVBQ2pDO0FBQUEsUUFDRixDQUFDO0FBQUEsTUFDSDtBQUdBLFdBQUssS0FBSyxpQkFBOEIsbURBQW1ELEVBQUUsUUFBUSxDQUFDLE9BQU87QUFDM0csV0FBRyxpQkFBaUIsY0FBYyxNQUFNO0FBQ3RDLGNBQUksS0FBSyxXQUFXLE9BQVE7QUFDNUIsY0FBSSxHQUFHLFFBQVEsVUFBVTtBQUN2QixpQkFBSyxjQUFjLEVBQUUsVUFBVSxHQUFHLFFBQVEsU0FBcUI7QUFBQSxVQUNqRSxXQUFXLEdBQUcsUUFBUSxTQUFTO0FBQzdCLGlCQUFLLGNBQWMsRUFBRSxTQUFTLEdBQUcsUUFBUSxRQUEyQjtBQUFBLFVBQ3RFLFdBQVcsR0FBRyxRQUFRLFFBQVE7QUFDNUIsa0JBQU0sT0FBTyxHQUFHLFFBQVEsT0FBTyxJQUM1QixNQUFNLEdBQUcsRUFDVCxPQUFPLE9BQU87QUFDakIsaUJBQUssY0FBYztBQUFBLGNBQ2pCLFFBQVEsR0FBRyxRQUFRO0FBQUEsY0FDbkIsVUFBVSxHQUFHLFFBQVEsYUFBYTtBQUFBLGNBQ2xDLFVBQVU7QUFBQSxZQUNaO0FBQUEsVUFDRjtBQUNBLGVBQUssb0JBQW9CLEdBQUcsc0JBQXNCO0FBQ2xELGVBQUssaUJBQWlCO0FBQUEsUUFDeEIsQ0FBQztBQUNELFdBQUcsaUJBQWlCLGNBQWMsTUFBTTtBQUN0QyxlQUFLLGNBQWM7QUFDbkIsZUFBSyxvQkFBb0I7QUFDekIsZUFBSyxpQkFBaUI7QUFBQSxRQUN4QixDQUFDO0FBQUEsTUFDSCxDQUFDO0FBRUQsVUFBSSxLQUFLLGVBQWUsS0FBSyxtQkFBbUI7QUFDOUMsYUFBSyxnQkFBZ0I7QUFBQSxNQUN2QjtBQUFBLElBQ0Y7QUFBQTtBQUFBLElBSVEsc0JBQ04sR0FDQSxRQUNBLEtBQ0EsV0FDTTtBQUNOLFlBQU0sSUFBSSxLQUFLLE9BQU87QUFDdEIsVUFBSSxFQUFFLFVBQVUsYUFBYztBQUM5QixVQUFJLEVBQUUsZ0JBQWdCLFdBQVcsRUFBRSxXQUFXLEVBQUc7QUFHakQsVUFBSSxFQUFFLGdCQUFpQjtBQUN2QixVQUFJLEVBQUUsaUJBQWlCO0FBQ3JCLGNBQU0sZUFBZSxFQUFFLFdBQVcsS0FBSyxDQUFDLE1BQU0sRUFBRSxRQUFRLEVBQUUsZUFBZTtBQUN6RSxZQUFJLGNBQWMsU0FBUyxRQUFTO0FBQUEsTUFDdEM7QUFFQSxZQUFNLFNBQVMsT0FBTyxRQUFxQixrQkFBa0I7QUFDN0QsVUFBSSxDQUFDLE9BQVE7QUFFYixZQUFNLE9BQU8sT0FBTyxzQkFBc0I7QUFDMUMsV0FBSyxpQkFBaUI7QUFFdEIsV0FBSyxZQUFZO0FBQUEsUUFDZixXQUFXLEVBQUU7QUFBQSxRQUNiO0FBQUEsUUFDQTtBQUFBLFFBQ0EsUUFBUSxFQUFFO0FBQUEsUUFDVixRQUFRLEVBQUU7QUFBQSxRQUNWLFNBQVMsRUFBRSxVQUFVLEtBQUs7QUFBQSxRQUMxQixTQUFTLEVBQUUsVUFBVSxLQUFLO0FBQUEsUUFDMUIsT0FBTyxFQUFFO0FBQUEsUUFDVCxRQUFRO0FBQUEsUUFDUixjQUFjO0FBQUEsUUFDZCxjQUFjO0FBQUEsUUFDZCxTQUFTO0FBQUEsUUFDVCxhQUFhO0FBQUEsUUFDYixhQUFhLENBQUM7QUFBQSxRQUNkLGFBQWE7QUFBQSxRQUNiLGNBQWM7QUFBQSxNQUNoQjtBQUVBLGFBQU8saUJBQWlCLGVBQWUsS0FBSyxrQkFBa0IsRUFBRSxTQUFTLE1BQU0sQ0FBQztBQUNoRixhQUFPLGlCQUFpQixhQUFhLEtBQUssY0FBYztBQUN4RCxhQUFPLGlCQUFpQixpQkFBaUIsS0FBSyxjQUFjO0FBQUEsSUFDOUQ7QUFBQSxJQUVRLHVCQUF1QixHQUF1QjtBQUNwRCxZQUFNLE9BQU8sS0FBSztBQUNsQixVQUFJLENBQUMsUUFBUSxFQUFFLGNBQWMsS0FBSyxVQUFXO0FBRTdDLFlBQU0sT0FBTyxLQUFLLE1BQU0sRUFBRSxVQUFVLEtBQUssUUFBUSxFQUFFLFVBQVUsS0FBSyxNQUFNO0FBQ3hFLFVBQUksQ0FBQyxLQUFLLFFBQVE7QUFDaEIsWUFBSSxPQUFPLEVBQUc7QUFHZCxhQUFLLFNBQVM7QUFDZCxhQUFLLHlCQUF5QjtBQUM5QixhQUFLLGNBQWM7QUFDbkIsYUFBSyxvQkFBb0I7QUFDekIsYUFBSyxpQkFBaUI7QUFFdEIsY0FBTSxXQUFXLEtBQUssYUFBYSxzQkFBc0I7QUFDekQsY0FBTSxRQUFRLEtBQUssYUFBYSxVQUFVLElBQUk7QUFDOUMsY0FBTSxVQUFVLE9BQU8sVUFBVTtBQUNqQyxjQUFNLFVBQVUsSUFBSSxrQkFBa0I7QUFDdEMsY0FBTSxNQUFNLFFBQVEsR0FBRyxTQUFTLEtBQUs7QUFDckMsY0FBTSxNQUFNLFNBQVMsR0FBRyxTQUFTLE1BQU07QUFDdkMsaUJBQVMsS0FBSyxZQUFZLEtBQUs7QUFDL0IsYUFBSyxVQUFVO0FBRWYsYUFBSyxhQUFhLFVBQVUsSUFBSSxnQkFBZ0I7QUFFaEQsY0FBTUMsYUFBWSxLQUFLLEtBQUssY0FBMkIsNEJBQTRCO0FBQ25GLFlBQUlBLFlBQVc7QUFDYixVQUFBQSxXQUFVLFVBQVUsSUFBSSxlQUFlO0FBR3ZDLGdCQUFNLFFBQVEsTUFBTSxLQUFLQSxXQUFVLGlCQUE4QixrQkFBa0IsQ0FBQztBQUNwRixlQUFLLGNBQWMsTUFDaEIsT0FBTyxDQUFDLE1BQU0sT0FBTyxFQUFFLFFBQVEsY0FBYyxFQUFFLE1BQU0sS0FBSyxTQUFTLEVBQ25FLElBQUksQ0FBQyxNQUFNO0FBQ1Ysa0JBQU0sSUFBSSxFQUFFLHNCQUFzQjtBQUNsQyxtQkFBTztBQUFBLGNBQ0wsUUFBUTtBQUFBLGNBQ1IsTUFBTSxFQUFFO0FBQUEsY0FDUixPQUFPLEVBQUU7QUFBQSxjQUNULFNBQVMsRUFBRSxPQUFPLEVBQUUsUUFBUTtBQUFBLFlBQzlCO0FBQUEsVUFDRixDQUFDO0FBRUgsZ0JBQU0sWUFBWSxTQUFTLGNBQWMsS0FBSztBQUM5QyxvQkFBVSxZQUFZO0FBQ3RCLG9CQUFVLE1BQU0sVUFBVTtBQUMxQixVQUFBQSxXQUFVLFlBQVksU0FBUztBQUMvQixlQUFLLGNBQWM7QUFBQSxRQUNyQjtBQUVBLGNBQU1DLFlBQVcsS0FBSyxLQUFLLGNBQTJCLHlCQUF5QjtBQUMvRSxRQUFBQSxXQUFVLFVBQVUsSUFBSSxpQkFBaUI7QUFBQSxNQUMzQztBQUVBLFVBQUksRUFBRSxXQUFZLEdBQUUsZUFBZTtBQUduQyxVQUFJLEtBQUssU0FBUztBQUNoQixjQUFNLEtBQUssS0FBSyxJQUFJLEtBQUssS0FBSyxJQUFJLEtBQUssRUFBRSxVQUFVLEtBQUssU0FBUyxHQUFHLENBQUM7QUFDckUsYUFBSyxRQUFRLEVBQUU7QUFDZixjQUFNLEtBQUssRUFBRSxVQUFVLEtBQUs7QUFDNUIsY0FBTSxLQUFLLEVBQUUsVUFBVSxLQUFLO0FBQzVCLGFBQUssUUFBUSxNQUFNLFlBQVksZUFBZSxHQUFHLFFBQVEsQ0FBQyxDQUFDLE9BQU8sR0FBRyxRQUFRLENBQUMsQ0FBQyw2QkFBNkIsR0FBRyxRQUFRLENBQUMsQ0FBQztBQUFBLE1BQzNIO0FBR0EsWUFBTSxXQUFXLEtBQUssS0FBSyxjQUEyQix5QkFBeUI7QUFDL0UsVUFBSSxhQUFhO0FBQ2pCLFVBQUksVUFBVTtBQUNaLGNBQU0sS0FBSyxTQUFTLHNCQUFzQjtBQUMxQyxjQUFNLE1BQU07QUFDWixxQkFDRSxFQUFFLFdBQVcsR0FBRyxPQUFPLE9BQ3ZCLEVBQUUsV0FBVyxHQUFHLFFBQVEsT0FDeEIsRUFBRSxXQUFXLEdBQUcsTUFBTSxPQUN0QixFQUFFLFdBQVcsR0FBRyxTQUFTO0FBQzNCLGlCQUFTLFVBQVUsT0FBTyxjQUFjLFVBQVU7QUFBQSxNQUNwRDtBQUVBLFdBQUssZUFBZTtBQUNwQixXQUFLLFNBQVMsVUFBVSxPQUFPLGFBQWEsVUFBVTtBQUV0RCxVQUFJLFlBQVk7QUFDZCxZQUFJLEtBQUssWUFBYSxNQUFLLFlBQVksTUFBTSxVQUFVO0FBQ3ZELG1CQUFXLEtBQUssS0FBSyxhQUFhO0FBQ2hDLFlBQUUsT0FBTyxVQUFVLE9BQU8sY0FBYyxhQUFhO0FBQUEsUUFDdkQ7QUFDQTtBQUFBLE1BQ0Y7QUFHQSxZQUFNLFlBQVksS0FBSyxLQUFLLGNBQTJCLDRCQUE0QjtBQUNuRixVQUFJLENBQUMsYUFBYSxLQUFLLFlBQVksV0FBVyxHQUFHO0FBQy9DLGFBQUssY0FBYztBQUNuQixZQUFJLEtBQUssWUFBYSxNQUFLLFlBQVksTUFBTSxVQUFVO0FBQ3ZEO0FBQUEsTUFDRjtBQUVBLFVBQUksWUFBWSxLQUFLLFlBQVk7QUFDakMsZUFBUyxJQUFJLEdBQUcsSUFBSSxLQUFLLFlBQVksUUFBUSxLQUFLO0FBQ2hELFlBQUksRUFBRSxVQUFVLEtBQUssWUFBWSxDQUFDLEVBQUUsU0FBUztBQUMzQyxzQkFBWTtBQUNaO0FBQUEsUUFDRjtBQUFBLE1BQ0Y7QUFDQSxXQUFLLGNBQWM7QUFHbkIsVUFBSSxLQUFLLGFBQWE7QUFDcEIsY0FBTSxZQUFZLFVBQVUsc0JBQXNCO0FBQ2xELFlBQUksYUFBYTtBQUNqQixZQUFJLGNBQWMsR0FBRztBQUNuQix1QkFBYSxLQUFLLFlBQVksQ0FBQyxFQUFFLE9BQU8sVUFBVSxPQUFPO0FBQUEsUUFDM0QsV0FBVyxjQUFjLEtBQUssWUFBWSxRQUFRO0FBQ2hELHVCQUFhLEtBQUssWUFBWSxLQUFLLFlBQVksU0FBUyxDQUFDLEVBQUUsUUFBUSxVQUFVLE9BQU87QUFBQSxRQUN0RixPQUFPO0FBQ0wsd0JBQ0csS0FBSyxZQUFZLFlBQVksQ0FBQyxFQUFFLFFBQVEsS0FBSyxZQUFZLFNBQVMsRUFBRSxRQUFRLElBQzdFLFVBQVU7QUFBQSxRQUNkO0FBQ0EsY0FBTSxXQUFXLEtBQUssSUFBSSxHQUFHLEtBQUssSUFBSSxVQUFVLFFBQVEsR0FBRyxVQUFVLENBQUM7QUFDdEUsYUFBSyxZQUFZLE1BQU0sT0FBTyxHQUFHLFNBQVMsUUFBUSxDQUFDLENBQUM7QUFDcEQsYUFBSyxZQUFZLE1BQU0sVUFBVTtBQUFBLE1BQ25DO0FBR0EsZUFBUyxJQUFJLEdBQUcsSUFBSSxLQUFLLFlBQVksUUFBUSxLQUFLO0FBQ2hELGNBQU0sT0FBTyxLQUFLLFlBQVksQ0FBQyxFQUFFO0FBQ2pDLFlBQUksY0FBYyxLQUFLLFdBQVc7QUFDaEMsZUFBSyxVQUFVLE9BQU8sY0FBYyxNQUFNLFlBQVksQ0FBQztBQUN2RCxlQUFLLFVBQVUsT0FBTyxlQUFlLE1BQU0sU0FBUztBQUFBLFFBQ3RELE9BQU87QUFDTCxlQUFLLFVBQVUsT0FBTyxjQUFjLGFBQWE7QUFBQSxRQUNuRDtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsSUFFUSxxQkFBcUIsR0FBdUI7QUFDbEQsWUFBTSxPQUFPLEtBQUs7QUFDbEIsVUFBSSxDQUFDLFFBQVEsRUFBRSxjQUFjLEtBQUssVUFBVztBQUU3QyxZQUFNLEVBQUUsUUFBUSxLQUFLLFdBQVcsYUFBYSxhQUFhLElBQUk7QUFDOUQsV0FBSyxpQkFBaUI7QUFFdEIsVUFBSSxRQUFRO0FBQ1YsZUFBTyxXQUFXLE1BQU07QUFDdEIsZUFBSyx5QkFBeUI7QUFBQSxRQUNoQyxHQUFHLENBQUM7QUFDSixZQUFJLGNBQWM7QUFDaEIsZUFBSyxPQUFPLGdCQUFnQixHQUFHO0FBQUEsUUFDakMsV0FBVyxnQkFBZ0IsV0FBVztBQUNwQyxlQUFLLE9BQU8sYUFBYSxXQUFXLFdBQVc7QUFBQSxRQUNqRDtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsSUFFUSxtQkFBeUI7QUFDL0IsWUFBTSxPQUFPLEtBQUs7QUFDbEIsVUFBSSxDQUFDLEtBQU07QUFDWCxXQUFLLFlBQVk7QUFFakIsYUFBTyxvQkFBb0IsZUFBZSxLQUFLLGdCQUFnQjtBQUMvRCxhQUFPLG9CQUFvQixhQUFhLEtBQUssY0FBYztBQUMzRCxhQUFPLG9CQUFvQixpQkFBaUIsS0FBSyxjQUFjO0FBRS9ELFdBQUssU0FBUyxPQUFPO0FBQ3JCLFdBQUssYUFBYSxPQUFPO0FBQ3pCLFdBQUssYUFBYSxVQUFVLE9BQU8sZ0JBQWdCO0FBQ25ELGlCQUFXLEtBQUssS0FBSyxhQUFhO0FBQ2hDLFVBQUUsT0FBTyxVQUFVLE9BQU8sY0FBYyxhQUFhO0FBQUEsTUFDdkQ7QUFFQSxZQUFNLFlBQVksS0FBSyxLQUFLLGNBQTJCLDRCQUE0QjtBQUNuRixpQkFBVyxVQUFVLE9BQU8sZUFBZTtBQUUzQyxZQUFNLFdBQVcsS0FBSyxLQUFLLGNBQTJCLHlCQUF5QjtBQUMvRSxnQkFBVSxVQUFVLE9BQU8sbUJBQW1CLFlBQVk7QUFBQSxJQUM1RDtBQUFBO0FBQUEsSUFJQSxNQUFjLHNCQUFxQztBQUNqRCxVQUFJO0FBQ0YsWUFBSSxTQUFTLG1CQUFtQjtBQUM5QixjQUFJO0FBQ0YsWUFBQyxPQUFPLGFBQXlDLFNBQVM7QUFBQSxVQUM1RCxRQUFRO0FBQUEsVUFFUjtBQUNBLGdCQUFNLFNBQVMsZUFBZTtBQUM5QixlQUFLLG1CQUFtQjtBQUN4QixlQUFLLE9BQU87QUFDWjtBQUFBLFFBQ0Y7QUFFQSxjQUFNLFNBQVMsU0FBUztBQUN4QixZQUFJLE9BQU8sT0FBTyxzQkFBc0IsWUFBWTtBQUNsRCxnQkFBTSxPQUFPLGtCQUFrQjtBQUFBLFFBQ2pDO0FBQ0EsY0FBTSxjQUFjLE9BQU87QUFDM0IsWUFBSSxlQUFlLE9BQU8sWUFBWSxTQUFTLFlBQVk7QUFDekQsZ0JBQU0sWUFBWSxLQUFLLFdBQVc7QUFDbEMsZUFBSyxtQkFBbUI7QUFDeEIsZUFBSyxPQUFPLFlBQVksaUJBQWlCO0FBQ3pDO0FBQUEsUUFDRjtBQUVBLGFBQUssbUJBQW1CO0FBQ3hCLGFBQUssT0FBTyxZQUFZLG1CQUFtQjtBQUFBLE1BQzdDLFFBQVE7QUFFTixhQUFLLG1CQUFtQjtBQUN4QixhQUFLLE9BQU8sWUFBWSxtQkFBbUI7QUFBQSxNQUM3QztBQUFBLElBQ0Y7QUFBQTtBQUFBLElBSVEsbUJBQXlCO0FBQy9CLFlBQU0sV0FBVyxLQUFLLEtBQUssY0FBYyxlQUFlO0FBQ3hELFVBQUksU0FBVSxVQUFTLE9BQU87QUFDOUIsWUFBTSxPQUFPLEtBQUssY0FBYztBQUNoQyxVQUFJLE1BQU07QUFDUixhQUFLLEtBQUssbUJBQW1CLGFBQWEsSUFBSTtBQUM5QyxhQUFLLGdCQUFnQjtBQUFBLE1BQ3ZCO0FBQUEsSUFDRjtBQUFBLElBRVEsa0JBQXdCO0FBQzlCLFlBQU0sTUFBTSxLQUFLLEtBQUssY0FBMkIsZUFBZTtBQUNoRSxVQUFJLENBQUMsSUFBSztBQUVWLFlBQU0sU0FBUztBQUNmLFlBQU0sTUFBTTtBQUNaLFlBQU0sS0FBSyxPQUFPO0FBQ2xCLFlBQU0sS0FBSyxPQUFPO0FBQ2xCLFlBQU0sT0FBTyxJQUFJLGVBQWU7QUFDaEMsWUFBTSxPQUFPLElBQUksZ0JBQWdCO0FBQ2pDLFlBQU0sU0FBUyxLQUFLO0FBRXBCLFVBQUksQ0FBQyxRQUFRO0FBQ1gsWUFBSSxNQUFNLE9BQU8sR0FBRyxNQUFNO0FBQzFCLFlBQUksTUFBTSxNQUFNLEdBQUcsS0FBSyxJQUFJLFFBQVEsRUFBRSxDQUFDO0FBQ3ZDO0FBQUEsTUFDRjtBQUdBLFVBQUk7QUFDSixVQUFJO0FBQ0osVUFBSSxLQUFLLGFBQWEsVUFBVTtBQUM5QixlQUFPLE9BQU8sT0FBTyxPQUFPO0FBQzVCLGNBQU0sT0FBTyxNQUFNLE9BQU8sU0FBUyxJQUFJLE9BQU87QUFDOUMsWUFBSSxPQUFPLFFBQVE7QUFDakIsaUJBQU8sS0FBSyxPQUFPO0FBQ25CLGdCQUFNLE9BQU8sTUFBTSxPQUFPO0FBQUEsUUFDNUI7QUFBQSxNQUNGLE9BQU87QUFFTCxlQUFPLE9BQU8sT0FBTyxPQUFPLFFBQVEsSUFBSSxPQUFPO0FBQy9DLGNBQU0sT0FBTyxNQUFNLE9BQU87QUFFMUIsWUFBSSxNQUFNLFNBQVMsSUFBSTtBQUNyQixnQkFBTSxPQUFPLFNBQVM7QUFBQSxRQUN4QjtBQUFBLE1BQ0Y7QUFHQSxhQUFPLEtBQUssSUFBSSxRQUFRLEtBQUssSUFBSSxLQUFLLE9BQU8sUUFBUSxJQUFJLENBQUM7QUFDMUQsWUFBTSxLQUFLLElBQUksUUFBUSxLQUFLLElBQUksS0FBSyxPQUFPLFFBQVEsR0FBRyxDQUFDO0FBR3hELFlBQU0sV0FBVyxLQUFLLEtBQUssY0FBMkIseUJBQXlCO0FBQy9FLFVBQUksVUFBVTtBQUNaLGNBQU0sS0FBSyxTQUFTLHNCQUFzQjtBQUMxQyxjQUFNLGVBQ0osT0FBTyxHQUFHLFFBQVEsS0FDbEIsT0FBTyxPQUFPLEdBQUcsT0FBTyxLQUN4QixNQUFNLEdBQUcsU0FBUyxLQUNsQixNQUFNLE9BQU8sR0FBRyxNQUFNO0FBQ3hCLFlBQUksY0FBYztBQUVoQixjQUFJLEdBQUcsT0FBTyxPQUFPLE9BQU8sUUFBUTtBQUNsQyxtQkFBTyxHQUFHLE9BQU8sT0FBTztBQUFBLFVBQzFCLE9BQU87QUFDTCxrQkFBTSxLQUFLLElBQUksUUFBUSxHQUFHLE1BQU0sT0FBTyxHQUFHO0FBQUEsVUFDNUM7QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUVBLFVBQUksTUFBTSxPQUFPLEdBQUcsS0FBSyxNQUFNLElBQUksQ0FBQztBQUNwQyxVQUFJLE1BQU0sTUFBTSxHQUFHLEtBQUssTUFBTSxHQUFHLENBQUM7QUFBQSxJQUNwQztBQUFBLElBRVEsV0FBVyxLQUFxQjtBQUN0QyxhQUFPLElBQ0osUUFBUSxNQUFNLE9BQU8sRUFDckIsUUFBUSxNQUFNLE1BQU0sRUFDcEIsUUFBUSxNQUFNLE1BQU0sRUFDcEIsUUFBUSxNQUFNLFFBQVE7QUFBQSxJQUMzQjtBQUFBLEVBQ0Y7OztBQ2xtRkEsV0FBUyxZQUFrQjtBQUN6QixVQUFNLE9BQU8sU0FBUyxlQUFlLEtBQUs7QUFDMUMsUUFBSSxDQUFDLEtBQU07QUFFWCxVQUFNLFNBQVMsSUFBSSxXQUFXLElBQUk7QUFDbEMsUUFBSSxhQUFhLE1BQU0sTUFBTTtBQUc3QixnQkFBWSxVQUFVLEVBQUUsS0FBSyxDQUFDLFVBQVU7QUFDdEMsVUFBSSxVQUFVLFFBQVEsVUFBVSxNQUFNO0FBQ3BDLGVBQU8sWUFBWSxLQUFhO0FBQUEsTUFDbEM7QUFBQSxJQUNGLENBQUM7QUFDRCxnQkFBWSxXQUFXLEVBQUUsS0FBSyxDQUFDLFVBQVU7QUFDdkMsVUFBSSxVQUFVLElBQUssUUFBTyxnQkFBZ0IsS0FBSztBQUFBLGVBQ3RDLFVBQVUsSUFBSyxRQUFPLGdCQUFnQixJQUFJO0FBQUEsSUFDckQsQ0FBQztBQUNELGdCQUFZLFdBQVcsRUFBRSxLQUFLLENBQUMsVUFBVTtBQUN2QyxVQUFJLFVBQVUsSUFBSyxRQUFPLGdCQUFnQixLQUFLO0FBQUEsZUFDdEMsVUFBVSxJQUFLLFFBQU8sZ0JBQWdCLElBQUk7QUFBQSxJQUNyRCxDQUFDO0FBQ0QsZ0JBQVksYUFBYSxFQUFFLEtBQUssQ0FBQyxVQUFVO0FBQ3pDLFVBQUksVUFBVSxXQUFXLFVBQVUsUUFBUTtBQUN6QyxlQUFPLFVBQVUsS0FBSztBQUFBLE1BQ3hCO0FBQUEsSUFDRixDQUFDO0FBQ0QseUJBQXFCLEVBQUUsS0FBSyxDQUFDLFdBQVc7QUFDdEMsVUFBSSxRQUFRO0FBQ1YsZUFBTyxtQkFBbUIsTUFBTTtBQUFBLE1BQ2xDO0FBQUEsSUFDRixDQUFDO0FBQ0QsZ0NBQTRCLE1BQU0sT0FBTyxXQUFXO0FBR3BELFFBQUksV0FBVyxZQUFZLElBQUk7QUFDL0IsVUFBTSxPQUFPLENBQUMsUUFBZ0I7QUFDNUIsWUFBTSxLQUFLLEtBQUssSUFBSSxLQUFLLEtBQUssSUFBSSxJQUFJLE1BQU0sWUFBWSxHQUFJLENBQUM7QUFDN0QsaUJBQVc7QUFDWCxhQUFPLEtBQUssRUFBRTtBQUNkLDRCQUFzQixJQUFJO0FBQUEsSUFDNUI7QUFDQSwwQkFBc0IsSUFBSTtBQUcxQixXQUFPLGlCQUFpQixXQUFXLENBQUMsTUFBTTtBQUN4QyxVQUFJLENBQUMsT0FBTyxNQUFNLFdBQVcsT0FBTyxNQUFNLFVBQVUsYUFBYztBQUNsRSxVQUFJLEVBQUUsUUFBUSxPQUFPLEVBQUUsUUFBUSxLQUFLO0FBQ2xDLGVBQU8sV0FBVztBQUFBLE1BQ3BCLFdBQVcsRUFBRSxRQUFRLE9BQU8sRUFBRSxRQUFRLEtBQUs7QUFDekMsZUFBTyxpQkFBaUI7QUFBQSxNQUMxQixXQUFXLEVBQUUsUUFBUSxPQUFPLEVBQUUsUUFBUSxLQUFLO0FBQ3pDLGVBQU8sWUFBWTtBQUFBLE1BQ3JCLFdBQVcsRUFBRSxRQUFRLE9BQU8sRUFBRSxRQUFRLFNBQVM7QUFDN0MsVUFBRSxlQUFlO0FBQ2pCLGVBQU8sWUFBWTtBQUFBLE1BQ3JCO0FBQUEsSUFDRixDQUFDO0FBR0QsVUFBTSxTQUFxQjtBQUFBLE1BQ3pCLElBQUksUUFBUTtBQUNWLGNBQU0sSUFBSSxPQUFPO0FBQ2pCLGNBQU1DLFVBQTJDLENBQUMsRUFBRSxVQUNoRCxVQUNBLEVBQUUsVUFBVSxjQUNWLGFBQ0E7QUFDTixlQUFPO0FBQUEsVUFDTCxRQUFBQTtBQUFBLFVBQ0EsT0FBTyxFQUFFLGFBQWEsTUFBTSxFQUFFLGdCQUFnQixNQUFNLEVBQUUsUUFBUTtBQUFBLFVBQzlELE9BQU8sRUFBRTtBQUFBLFVBQ1QsT0FBTyxFQUFFO0FBQUEsVUFDVCxPQUFPLEVBQUU7QUFBQSxVQUNULFVBQVUsRUFBRTtBQUFBLFVBQ1osTUFBTSxFQUFFO0FBQUEsVUFDUixTQUFTLEVBQUU7QUFBQSxVQUNYLFlBQVksRUFBRTtBQUFBLFVBQ2QsWUFBWSxFQUFFLFlBQVk7QUFBQSxVQUMxQixXQUFXLEVBQUUsV0FBVztBQUFBLFVBQ3hCLE1BQU0sRUFBRTtBQUFBLFVBQ1IsWUFBWSxFQUFFO0FBQUEsVUFDZCxRQUFRLEVBQUU7QUFBQSxVQUNWLGFBQWEsRUFBRTtBQUFBLFVBQ2YsY0FBYyxFQUFFO0FBQUEsVUFDaEIsY0FBYyxFQUFFO0FBQUEsVUFDaEIsUUFBUSxFQUFFO0FBQUEsVUFDVixpQkFBaUIsRUFBRTtBQUFBLFVBQ25CLGVBQWUsRUFBRSxhQUFhO0FBQUEsVUFDOUIsYUFBYSxPQUFPO0FBQUEsVUFDcEIsUUFBUTtBQUFBLFlBQ04sSUFBSSxFQUFFO0FBQUEsWUFDTixNQUFNLEVBQUU7QUFBQSxZQUNSLFNBQVMsRUFBRTtBQUFBLFlBQ1gsT0FBTyxFQUFFLFlBQVk7QUFBQSxZQUNyQixNQUFNLEVBQUUsV0FBVztBQUFBLFVBQ3JCO0FBQUEsUUFDRjtBQUFBLE1BQ0Y7QUFBQSxNQUNBLElBQUksU0FBaUI7QUFDbkIsY0FBTSxPQUFPLElBQUk7QUFDakIsY0FBTSxRQUFRLEtBQUssSUFBSSxHQUFHLEtBQUssTUFBTSxVQUFVLElBQUksQ0FBQztBQUNwRCxpQkFBUyxJQUFJLEdBQUcsSUFBSSxPQUFPLEtBQUs7QUFDOUIsaUJBQU8sS0FBSyxJQUFJO0FBQUEsUUFDbEI7QUFBQSxNQUNGO0FBQUEsTUFDQSxRQUFRO0FBQ04sZUFBTyxVQUFVLElBQUk7QUFBQSxNQUN2QjtBQUFBLE1BQ0EsU0FBUztBQUNQLGVBQU8sVUFBVSxLQUFLO0FBQUEsTUFDeEI7QUFBQSxNQUNBLGVBQWU7QUFDYixlQUFPLE9BQU87QUFBQSxNQUNoQjtBQUFBLE1BQ0EsaUJBQWlCO0FBQ2YsZUFBTyxPQUFPO0FBQUEsTUFDaEI7QUFBQSxJQUNGO0FBRUEsV0FBTyxPQUFPO0FBQUEsRUFDaEI7QUFFQSxNQUFJLFNBQVMsZUFBZSxXQUFXO0FBQ3JDLGFBQVMsaUJBQWlCLG9CQUFvQixTQUFTO0FBQUEsRUFDekQsT0FBTztBQUNMLGNBQVU7QUFBQSxFQUNaOyIsCiAgIm5hbWVzIjogWyJhdHRhY2tlciIsICJib2FyZFpvbmUiLCAic2VsbFpvbmUiLCAic2NyZWVuIl0KfQo=
