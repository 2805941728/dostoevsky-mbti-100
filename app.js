const options = [
  ["强烈反对", -2],
  ["有点反对", -1],
  ["说不清", 0],
  ["有点同意", 1],
  ["强烈同意", 2]
];

const hints = [
  "不要想“我应该怎样”，想“我通常怎样”。",
  "选太久时，地下室人格会接管鼠标。",
  "诚实作答，比显得高级更有用。",
  "你不是在考试，你是在给自己留口供。",
  "如果两个答案都像你，选更常发生的那个。"
];

const STORAGE_KEY = "inktype-100-progress-v2";

const phaseInfo = {
  EI: ["第一卷", "外部世界与内在房间"],
  SN: ["第二卷", "具体现实与意义预感"],
  TF: ["第三卷", "清醒审判与慈悲理解"],
  JP: ["第四卷", "秩序边界与开放可能"]
};

const scoreCopy = {
  EI: {
    left: "你更需要独处、回想和少数稳定关系来恢复能量。",
    right: "你更容易通过见人、表达和现场互动点燃自己。"
  },
  SN: {
    left: "你会先抓住事实、经验和细节，让意义落到地面。",
    right: "你会先看见象征、结构和可能性，让现实打开缝隙。"
  },
  TF: {
    left: "你习惯用原则、逻辑和责任划清边界。",
    right: "你习惯把处境、痛苦和关系放进判断里。"
  },
  JP: {
    left: "你更相信开放、弹性和临场变化能保留真相。",
    right: "你更相信秩序、计划和承诺能保护自由。"
  }
};

function initParticleField() {
  const canvas = document.querySelector("#particleField");
  if (!canvas) return;

  const context = canvas.getContext("2d");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const motionScale = reducedMotion ? .45 : 1;
  const particles = [];
  const pointer = { x: window.innerWidth / 2, y: window.innerHeight / 2, active: false };
  const colors = [
    [211, 19, 42],
    [196, 164, 109],
    [238, 229, 221]
  ];
  let width = 0;
  let height = 0;
  let lastSpawn = 0;

  function resize() {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * ratio);
    canvas.height = Math.floor(height * ratio);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
  }

  function spawn(x, y, amount = 5) {
    const count = Math.max(1, Math.round(amount * motionScale));
    for (let i = 0; i < count; i += 1) {
      const angle = Math.random() * Math.PI * 2;
      const speed = (.35 + Math.random() * 1.6) * motionScale;
      const color = colors[Math.floor(Math.random() * colors.length)];
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: (1.1 + Math.random() * 2.6) * (reducedMotion ? .82 : 1),
        life: reducedMotion ? 26 + Math.random() * 18 : 42 + Math.random() * 32,
        maxLife: reducedMotion ? 44 : 74,
        color
      });
    }
    const limit = reducedMotion ? 70 : 170;
    if (particles.length > limit) particles.splice(0, particles.length - limit);
  }

  function move(event) {
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    pointer.active = true;
    const now = performance.now();
    if (now - lastSpawn > 18) {
      spawn(pointer.x, pointer.y, 4);
      lastSpawn = now;
    }
  }

  function draw() {
    context.clearRect(0, 0, width, height);
    context.globalCompositeOperation = "lighter";

    for (let i = particles.length - 1; i >= 0; i -= 1) {
      const item = particles[i];
      item.x += item.vx;
      item.y += item.vy;
      item.vx *= .985;
      item.vy *= .985;
      item.life -= 1;

      if (item.life <= 0) {
        particles.splice(i, 1);
        continue;
      }

      const alpha = Math.max(0, item.life / item.maxLife);
      const gradient = context.createRadialGradient(item.x, item.y, 0, item.x, item.y, item.size * 5);
      gradient.addColorStop(0, `rgba(${item.color[0]}, ${item.color[1]}, ${item.color[2]}, ${alpha * .9})`);
      gradient.addColorStop(1, `rgba(${item.color[0]}, ${item.color[1]}, ${item.color[2]}, 0)`);
      context.fillStyle = gradient;
      context.beginPath();
      context.arc(item.x, item.y, item.size * 5, 0, Math.PI * 2);
      context.fill();
    }

    if (!reducedMotion && !pointer.active && particles.length < 70) {
      spawn(Math.random() * width, Math.random() * height, 1);
    }

    requestAnimationFrame(draw);
  }

  window.addEventListener("resize", resize);
  window.addEventListener("pointermove", move, { passive: true });
  window.addEventListener("pointerleave", () => {
    pointer.active = false;
  });
  resize();
  draw();
}

const banks = {
  EI: [
    ["一整天和很多人打交道后，你通常还想再找人聊聊，把情绪续上。", 1],
    ["真正重要的想法，你更愿意先藏起来，独自把它想完整。", -1],
    ["陌生聚会里，只要气氛合适，你可以很快找到自己的位置。", 1],
    ["你常在事后才想清楚，刚才那场谈话里自己真正想说什么。", -1],
    ["和别人争论，会让你的观点变得更清楚、更有劲。", 1],
    ["你更喜欢一对一深谈，而不是在一群人中轮流表演观点。", -1],
    ["当你低落时，主动见人常能把你从脑内小剧场里拖出来。", 1],
    ["被太多人关注时，你会想找个角落恢复呼吸。", -1],
    ["你愿意把未成形的想法说出来，边说边修正。", 1],
    ["你更信任写下来的自我分析，而不是现场脱口而出的解释。", -1],
    ["你容易被群体情绪点燃，哪怕一开始只是旁观。", 1],
    ["你有一种‘精神地下室’，很多东西只在那里处理。", -1],
    ["新环境中，你通常会先开口打破沉默。", 1],
    ["别人问你近况时，你常需要一点时间把真实状态翻译成人话。", -1],
    ["你喜欢把人聚在一起，让事情通过关系流动起来。", 1],
    ["比起扩大社交圈，你更在乎少数关系是否经得起沉默。", -1],
    ["你倾向于通过行动和互动认识自己。", 1],
    ["你倾向于通过独处和回想认识自己。", -1],
    ["热闹场合会让你更敢表达、更像自己。", 1],
    ["热闹场合会让你变得礼貌，但不一定变得真实。", -1],
    ["你常把问题拿出去问，听见不同声音后再判断。", 1],
    ["你常把问题收回来想，直到它变成自己的语言。", -1],
    ["你愿意成为房间里推动气氛的人。", 1],
    ["你更愿意成为房间里观察暗流的人。", -1],
    ["你的能量更像火炉，需要有人在旁边，它才烧得旺。", 1]
  ],
  SN: [
    ["你做判断时，很看重事实、证据、过往经验和具体细节。", -1],
    ["你常从一件小事里看出象征、命运感或更大的结构。", 1],
    ["如果一个计划说得很美但落不到步骤，你会立刻不安。", -1],
    ["你容易被尚未发生的可能性吸引，甚至比眼前现实更吸引你。", 1],
    ["你更相信亲眼见过、亲手做过、反复验证过的东西。", -1],
    ["你更相信直觉突然连上的线索，即使暂时说不出证据。", 1],
    ["你读小说时，会特别留意房间、街道、衣服、钱和身体状态。", -1],
    ["你读小说时，会不自觉追问人物背后的精神寓意。", 1],
    ["别人讲宏大理想时，你会先问：具体怎么做？谁来承担？", -1],
    ["别人讲现实限制时，你会先想：有没有另一种可能？", 1],
    ["你喜欢清晰定义和可操作规则。", -1],
    ["你喜欢隐喻、悖论和能打开想象的概念。", 1],
    ["你更擅长发现事情哪里不符合现实条件。", -1],
    ["你更擅长发现事情背后正在形成的趋势。", 1],
    ["你通常不太愿意为了抽象意义牺牲现实稳定。", -1],
    ["如果意义足够强，你可以忍受现实层面的混乱。", 1],
    ["你更喜欢从已知案例中总结办法。", -1],
    ["你更喜欢从一个核心洞察推演出新办法。", 1],
    ["你说服别人时，会拿事实、数据、经历说话。", -1],
    ["你说服别人时，会拿愿景、比喻、结构说话。", 1],
    ["你很容易注意到别人忽略的小细节。", -1],
    ["你很容易注意到别人忽略的潜台词。", 1],
    ["你认为清醒首先是承认生活的具体重量。", -1],
    ["你认为清醒首先是看见生活背后的意义冲突。", 1],
    ["你常觉得现实像一张账单，先算清楚再谈灵魂。", -1]
  ],
  TF: [
    ["做决定时，你会努力先看原则是否一致，而不是谁会难过。", -1],
    ["做决定时，你很难不把人的处境、痛苦和关系放进判断里。", 1],
    ["你欣赏那种能把问题切干净、说清楚的人。", -1],
    ["你欣赏那种能看见人心细微处、不轻易定罪的人。", 1],
    ["当朋友犯错，你会先指出逻辑和责任。", -1],
    ["当朋友犯错，你会先确认他为什么走到这一步。", 1],
    ["你害怕善意遮住事实。", -1],
    ["你害怕正确遮住怜悯。", 1],
    ["争论时，你更在乎结论是否站得住。", -1],
    ["争论时，你更在乎对方是否被真正理解。", 1],
    ["你能接受一个判断很冷，只要它公平。", -1],
    ["你能接受一个判断不够完美，只要它保留人的尊严。", 1],
    ["你倾向于把情绪先放一边，免得影响判断。", -1],
    ["你倾向于把情绪当作重要信息，而不是噪音。", 1],
    ["面对道德难题，你会追问规则能否普遍适用。", -1],
    ["面对道德难题，你会追问具体的人会怎样受伤。", 1],
    ["你不太相信只凭动机就能减轻后果。", -1],
    ["你相信悔意和动机有时能改变一个人的意义。", 1],
    ["你更常被锋利的思想说服。", -1],
    ["你更常被真诚的痛苦说服。", 1],
    ["你愿意为了效率做出不太温柔但必要的决定。", -1],
    ["你愿意为了照顾关系放慢效率。", 1],
    ["你觉得坦白的批评比温柔的回避更负责。", -1],
    ["你觉得没有体谅的坦白有时只是另一种粗暴。", 1],
    ["你常把自己训练成审判者，因为世界需要清楚边界。", -1]
  ],
  JP: [
    ["你喜欢提前确定计划、时间表和边界。", 1],
    ["计划太早定死，会让你觉得生命被写成了行政表格。", -1],
    ["事情没收尾时，你会明显焦躁。", 1],
    ["事情保持开放时，你反而更容易看见新机会。", -1],
    ["你更愿意先决定方向，再一步步推进。", 1],
    ["你更愿意先探索一阵，再让方向自然浮出来。", -1],
    ["你喜欢清单，因为清单能把混乱钉在纸上。", 1],
    ["你讨厌清单，因为清单经常低估人的复杂性。", -1],
    ["最后期限会让你更早进入执行状态。", 1],
    ["最后期限临近时，你反而爆发出奇怪的效率。", -1],
    ["你倾向于把承诺看得很重，答应了就要完成。", 1],
    ["你倾向于给选择留余地，避免太早锁死自己。", -1],
    ["你更相信秩序能保护自由。", 1],
    ["你更相信自由需要对秩序保持一点怀疑。", -1],
    ["你喜欢把房间、文件、日程整理到可控状态。", 1],
    ["你能忍受环境乱一点，只要脑子里的可能性还活着。", -1],
    ["你做事时通常先搭框架。", 1],
    ["你做事时通常先收集素材和感觉。", -1],
    ["别人临时变卦会让你很不舒服。", 1],
    ["临时变卦虽然麻烦，但也可能带来更好的结果。", -1],
    ["你喜欢清楚地知道：下一步是什么。", 1],
    ["你不喜欢每一步都被规定，因为惊喜会被提前处决。", -1],
    ["你更像档案管理员：混乱必须编号。", 1],
    ["你更像地下室散步者：混乱里也有真相。", -1],
    ["当生活失控时，你第一反应是建立秩序。", 1]
  ]
};

const dimensionNames = {
  EI: "E/I 外部世界与内在房间",
  SN: "S/N 具体现实与意义预感",
  TF: "T/F 清醒审判与慈悲理解",
  JP: "J/P 秩序边界与开放可能"
};

const profiles = {
  INTJ: ["拉斯柯尔尼科夫式建筑师", "你会先建立一套冷峻模型，再拿自己的人生去验证它。锋利、孤独、有野心，真正的考验是别把人变成理论的燃料。", "《罪与罚》到《卡拉马佐夫兄弟》：从理论犯罪读到信仰审判。", ["理性高压", "孤独战略", "意义野心"]],
  INTP: ["地下室逻辑师", "你能拆穿漂亮话，也能拆穿自己拆穿漂亮话的动机。你不是没有答案，而是太清楚每个答案背后的裂缝。", "《地下室手记》到《群魔》：看思想怎样从房间走向街道。", ["反讽", "分析", "迟疑"]],
  INFJ: ["阿廖沙式见证者", "你像精神告解室里的听者，容易看见别人最深处的痛苦。你有直觉和慈悲，也要小心把所有人的命运都背到自己身上。", "《卡拉马佐夫兄弟》：从阿廖沙、伊凡、佐西马的对照进入。", ["洞察", "慈悲", "使命感"]],
  INFP: ["梅什金式纯真者", "你相信真诚不是幼稚，而是一种抵抗。世界会让你受伤，但你不愿用粗暴证明自己懂世界。", "《白痴》到《罪与罚》：看纯真和救赎怎样穿过羞辱。", ["真诚", "敏感", "柔软"]],
  ISTJ: ["死屋档案员", "你相信事实、责任和可验证的秩序。你不急着解释灵魂，但会记住人如何在苦难里保持形状。", "《死屋手记》：从具体经验进入陀氏世界。", ["秩序", "耐受", "现实"]],
  ISFJ: ["索尼娅式守灯人", "你把道德放进照料里，而不是挂在口号上。你温和，但并不软弱，你的坚持常发生在别人看不见的地方。", "《罪与罚》：重点看索尼娅如何陪伴坠落的人。", ["守护", "忠诚", "温柔"]],
  ISFP: ["受伤的诚实者", "你对虚伪很敏感，宁可沉默也不愿表演正确。你重视当下的真实感，也容易被强烈情绪牵动。", "《白痴》《被侮辱与被损害的人》：看真诚如何与伤害相撞。", ["真实", "感受", "不表演"]],
  ISTP: ["街角解剖者", "你不迷信宣言，更相信现场、动作和代价。你冷静、独立、反应快，但别把所有灵魂问题都处理成技术问题。", "《罪与罚》的侦查线和《群魔》的行动线。", ["冷眼", "行动", "机制"]],
  ENTJ: ["彼得堡策划者", "你能把混乱收束成路线图。你的推进力很强，危险在于为了目标过快越过人的边界。", "《群魔》：看组织、意志和灾难如何互相喂养。", ["意志", "推进", "控制"]],
  ENTP: ["伊凡式辩难者", "你擅长把任何信条逼到墙角。你迷人、危险、机敏，真正困难的是在反证之后仍然承担。", "《卡拉马佐夫兄弟》：重点看伊凡的怀疑。", ["辩难", "机敏", "怀疑"]],
  ENFJ: ["佐西马式召集者", "你能听见众人的痛苦，也会试图把破碎的人带回关系中。你的影响力来自共情和召集。", "《卡拉马佐夫兄弟》中的告解、关系和共同责任。", ["共情", "召集", "劝导"]],
  ENFP: ["命运追问者", "你被可能性和命运转折吸引，会突然相信、突然怀疑、突然奔向某个答案。你的火焰需要方向。", "《赌徒》到《卡拉马佐夫兄弟》：从激情读到意义。", ["热烈", "可能性", "跳跃"]],
  ESTJ: ["审判庭书记官", "你重视责任、规则和可执行性。你不喜欢沉溺式解释，更想知道下一步怎么处理。", "《罪与罚》的制度压力与《死屋手记》的秩序。", ["责任", "执行", "边界"]],
  ESFJ: ["会客厅调停者", "你对关系温度很敏锐，擅长维持场面，也害怕人彻底失去彼此。你的善意常带着现实触感。", "《白痴》与《被侮辱与被损害的人》：看关系网里的善意与误伤。", ["关系", "照料", "调停"]],
  ESFP: ["赌桌燃烧者", "你相信当下的强度。生命的热、羞耻、欲望和风险都能快速击中你，激情不是敌人，失向才是。", "《赌徒》：看冲动怎样变成命运的戏剧。", ["强度", "当下", "冲动"]],
  ESTP: ["现实突围者", "你敢进混乱现场，压力中反而清醒。你讨厌空谈，喜欢用行动检验真相。", "《群魔》《罪与罚》：看行动、风险和后果怎样缠住人。", ["现场", "风险", "突围"]]
};

const questions = Object.entries(banks)
  .flatMap(([dim, items]) => items.map(([text, pole], i) => ({ dim, text, pole, source: dimensionNames[dim], id: `${dim}-${i + 1}` })))
  .sort((a, b) => {
    const order = ["EI", "SN", "TF", "JP"];
    const ai = Number(a.id.split("-")[1]);
    const bi = Number(b.id.split("-")[1]);
    return ai - bi || order.indexOf(a.dim) - order.indexOf(b.dim);
  });

const state = { index: 0, answers: [] };

const intro = document.querySelector("#intro");
const quiz = document.querySelector("#quiz");
const result = document.querySelector("#result");
const method = document.querySelector("#method");
const count = document.querySelector("#count");
const bar = document.querySelector("#bar");
const dimension = document.querySelector("#dimension");
const questionText = document.querySelector("#questionText");
const choices = document.querySelector("#choices");
const backBtn = document.querySelector("#backBtn");
const hint = document.querySelector("#hint");
const phaseName = document.querySelector("#phaseName");
const phaseMeta = document.querySelector("#phaseMeta");
const phaseDots = document.querySelector("#phaseDots");
const pauseBtn = document.querySelector("#pauseBtn");
const saveNote = document.querySelector("#saveNote");
const scoreInsight = document.querySelector("#scoreInsight");
const profileCatalog = document.querySelector("#profileCatalog");

function show(screen) {
  [intro, quiz, result].forEach((item) => item.classList.add("hidden"));
  screen.classList.remove("hidden");
}

function start(options = {}) {
  const saved = options.fresh ? null : loadProgress();
  if (saved && saved.answers.length > 0) {
    state.answers = saved.answers;
    state.index = Math.min(saved.index, questions.length - 1);
  } else {
    state.index = 0;
    state.answers = [];
    clearProgress();
  }
  show(quiz);
  render();
}

function render() {
  const item = questions[state.index];
  count.textContent = `${String(state.index + 1).padStart(3, "0")} / ${questions.length}`;
  bar.style.width = `${(state.answers.length / questions.length) * 100}%`;
  phaseName.textContent = phaseInfo[item.dim][0];
  phaseMeta.textContent = phaseInfo[item.dim][1];
  renderPhaseDots(item.dim);
  dimension.textContent = item.source;
  questionText.textContent = `“${item.text}”`;
  hint.textContent = hints[state.index % hints.length];
  backBtn.disabled = state.index === 0;
  choices.innerHTML = "";

  options.forEach(([label, value]) => {
    const button = document.createElement("button");
    button.className = "choice";
    button.textContent = label;
    button.addEventListener("click", () => answer(value));
    choices.appendChild(button);
  });
}

function answer(value) {
  const item = questions[state.index];
  state.answers[state.index] = { dim: item.dim, score: value * item.pole };
  if (state.index < questions.length - 1) {
    state.index += 1;
    saveProgress();
    render();
  } else {
    bar.style.width = "100%";
    finish();
  }
}

function back() {
  if (state.index === 0) return;
  state.answers.pop();
  state.index -= 1;
  saveProgress();
  render();
}

function finish() {
  const scores = { EI: 0, SN: 0, TF: 0, JP: 0 };
  state.answers.forEach((answer) => scores[answer.dim] += answer.score);

  const type = [
    scores.EI >= 0 ? "E" : "I",
    scores.SN >= 0 ? "N" : "S",
    scores.TF >= 0 ? "F" : "T",
    scores.JP >= 0 ? "J" : "P"
  ].join("");

  const profile = profiles[type];
  document.querySelector("#typeTitle").textContent = `${type} | ${profile[0]}`;
  document.querySelector("#typeSubtitle").textContent = confidenceLine(scores);
  document.querySelector("#typeDescription").textContent = profile[1];
  document.querySelector("#reading").textContent = profile[2];
  scoreInsight.textContent = insightLine(scores);

  const tags = document.querySelector("#tags");
  tags.innerHTML = "";
  profile[3].forEach((tag) => {
    const span = document.createElement("span");
    span.textContent = tag;
    tags.appendChild(span);
  });

  renderBars(scores);
  document.querySelector("#verdict").textContent = "";
  clearProgress();
  show(result);
}

function renderPhaseDots(activeDim) {
  const dims = ["EI", "SN", "TF", "JP"];
  const activeIndex = dims.indexOf(activeDim);
  phaseDots.innerHTML = "";
  dims.forEach((dim, index) => {
    const dot = document.createElement("span");
    if (index < activeIndex) dot.className = "is-done";
    if (index === activeIndex) dot.className = "is-active";
    phaseDots.appendChild(dot);
  });
}

function saveProgress() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      index: state.index,
      answers: state.answers
    }));
  } catch (error) {
    saveNote.textContent = "当前浏览器没有开放本地保存，刷新后可能需要重测。";
  }
}

function loadProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed.answers)) return null;
    return parsed;
  } catch (error) {
    return null;
  }
}

function clearProgress() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    return;
  }
}

function updateSavedNotice() {
  const saved = loadProgress();
  if (!saved || saved.answers.length === 0) return;
  saveNote.textContent = `已保存到第 ${saved.answers.length + 1} 题，点击开始可继续。`;
}

function renderProfileCatalog() {
  const typeOrder = [
    "INTJ", "INTP", "INFJ", "INFP",
    "ISTJ", "ISFJ", "ISFP", "ISTP",
    "ENTJ", "ENTP", "ENFJ", "ENFP",
    "ESTJ", "ESFJ", "ESFP", "ESTP"
  ];
  profileCatalog.innerHTML = "";
  typeOrder.forEach((type) => {
    const [name, description, reading, tags] = profiles[type];
    const card = document.createElement("article");
    card.className = "profile-card";
    card.innerHTML = `
      <strong>${type}</strong>
      <h3>${name}</h3>
      <p>${description}</p>
      <p>${reading}</p>
      <div>${tags.map((tag) => `<span>${tag}</span>`).join("")}</div>
    `;
    profileCatalog.appendChild(card);
  });
}

function confidenceLine(scores) {
  const values = Object.values(scores).map(Math.abs);
  const avg = values.reduce((sum, item) => sum + item, 0) / values.length;
  if (avg >= 24) return "你的四维倾向相当鲜明，像一份已经签字的口供。";
  if (avg >= 14) return "你的类型轮廓比较清楚，但仍保留一些陀氏式矛盾。";
  return "你的结果有明显摇摆，说明你不是没性格，而是内部议会太热闹。";
}

function insightLine(scores) {
  return Object.entries(scores)
    .map(([dim, score]) => {
      const copy = score >= 0 ? scoreCopy[dim].right : scoreCopy[dim].left;
      const strength = Math.abs(score) >= 24 ? "很明显" : Math.abs(score) >= 12 ? "比较明显" : "还在摇摆";
      return `${dimensionNames[dim]}：${strength}。${copy}`;
    })
    .join(" ");
}

function renderBars(scores) {
  const labels = {
    EI: ["I 内倾", "E 外倾"],
    SN: ["S 经验", "N 直觉"],
    TF: ["T 思考", "F 情感"],
    JP: ["P 知觉", "J 判断"]
  };
  const wrap = document.querySelector("#scoreBars");
  wrap.innerHTML = "";
  Object.entries(scores).forEach(([dim, score]) => {
    const percent = Math.max(4, Math.min(96, 50 + score));
    const row = document.createElement("div");
    row.className = "score-row";
    row.innerHTML = `
      <div class="score-label"><span>${labels[dim][0]}</span><span>${labels[dim][1]}</span></div>
      <div class="track"><div class="fill" style="width:${percent}%"></div></div>
    `;
    wrap.appendChild(row);
  });
}

function verdict() {
  const title = document.querySelector("#typeTitle").textContent;
  const text = `判词：${title}。你不是一组字母，你是在一百个问题里反复暴露又反复修正的那个人。`;
  document.querySelector("#verdict").textContent = text;
  if (navigator.clipboard) {
    navigator.clipboard.writeText(text).catch(() => {});
  }
}

document.querySelector("#startBtn").addEventListener("click", start);
document.querySelector("#againBtn").addEventListener("click", () => start({ fresh: true }));
document.querySelector("#backBtn").addEventListener("click", back);
document.querySelector("#copyBtn").addEventListener("click", verdict);
pauseBtn.addEventListener("click", () => {
  saveProgress();
  updateSavedNotice();
  show(intro);
});
document.querySelector("#methodBtn").addEventListener("click", () => method.classList.remove("hidden"));
document.querySelector("#closeMethod").addEventListener("click", () => method.classList.add("hidden"));
initParticleField();
renderProfileCatalog();
updateSavedNotice();
