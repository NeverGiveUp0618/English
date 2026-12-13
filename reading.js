/* ============================================================
 * 英语阅读角：紧扣人教 PEP 四年级上册 6 单元 + 综合（12 篇真题体裁短文）
 * 每篇含 4 题（True/False 判断 + 细节选择），每题带 lineIdx 定位原句与解析
 * ============================================================ */

const EN_READINGS = [
  {
    id: "en_r01", unit: "Unit 1 · My Classroom", icon: "🏫", genre: "校园短文",
    title: "Our New Classroom", titleZh: "我们的新教室",
    lines: [
      { en: "Hi! I am Chen Jie. Look at our new classroom.", zh: "嗨！我是陈洁。看看我们的新教室。" },
      { en: "It is big and clean. The wall is white and the floor is blue.", zh: "它又大又干净。墙壁是白色的，地板是蓝色的。" },
      { en: "There is a big blackboard and a teacher's desk in front.", zh: "前面有一块大黑板和一张讲台。" },
      { en: "A new computer is on the teacher's desk.", zh: "讲台上有一台新电脑。" },
      { en: "My desk is near the window. I like my classroom!", zh: "我的课桌在窗户旁边。我喜欢我的教室！" }
    ],
    qs: [
      { kind: "tf", lineIdx: 1, q: "The new classroom is small.", o: ["True (对)", "False (错)"], a: 1, e: "第2句说 It is big and clean（又大又干净），不是 small（小的）。" },
      { kind: "tf", lineIdx: 3, q: "There is a computer on the teacher's desk.", o: ["True (对)", "False (错)"], a: 0, e: "第4句明确写着 A new computer is on the teacher's desk。" },
      { kind: "mc", lineIdx: 1, q: "What colour is the floor?", o: ["White.", "Blue.", "Yellow."], a: 1, e: "第2句：the wall is white and the floor is blue，地板是蓝色的（Blue）。" },
      { kind: "mc", lineIdx: 4, q: "Where is Chen Jie's desk?", o: ["Near the door.", "Near the blackboard.", "Near the window."], a: 2, e: "第5句：My desk is near the window（在窗户旁边）。" }
    ]
  },
  {
    id: "en_r02", unit: "Unit 1 · My Classroom", icon: "🧹", genre: "情景对话",
    title: "Let's Clean the Classroom!", titleZh: "一起来打扫教室！",
    lines: [
      { en: "Wu Binbin: Let's clean the classroom!", zh: "吴斌斌：我们一起来打扫教室吧！" },
      { en: "Zhang Peng: OK! Let me clean the blackboard.", zh: "张鹏：好的！让我来擦黑板。" },
      { en: "Amy: Let me clean the windows and the door.", zh: "艾米：让我来擦窗户和门。" },
      { en: "Mike: Let me help you, Amy!", zh: "迈克：艾米，让我来帮你吧！" },
      { en: "Wu Binbin: I can clean the teacher's desk. Now it is so clean!", zh: "吴斌斌：我可以擦讲台。现在教室真干净！" }
    ],
    qs: [
      { kind: "tf", lineIdx: 1, q: "Zhang Peng cleans the blackboard.", o: ["True (对)", "False (错)"], a: 0, e: "第2句张鹏说 Let me clean the blackboard，正确。" },
      { kind: "tf", lineIdx: 3, q: "Mike helps Zhang Peng.", o: ["True (对)", "False (错)"], a: 1, e: "第4句迈克说 Let me help you, Amy! 他帮的是艾米，不是张鹏。" },
      { kind: "mc", lineIdx: 2, q: "What does Amy clean?", o: ["The floor.", "The windows and the door.", "The teacher's desk."], a: 1, e: "第3句：Let me clean the windows and the door。" },
      { kind: "mc", lineIdx: 4, q: "Who cleans the teacher's desk?", o: ["Wu Binbin.", "Amy.", "Mike."], a: 0, e: "第5句吴斌斌说 I can clean the teacher's desk。" }
    ]
  },
  {
    id: "en_r03", unit: "Unit 2 · My Schoolbag", icon: "📢", genre: "寻物启事",
    title: "Lost and Found", titleZh: "失物招领 / 寻物启事",
    lines: [
      { en: "Excuse me. I lost my schoolbag on the playground.", zh: "打扰一下。我在操场上丢了我的书包。" },
      { en: "It is blue and white. It looks like a cute panda.", zh: "它是蓝白相间的。它看起来像一只可爱的熊猫。" },
      { en: "What is in it? An English book, two storybooks and a notebook.", zh: "里面有什么？一本英语书、两本故事书和一本笔记本。" },
      { en: "There is also a red pencil box and three keys.", zh: "里面还有一个红色的铅笔盒和三把钥匙。" },
      { en: "If you find it, please give it to Sarah in Class Two. Thank you!", zh: "如果你找到了，请交给二班的莎拉。谢谢你！" }
    ],
    qs: [
      { kind: "tf", lineIdx: 1, q: "The schoolbag is black and white.", o: ["True (对)", "False (错)"], a: 1, e: "第2句写的是 It is blue and white（蓝白相间），注意看清颜色词！" },
      { kind: "tf", lineIdx: 2, q: "There are two storybooks in the schoolbag.", o: ["True (对)", "False (错)"], a: 0, e: "第3句：An English book, two storybooks and a notebook，正确。" },
      { kind: "mc", lineIdx: 3, q: "How many keys are in the schoolbag?", o: ["Two.", "Three.", "Four."], a: 1, e: "第4句：and three keys（三把钥匙）。" },
      { kind: "mc", lineIdx: 4, q: "Who lost the schoolbag?", o: ["Sarah.", "Amy.", "John."], a: 0, e: "第5句：please give it to Sarah in Class Two，失主是 Sarah。" }
    ]
  },
  {
    id: "en_r04", unit: "Unit 2 · My Schoolbag", icon: "🎒", genre: "物品清单",
    title: "A Heavy Schoolbag", titleZh: "沉甸甸的书包",
    lines: [
      { en: "John has a new orange schoolbag. It is very heavy today.", zh: "约翰有一个新的橙色书包。今天它非常沉。" },
      { en: "He has a Chinese book, a maths book and an English book.", zh: "他有一本语文书、一本数学书和一本英语书。" },
      { en: "He also puts five toys and some candies in his bag.", zh: "他还在包里放了五个玩具和一些糖果。" },
      { en: "His mum says, 'Put away your toys, John! Take out the candies.'", zh: "他妈妈说：「约翰，把玩具收起来！把糖果拿出来。」" },
      { en: "Now John's schoolbag is light and tidy.", zh: "现在约翰的书包又轻又整齐。" }
    ],
    qs: [
      { kind: "tf", lineIdx: 0, q: "John's new schoolbag is orange.", o: ["True (对)", "False (错)"], a: 0, e: "第1句：John has a new orange schoolbag，正确。" },
      { kind: "tf", lineIdx: 2, q: "John puts three toys in his schoolbag.", o: ["True (对)", "False (错)"], a: 1, e: "第3句是 five toys（五个玩具），不是 three（三个）。" },
      { kind: "mc", lineIdx: 1, q: "How many books are in John's bag?", o: ["Two.", "Three.", "Four."], a: 1, e: "第2句数一数：a Chinese book + a maths book + an English book = 3 本。" },
      { kind: "mc", lineIdx: 3, q: "Why is John's schoolbag light at last?", o: ["He buys a small bag.", "He puts away his toys and takes out the candies.", "He takes out his books."], a: 1, e: "第4～5句妈妈让他收起玩具、拿出糖果后，书包就变轻了。" }
    ]
  },
  {
    id: "en_r05", unit: "Unit 3 · My Friends", icon: "👧", genre: "人物介绍",
    title: "My Best Friend Lily", titleZh: "我最好的朋友莉莉",
    lines: [
      { en: "I have a good friend. Her name is Lily.", zh: "我有一个好朋友。她的名字叫莉莉。" },
      { en: "She is tall and thin. She has long black hair.", zh: "她又高又瘦。她有长长的黑发。" },
      { en: "She has big eyes and a small mouth. She wears blue glasses.", zh: "她有大眼睛和小嘴巴。她戴着蓝色的眼镜。" },
      { en: "She is quiet and friendly. She likes reading storybooks.", zh: "她既文静又友好。她喜欢读故事书。" },
      { en: "We often read books together after school.", zh: "放学后我们经常一起看书。" }
    ],
    qs: [
      { kind: "tf", lineIdx: 1, q: "Lily has short hair.", o: ["True (对)", "False (错)"], a: 1, e: "第2句：She has long black hair（长黑发），不是 short（短发）。" },
      { kind: "tf", lineIdx: 3, q: "Lily is friendly and quiet.", o: ["True (对)", "False (错)"], a: 0, e: "第4句：She is quiet and friendly，完全一致。" },
      { kind: "mc", lineIdx: 2, q: "What colour are Lily's glasses?", o: ["Red.", "Black.", "Blue."], a: 2, e: "第3句：She wears blue glasses（蓝色眼镜）。" },
      { kind: "mc", lineIdx: 4, q: "What do they often do after school?", o: ["Read books together.", "Play football.", "Watch TV."], a: 0, e: "第5句：We often read books together after school。" }
    ]
  },
  {
    id: "en_r06", unit: "Unit 3 · My Friends", icon: "🕵️", genre: "猜人物对话",
    title: "Guess Who He Is?", titleZh: "猜猜他是谁？",
    lines: [
      { en: "Mike: Mum, I have a new friend at school.", zh: "迈克：妈妈，我在学校交了一位新朋友。" },
      { en: "Mum: A boy or a girl? What is he like?", zh: "妈妈：男孩还是女孩？他长什么样？" },
      { en: "Mike: A boy. He is strong and short. He has brown shoes.", zh: "迈克：男孩。他又壮又矮。他穿着棕色的鞋子。" },
      { en: "Mum: Does he have glasses?", zh: "妈妈：他戴眼镜吗？" },
      { en: "Mike: No, he has a green bag. His name is Tim!", zh: "迈克：不戴，他背着一个绿色书包。他的名字叫蒂姆！" }
    ],
    qs: [
      { kind: "tf", lineIdx: 2, q: "Mike's new friend is a girl.", o: ["True (对)", "False (错)"], a: 1, e: "第3句迈克回答 A boy（一个男孩）。" },
      { kind: "tf", lineIdx: 4, q: "Tim does not have glasses.", o: ["True (对)", "False (错)"], a: 0, e: "第4～5句妈妈问戴眼镜吗，迈克回答 No，所以他不戴眼镜，正确。" },
      { kind: "mc", lineIdx: 2, q: "What colour are Tim's shoes?", o: ["Green.", "Brown.", "White."], a: 1, e: "第3句：He has brown shoes（棕色鞋子）。" },
      { kind: "mc", lineIdx: 4, q: "What colour is Tim's bag?", o: ["Green.", "Blue.", "Brown."], a: 0, e: "第5句：he has a green bag（绿色书包）。" }
    ]
  },
  {
    id: "en_r07", unit: "Unit 4 · My Home", icon: "🔑", genre: "生活对话",
    title: "Where Are My Keys?", titleZh: "我的钥匙在哪儿？",
    lines: [
      { en: "Dad: Open the door, please. Oh no, where are my keys?", zh: "爸爸：请开一下门。哦不，我的钥匙在哪儿？" },
      { en: "Amy: Are they on the table in the living room?", zh: "艾米：它们在客厅的桌子上吗？" },
      { en: "Dad: No, they aren't. Are they near the phone?", zh: "爸爸：不，不在。它们在电话旁边吗？" },
      { en: "Amy: Look! They are on the fridge in the kitchen!", zh: "艾米：看！它们在厨房的冰箱上！" },
      { en: "Dad: Haha, thank you, Amy!", zh: "爸爸：哈哈，谢谢你，艾米！" }
    ],
    qs: [
      { kind: "tf", lineIdx: 0, q: "Dad cannot find his glasses.", o: ["True (对)", "False (错)"], a: 1, e: "第1句爸爸找的是 my keys（钥匙），不是 glasses（眼镜）。" },
      { kind: "tf", lineIdx: 2, q: "The keys are on the table.", o: ["True (对)", "False (错)"], a: 1, e: "第3句爸爸说 No, they aren't，钥匙不在桌子上。" },
      { kind: "mc", lineIdx: 3, q: "Where are the keys?", o: ["Near the phone.", "On the sofa.", "On the fridge."], a: 2, e: "第4句：They are on the fridge in the kitchen（在厨房的冰箱上）。" },
      { kind: "mc", lineIdx: 3, q: "Which room is the fridge in?", o: ["The kitchen.", "The bedroom.", "The study."], a: 0, e: "第4句明确写着 in the kitchen（在厨房里）。" }
    ]
  },
  {
    id: "en_r08", unit: "Unit 4 · My Home", icon: "🏡", genre: "房间介绍",
    title: "Welcome to My Home", titleZh: "欢迎来我家",
    lines: [
      { en: "Welcome to my home! We have five rooms.", zh: "欢迎来我家！我们家有五个房间。" },
      { en: "There is a living room, a study, a kitchen, a bathroom and a bedroom.", zh: "有一间客厅、一间书房、一间厨房、一间浴室和一间卧室。" },
      { en: "Look at the study. Many books are on the desk.", zh: "看看书房。书桌上有很多书。" },
      { en: "My white cat Mimi likes sleeping on the sofa in the living room.", zh: "我的白猫咪咪喜欢在客厅的沙发上睡觉。" },
      { en: "I love my warm home!", zh: "我爱我温暖的家！" }
    ],
    qs: [
      { kind: "tf", lineIdx: 0, q: "There are six rooms in the home.", o: ["True (对)", "False (错)"], a: 1, e: "第1句：We have five rooms（五个房间），不是 six。" },
      { kind: "tf", lineIdx: 2, q: "Many books are in the study.", o: ["True (对)", "False (错)"], a: 0, e: "第3句：Look at the study. Many books are on the desk，正确。" },
      { kind: "mc", lineIdx: 3, q: "What colour is Mimi?", o: ["Black.", "White.", "Yellow."], a: 1, e: "第4句：My white cat Mimi（我的白猫咪咪）。" },
      { kind: "mc", lineIdx: 3, q: "Where does Mimi like sleeping?", o: ["On the bed.", "On the sofa.", "Under the desk."], a: 1, e: "第4句：likes sleeping on the sofa in the living room（在客厅沙发上）。" }
    ]
  },
  {
    id: "en_r09", unit: "Unit 5 · Dinner's Ready", icon: "🍜", genre: "餐厅点餐",
    title: "At the Restaurant", titleZh: "在餐厅点餐",
    lines: [
      { en: "Waiter: Welcome! What would you like for dinner?", zh: "服务员：欢迎！你们晚餐想吃点什么？" },
      { en: "Mum: I'd like some beef noodles and vegetable soup.", zh: "妈妈：我想要一些牛肉面和蔬菜汤。" },
      { en: "Tom: I'd like some chicken, rice and orange juice.", zh: "汤姆：我想要一些鸡肉、米饭和橙汁。" },
      { en: "Waiter: Would you like a knife and fork?", zh: "服务员：你们需要刀叉吗？" },
      { en: "Mum: No, thanks. We can use chopsticks!", zh: "妈妈：不用了，谢谢。我们会用筷子！" }
    ],
    qs: [
      { kind: "tf", lineIdx: 1, q: "Mum would like beef noodles and soup.", o: ["True (对)", "False (错)"], a: 0, e: "第2句妈妈点了 beef noodles and vegetable soup，正确。" },
      { kind: "tf", lineIdx: 4, q: "They use a knife and fork for dinner.", o: ["True (对)", "False (错)"], a: 1, e: "第5句妈妈说 No, thanks. We can use chopsticks（用筷子），不用刀叉。" },
      { kind: "mc", lineIdx: 2, q: "What would Tom like to drink?", o: ["Milk.", "Water.", "Orange juice."], a: 2, e: "第3句：chicken, rice and orange juice，喝的是橙汁（Orange juice）。" },
      { kind: "mc", lineIdx: 2, q: "Who wants some chicken and rice?", o: ["Tom.", "Mum.", "The waiter."], a: 0, e: "第3句是 Tom 点了鸡肉和米饭。" }
    ]
  },
  {
    id: "en_r10", unit: "Unit 5 · Dinner's Ready", icon: "🥗", genre: "家庭晚餐",
    title: "Dinner Is Ready!", titleZh: "晚餐准备好啦！",
    lines: [
      { en: "It is six o'clock. Dinner is ready!", zh: "六点钟了。晚餐准备好啦！" },
      { en: "Dad makes fish and vegetables in the kitchen.", zh: "爸爸在厨房做了鱼和蔬菜。" },
      { en: "My sister likes soup. She uses a spoon.", zh: "我妹妹喜欢喝汤。她用勺子。" },
      { en: "I like beef and bread. I use a fork.", zh: "我喜欢牛肉和面包。我用叉子。" },
      { en: "Everything is yummy! Help yourself!", zh: "每样菜都好美味！请随便吃！" }
    ],
    qs: [
      { kind: "tf", lineIdx: 1, q: "Mum makes fish and vegetables.", o: ["True (对)", "False (错)"], a: 1, e: "第2句是 Dad makes fish and vegetables（爸爸做的），不是妈妈。" },
      { kind: "tf", lineIdx: 2, q: "The sister uses a spoon for soup.", o: ["True (对)", "False (错)"], a: 0, e: "第3句：My sister likes soup. She uses a spoon，正确。" },
      { kind: "mc", lineIdx: 0, q: "What time is dinner ready?", o: ["At five o'clock.", "At six o'clock.", "At seven o'clock."], a: 1, e: "第1句：It is six o'clock. Dinner is ready!" },
      { kind: "mc", lineIdx: 3, q: "What does the writer use?", o: ["A fork.", "A spoon.", "Chopsticks."], a: 0, e: "第4句：I use a fork（用叉子）。" }
    ]
  },
  {
    id: "en_r11", unit: "Unit 6 · Meet My Family!", icon: "👨‍👩‍👧‍👦", genre: "全家福介绍",
    title: "Meet My Family!", titleZh: "认识我的一家人！",
    lines: [
      { en: "Hi, I am Ben. Look at this photo of my family.", zh: "嗨，我是本。看这张我的全家福。" },
      { en: "There are four people in my family: my parents, my baby brother and me.", zh: "我家有四口人：我父母、我的小弟弟和我。" },
      { en: "My father is a doctor. He is tall and kind.", zh: "我爸爸是一名医生。他又高又和蔼。" },
      { en: "My mother is an English teacher. She has long hair.", zh: "我妈妈是一名英语老师。她留着长发。" },
      { en: "My baby brother is only two. He is very cute!", zh: "我的小弟弟才两岁。他非常可爱！" }
    ],
    qs: [
      { kind: "tf", lineIdx: 1, q: "There are five people in Ben's family.", o: ["True (对)", "False (错)"], a: 1, e: "第2句明确写着 There are four people（四口人），不是五口人。" },
      { kind: "tf", lineIdx: 2, q: "Ben's father is a doctor.", o: ["True (对)", "False (错)"], a: 0, e: "第3句：My father is a doctor，正确。" },
      { kind: "mc", lineIdx: 3, q: "What is Ben's mother's job?", o: ["A nurse.", "A cook.", "An English teacher."], a: 2, e: "第4句：My mother is an English teacher（英语老师）。" },
      { kind: "mc", lineIdx: 4, q: "How old is Ben's baby brother?", o: ["Two.", "Three.", "Four."], a: 0, e: "第5句：My baby brother is only two（才两岁）。" }
    ]
  },
  {
    id: "en_r12", unit: "四上综合复习", icon: "📅", genre: "英文小日记",
    title: "A Happy Sunday", titleZh: "快乐的星期天",
    lines: [
      { en: "Today is Sunday. I do not go to school.", zh: "今天是星期天。我不用去上学。" },
      { en: "In the morning, I read an English storybook in my study.", zh: "早上，我在书房里读了一本英语故事书。" },
      { en: "At noon, my uncle visits us. He is a football player.", zh: "中午，我叔叔来看我们。他是一名足球运动员。" },
      { en: "We have beef, fish and noodles for lunch.", zh: "我们午餐吃了牛肉、鱼和面条。" },
      { en: "In the afternoon, I clean my bedroom. What a happy day!", zh: "下午，我打扫了我的卧室。多开心的一天啊！" }
    ],
    qs: [
      { kind: "tf", lineIdx: 0, q: "The writer goes to school on Sunday.", o: ["True (对)", "False (错)"], a: 1, e: "第1句：I do not go to school（不去上学）。" },
      { kind: "tf", lineIdx: 2, q: "The uncle is a football player.", o: ["True (对)", "False (错)"], a: 0, e: "第3句：He is a football player（足球运动员），正确。" },
      { kind: "mc", lineIdx: 1, q: "Where does the writer read in the morning?", o: ["In the classroom.", "In the study.", "In the living room."], a: 1, e: "第2句：in my study（在书房里）。" },
      { kind: "mc", lineIdx: 4, q: "What does the writer do in the afternoon?", o: ["Cleans the bedroom.", "Plays football.", "Cooks noodles."], a: 0, e: "第5句：In the afternoon, I clean my bedroom（打扫卧室）。" }
    ]
  }
];
