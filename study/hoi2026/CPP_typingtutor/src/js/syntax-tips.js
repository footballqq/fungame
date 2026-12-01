/**
 * C++ Typing Tutor - 少儿友好型 C++ 语法小百科
 * 让孩子在打字练习的同时，顺便理解每个关键字和常用符号的作用与工作原理
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  root.CppTyping = root.CppTyping || {};
  root.CppTyping.SyntaxTips = api;
})(typeof window !== 'undefined' ? window : globalThis, function () {
  'use strict';

  const KEYWORD_TIPS = {
    int: {
      title: 'int（整数类型）',
      category: '数据类型',
      summary: '用来存放没有小数点的整数，比如 0、10、-5。',
      howItWorks: '写 int a = 10; 就像向电脑要一个小盒子，贴上标签 a，里面装进整数 10。',
      example: 'int age = 9;'
    },
    long: {
      title: 'long / long long（超大整数）',
      category: '数据类型',
      summary: '用来存放非常大的整数，int 装不下时就请 long long 出场。',
      howItWorks: '当数字超过 20 亿（比如天文数字或阶乘结果）时，用 long long 可以防止数字装满溢出。',
      example: 'long long sum = 10000000000;'
    },
    double: {
      title: 'double（小数类型）',
      category: '数据类型',
      summary: '用来存放带小数点的数字，比如 3.14、98.5。',
      howItWorks: '电脑用 double 盒子保存高精度小数，计算圆面积、平均分时最常用。',
      example: 'double pi = 3.14;'
    },
    char: {
      title: 'char（单个字符）',
      category: '数据类型',
      summary: '用来存放一个单独的字母、数字或符号，要用单引号包起来。',
      howItWorks: "char grade = 'A'; 表示盒子里只放一个字符 A，注意是单引号而不是双引号。",
      example: "char ch = 'A';"
    },
    bool: {
      title: 'bool（真假开关）',
      category: '数据类型',
      summary: '只有两种值：true（真/对）或 false（假/错）。',
      howItWorks: '就像房间里的电灯开关，常用来记录一个条件到底成不成立。',
      example: 'bool isWin = true;'
    },
    void: {
      title: 'void（空/无返回值）',
      category: '函数',
      summary: '表示一个函数只管干活，干完后不需要交回结果数字。',
      howItWorks: '比如一个只负责打印“你好”的函数，前面就可以写 void sayHi()。',
      example: 'void sayHi() { cout << "Hi"; }'
    },
    return: {
      title: 'return（返回结果）',
      category: '函数控制',
      summary: '结束当前函数，并把计算好的结果交回去。',
      howItWorks: '在 main() 函数最后写 return 0; 是告诉电脑：“程序一切正常，顺利结束啦！”',
      example: 'return a + b;'
    },
    cin: {
      title: 'cin（键盘输入）',
      category: '输入输出',
      summary: '从键盘读取用户输入的数据，配合 >> 箭头使用。',
      howItWorks: 'cin >> n; 就像一根管道，箭头 >> 指向变量 n，把键盘敲的数字送进 n 盒子里。',
      example: 'cin >> n;'
    },
    cout: {
      title: 'cout（屏幕输出）',
      category: '输入输出',
      summary: '把文字或数字打印到屏幕上，配合 << 箭头使用。',
      howItWorks: 'cout << "Hello"; 箭头 << 指向 cout，意思是把右边的内容送到屏幕显示出来。',
      example: 'cout << sum << endl;'
    },
    endl: {
      title: 'endl（换行）',
      category: '输入输出',
      summary: 'end line 的缩写，让屏幕输出立刻换到下一行。',
      howItWorks: '放在 cout << ... 的末尾，这样下一句话就不会挤在同一行里了。',
      example: 'cout << "Hi" << endl;'
    },
    include: {
      title: '#include（引入工具箱）',
      category: '预处理指令',
      summary: '把现成的功能库装进你的程序里，前面必须带 # 号。',
      howItWorks: '就像做手工前先拿出剪刀和胶水，#include <iostream> 是拿出输入输出工具箱。',
      example: '#include <iostream>'
    },
    iostream: {
      title: 'iostream（输入输出流库）',
      category: '标准库',
      summary: '存放 cin 和 cout 工具的标准头文件名字。',
      howItWorks: 'i 是 input（输入），o 是 output（输出），引入它之后程序才能读写数据。',
      example: '#include <iostream>'
    },
    if: {
      title: 'if（如果——条件判断）',
      category: '分支控制',
      summary: '判断括号 () 里的条件成不成立，成立才执行大括号 {} 里的代码。',
      howItWorks: '就像路口的红绿灯：如果（if）是绿灯，就走大括号里的路；不是绿灯就跳过。',
      example: 'if (n > 0) { cout << "正数"; }'
    },
    else: {
      title: 'else（否则）',
      category: '分支控制',
      summary: '必须紧跟在 if 后面，当 if 条件不成立时，就会走 else 的代码。',
      howItWorks: '和 if 组成“二选一”：条件对就走 if，条件不对就走 else，两条路必走一条。',
      example: 'if (x > 0) { ... } else { ... }'
    },
    true: {
      title: 'true（真 / 成立）',
      category: '布尔值',
      summary: '表示条件成立、正确，是 bool 类型的两个值之一。',
      howItWorks: '比如 5 > 3 的判断结果就是 true，if (true) 里面的代码一定会执行。',
      example: 'bool ok = true;'
    },
    false: {
      title: 'false（假 / 不成立）',
      category: '布尔值',
      summary: '表示条件不成立、错误，是 bool 类型的两个值之一。',
      howItWorks: '比如 2 > 10 的判断结果就是 false，if (false) 里面的代码会被跳过。',
      example: 'bool isDone = false;'
    },
    for: {
      title: 'for（计数循环）',
      category: '循环控制',
      summary: '当你知道要重复做多少次时，用 for 循环最整齐方便。',
      howItWorks: '括号里有三部分：(从哪开始; 什么时候继续; 每次怎么变)，比如 i 从 0 数到 9 一共 10 次。',
      example: 'for (int i = 0; i < 10; i++) { ... }'
    },
    while: {
      title: 'while（条件循环）',
      category: '循环控制',
      summary: '只要括号里的条件还成立，就一遍一遍重复执行大括号里的代码。',
      howItWorks: '每次进大括号前都会先检查条件，直到条件变成 false 才停下来，注意别写成死循环哦！',
      example: 'while (n > 0) { n--; }'
    },
    break: {
      title: 'break（立刻跳出循环）',
      category: '循环控制',
      summary: '提前结束当前所在的整个 for 或 while 循环。',
      howItWorks: '比如在 100 个盒子里找宝藏，第 3 个就找到了，用 break 立刻停下不用再找后面的。',
      example: 'if (found) break;'
    },
    continue: {
      title: 'continue（跳过这一次）',
      category: '循环控制',
      summary: '跳过本次循环剩下的语句，直接开始下一次循环。',
      howItWorks: '比如报数时遇到偶数就跳过不说，但循环不会结束，还会继续报下一个数。',
      example: 'if (i % 2 == 0) continue;'
    },
    main: {
      title: 'main（程序主入口）',
      category: '核心函数',
      summary: '每个 C++ 程序都必须有一个 main() 函数，它是电脑开始运行的第一站。',
      howItWorks: '不管你写了多少行代码，运行程序时电脑总是先找到 int main() 从这里开始执行。',
      example: 'int main() { return 0; }'
    },
    string: {
      title: 'string（字符串）',
      category: '数据类型',
      summary: '用来存放一整段文字，比如名字、句子，用双引号包起来。',
      howItWorks: '比只能放一个字母的 char 强大得多，可以放任意长度的英文或数字串。',
      example: 'string name = "Leo";'
    },
    const: {
      title: 'const（固定常量）',
      category: '修饰符',
      summary: '给变量加上一把锁，定好值之后就不能再修改了。',
      howItWorks: '适合存放像圆周率 PI 或满分 100 这样永远不想被不小心改掉的数字。',
      example: 'const int MAXN = 100;'
    },
    using: {
      title: 'using（使用声明）',
      category: '命名空间',
      summary: '常和 namespace std 连用，让我们写 cout、cin 时不用每次加 std::。',
      howItWorks: '写上 using namespace std; 就像告诉电脑：“默认去 std 标准库里找工具就行！”',
      example: 'using namespace std;'
    },
    namespace: {
      title: 'namespace（命名空间）',
      category: '命名空间',
      summary: '给代码里的名字分“班级”，防止不同工具库里的重名打架。',
      howItWorks: 'C++ 官方把 cin、cout、string 都放在名为 std（standard 标准）的命名空间里。',
      example: 'using namespace std;'
    },
    vector: {
      title: 'vector（动态数组）',
      category: '信奥容器',
      summary: '可以自动变长变短的神奇数组，信奥比赛最常用的容器之一。',
      howItWorks: '普通数组长度固定，而 vector<int> v; 可以随时用 push_back 往末尾追加新数字。',
      example: 'vector<int> v;'
    },
    sort: {
      title: 'sort（一键排序）',
      category: '算法库',
      summary: 'C++ 标准库自带的超快排序函数，一行代码就能把数组从小到大排好。',
      howItWorks: 'sort(a, a + n) 表示把数组 a 从第 0 个到第 n-1 个元素按升序排列。',
      example: 'sort(a, a + n);'
    },
    swap: {
      title: 'swap（交换两个变量）',
      category: '算法库',
      summary: '把两个变量盒子里的东西互换一下，不用自己写临时变量 tmp。',
      howItWorks: '在冒泡排序里，swap(a[j], a[j + 1]); 可以把相邻两个数干净利落地换位置。',
      example: 'swap(a, b);'
    },
    max: {
      title: 'max（取较大值）',
      category: '算法库',
      summary: '比较两个数，返回更大的那一个。',
      howItWorks: 'mx = max(mx, a[i]); 可以把“如果更大就更新擂主”写成清爽的一行！',
      example: 'int m = max(a, b);'
    },
    min: {
      title: 'min（取较小值）',
      category: '算法库',
      summary: '比较两个数，返回更小的那一个。',
      howItWorks: '求最便宜价格、最短步数时，常写 ans = min(ans, cur);。',
      example: 'int m = min(a, b);'
    },
    abs: {
      title: 'abs（求绝对值）',
      category: '数学函数',
      summary: '把负数变成正数，正数和 0 保持不变，用来算两个点的距离很方便。',
      howItWorks: '比如 abs(-7) 结果是 7，abs(a - b) 表示数轴上 a 和 b 相距多远。',
      example: 'int dist = abs(a - b);'
    },
    float: {
      title: 'float（单精度小数）',
      category: '数据类型',
      summary: '和 double 一样用来存小数，但占内存更小、精度略低。',
      howItWorks: '做信息学题目时一般优先用 double 防止精度不够，认识 float 方便读懂代码。',
      example: 'float score = 95.5;'
    },
    switch: {
      title: 'switch（多路开关）',
      category: '分支控制',
      summary: '当一个变量有好几种固定取值时，用 switch 配合 case 比写很多 if-else 更清晰。',
      howItWorks: '电脑会直接跳到匹配的那一条 case 分支执行，记得末尾通常要加 break。',
      example: 'switch (day) { case 1: ... break; }'
    },
    case: {
      title: 'case（分支选项）',
      category: '分支控制',
      summary: '写在 switch 大括号里，后面跟具体数值和冒号 :。',
      howItWorks: '比如 case 1: 表示“当变量等于 1 时，从这里开始执行”。',
      example: 'case 1: cout << "Mon"; break;'
    },
    default: {
      title: 'default（默认兜底分支）',
      category: '分支控制',
      summary: '写在 switch 最后，当所有 case 都没匹配上时就走这里。',
      howItWorks: '作用就像 if-else 里的最后一个 else，负责处理所有其他情况。',
      example: 'default: cout << "Other";'
    },
    do: {
      title: 'do（先做再判断循环）',
      category: '循环控制',
      summary: '与 while 组成 do { ... } while (条件); 循环。',
      howItWorks: '和普通 while 不同，do-while 会先执行一次大括号里的代码，再检查要不要继续。',
      example: 'do { x++; } while (x < 5);'
    },
    sizeof: {
      title: 'sizeof（测内存大小）',
      category: '运算符',
      summary: '算出某个类型或变量在电脑内存里占了多少字节（Byte）。',
      howItWorks: '例如 sizeof(int) 通常是 4 字节，sizeof(long long) 是 8 字节。',
      example: 'cout << sizeof(int);'
    },
    auto: {
      title: 'auto（自动推导类型）',
      category: '现代 C++',
      summary: '让编译器根据等号右边的值，自己猜出变量应该是什么类型。',
      howItWorks: '写 auto x = 10; 编译器会自动把 x 当成 int，写复杂容器遍历时特别省事。',
      example: 'auto sum = 0;'
    },
    size: {
      title: 'size()（求长度）',
      category: '成员函数',
      summary: '查询字符串 string 或容器 vector 里面现在一共有多少个元素。',
      howItWorks: 's.size() 中间的点号 . 表示“调用 s 自己身上的工具”。',
      example: 'cout << s.size();'
    }
  };

  const SYMBOL_TIPS = {
    ';': {
      title: '; 分号（语句句号）',
      category: 'C++ 核心符号',
      summary: 'C++ 里每一条普通语句结尾都要写分号，就像中文写完一句话加句号。',
      howItWorks: '如果忘了写分号，编译器会不知道这句话在哪里结束而报错，是新手最常检查的符号！',
      example: 'int a = 10;'
    },
    '{': {
      title: '{ 左大括号（代码块起点）',
      category: 'C++ 核心符号',
      summary: '表示一段代码块的开始，必须和 } 成对出现。',
      howItWorks: '函数体、if 判断、for 循环里要一起执行的多行代码，都要用 { 和 } 打包在一起。',
      example: 'if (a > 0) {'
    },
    '}': {
      title: '} 右大括号（代码块终点）',
      category: 'C++ 核心符号',
      summary: '表示一段代码块的结束，和前面的 { 遥相呼应。',
      howItWorks: '写代码时每有一个 { 就要有一个 }，少了一个大括号程序就会结构混乱。',
      example: '    return 0;\n}'
    },
    '(': {
      title: '( 左小括号',
      category: 'C++ 核心符号',
      summary: '用在函数参数、if/for 条件，以及数学运算改变优先级。',
      howItWorks: '记住规则：if (条件)、for (循环设置)、main() 都离不开成对的小括号 ()。',
      example: 'if (n > 0)'
    },
    ')': {
      title: ') 右小括号',
      category: 'C++ 核心符号',
      summary: '用来闭合前面的 (，包裹条件、参数或算式。',
      howItWorks: '按住左 Shift 再用右手小指按数字 0 键即可输入。',
      example: 'int add(int a, int b)'
    },
    '[': {
      title: '[ 左中括号（数组下标）',
      category: 'C++ 核心符号',
      summary: '用来定义数组长度，或者按编号取出数组里的第几个元素。',
      howItWorks: 'int a[5]; 会建出 5 个连续的整数盒子，编号从 a[0] 到 a[4]。',
      example: 'int a[5];'
    },
    ']': {
      title: '] 右中括号',
      category: 'C++ 核心符号',
      summary: '和 [ 成对出现，用来框住数组的大小或下标位置。',
      howItWorks: '不需要按 Shift，直接用右手小指按 ] 键。',
      example: 'cin >> a[i];'
    },
    '<': {
      title: '< 小于号 / 输出流箭头',
      category: 'C++ 核心符号',
      summary: '单个 < 表示“小于”；两个 << 连用配合 cout 往屏幕输出；尖括号 <> 包裹头文件。',
      howItWorks: '在 #include <iostream>、i < 10、cout << x 中到处都能见到它！',
      example: 'cout << i << endl;'
    },
    '>': {
      title: '> 大于号 / 输入流箭头',
      category: 'C++ 核心符号',
      summary: '单个 > 表示“大于”；两个 >> 连用配合 cin 从键盘读取数据。',
      howItWorks: '在 n > 0 判断大小，或 cin >> n 输入数据时都会用到它。',
      example: 'cin >> n;'
    },
    '"': {
      title: '" 双引号（字符串）',
      category: 'C++ 核心符号',
      summary: '把一整段文字包起来变成字符串，原样显示在屏幕上。',
      howItWorks: 'cout << "Hello"; 会显示 Hello，而 cout << a; 会显示变量 a 里的值。',
      example: 'cout << "Hello World";'
    },
    "'": {
      title: "' 单引号（单个字符）",
      category: 'C++ 核心符号',
      summary: '专门用来包裹一个单独的字符（char 类型）。',
      howItWorks: "单引号里只能放一个字符，比如 'A' 或 '0'，不能放一整个单词。",
      example: "char c = 'A';"
    },
    '#': {
      title: '# 井号（预处理标记）',
      category: 'C++ 核心符号',
      summary: '放在程序最开头，提醒编译器在正式编译前先引入头文件。',
      howItWorks: '几乎每个 C++ 程序的第一行都是 #include <iostream>，由右 Shift + 3 输入。',
      example: '#include <iostream>'
    },
    '=': {
      title: '= 赋值号（把右边装进左边）',
      category: 'C++ 核心符号',
      summary: '单个 = 是“赋值”，意思是把右边算出的结果存进左边的变量盒子里。',
      howItWorks: '注意区分：a = 5 是把 5 放进 a；判断“是否相等”时要写两个等号 == 哦！',
      example: 'int sum = a + b;'
    },
    '+': {
      title: '+ 加号 / ++ 自增',
      category: 'C++ 核心符号',
      summary: '单个 + 做加法；两个 ++（如 i++）表示把变量的值加 1。',
      howItWorks: '在 for 循环里，i++ 是最常见的写法，每循环一轮就让计数器 i 悄悄加 1。',
      example: 'sum = a + b; i++;'
    },
    '-': {
      title: '- 减号 / -- 自减',
      category: 'C++ 核心符号',
      summary: '单个 - 做减法或表示负数；两个 --（如 n--）表示减 1。',
      howItWorks: '不用按 Shift，直接用右手小指按数字 0 右边的 - 键。',
      example: 'int diff = a - b;'
    },
    '*': {
      title: '* 乘号',
      category: 'C++ 核心符号',
      summary: '在 C++ 编程里，乘法不用 × 而用星号 * 表示。',
      howItWorks: '由左 Shift + 8 输入，计算面积、倍数时经常出现。',
      example: 'int area = w * h;'
    },
    '/': {
      title: '/ 除号 / 注释 //',
      category: 'C++ 核心符号',
      summary: '单个 / 做除法；两个 // 开头可以写给人看的笔记（注释），电脑会忽略它。',
      howItWorks: '注意：两个整数相除（如 5 / 2）会自动舍掉小数部分，结果是 2。',
      example: '// 计算平均值'
    },
    '%': {
      title: '% 取余（求余数）',
      category: 'C++ 核心符号',
      summary: '算出两个整数相除后剩下的余数，比如 7 % 2 的结果是 1。',
      howItWorks: '判断奇偶数最常用：n % 2 == 0 说明能被 2 整除，就是偶数！',
      example: 'if (n % 2 == 0)'
    },
    '&': {
      title: '& 与运算（&& 表示“并且”）',
      category: 'C++ 核心符号',
      summary: '两个 && 连用表示“并且”，左右两个条件都成立才算真。',
      howItWorks: '比如 x > 0 && x < 10 表示 x 既要大于 0，又要小于 10。',
      example: 'if (a > 0 && b > 0)'
    },
    '!': {
      title: '! 非运算（!= 表示“不等于”）',
      category: 'C++ 核心符号',
      summary: '表示“取反/不是”，!= 表示两个数不相等。',
      howItWorks: '由右 Shift + 1 输入，!true 会变成 false，a != 0 表示 a 不是 0。',
      example: 'if (n != 0)'
    },
    ':': {
      title: ': 冒号（std:: 作用域）',
      category: 'C++ 核心符号',
      summary: '两个 :: 连用用来指明某个工具来自哪个命名空间，如 std::cout。',
      howItWorks: '由左 Shift + ; 输入，如果不写 using namespace std; 就需要用它。',
      example: 'std::cout << "Hi";'
    }
  };

  /**
   * 根据当前文本与光标位置，智能提取最相关的语法小百科
   */
  function resolveTipForContext(text, cursorIndex, lessonTipKey) {
    if (typeof text === 'string' && text.length > 0) {
      const idx = Math.max(0, Math.min(cursorIndex, text.length - 1));
      const ch = text[idx];

      // 1. 如果光标处是字母，优先提取完整英文单词匹配 C++ 关键字
      if (/[a-zA-Z]/.test(ch)) {
        let start = idx;
        let end = idx;
        while (start > 0 && /[a-zA-Z]/.test(text[start - 1])) start--;
        while (end < text.length - 1 && /[a-zA-Z]/.test(text[end + 1])) end++;
        const word = text.slice(start, end + 1);
        if (KEYWORD_TIPS[word]) {
          return Object.assign({ key: word, type: 'keyword' }, KEYWORD_TIPS[word]);
        }
      }

      // 2. 如果光标处是 C++ 特殊符号，直接给出该符号的语法解释
      if (SYMBOL_TIPS[ch]) {
        return Object.assign({ key: ch, type: 'symbol' }, SYMBOL_TIPS[ch]);
      }

      // 3. 如果光标在空格/换行上，尝试回看前一个紧邻词或符号
      if (idx > 0 && /\s/.test(ch)) {
        const prevCh = text[idx - 1];
        if (SYMBOL_TIPS[prevCh]) {
          return Object.assign({ key: prevCh, type: 'symbol' }, SYMBOL_TIPS[prevCh]);
        }
        if (/[a-zA-Z]/.test(prevCh)) {
          let start = idx - 1;
          while (start > 0 && /[a-zA-Z]/.test(text[start - 1])) start--;
          const prevWord = text.slice(start, idx);
          if (KEYWORD_TIPS[prevWord]) {
            return Object.assign({ key: prevWord, type: 'keyword' }, KEYWORD_TIPS[prevWord]);
          }
        }
      }
    }

    // 4. 退回到课程指定的默认语法提示
    if (lessonTipKey) {
      if (KEYWORD_TIPS[lessonTipKey]) {
        return Object.assign({ key: lessonTipKey, type: 'keyword' }, KEYWORD_TIPS[lessonTipKey]);
      }
      if (SYMBOL_TIPS[lessonTipKey]) {
        return Object.assign({ key: lessonTipKey, type: 'symbol' }, SYMBOL_TIPS[lessonTipKey]);
      }
    }

    return null;
  }

  function getTipByKey(key) {
    return KEYWORD_TIPS[key] || SYMBOL_TIPS[key] || null;
  }

  return {
    KEYWORD_TIPS,
    SYMBOL_TIPS,
    resolveTipForContext,
    getTipByKey
  };
});
