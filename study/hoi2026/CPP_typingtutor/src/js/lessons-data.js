/**
 * C++ Typing Tutor - P0 内置课程与练习题库
 * 涵盖：1.键盘基础(5阶段) 2.C++特殊符号专项(初级/中级/高级) 3.C++单词(5组+组合) 4.C++代码片段(按课程1~7课分段)
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  root.CppTyping = root.CppTyping || {};
  root.CppTyping.LessonsData = api;
})(typeof window !== 'undefined' ? window : globalThis, function () {
  'use strict';

  const MODES = [
    {
      id: 'basics',
      name: '键盘基础',
      badge: '14关系统课',
      icon: '⌨️',
      description: '从基准键位 F / J 出发，每排按键都配真实单词、短句与耐力段落，扎实练出十指盲打习惯。',
      accent: '#2563eb'
    },
    {
      id: 'symbols',
      name: 'C++ 符号专项',
      badge: '核心特色',
      icon: '｛｝',
      description: '专攻 {} [] () <> ; # 等编程高频符号，重点训练左右 Shift 异手配合。',
      accent: '#7c3aed'
    },
    {
      id: 'words',
      name: 'C++ 单词',
      badge: '边打边学',
      icon: '🔤',
      description: '输入 int、if、for、while、cout 等真实关键字，同步看懂语法小百科。',
      accent: '#0891b2'
    },
    {
      id: 'code',
      name: 'C++ 代码片段',
      badge: '同步课程',
      icon: '💻',
      description: '紧跟 C++ 课程进度（输出→变量→输入→条件→循环→数组→函数）分段敲真代码。',
      accent: '#059669'
    },
    {
      id: 'challenge',
      name: '编程挑战 · 动画演示',
      badge: '敲完即演',
      icon: '🚀',
      description: '计时挑战冒泡排序、递归阶乘等经典信奥代码，测每秒字数（CPS）并立刻动画演示运行效果！',
      accent: '#ea580c'
    }
  ];

  const COURSES = [
    {
      id: 'course_basics',
      title: '键盘基础与十指分工',
      lessonIds: [
        'basics_1', 'basics_2', 'basics_3', 'basics_4', 'basics_5',
        'basics_6', 'basics_7', 'basics_8', 'basics_9', 'basics_10',
        'basics_11', 'basics_12', 'basics_13', 'basics_14'
      ]
    },
    { id: 'course_symbols', title: 'C++ 核心符号与 Shift', lessonIds: ['sym_1', 'sym_2', 'sym_3', 'sym_4', 'sym_5', 'sym_6', 'sym_7', 'sym_8', 'sym_9'] },
    { id: 'course_io', title: '第 1 课：输出与 Hello World', lessonIds: ['word_2', 'code_1_1', 'code_1_2', 'code_1_3', 'chal_1'] },
    { id: 'course_var', title: '第 2 课：变量与基本运算', lessonIds: ['word_1', 'word_6', 'word_9', 'code_2_1', 'code_2_2'] },
    { id: 'course_input', title: '第 3 课：键盘输入 cin', lessonIds: ['code_3_1'] },
    { id: 'course_if', title: '第 4 课：条件判断 if / else', lessonIds: ['word_3', 'word_8', 'code_4_1', 'code_4_2', 'chal_2'] },
    { id: 'course_loop', title: '第 5 课：循环 for / while', lessonIds: ['word_4', 'code_5_1', 'code_5_2', 'chal_3'] },
    { id: 'course_array', title: '第 6 课：数组与排序算法', lessonIds: ['word_7', 'code_6_1', 'chal_4'] },
    { id: 'course_func', title: '第 7 课：函数与递归阶乘', lessonIds: ['word_5', 'code_7_1', 'chal_5'] },
    { id: 'course_string', title: '第 8 课：字符串 string', lessonIds: ['code_8_1'] },
    { id: 'course_algo', title: '第 9 课：打擂台与递推算法', lessonIds: ['code_9_1', 'chal_6', 'chal_7'] }
  ];

  const LESSONS = [
    // ==================== 模式一：键盘基础（14 关：键位 -> 单词 -> 短句 -> 段落） ====================
    {
      id: 'basics_1',
      mode: 'basics',
      stage: '第 1 关 · 基准核心 F J D K',
      title: '食指与中指定位（F J D K + 空格）',
      subtitle: '左右食指轻放 F 和 J 的凸起定位点，建立最核心的盲打锚点',
      courseId: 'course_basics',
      summary: '眼睛看屏幕上的双手提示，先稳稳练熟 F、J、D、K 与大拇指空格的交替节奏。',
      text: 'fff jjj ddd kkk fjf jfj dkd kdk fjdk jfkd dfjk kdfj\nff jj dd kk fjd kfj djk kdf fjdk fjdk jfkd dfjk\nfd jk df kj fjdk jfkd dkjf fjdk jfkd'
    },
    {
      id: 'basics_2',
      mode: 'basics',
      stage: '第 2 关 · 基准全行 + 真实单词',
      title: '基准行全键与真实单词（ASDFGHJKL;）',
      subtitle: '用基准行 9 个字母拼出大量真实英文单词，告别枯燥单键',
      courseId: 'course_basics',
      summary: 'G 由左手食指右移按，H 由右手食指左移按，敲完立刻回到 F 和 J！',
      text: 'aaa sss lll ;;; ggg hhh asdf jkl; fghj asdfg hjkl;\nask dad sad lad all fall hall half flag glad flash glass\nsalad dash ask; dad had a glad lad; a half glass flask;\nask dad; a sad lad had a salad; flash a flag;'
    },
    {
      id: 'basics_3',
      mode: 'basics',
      stage: '第 3 关 · 上排左手区 + 单词',
      title: '上排左手 QWERT 与高频单词',
      subtitle: '左手手指从基准行向上伸展敲击 Q W E R T，敲完自动回位',
      courseId: 'course_basics',
      summary: '结合基准行练习 red、tree、water、great 等真实单词，感受手指上下伸展。',
      text: 'qqq www eee rrr ttt qwer wert trew qwet rtye\nred tree free west test rest great water sweet start\nstreet wheat earth heart quarter weather sweater\nwe are great; start the test; fresh sweet water;'
    },
    {
      id: 'basics_4',
      mode: 'basics',
      stage: '第 4 关 · 上排右手区 + 单词',
      title: '上排右手 YUIOP 与高频单词',
      subtitle: '右手食指负责 Y U，中指 I，无名指 O，小指 P，配合基准行练词',
      courseId: 'course_basics',
      summary: '练习 you、play、look、happy、pupil 等高频单词，让右手四指各司其职。',
      text: 'yyy uuu iii ooo ppp yuio uiop poiu yiop uopi\nyou your play joy oil pool look pull push lip hope\nhappy pupil pillow yellow holiday follow politely\nyou look happy; play your jolly ukulele; pull up;'
    },
    {
      id: 'basics_5',
      mode: 'basics',
      stage: '第 5 关 · 上排+基准行短句段落',
      title: '上排与基准行英文短句拉练',
      subtitle: '用已经掌握的 19 个字母连贯输入完整英文小段落',
      courseId: 'course_basics',
      summary: '保持均匀稳定的呼吸和节奏，争取准确率 ≥ 95% 拿下 3★！',
      text: 'we play happy games after tea with our dad.\nhe likes sweet pears, fresh salads, and hot soup.\nlet us read a great story quietly at the desk.\nwrite your words well, keep your eyes up, and try hard.'
    },
    {
      id: 'basics_6',
      mode: 'basics',
      stage: '第 6 关 · 下排左手区 + 单词',
      title: '下排左手 ZXCVB 与实用单词',
      subtitle: '左手手指轻向下移敲击 Z X C V B，注意 C 用左中指、V/B 用左食指',
      courseId: 'course_basics',
      summary: '通过 box、brave、clever、voice、zebra 等单词巩固下排左手区的肌肉记忆。',
      text: 'zzz xxx ccc vvv bbb zxcv xcvb bvcx zxcb vbzx\nbox fox mix six zoo zero brave clever voice cave wave\nzebra cable above exact extra basic zebra black jacket\na brave clever fox saw a big black zebra by the cave.'
    },
    {
      id: 'basics_7',
      mode: 'basics',
      stage: '第 7 关 · 下排右手区 M N 专项',
      title: '下排右手 N M , . / 与高频词句',
      subtitle: '专攻 N、M 与逗号句号：右手食指负责 N 和 M，搭配大量真实单词与短句',
      courseId: 'course_basics',
      summary: 'N 和 M 都由右手食指从 J 向下移敲击，逗号用右中指、句号用右无名指。',
      text: 'nnn mmm ,,, ... /// nm,. m,./ jnj jmj k,k l.l\nman moon morning name mind mountain summer number\ncommon animal minute moment money memory human autumn\nmany men and women run in the warm morning sun.\nmy mom made nine lemon muffins, and my name is on one.'
    },
    {
      id: 'basics_8',
      mode: 'basics',
      stage: '第 8 关 · 全字母核心词汇拉练',
      title: '全 26 字母高频英语单词长节奏',
      subtitle: '覆盖 26 个英文字母的 45 个实用词汇，全面打通全键盘流畅度',
      courseId: 'course_basics',
      summary: '每敲完一行按 Enter 换行，感受十指在三排字母之间自然游走。',
      text: 'apple banana orange cherry mango lemon grape peach\nschool teacher student lesson library notebook pencil\ncomputer keyboard screen program puzzle logic science\nfamily friend garden river mountain planet rainbow music\nquick brown fox jumps over the lazy dog every morning.'
    },
    {
      id: 'basics_9',
      mode: 'basics',
      stage: '第 9 关 · 英文日常短文（耐力 1）',
      title: '英文日常小段落盲打耐力训练',
      subtitle: '连贯输入 4 句日常英语短文，培养 2 分钟不低头看键盘的耐力',
      courseId: 'course_basics',
      summary: '先稳后快！遇到不确定的键看一眼屏幕上的双手高亮，不要低头看实体键盘。',
      text: 'every morning, i wake up at seven and open the window.\nthe fresh air feels cool and birds sing in the green trees.\nafter breakfast, i pack my bag and walk to school with my friend.\nwe enjoy reading English stories and solving fun math puzzles.'
    },
    {
      id: 'basics_10',
      mode: 'basics',
      stage: '第 10 关 · 数字行 1-0 与应用',
      title: '数字行 1～0 与生活数字表达',
      subtitle: '在真实年份、时间、分数和算式中练熟最上排数字键',
      courseId: 'course_basics',
      summary: '敲完上排数字后，手指要养成立刻回到 F / J 基准行的好习惯。',
      text: '12345 67890 10 20 30 40 50 60 70 80 90 100\nroom 302, bus 45, page 128, year 2026, score 98\nclass starts at 8:30 and ends at 11:45 on day 15.\n12 + 34 = 46, 78 - 25 = 53, 9 * 10 = 90, 100 / 4 = 25.'
    },
    {
      id: 'basics_11',
      mode: 'basics',
      stage: '第 11 关 · 大小写异手 Shift 专训',
      title: '大小写字母交替（星期 / 月份 / 专有名词）',
      subtitle: '左手大写按右 Shift，右手大写按左 Shift，彻底练顺异手配合',
      courseId: 'course_basics',
      summary: '观察虚拟键盘上紫色的 Shift 配合小指提示，把首字母大写练成条件反射。',
      text: 'Monday Tuesday Wednesday Thursday Friday Saturday Sunday\nJanuary March April June August October December\nBeijing Shanghai London Paris Tokyo New York\nHello Alice! Welcome to Cpp and New Concept English.'
    },
    {
      id: 'basics_12',
      mode: 'basics',
      stage: '第 12 关 · 英文标点与对话句',
      title: '常用英文标点与真实对话句（, . ? ! \' "）',
      subtitle: '专门攻克新概念英语里最常见的撇号缩写、引号对话与问叹号',
      courseId: 'course_basics',
      summary: '注意 don\'t、it\'s 里的单引号不按 Shift，问号 ? 和双引号 " 用左 Shift，感叹号 ! 用右 Shift。',
      text: '"Excuse me! Is this your new bag?" asked Tom.\n"No, it isn\'t. That\'s Mary\'s bag," said Lucy.\n"Really? Don\'t worry, I\'ll give it back!" Tom smiled.\nWhat a polite, helpful, and cheerful conversation!'
    },
    {
      id: 'basics_13',
      mode: 'basics',
      stage: '第 13 关 · 趣味故事段落（耐力 2）',
      title: '英文小故事完整段落盲打',
      subtitle: '一段包含大小写、数字与标点的趣味故事，训练真实长文本盲打',
      courseId: 'course_basics',
      summary: '可以试着把键盘提示调成「简化提示」，检验自己的十指盲打耐力！',
      text: 'Last Sunday, Leo visited a small science museum with his sister.\nThey saw 3 bright robots, 12 ancient clocks, and a huge blue globe.\n"Can we build a tiny robot at home?" Leo asked excitedly.\n"Sure! Let\'s learn math and coding step by step," his sister replied.'
    },
    {
      id: 'basics_14',
      mode: 'basics',
      stage: '第 14 关 · 全键盘综合毕业测验',
      title: '十指盲打综合毕业挑战',
      subtitle: '融合 26 大小写字母、数字、标点与编程词汇的最终检验',
      courseId: 'course_basics',
      summary: '拿下 3★（准确率 ≥ 95%）就说明你的英文键盘基本功已经非常扎实啦！',
      text: 'Good typing habits help you think clearly when writing English or C++.\nKeep your fingers on F and J, stay calm, and aim for 95% accuracy first.\nPractice 15 minutes a day, review weak keys, and watch your speed grow!\nReady for Book 1, Book 2, and coding challenges in 2026? Let\'s go!'
    },

    // ==================== 模式二：C++ 特殊符号专项 ====================
    {
      id: 'sym_1',
      mode: 'symbols',
      stage: '初级 · 单符号肌肉记忆',
      title: '分号 ; 与中括号 [ ]',
      subtitle: '右手小指的“三大金刚”：不需要按 Shift，直接敲击',
      courseId: 'course_symbols',
      tipKey: ';',
      summary: '分号 ; 是 C++ 每句话的句号，[ ] 用来访问数组元素，都由右手小指负责。',
      text: '; ; ; ; ; [ [ [ ] ] ] [ ] [ ] ; [ ] ; ; [ ] [ ] ;'
    },
    {
      id: 'sym_2',
      mode: 'symbols',
      stage: '初级 · 单符号肌肉记忆',
      title: '大括号 { }（左 Shift 配合）',
      subtitle: '左手小指按住左 Shift，右手小指敲 [ 和 ] 键',
      courseId: 'course_symbols',
      tipKey: '{',
      summary: '大括号 { } 用来把一段代码包在一起，一定要用左手小指按住左 Shift！',
      text: '{ { { } } } { } { } {} {} { } {} {} {}'
    },
    {
      id: 'sym_3',
      mode: 'symbols',
      stage: '初级 · 单符号肌肉记忆',
      title: '小括号 ( ) 与尖括号 < >',
      subtitle: '左 Shift + 9/0 打出 ( )，左 Shift + ,/. 打出 < >',
      courseId: 'course_symbols',
      tipKey: '(',
      summary: 'if/for 离不开 ( )，头文件和输入输出离不开 < >，都由左手小指按住左 Shift 配合右手完成。',
      text: '( ( ) ) () () < < > > <> <> () <> ( ) < > << >>'
    },
    {
      id: 'sym_4',
      mode: 'symbols',
      stage: '初级 · 单符号肌肉记忆',
      title: '引号 " \' 与井号 # 冒号 :',
      subtitle: '注意 # 用右 Shift + 3，而 " 和 : 用左 Shift',
      courseId: 'course_symbols',
      tipKey: '#',
      summary: '# 在左手区，所以要用右手小指按右 Shift！感受左右 Shift 交替的节奏。',
      text: '# # # " " " \' \' \' : : : # "" \'\' :: # "" :: \'\''
    },
    {
      id: 'sym_5',
      mode: 'symbols',
      stage: '初级 · 运算符专项',
      title: '运算与逻辑 = + - * / % ! &',
      subtitle: '熟练分辨哪些运算符号要按左 Shift，哪些要按右 Shift',
      courseId: 'course_symbols',
      tipKey: '=',
      summary: '! 和 % 在左手区配右 Shift；+、*、& 在右手区配左 Shift；=、-、/ 不用 Shift。',
      text: '= = + + - - * * / / % % ! ! & & == != <= >= ++ &&'
    },
    {
      id: 'sym_6',
      mode: 'symbols',
      stage: '中级 · 符号组合冲刺',
      title: 'C++ 高频符号组合大联欢',
      subtitle: '连续切换 {} () [] <> << >> ; 等组合，彻底告别低头找键',
      courseId: 'course_symbols',
      tipKey: '<',
      summary: '把 C++ 最常用的成对括号和流箭头连起来练，形成真正的编程肌肉记忆！',
      text: '{} () [] <> ; << >> == != <= >= () {} [] <> ; << >> {}'
    },
    {
      id: 'sym_7',
      mode: 'symbols',
      stage: '高级 · 真实代码中的符号',
      title: '只练 C++ 符号（代码骨架抽取）',
      subtitle: '从真实 C++ 程序中提取出的纯符号序列，检验符号盲打实力',
      courseId: 'course_symbols',
      tipKey: '{',
      summary: '这段序列来自一个包含头文件、循环和判断的真实 C++ 程序骨架。',
      text: '#<> ; (){ << "" << ; = + ; ( > ) { << ; } ( = ; < ; ++ ) { >> []; } ; }'
    },
    {
      id: 'sym_8',
      mode: 'symbols',
      stage: '高级 · 条件运算符专训',
      title: '比较与逻辑运算符 == != <= >= && ||',
      subtitle: '专攻 if / while 括号里最常连用的双字符运算符',
      courseId: 'course_symbols',
      tipKey: '&',
      summary: '注意区分赋值 = 和相等 ==，竖线 | 在回车上方由左 Shift + \\ 输入。',
      text: '== != <= >= && || ! == != <= >= && || ( == ) && ( != ) || ( <= )'
    },
    {
      id: 'sym_9',
      mode: 'symbols',
      stage: '高级 · 复合赋值与注释',
      title: '复合赋值 += -= *= /= %= 与注释 //',
      subtitle: '熟练输入累加、自减、取余赋值和单行/多行注释符号',
      courseId: 'course_symbols',
      tipKey: '/',
      summary: '+= 和 ++ 在循环计数里出现频率极高，// 用来写给人看的程序注释。',
      text: '+= -= *= /= %= ++ -- // /* */ += -= ++ -- // a += b; i++; /* ok */'
    },

    // ==================== 模式三：C++ 单词训练 ====================
    {
      id: 'word_1',
      mode: 'words',
      stage: '第一组 · 基础关键字',
      title: '数据类型与返回（int / double / return）',
      subtitle: '认识 C++ 最常见的数据类型和 return 关键字',
      courseId: 'course_var',
      tipKey: 'int',
      summary: '敲每个单词时，可以顺便看看上方「语法小百科」里对它的白话解释哦！',
      text: 'int long double char bool void return int double return bool'
    },
    {
      id: 'word_2',
      mode: 'words',
      stage: '第二组 · 输入输出',
      title: '输入输出词汇（cin / cout / iostream）',
      subtitle: '写每一个 C++ 程序几乎都会用到的输入输出词组',
      courseId: 'course_io',
      tipKey: 'cout',
      summary: 'cin 读输入，cout 打输出，endl 换行，它们都在 iostream 工具箱里。',
      text: 'cin cout endl include iostream cin cout endl include iostream'
    },
    {
      id: 'word_3',
      mode: 'words',
      stage: '第三组 · 条件语句',
      title: '条件判断词汇（if / else / true / false）',
      subtitle: '让程序学会做选择的 4 个核心单词',
      courseId: 'course_if',
      tipKey: 'if',
      summary: 'if 表示如果，else 表示否则，true 和 false 表示真与假。',
      text: 'if else true false if else true false if true else false'
    },
    {
      id: 'word_4',
      mode: 'words',
      stage: '第四组 · 循环控制',
      title: '循环控制词汇（for / while / break / continue）',
      subtitle: '掌握循环四兄弟，让电脑帮你自动重复干活',
      courseId: 'course_loop',
      tipKey: 'for',
      summary: 'for 和 while 用来重复执行，break 跳出整个循环，continue 跳过这一轮。',
      text: 'for while break continue for while break continue for break while'
    },
    {
      id: 'word_5',
      mode: 'words',
      stage: '第五组 · 程序常用词',
      title: '程序结构词汇（main / string / const / namespace）',
      subtitle: '程序主入口与常用结构词汇训练',
      courseId: 'course_func',
      tipKey: 'main',
      summary: 'namespace 虽然稍长，多敲几遍手指就会记住它的流畅节奏！',
      text: 'main string const using namespace main string using namespace const'
    },
    {
      id: 'word_6',
      mode: 'words',
      stage: '进阶 · 常见语法组合',
      title: '真实变量与语句短语组合',
      subtitle: '把关键字和常见变量名连在一起打，过渡到完整代码',
      courseId: 'course_var',
      tipKey: 'long',
      summary: '像真正写程序一样，把类型和变量名用空格连接起来。',
      text: 'int sum long long n double pi char ch bool ok return result string name'
    },
    {
      id: 'word_7',
      mode: 'words',
      stage: '第六组 · 信奥算法高频词',
      title: '排序与容器词汇（vector / sort / swap / max）',
      subtitle: '信息学竞赛几乎每道题都会用到的标准库工具词',
      courseId: 'course_array',
      tipKey: 'sort',
      summary: '敲到每个词时看看上方「语法小百科」，提前认识信奥最趁手的工具函数！',
      text: 'vector sort swap max min abs vector sort swap max min abs size'
    },
    {
      id: 'word_8',
      mode: 'words',
      stage: '第七组 · 分支与进阶词',
      title: '多路开关与进阶词（switch / case / auto）',
      subtitle: '扩展 C++ 关键字词汇量，读懂更多真实代码',
      courseId: 'course_if',
      tipKey: 'switch',
      summary: 'switch-case 用来做多选一，auto 让编译器自动帮你推导变量类型。',
      text: 'switch case default do sizeof auto switch case default auto sizeof'
    },
    {
      id: 'word_9',
      mode: 'words',
      stage: '综合 · 易混关键字节奏练',
      title: '全套核心关键字混合拉练',
      subtitle: '在数据类型、输入输出、判断和循环词之间流畅切换',
      courseId: 'course_var',
      tipKey: 'double',
      summary: '这是一次综合检验，放稳节奏争取拿下 3★ 以上！',
      text: 'int double float char bool string if else for while cin cout return void'
    },

    // ==================== 模式四：C++ 代码片段训练（按课程分段） ====================
    {
      id: 'code_1_1',
      mode: 'code',
      stage: '第 1 课 · 输出（步骤 1/3）',
      title: '认识程序主入口 int main()',
      subtitle: '先练最核心的 1 行函数头，结合小括号和大括号',
      courseId: 'course_io',
      tipKey: 'main',
      summary: '每个 C++ 程序都从 int main() 开始，后面紧跟一对大括号 { }。',
      text: 'int main() {\n    return 0;\n}'
    },
    {
      id: 'code_1_2',
      mode: 'code',
      stage: '第 1 课 · 输出（步骤 2/3）',
      title: '头文件与输出语句 cout',
      subtitle: '练习 #include <iostream> 和 cout << "..." << endl;',
      courseId: 'course_io',
      tipKey: 'cout',
      summary: '注意 <iostream> 两边的尖括号，以及 cout 后面的两个小于号 << 哦！',
      text: '#include <iostream>\nusing namespace std;\ncout << "Hello World" << endl;'
    },
    {
      id: 'code_1_3',
      mode: 'code',
      stage: '第 1 课 · 输出（步骤 3/3）',
      title: '完整 Hello World 程序',
      subtitle: '把前面两步合起来，独立敲出你的第一个完整 C++ 程序！',
      courseId: 'course_io',
      tipKey: 'include',
      summary: '每行末尾用右手小指按 Enter 换行，代码缩进按空格或 Tab 都可以。',
      text: '#include <iostream>\nusing namespace std;\nint main() {\n    cout << "Hello World" << endl;\n    return 0;\n}'
    },
    {
      id: 'code_2_1',
      mode: 'code',
      stage: '第 2 课 · 变量（步骤 1/2）',
      title: '定义变量并赋值',
      subtitle: '练习 int 变量声明、赋值号 = 和句尾分号 ;',
      courseId: 'course_var',
      tipKey: 'int',
      summary: '这段代码准备了两个整数盒子 a 和 b，分别装进 10 和 20。',
      text: 'int a = 10;\nint b = 20;'
    },
    {
      id: 'code_2_2',
      mode: 'code',
      stage: '第 2 课 · 变量（步骤 2/2）',
      title: '两数相加并输出结果',
      subtitle: '综合练习 =、+、<< 和 ;',
      courseId: 'course_var',
      tipKey: '=',
      summary: '把 a 和 b 的和放进 sum 变量，然后用 cout 打印出来。',
      text: 'int a = 10;\nint b = 20;\nint sum = a + b;\ncout << sum << endl;'
    },
    {
      id: 'code_3_1',
      mode: 'code',
      stage: '第 3 课 · 输入',
      title: '用 cin 读取整数并输出',
      subtitle: '重点对比输入箭头 >> 和输出箭头 << 的方向',
      courseId: 'course_input',
      tipKey: 'cin',
      summary: '记住小口诀：cin >> n 箭头指向变量，cout << n 箭头指向屏幕！',
      text: 'int n;\ncin >> n;\ncout << n << endl;'
    },
    {
      id: 'code_4_1',
      mode: 'code',
      stage: '第 4 课 · 条件判断（步骤 1/2）',
      title: '单分支 if 判断',
      subtitle: '练习 if (...) { ... } 的括号与缩进结构',
      courseId: 'course_if',
      tipKey: 'if',
      summary: '当 n 大于 0 时，屏幕会输出 Positive（正数）。',
      text: 'if (n > 0) {\n    cout << "Positive";\n}'
    },
    {
      id: 'code_4_2',
      mode: 'code',
      stage: '第 4 课 · 条件判断（步骤 2/2）',
      title: '双分支 if - else 完整结构',
      subtitle: '学会用 } else { 处理条件不成立时的另一条路',
      courseId: 'course_if',
      tipKey: 'else',
      summary: '如果 n > 0 输出 Positive，否则输出 Non-positive。',
      text: 'if (n > 0) {\n    cout << "Positive";\n} else {\n    cout << "Non-positive";\n}'
    },
    {
      id: 'code_5_1',
      mode: 'code',
      stage: '第 5 课 · 循环（步骤 1/2）',
      title: 'for 循环打印 0 到 9',
      subtitle: '重点练习 for (int i = 0; i < 10; i++) 里的分号与 ++',
      courseId: 'course_loop',
      tipKey: 'for',
      summary: 'for 括号里有两个分号把三部分隔开，循环体打印每次的 i。',
      text: 'for (int i = 0; i < 10; i++) {\n    cout << i << endl;\n}'
    },
    {
      id: 'code_5_2',
      mode: 'code',
      stage: '第 5 课 · 循环（步骤 2/2）',
      title: 'while 循环倒数计数',
      subtitle: '练习 while 条件循环和 -- 自减写法',
      courseId: 'course_loop',
      tipKey: 'while',
      summary: '只要 n 还大于 0，就打印 n 并让 n 减 1，直到数完为止。',
      text: 'while (n > 0) {\n    cout << n << endl;\n    n--;\n}'
    },
    {
      id: 'code_6_1',
      mode: 'code',
      stage: '第 6 课 · 数组',
      title: '定义数组并循环读入 5 个数',
      subtitle: '综合训练中括号 [ ]、for 循环与 cin >> a[i]',
      courseId: 'course_array',
      tipKey: '[',
      summary: 'int a[5] 准备了 5 个格子，for 循环依次把 5 个输入装进 a[0] 到 a[4]。',
      text: 'int a[5];\nfor (int i = 0; i < 5; i++) {\n    cin >> a[i];\n}'
    },
    {
      id: 'code_7_1',
      mode: 'code',
      stage: '第 7 课 · 函数',
      title: '编写两数相加函数 add',
      subtitle: '综合练习函数参数逗号 ,、大括号 { } 与 return',
      courseId: 'course_func',
      tipKey: 'return',
      summary: 'add 函数接收两个整数 a 和 b，算完后用 return 把它们的和交回去。',
      text: 'int add(int a, int b) {\n    return a + b;\n}'
    },
    {
      id: 'code_8_1',
      mode: 'code',
      stage: '第 8 课 · 字符串',
      title: '定义字符串并输出长度 s.size()',
      subtitle: '练习 string、双引号 "" 与成员函数点号 .',
      courseId: 'course_string',
      tipKey: 'string',
      summary: 'string 用来存一整段文字，s.size() 可以立刻告诉你它有几个字符。',
      text: 'string s = "C++";\ncout << s << endl;\ncout << s.size() << endl;'
    },
    {
      id: 'code_9_1',
      mode: 'code',
      stage: '第 9 课 · 算法启蒙',
      title: '打擂台求数组最大值',
      subtitle: '信奥必会第一算法：结合数组、for 循环与 if 更新擂主 mx',
      courseId: 'course_algo',
      tipKey: 'max',
      summary: '先让第一个数 a[0] 当擂主 mx，后面每个数依次挑战，更大就成为新擂主！',
      text: 'int mx = a[0];\nfor (int i = 1; i < n; i++) {\n    if (a[i] > mx) {\n        mx = a[i];\n    }\n}'
    },

    // ==================== 模式五：编程挑战 · 敲完即看算法动画 ====================
    {
      id: 'chal_1',
      mode: 'challenge',
      stage: '挑战 1 · 控制台开机',
      title: 'Hello World 计时挑战',
      subtitle: '敲完完整程序，看控制台逐字打印你的第一句代码！',
      courseId: 'course_io',
      tipKey: 'cout',
      demoId: 'hello_world',
      summary: '完成后自动触发「控制台开机输出动画」，记录你的每秒字数（CPS）与准确率！',
      text: '#include <iostream>\nusing namespace std;\nint main() {\n    cout << "Hello World" << endl;\n    return 0;\n}'
    },
    {
      id: 'chal_2',
      mode: 'challenge',
      stage: '挑战 2 · 奇偶分拣机',
      title: '判断奇偶数（% 与 if / else）',
      subtitle: '敲完触发数字分拣机动画，亲眼看 % 2 == 0 如何分拣奇偶数！',
      courseId: 'course_if',
      tipKey: '%',
      demoId: 'odd_even',
      summary: '重点练习取余号 %、双等号 == 和 if / else 括号组合。',
      text: 'if (n % 2 == 0) {\n    cout << "Even";\n} else {\n    cout << "Odd";\n}'
    },
    {
      id: 'chal_3',
      mode: 'challenge',
      stage: '挑战 3 · 循环累加器',
      title: '计算 1 到 100 的和（for 循环）',
      subtitle: '敲完触发高速累加动画，看 sum 盒子一路冲到 5050！',
      courseId: 'course_loop',
      tipKey: 'for',
      demoId: 'sum_100',
      summary: '综合训练变量初始化、for 循环、<= 与 += 累加写法。',
      text: 'int sum = 0;\nfor (int i = 1; i <= 100; i++) {\n    sum += i;\n}\ncout << sum << endl;'
    },
    {
      id: 'chal_4',
      mode: 'challenge',
      stage: '挑战 4 · 信奥经典排序',
      title: '冒泡排序核心代码（Bubble Sort）',
      subtitle: '敲完触发柱状图冒泡动画，看大数字一步步向右浮起！',
      courseId: 'course_array',
      tipKey: '[',
      demoId: 'bubble_sort',
      summary: '双层 for 循环 + 数组下标 a[j] 与 swap 交换，是信息学入门最经典的排序算法。',
      text: 'for (int i = 0; i < n - 1; i++) {\n    for (int j = 0; j < n - 1 - i; j++) {\n        if (a[j] > a[j + 1]) {\n            swap(a[j], a[j + 1]);\n        }\n    }\n}'
    },
    {
      id: 'chal_5',
      mode: 'challenge',
      stage: '挑战 5 · 递归思维入门',
      title: '递归计算阶乘 fact(n)',
      subtitle: '敲完触发调用栈压栈与回传动画，一眼看懂递归怎么算出 4! = 24！',
      courseId: 'course_func',
      tipKey: 'return',
      demoId: 'factorial_recursion',
      summary: '函数自己调用自己就是递归！注意先写出口 if (n <= 1) return 1; 哦。',
      text: 'int fact(int n) {\n    if (n <= 1) return 1;\n    return n * fact(n - 1);\n}'
    },
    {
      id: 'chal_6',
      mode: 'challenge',
      stage: '挑战 6 · 打擂台算法',
      title: '打擂台找最大值（Max Finder）',
      subtitle: '敲完触发擂台动画，看谁能一路守擂成功戴上冠军皇冠！',
      courseId: 'course_algo',
      tipKey: 'max',
      demoId: 'max_finder',
      summary: '用 max(mx, a[i]) 简洁写法，体验信奥最经典的“打擂台”极值思想。',
      text: 'int mx = a[0];\nfor (int i = 1; i < n; i++) {\n    mx = max(mx, a[i]);\n}\ncout << mx << endl;'
    },
    {
      id: 'chal_7',
      mode: 'challenge',
      stage: '挑战 7 · 斐波那契递推',
      title: '生成斐波那契数列（Fibonacci）',
      subtitle: '敲完触发数列生长动画，看前两项相加如何长出 1, 1, 2, 3, 5, 8, 13！',
      courseId: 'course_algo',
      tipKey: 'for',
      demoId: 'fibonacci_seq',
      summary: '每一项都等于前两项之和：f[i] = f[i - 1] + f[i - 2]，这是动态规划的起点！',
      text: 'f[1] = 1;\nf[2] = 1;\nfor (int i = 3; i <= n; i++) {\n    f[i] = f[i - 1] + f[i - 2];\n}'
    }
  ];

  function getModeById(modeId) {
    return MODES.find((m) => m.id === modeId) || null;
  }

  function getLessonsByMode(modeId) {
    return LESSONS.filter((l) => l.mode === modeId);
  }

  function getLessonById(lessonId) {
    return LESSONS.find((l) => l.id === lessonId) || null;
  }

  function getNextLesson(currentLessonId) {
    const cur = getLessonById(currentLessonId);
    if (!cur) return null;
    const list = getLessonsByMode(cur.mode);
    const idx = list.findIndex((l) => l.id === cur.id);
    if (idx >= 0 && idx < list.length - 1) {
      return list[idx + 1];
    }
    return null;
  }

  /**
   * 根据用户的薄弱键位列表（如 ['{', ';', '>']）动态生成一组短专项练习
   */
  function createWeakKeysLesson(weakChars) {
    const usable = (weakChars || [])
      .filter((ch) => typeof ch === 'string' && ch.length === 1 && ch !== '\n' && ch !== ' ')
      .slice(0, 6);

    const targets = usable.length > 0 ? usable : ['{', '}', ';', '(', ')', '<', '>'];
    const parts = [];

    // 先单字符巩固 3 次
    targets.forEach((ch) => {
      parts.push(`${ch} ${ch} ${ch}`);
    });
    // 再交替组合巩固
    for (let round = 0; round < 3; round++) {
      parts.push(targets.join(' '));
    }

    return {
      id: 'custom_weak_keys',
      mode: 'symbols',
      stage: '专属薄弱键位强化',
      title: '薄弱键位专项复盘',
      subtitle: `针对你最常按错的键：${targets.join('  ')}`,
      courseId: 'course_symbols',
      tipKey: targets[0],
      summary: '放慢一点速度，按照键盘高亮和左右 Shift 提示，把这几个顽固键位一次拿下！',
      text: parts.join(' '),
      isCustomWeakLesson: true
    };
  }

  return {
    MODES,
    COURSES,
    LESSONS,
    getModeById,
    getLessonsByMode,
    getLessonById,
    getNextLesson,
    createWeakKeysLesson
  };
});
