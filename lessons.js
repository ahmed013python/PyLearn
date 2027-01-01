const LESSONS = [
  {
    id: 'variables',
    title: 'الدرس 1: شنطة السفر',
    shortTitle: '1. شنطة السفر 🎒',
    xp: 50,
    story: 
      'المتغير في بايثون مثل "شنطة السفر" تماماً! تكتب عليها اسماً (مثل hero) وتحشو بداخلها قيمة، ثم تطلب من المذيع (print) أن يصرخ بها أمام الجمهور.',
    challenge:
      'أنشئ متغيراً باسم hero وضع بداخله اسم بطلك، ثم اطبعه باستخدام print().',
    starterCode: `# ضع اسم بطلك في الشنطة!
hero = "سالم السريع"
print("أهلاً بالبطل:", hero)
`,
    validate: ({ output, hasError, nodes }) => {
      if (hasError) return false;
      const hasHeroVar = nodes.some((n) => n.type === 'Assign' && n.detail.includes('hero'));
      const hasPrint = nodes.some((n) => n.type === 'Print');
      return hasHeroVar && hasPrint && output.trim().length > 0;
    },
  },
  {
    id: 'conditions',
    title: 'الدرس 2: شرطي المرور',
    shortTitle: '2. شرطي المرور 👮‍♂️',
    xp: 75,
    story:
      'شرطي المرور (if / elif / else) يقف في منتصف الكود! يفحص الشرط: إذا كان صحيحاً يفتح لك الطريق، وإذا لم يكن يرسلك إلى مسار آخر.',
    challenge:
      'استخدم if و else للتحقق من السرعة (speed)، واطبع رسالة مناسبة لكل حالة.',
    starterCode: `speed = 120

if speed > 100:
    print("قف! مخالفة سرعة يا بطل!")
elif speed == 100:
    print("ممتاز، أنت على الحد بالضبط!")
else:
    print("طريق السلامة، أكمل سيرك.")
`,
    validate: ({ hasError, nodes, output }) => {
      if (hasError) return false;
      const hasIf = nodes.some((n) => n.type === 'If');
      const hasPrint = nodes.some((n) => n.type === 'Print');
      return hasIf && hasPrint && output.trim().length > 0;
    },
  },
  {
    id: 'loops',
    title: 'الدرس 3: عجلة الهامستر',
    shortTitle: '3. عجلة الهامستر 🐹',
    xp: 100,
    story:
      'الهامستر السريع يعشق التكرار (for و while). بدلاً من كتابة print خمس مرات بيدك، دَع الهامستر يدور في العجلة وينفذ الأمر عنك!',
    challenge:
      'اكتب حلقة تكرار (for أو while) تطبع رسالة 3 مرات على الأقل.',
    starterCode: `for i in range(3):
    print("لفة رقم", i + 1, "في عجلة الهامستر!")
`,
    validate: ({ hasError, nodes, output }) => {
      if (hasError) return false;
      const hasLoop = nodes.some((n) => n.type === 'For' || n.type === 'While');
      const lines = output.trim().split('\n').filter(Boolean);
      return hasLoop && lines.length >= 3;
    },
  },
  {
    id: 'functions',
    title: 'الدرس 4: مصنع الدوال',
    shortTitle: '4. مصنع الدوال 🏭',
    xp: 125,
    story:
      'مصنع الدوال (def) يوفر عليك التعب! تصنع آلةً مرة واحدة، تعطيها مدخلات، فتُنتج لك النتيجة كلما استدعيتها باسمها.',
    challenge:
      'أنشئ دالة باستخدام def وقم باستدعائها لطباعة نتيجة.',
    starterCode: `def make_pizza(flavor):
    return "بيتزا ساخنة بنكهة " + flavor + "!"

print(make_pizza("الجبن"))
print(make_pizza("الفلفل"))
`,
    validate: ({ hasError, nodes, output }) => {
      if (hasError) return false;
      const hasDef = nodes.some((n) => n.type === 'FunctionDef');
      const hasPrint = nodes.some((n) => n.type === 'Print');
      return hasDef && hasPrint && output.trim().length > 0;
    },
  },
  {
    id: 'lists',
    title: 'الدرس 5: قطار القوائم',
    shortTitle: '5. قطار القوائم 🚂',
    xp: 150,
    story:
      'القائمة (List) تشبه قطاراً ذا عربات مرقّمة تبدأ من الصفر [0]! كل عربة تحمل عنصراً ويمكنك إضافة عربات جديدة بـ append().',
    challenge:
      'أنشئ قائمة باسم snacks تحتوي على 3 عناصر على الأقل واطبع عنصراً منها.',
    starterCode: `snacks = ["فشار", "شوكولاتة", "تفاح"]
snacks.append("عصير")
print("العربة الأولى:", snacks[0])
print("عدد العربات:", len(snacks))
`,
    validate: ({ hasError, output, code }) => {
      if (hasError) return false;
      return /\bsnacks\s*=\s*\[/.test(code) && output.trim().length > 0;
    },
  },
  {
    id: 'dictionaries',
    title: 'الدرس 6: خزانة القواميس',
    shortTitle: '6. خزانة القواميس 🗄️',
    xp: 175,
    story:
      'القاموس (Dictionary) خزانة ذكية لها "مفاتيح" (Keys) و"قيم" (Values) مثل {"name": "ليلى"}. بدلاً من رقم العربة، تفتح الدرج باسم المفتاح مباشرة!',
    challenge:
      'أنشئ قاموساً باسم player يحتوي على مفتاحين على الأقل واطبع قيمة أحد المفاتيح.',
    starterCode: `player = {
    "name": "نور",
    "score": 250
}
print("اللاعب:", player["name"], "- النقاط:", player["score"])
`,
    validate: ({ hasError, output, code }) => {
      if (hasError) return false;
      return /\bplayer\s*=\s*\{/.test(code) && output.trim().length > 0;
    },
  },
  {
    id: 'playground',
    title: 'الملعب الحر (Free Playground)',
    shortTitle: '🎮 الملعب الحر',
    xp: 0,
    isPlayground: true,
    story:
      'هنا مسرحك الخاص بلا قيود! اكتب أي كود بايثون يخطر ببالك وشاهد الشخصيات الكوميدية تُمثّله فوراً أمامك.',
    challenge:
      'جرّب دمج المتغيرات والشروط والحلقات والدوال والقوائم والقواميس معاً في مسرحية واحدة!',
    starterCode: `name = "مبرمج المستقبل"
print("أهلاً بك في مسرح", name)

for step in range(2):
    print("تصفيق للخطوة", step + 1)

if len(name) > 5:
    print("اسمك طويل وفخم!")
`,
    validate: () => false,
  },
];
