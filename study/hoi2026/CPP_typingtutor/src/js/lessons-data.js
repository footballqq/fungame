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
      badge: '十指分工',
      icon: '⌨️',
      description: '从基准键位 F / J 出发，逐步建立标准十指盲打习惯，先求准再求快。',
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
    { id: 'course_basics', title: '键盘基础与十指分工', lessonIds: ['basics_1', 'basics_2', 'basics_3', 'basics_4', 'basics_5', 'basics_6', 'basics_7'] },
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
    // ==================== 模式一：键盘基础 ====================
    {
      id: 'basics_1',
      mode: 'basics',
      stage: '第一阶段 · 基准键位',
      title: '基准键位 ASDF JKL;',
      subtitle: '左右食指轻放 F 和 J 的凸起定位点，大拇指轻敲空格',
      courseId: 'course_basics',
      summary: '先把双手自然放到 A S D F 和 J K L ; 上，眼睛看屏幕，不要低头找键。',
      text: 'fff jjj ddd kkk sss lll aaa ;;; fjd ksl asdf jkl; fjdk slaj ;lka fdsj'
    },
    {
      id: 'basics_2',
      mode: 'basics',
      stage: '第二阶段 · 上排字母',
      title: '上排字母 QWERT YUIOP',
      subtitle: '手指从基准行向上伸展敲击后，立即回到基准键位',
      courseId: 'course_basics',
      summary: '敲完上排字母后，养成手指自动回到 ASDF / JKL; 的好习惯。',
      text: 'qqq www eee rrr ttt yyy uuu iii ooo ppp qwer tyui opqw rtuy weio'
    },
    {
      id: 'basics_3',
      mode: 'basics',
      stage: '第三阶段 · 下排字母',
      title: '下排字母 ZXCVB NM,./',
      subtitle: '感受下排字母和常用逗号、句号、斜杠的键位距离',
      courseId: 'course_basics',
      summary: '下排的逗号 , 句号 . 和斜杠 / 在 C++ 里的注释和小数中经常用到。',
      text: 'zzz xxx ccc vvv bbb nnn mmm ,,, ... /// zxcv bnm, ./zx cvbn m,./'
    },
    {
      id: 'basics_4',
      mode: 'basics',
      stage: '第四阶段 · 综合字母',
      title: '全键盘字母短句热身',
      subtitle: '把三排字母串联起来，保持稳定均匀的节奏',
      courseId: 'course_basics',
      summary: '不追求快，先做到每一个字母都用正确的手指敲下去！',
      text: 'code is fun type with ten fingers keep eyes on screen practice every day'
    },
    {
      id: 'basics_5',
      mode: 'basics',
      stage: '第五阶段 · 数字与热身',
      title: '数字行 1-0 与基础符号',
      subtitle: '熟悉数字键位置，为下一步 Shift + 数字打符号做准备',
      courseId: 'course_basics',
      summary: '数字键在最上排，敲完数字记得让手指回到基准行哦。',
      text: '111 222 333 444 555 666 777 888 999 000 12345 67890 10 20 50 100 2026'
    },
    {
      id: 'basics_6',
      mode: 'basics',
      stage: '第六阶段 · 大小写 Shift 配合',
      title: '大小写字母交替（异手 Shift 热身）',
      subtitle: '左手字母用右 Shift，右手字母用左 Shift，写常量和英文句必备',
      courseId: 'course_basics',
      summary: '体会左右手小指交替按住 Shift 的节奏，为后面的驼峰命名和 C++ 符号热身。',
      text: 'Aa Ss Dd Ff Jj Kk Ll Hello World Cpp Code Max Min Sum True False'
    },
    {
      id: 'basics_7',
      mode: 'basics',
      stage: '第七阶段 · 盲打短句冲刺',
      title: '字母数字标点综合短句',
      subtitle: '把三排字母、数字和常用逗号句号融会贯通',
      courseId: 'course_basics',
      summary: '争取准确率冲到 95% 以上拿下 3★！保持呼吸平稳，手指轻敲。',
      text: 'I can type 100 words, keep 95 percent accuracy, and write clean Cpp code.'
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
