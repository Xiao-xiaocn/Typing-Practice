/**
 * 生成式扩展关卡
 * - 英文 / 中文补足到 80 关，编程语言补足到 80 关
 * - 键位新增 3 个随机字符关卡，正文在每次加载时动态生成
 */

// ================= 英文打字 =================

const ENGLISH_THEMES = [
  {
    title: '日常起居',
    words:
      'morning alarm breakfast shower routine towel coffee kitchen laundry closet pillow blanket mirror soap clean tidy wake sleep dream early late quiet warm soft fresh home room floor window curtain',
  },
  {
    title: '家庭与朋友',
    words:
      'family parent mother father sister brother cousin neighbor friend guest visit gather dinner laugh memory trust honest kind share care support promise together weekend holiday gift welcome goodbye',
  },
  {
    title: '工作与办公',
    words:
      'office meeting schedule report project deadline client email manager team task budget plan review approve present discuss document folder printer desk chair calendar remind finish submit colleague career',
  },
  {
    title: '学习与校园',
    words:
      'school teacher student lesson homework library notebook pencil exam answer question chapter review practice knowledge subject classroom campus degree course explain remember improve progress focus habit goal result',
  },
  {
    title: '科技与网络',
    words:
      'computer keyboard screen mouse software hardware network browser website password account download upload update message device battery charger wireless digital data cloud online offline click scroll install connect',
  },
  {
    title: '旅行与交通',
    words:
      'travel airport ticket luggage passport hotel station train subway taxi driver journey map direction arrive depart delay platform seat route bridge highway village city beach mountain sunset',
  },
  {
    title: '饮食与烹饪',
    words:
      'recipe ingredient vegetable fruit chicken beef noodle rice soup salad bread butter sugar salt pepper boil bake fry slice stir taste delicious hungry thirsty menu waiter bill',
  },
  {
    title: '健康与运动',
    words:
      'health exercise muscle breathe stretch running walking cycling swimming strength energy balance posture sleep rest recover injury doctor medicine patient healthy active daily routine warm careful steady strong',
  },
  {
    title: '自然与天气',
    words:
      'nature weather forest river ocean island desert valley thunder lightning breeze cloud storm rainbow sunrise season spring summer autumn winter flower grass leaf tree stone sand wave sky',
  },
  {
    title: '城市与生活',
    words:
      'city street avenue building apartment market store restaurant cinema museum park square traffic crowd noise bright busy quiet local public private center corner tunnel neighborhood community',
  },
  {
    title: '购物与金钱',
    words:
      'shopping price discount customer seller product quality brand receipt payment wallet cash credit change expensive cheap bargain choose compare order deliver return refund purchase value cost save spend',
  },
  {
    title: '情绪与表达',
    words:
      'emotion feeling happy sad angry calm nervous excited tired worried grateful proud lonely hopeful gentle serious curious surprise comfort courage patience kindness honesty respect empathy express listen understand',
  },
  {
    title: '时间与计划',
    words:
      'minute hour afternoon evening midnight today tomorrow yesterday weekly monthly annual early late punctual schedule deadline delay remind prepare arrange finish start continue pause wait hurry',
  },
  {
    title: '音乐与艺术',
    words:
      'music melody rhythm guitar piano violin drum singer concert stage audience painting drawing design color shape gallery artist creative perform listen sound silence beauty style imagine inspire',
  },
  {
    title: '影视与故事',
    words:
      'movie story actor director scene camera script character audience ending opening dialogue mystery journey memory hero victory battle wonder laughter sadness courage secret promise dream truth',
  },
  {
    title: '社交与沟通',
    words:
      'conversation greeting question answer opinion idea advice suggestion agreement argument discussion polite friendly direct reply explain describe mention respond invite introduce apologize thank welcome silence',
  },
  {
    title: '动物与植物',
    words:
      'animal bird insect butterfly rabbit horse tiger elephant monkey dolphin garden plant seed root branch wildlife protect species habitat grow bloom gentle wild rare',
  },
  {
    title: '建筑与设计',
    words:
      'architecture structure material concrete steel glass wooden modern classic simple complex space light shadow entrance hallway balcony roof wall interior exterior build create balance',
  },
  {
    title: '新闻与观点',
    words:
      'news report article headline source interview fact opinion comment public media message information announce explain discuss evidence impact change society culture economy politics local global recent',
  },
  {
    title: '目标与成长',
    words:
      'goal purpose dream plan action habit discipline patience effort progress challenge mistake lesson improve focus courage confidence decision choice change future success failure learn grow continue believe',
  },
];

const ENGLISH_PASSAGES = [
  {
    title: '清晨的厨房',
    description: '清晨厨房里的日常片段，练习生活词汇与自然断句。',
    difficulty: 2,
    text: `The morning light filled the kitchen as Emma opened the curtains. She made a cup of coffee, wrote three tasks in her notebook, and sat by the window. A quiet start, she thought, is often the best way to prepare for a busy day.`,
  },
  {
    title: '雨中的城市',
    description: '雨天街景描写，练习天气词汇与连贯长句。',
    difficulty: 2,
    text: `Rain tapped softly on the roof while the city slowly woke up. People opened their umbrellas, buses rolled past the corner, and the smell of wet earth drifted through the streets. It was a grey morning, calm and strangely comforting.`,
  },
  {
    title: '安静的图书馆',
    description: '图书馆场景，练习安静氛围下的细节描写。',
    difficulty: 2,
    text: `The library was almost empty in the afternoon. A student turned the pages of an old book, a librarian sorted a stack of novels, and sunlight moved slowly across the wooden floor. Nobody spoke, but the room felt full of quiet ideas.`,
  },
  {
    title: '学做饭',
    description: '学习做饭的小故事，练习动作动词与短句。',
    difficulty: 2,
    text: `Tom learned to cook one dish at a time. First noodles, then soup, then a simple chicken dinner. He measured every ingredient, tasted the sauce, and wrote down what worked. Cooking, he discovered, is simply practice with a delicious result.`,
  },
  {
    title: '晨跑',
    description: '晨跑习惯，练习身体感受与节奏表达。',
    difficulty: 2,
    text: `She runs every morning before work, even when the weather is cold. The first ten minutes are always difficult, but then her breathing settles and her steps find a rhythm. By the time she returns home, her mind feels clear and ready.`,
  },
  {
    title: '真正的朋友',
    description: '关于友谊的短文，练习抽象表达与并列句。',
    difficulty: 2,
    text: `Real friendship grows slowly. It is built from small things: a message on a hard day, a shared meal, an honest conversation, and the freedom to be quiet together. Years may pass, but true friends always find their way back.`,
  },
  {
    title: '海岸列车',
    description: '一段海边旅行，练习景物与行程描述。',
    difficulty: 2,
    text: `We took an early train to the coast. The carriage was quiet, the fields were green, and the sea appeared suddenly beyond the hills. For two days we walked, ate fresh fish, and forgot about our phones. It was exactly what we needed.`,
  },
  {
    title: '学习新技能',
    description: '学习曲线与坚持，练习转折与结果表达。',
    difficulty: 2,
    text: `Learning a new skill feels awkward at first. Your hands move too slowly, your mistakes feel loud, and progress seems invisible. But if you practice a little every day, one morning you notice that the difficult thing has become ordinary.`,
  },
  {
    title: '祖父的花园',
    description: '回忆祖父的小花园，练习时间与感官细节。',
    difficulty: 2,
    text: `My grandfather kept a small garden behind the house. He grew tomatoes, peppers, and tall yellow flowers that opened in summer. Every evening he watered each plant by hand, as if he were greeting old friends.`,
  },
  {
    title: '街角书店',
    description: '街角书店的氛围，练习人物与空间描写。',
    difficulty: 2,
    text: `The little bookstore on the corner sells used books and strong coffee. The shelves are crowded, the chairs are old, and the owner knows almost every customer by name. People come for the books, but they stay for the conversation.`,
  },
  {
    title: '团队协作',
    description: '团队合作的意义，练习观点表达。',
    difficulty: 3,
    text: `A good team does not always agree. What matters is that people listen, ask honest questions, and share what they know. When everyone feels responsible for the result, small disagreements become useful instead of personal, and the work moves forward.`,
  },
  {
    title: '截止日期',
    description: '面对截止日期，练习工作场景与因果句。',
    difficulty: 3,
    text: `The deadline was close, and the report was still incomplete. Instead of panicking, the team divided the work, checked the data carefully, and reviewed each section together. They finished late, but the result was solid, and everyone learned something about focus.`,
  },
  {
    title: '清晰表达',
    description: '清晰写作的原则，练习说明文语气。',
    difficulty: 3,
    text: `Clear writing begins with clear thinking. Before you send a message, decide what the reader needs to know, remove everything else, and put the most important sentence first. Good communication respects the time of the person reading it.`,
  },
  {
    title: '技术学习',
    description: '技术更新与学习习惯，练习并列与对比。',
    difficulty: 3,
    text: `Technology changes quickly, but the habits that help us learn do not. Read the manual, try a small example, make a mistake, and ask why. The people who improve fastest are not the ones who know everything; they are the ones who keep asking questions.`,
  },
  {
    title: '专注的力量',
    description: '专注是可练习的能力，练习定义与建议句。',
    difficulty: 3,
    text: `Focus is not a talent you are born with; it is a place you return to. Close the extra tabs, silence the phone, and choose one task for the next thirty minutes. When your attention wanders, bring it back without judgment and begin again.`,
  },
  {
    title: '小步前进',
    description: '拆解大目标的方法，练习祈使句与列举。',
    difficulty: 3,
    text: `Big goals can be frightening, so break them into small steps. Write one paragraph, run one kilometer, learn five new words. None of these actions feels impressive alone, but together they create a path that you can actually follow.`,
  },
  {
    title: '清晨的街道',
    description: '清晨城市的两种面貌，练习时间对比。',
    difficulty: 3,
    text: `At six in the morning, the city belongs to bakers, bus drivers, and runners. The streets are quiet, the lights are soft, and the air feels new. An hour later, the crowds arrive, and the same streets turn loud and bright.`,
  },
  {
    title: '待客之道',
    description: '待客的重点在于感受，练习观点与总结。',
    difficulty: 3,
    text: `When guests arrive, the best hosts do not worry about perfection. They offer a warm drink, a comfortable chair, and genuine attention. People remember how they felt in your home far longer than they remember the food on the table.`,
  },
  {
    title: '博物馆随想',
    description: '博物馆里的小物件，练习历史与普通人的联系。',
    difficulty: 3,
    text: `The museum was full of objects that had survived for centuries. A clay bowl, a broken sword, a handwritten letter. Standing there, I understood that history is not only about kings and battles; it is also about ordinary people and the small things they left behind.`,
  },
  {
    title: '周末的节奏',
    description: '周末休息的节奏，练习生活观点。',
    difficulty: 3,
    text: `On weekends, I turn off my alarm and walk to the market. I buy bread, vegetables, and flowers, then spend the afternoon reading or cooking. Nothing exciting happens, and that is the point. Rest is not a reward for work; it is part of the work.`,
  },
  {
    title: '音乐与情绪',
    description: '音乐对情绪的影响，练习抽象名词。',
    difficulty: 3,
    text: `Music can change the feeling of a room in seconds. A single piano note, a familiar chorus, a quiet rhythm in the background. We do not always notice it, yet it shapes our mood, our memories, and the way we move through the day.`,
  },
  {
    title: '善意的力量',
    description: '微小的善意如何改变一天，练习短句节奏。',
    difficulty: 3,
    text: `Kindness is often small and almost invisible. Holding a door, returning a smile, listening without interrupting. These actions cost very little, but they can change the direction of an entire day, including your own.`,
  },
  {
    title: '天气与计划',
    description: '天气预报出错的一天，练习叙事与转折。',
    difficulty: 3,
    text: `The weather report promised sunshine, but the sky turned grey before noon. We opened our umbrellas and laughed at the forecast. By evening the rain had stopped, the streets were shining, and the city looked newly washed.`,
  },
  {
    title: '练习的意义',
    description: '练习中的平台期，练习鼓励与论证。',
    difficulty: 3,
    text: `Practice does not always feel like progress. Some days you repeat the same exercise and make the same mistakes. But the brain is quietly building patterns, and one day the motion becomes smooth. Trust the process, and keep showing up.`,
  },
  {
    title: '森林徒步',
    description: '一次无地图徒步，练习路线与景物描写。',
    difficulty: 4,
    text: `The path led through the forest and up a narrow hill. We followed it without a map, stopping to listen to birds and to drink water. When we finally reached the top, the whole valley opened below us, green and endless.`,
  },
  {
    title: '书是门窗',
    description: '阅读的三种作用，练习比喻与排比。',
    difficulty: 4,
    text: `A book can be a door, a window, or a mirror. It can take you to another country, show you a life you will never live, or help you recognize something you have always felt. Reading is a conversation that begins in silence.`,
  },
  {
    title: '公开表达',
    description: '面对观众发言的方法，练习建议与步骤。',
    difficulty: 4,
    text: `Standing in front of an audience is uncomfortable for most people. The trick is not to remove the fear, but to prepare so well that the fear has less space. Breathe, look at one friendly face, and begin with a simple sentence.`,
  },
  {
    title: '轻装旅行',
    description: '轻装旅行的收获，练习抽象与具体结合。',
    difficulty: 4,
    text: `When you travel with less, you notice more. One bag means faster trains, longer walks, and fewer decisions. You keep the essentials, leave the rest at home, and discover that most of what you thought you needed was never necessary.`,
  },
  {
    title: '秋天的到来',
    description: '秋天到来的细节，练习季节与感官词汇。',
    difficulty: 4,
    text: `Autumn arrives quietly. The mornings become cool, the light turns golden, and leaves begin to fall. People wear warmer coats and drink hotter tea. The season does not hurry, and perhaps that is why it feels so calm.`,
  },
  {
    title: '工作习惯',
    description: '好习惯为什么有效，练习说明与总结。',
    difficulty: 4,
    text: `Good work habits are boring in the best way. A tidy desk, a short list, a fixed hour for deep work. They do not depend on motivation, and they do not need to be impressive. They simply make the next action easier to begin.`,
  },
  {
    title: '倾听的艺术',
    description: '倾听比表达更难，练习对比与因果。',
    difficulty: 4,
    text: `Listening is harder than speaking because it requires silence. Most people wait for their turn to talk; few people truly try to understand. When someone feels heard, problems often become smaller and solutions become easier to find.`,
  },
  {
    title: '记忆的房间',
    description: '记忆与感官触发，练习抒情表达。',
    difficulty: 4,
    text: `Memories are strange visitors. A smell can bring back a whole afternoon, a song can return you to a forgotten summer. We cannot choose what the mind keeps, but we can create moments worth remembering, starting today.`,
  },
  {
    title: '科学的方法',
    description: '科学从好奇到证据，练习逻辑连接词。',
    difficulty: 4,
    text: `Science begins with curiosity and continues with doubt. A question leads to a test, the test produces evidence, and the evidence changes the question. Progress is not a straight line; it is a patient conversation between imagination and reality.`,
  },
  {
    title: '环境的责任',
    description: '日常环保选择，练习条件句与呼吁语气。',
    difficulty: 4,
    text: `Taking care of the environment does not require heroics. Use less, reuse what you can, and choose products that last. If millions of people make small choices every day, the effect becomes enormous. The planet does not need a few perfect people; it needs many consistent ones.`,
  },
  {
    title: '创新的起点',
    description: '新事物从奇怪到理所当然，练习观点论证。',
    difficulty: 4,
    text: `Every new idea looks strange before it looks obvious. The first bicycle, the first phone, the first website all seemed unnecessary to many people. Innovation survives because someone is willing to test an idea before the crowd agrees.`,
  },
  {
    title: '设计的分寸',
    description: '好设计不易被察觉，练习定义与举例。',
    difficulty: 4,
    text: `Good design is easy to use and hard to notice. A clear button, a readable page, a door that opens the right way. When design works, people simply move forward. When it fails, they blame themselves for getting confused.`,
  },
  {
    title: '学习一门语言',
    description: '语言学习中的小尴尬，练习鼓励式表达。',
    difficulty: 4,
    text: `Learning a language is a long journey of small embarrassments. You forget words, pronounce things incorrectly, and misunderstand jokes. But every mistake teaches your ear something new, and one day a sentence arrives without effort.`,
  },
  {
    title: '城市的选择',
    description: '好城市给人选择，练习并列与对比结构。',
    difficulty: 4,
    text: `A good city gives people choices. You can walk, cycle, take a bus, or drive. There are quiet corners and busy streets, small shops and open parks. The best urban spaces feel less like machines and more like places where life can happen.`,
  },
  {
    title: '健康的基础',
    description: '健康来自简单习惯，练习建议与强调句。',
    difficulty: 4,
    text: `Health is the quiet foundation of everything else. Sleep, movement, and simple meals matter more than complicated routines. You do not need a perfect plan; you need a few habits you can repeat on ordinary days, especially when you are tired.`,
  },
  {
    title: '数字时代的注意力',
    description: '手机与注意力管理，练习长句与观点。',
    difficulty: 4,
    text: `Our phones give us information, entertainment, and connection, but they also ask for attention. The challenge is not to abandon technology; it is to decide when it serves us and when it controls us. Attention is the most valuable resource we have.`,
  },
  {
    title: '海洋的耐心',
    description: '海浪塑造海岸，练习比喻与哲理表达。',
    difficulty: 4,
    text: `The ocean is calm from a distance and powerful up close. Waves arrive without stopping, shaping the shore one grain at a time. Standing at the edge, you understand that patience is not passive; it is a force that changes everything eventually.`,
  },
  {
    title: '登山的回报',
    description: '登山过程中的领悟，练习过程描写与总结。',
    difficulty: 4,
    text: `The mountain looked gentle from the valley, but the path was steep and the air grew thin. Every hour we moved slower and rested longer. The summit was not the reward we expected; the reward was the view of how far we had already climbed.`,
  },
  {
    title: '工匠的节奏',
    description: '慢工出细活，练习对比与价值判断。',
    difficulty: 4,
    text: `A craftsman works slowly, not because he is slow, but because he cares. He measures twice, checks the surface, and repeats the step until it feels right. In a world that rewards speed, careful work becomes a quiet form of rebellion.`,
  },
  {
    title: '城市的夜晚',
    description: '午夜城市的安静，练习时间与场景描写。',
    difficulty: 4,
    text: `At night, the city changes. Offices darken, streets empty, and the sky becomes visible above the roofs. Some people go home, some begin work, and others simply sit by a window, listening to the quiet that only midnight can bring.`,
  },
  {
    title: '失败的价值',
    description: '失败是信息而非身份，练习论证语气。',
    difficulty: 4,
    text: `Failure is information, not identity. It tells you where the plan was weak, what you misunderstood, and what needs practice. The people who succeed are rarely the ones who never fail; they are the ones who fail, learn, and return.`,
  },
  {
    title: '简单的力量',
    description: '简单需要取舍，练习短句与定义。',
    difficulty: 4,
    text: `Simplicity is difficult because it requires decisions. You must choose what matters and remove the rest. A simple sentence, a clean room, a clear plan. Removing the unnecessary is often the most creative act of all.`,
  },
  {
    title: '向他人学习',
    description: '每个人都有可学之处，练习列举与结论。',
    difficulty: 4,
    text: `Everyone you meet knows something you do not. The mechanic understands engines, the nurse understands patience, the farmer understands weather. If you stay curious and ask honest questions, the world becomes a classroom without walls.`,
  },
  {
    title: '进步的形状',
    description: '进步往往不可见，练习时间与鼓励表达。',
    difficulty: 4,
    text: `Progress is usually invisible while it is happening. The pages you read, the exercises you repeat, the early mornings you choose. Then one day you compare your present self with your past, and the distance surprises you. Keep going.`,
  },
];

// ================= 中文打字 =================

const CHINESE_CHAR_POOL =
  '的一是在不了有和人这中大为上个国我以要他时来用们生到作地于出就分对成会可主发年动同工也能下过子说产种面而方后多定行学法所民得经十三之进着等部度家电力里如水化高自二理起小物现实加量都两体制机当使点从业本去把性好应开它合还因由其些然前外天政四日那社义事平形相全表间样与关各重新线内数正心反你明看原又么利比或但质气第向道命此变条只没结解问意建月公无系军很情者最立代想已通并提直题党程展五果料象员革位入常文总次品式活设及管特件长求老头基资边流路级少图山统接知较将组见计别她手角期根论运农指几九区强放决西被干做必战先回则任取据处队南给色光门即保治北造百规热领七海口东导器压志世金增争济阶油思术极交受联什认六共权收证改清己美再采转更单风切打白教速花带安场身车例真务具万每目至达走积示议声报斗完类八离华名确才科张信马节话米整空元况今集温传土许步群广石记需段研界拉林律叫且究观越织装影算低持音众书布复容儿须际商非验连断深难近矿千周委素技备半办青省列习响约支般史感劳便团往酸历市克何除消构府称太准精值号率族维划选标写存候毛亲快效斯院查江型眼王按格养易置派层片始却专状育厂京识适属圆包火住调满县局照参红细引听该铁价严龙飞' +
  '永远梦想希望坚持专注习惯效率成长挑战勇敢自信陪伴感谢责任协作创新突破目标沟通反馈优缺补短双赢尊重包容倾听表达鼓励支持温暖关怀成就收获探索冒险毅力专业技巧步骤细节热心耐潜习题考卷分数排名奖励退错误改正总结复盘计划落实坚守承诺诚信友善互助合作共赢';

const CHINESE_WORD_THEMES = [
  ['日常生活', '早上 起床 洗漱 早餐 上班 下班 回家 晚饭 散步 洗澡 睡觉 闹钟 厨房 客厅 卧室 阳台 衣服 洗衣机 打扫 整理'],
  ['工作职场', '工作 会议 项目 计划 任务 进度 汇报 同事 领导 客户 邮件 文档 资料 方案 讨论 确认 提交 完成 效率 责任'],
  ['学习考试', '学习 复习 预习 课程 老师 同学 作业 考试 成绩 笔记 课本 知识 问题 答案 练习 记忆 理解 思考 进步 努力'],
  ['科技网络', '电脑 手机 键盘 屏幕 软件 网络 网站 浏览器 密码 账号 下载 上传 更新 数据 云端 搜索 点击 安装 连接 智能'],
  ['家庭亲情', '家人 父母 妈妈 爸爸 哥哥 姐姐 弟弟 妹妹 孩子 亲戚 家庭 关心 照顾 陪伴 理解 支持 温暖 幸福 团圆 回忆'],
  ['朋友社交', '朋友 认识 聊天 聚会 邀请 见面 问候 分享 帮助 信任 真诚 礼貌 尊重 倾听 交流 沟通 关系 友情 陪伴 鼓励'],
  ['饮食烹饪', '厨房 做饭 食材 蔬菜 水果 鸡蛋 米饭 面条 汤 炒菜 清蒸 红烧 味道 香甜 咸淡 美味 早餐 午餐 晚餐 外卖'],
  ['旅行交通', '旅行 出发 到达 车站 机场 火车 飞机 地铁 公交 出租车 酒店 房间 行李 门票 地图 路线 风景 拍照 游客 假期'],
  ['健康运动', '健康 运动 跑步 游泳 骑车 健身 锻炼 休息 睡眠 饮食 营养 体重 力量 耐力 拉伸 呼吸 医生 药物 检查 恢复'],
  ['自然天气', '自然 天气 晴天 阴天 下雨 下雪 刮风 温度 春天 夏天 秋天 冬天 河流 大海 森林 山峰 花草 树木 阳光 空气'],
  ['城市生活', '城市 街道 小区 公园 商场 超市 餐厅 医院 学校 银行 交通 路口 高楼 广场 市场 社区 邻居 环境 安静 热闹'],
  ['购物消费', '购物 商品 价格 优惠 打折 质量 品牌 顾客 老板 付款 现金 手机 支付 订单 快递 退货 换货 发票 省钱 消费'],
  ['情绪感受', '开心 快乐 高兴 难过 伤心 生气 着急 紧张 放松 平静 激动 失望 希望 感动 感谢 担心 害怕 勇敢 自信 满足'],
  ['时间安排', '时间 分钟 小时 今天 明天 昨天 早上 中午 下午 晚上 周末 假期 准时 迟到 提前 安排 计划 提醒 等待 完成'],
  ['音乐艺术', '音乐 歌曲 旋律 节奏 钢琴 吉他 歌手 乐队 演出 舞台 观众 掌声 绘画 设计 颜色 形状 艺术 作品 创意 欣赏'],
  ['影视故事', '电影 电视 故事 演员 导演 镜头 画面 角色 情节 结局 对话 场景 记忆 冒险 英雄 胜利 笑声 眼泪 秘密 真相'],
  ['动物植物', '动物 植物 小鸟 蝴蝶 兔子 老虎 大象 猴子 海豚 花草 种子 树根 树枝 叶子 花园 森林 生长 开花 保护 自然'],
  ['建筑设计', '建筑 设计 结构 材料 玻璃 钢铁 木头 现代 古典 简单 复杂 空间 光线 阴影 入口 走廊 阳台 屋顶 地面 墙面'],
  ['新闻观点', '新闻 报道 文章 标题 来源 采访 事实 观点 评论 公众 媒体 信息 消息 发布 解释 讨论 问题 证据 结果 影响'],
  ['目标成长', '目标 方向 梦想 计划 行动 习惯 自律 耐心 努力 进步 挑战 错误 教训 改进 练习 专注 勇气 信心 决定 未来'],
];

const CHINESE_IDIOM_BLOCKS = [
  ['一心一意', '三心二意', '全神贯注', '聚精会神', '专心致志', '持之以恒', '坚持不懈', '锲而不舍', '熟能生巧', '水滴石穿', '精益求精', '温故知新'],
  ['日积月累', '循序渐进', '脚踏实地', '埋头苦干', '勤学苦练', '废寝忘食', '争分夺秒', '只争朝夕', '闻鸡起舞', '悬梁刺股', '凿壁偷光', '囊萤映雪'],
  ['学而不厌', '诲人不倦', '不耻下问', '举一反三', '触类旁通', '融会贯通', '豁然开朗', '恍然大悟', '茅塞顿开', '受益匪浅', '学以致用', '知行合一'],
  ['一鸣惊人', '出类拔萃', '名列前茅', '独占鳌头', '后来居上', '青出于蓝', '崭露头角', '脱颖而出', '才华横溢', '博学多才', '见多识广', '满腹经纶'],
  ['井井有条', '有条不紊', '按部就班', '一丝不苟', '认真负责', '尽心尽力', '全力以赴', '善始善终', '有始有终', '稳扎稳打', '步步为营', '精雕细琢'],
  ['同心协力', '齐心协力', '众志成城', '团结一致', '同舟共济', '患难与共', '携手并进', '互帮互助', '取长补短', '相得益彰', '相辅相成', '共同进步'],
  ['心平气和', '平心静气', '从容不迫', '镇定自若', '不慌不忙', '泰然处之', '处变不惊', '临危不惧', '沉着冷静', '稳如泰山', '有条有理', '不急不躁'],
  ['乐观向上', '积极进取', '奋发图强', '自强不息', '勇往直前', '迎难而上', '不畏艰难', '知难而进', '百折不挠', '坚韧不拔', '顽强拼搏', '斗志昂扬'],
  ['实事求是', '求真务实', '一五一十', '有根有据', '名副其实', '表里如一', '言行一致', '诚实守信', '言而有信', '一诺千金', '童叟无欺', '光明磊落'],
  ['谦虚谨慎', '虚怀若谷', '不骄不躁', '戒骄戒躁', '谨言慎行', '三思而行', '深思熟虑', '小心翼翼', '如履薄冰', '未雨绸缪', '防患未然', '有备无患'],
  ['高瞻远瞩', '深谋远虑', '运筹帷幄', '决胜千里', '胸有成竹', '心中有数', '了如指掌', '明察秋毫', '洞若观火', '一针见血', '切中要害', '入木三分'],
  ['别出心裁', '独具匠心', '独树一帜', '别具一格', '匠心独运', '巧夺天工', '妙手回春', '画龙点睛', '锦上添花', '恰到好处', '天衣无缝', '完美无缺'],
  ['五彩缤纷', '五颜六色', '绚丽多彩', '色彩斑斓', '万紫千红', '花团锦簇', '鸟语花香', '山清水秀', '湖光山色', '风和日丽', '春暖花开', '秋高气爽'],
  ['热火朝天', '朝气蓬勃', '生机勃勃', '兴高采烈', '欢天喜地', '喜出望外', '眉开眼笑', '心花怒放', '乐在其中', '其乐无穷', '津津有味', '兴致勃勃'],
  ['一目了然', '一清二楚', '显而易见', '不言而喻', '众所周知', '有目共睹', '家喻户晓', '深入人心', '理所当然', '顺理成章', '水到渠成', '自然而然'],
  ['千辛万苦', '千难万险', '千方百计', '千变万化', '千言万语', '千姿百态', '千家万户', '千军万马', '万无一失', '万众一心', '万象更新', '万事如意'],
  ['依依不舍', '念念不忘', '恋恋不舍', '津津乐道', '历历在目', '栩栩如生', '跃然纸上', '身临其境', '记忆犹新', '回味无穷', '意味深长', '耐人寻味'],
  ['不约而同', '不谋而合', '异口同声', '众口一词', '心照不宣', '心领神会', '默契十足', '一拍即合', '志同道合', '情投意合', '和衷共济', '和睦相处'],
  ['举足轻重', '至关重要', '不可或缺', '必不可少', '非同小可', '大有可为', '大有裨益', '事半功倍', '一举两得', '两全其美', '珠联璧合', '相映成趣'],
  ['破釜沉舟', '背水一战', '义无反顾', '勇挑重担', '敢为人先', '开拓进取', '力争上游', '蒸蒸日上', '日新月异', '欣欣向荣', '繁荣昌盛', '国泰民安'],
];

const CHINESE_POEMS = [
  ['望庐山瀑布', '李白《望庐山瀑布》，练习诗句与标点节奏。', '日照香炉生紫烟，遥看瀑布挂前川。飞流直下三千尺，疑是银河落九天。'],
  ['早发白帝城', '李白《早发白帝城》，练习山水诗中的连贯短句。', '朝辞白帝彩云间，千里江陵一日还。两岸猿声啼不住，轻舟已过万重山。'],
  ['绝句', '杜甫《绝句》，练习对仗句与景物描写。', '两个黄鹂鸣翠柳，一行白鹭上青天。窗含西岭千秋雪，门泊东吴万里船。'],
  ['江雪', '柳宗元《江雪》，短句与孤寂意境的输入练习。', '千山鸟飞绝，万径人踪灭。孤舟蓑笠翁，独钓寒江雪。'],
  ['相思', '王维《相思》，练习五言绝句的稳定节奏。', '红豆生南国，春来发几枝。愿君多采撷，此物最相思。'],
  ['鹿柴', '王维《鹿柴》，练习短句中的空灵意境。', '空山不见人，但闻人语响。返景入深林，复照青苔上。'],
  ['悯农', '李绅《悯农》，练习朴素诗句与标点。', '锄禾日当午，汗滴禾下土。谁知盘中餐，粒粒皆辛苦。'],
  ['游子吟', '孟郊《游子吟》，练习较长古诗的连续输入。', '慈母手中线，游子身上衣。临行密密缝，意恐迟迟归。谁言寸草心，报得三春晖。'],
  ['山行', '杜牧《山行》，练习秋景描写与长句节奏。', '远上寒山石径斜，白云生处有人家。停车坐爱枫林晚，霜叶红于二月花。'],
  ['咏柳', '贺知章《咏柳》，练习比喻句与标点输入。', '碧玉妆成一树高，万条垂下绿丝绦。不知细叶谁裁出，二月春风似剪刀。'],
];

const CHINESE_PASSAGES = [
  [
    '坚持的力量',
    '关于每天进步的短文，练习自然语言输入。',
    '每天进步一点点时间久了就会看到明显的变化不要害怕暂时的停滞也不要因为一次失误而放弃把注意力放在下一次敲击上保持呼吸保持节奏你会发现自己比想象中更有耐心',
  ],
  [
    '专注的练习',
    '关于专注方法的短文，练习长句与停顿。',
    '专注不是把时间拉长而是把干扰减少关掉多余的窗口放下手机给自己二十五分钟只做一件事当注意力飘走时不要责怪自己轻轻把它带回来继续练习',
  ],
  [
    '习惯的积累',
    '关于习惯养成的短文，练习观点表达。',
    '好的习惯看起来都很普通固定的时间固定的位置固定的动作它们不需要激情也不需要天赋只需要一次又一次重复当重复变成自然进步就会悄悄发生',
  ],
];

// ================= 编程语言 =================

const CODE_LANG_META = {
  js: { lang: 'javascript', langName: 'JavaScript' },
  ts: { lang: 'typescript', langName: 'TypeScript' },
  py: { lang: 'python', langName: 'Python' },
  java: { lang: 'java', langName: 'Java' },
  c: { lang: 'c', langName: 'C' },
  sql: { lang: 'sql', langName: 'SQL' },
};

const CODE_SNIPPETS = {
  js: [
    {
      title: '数组三件套',
      description: 'map / filter / reduce 串联，练习箭头函数与链式调用。',
      difficulty: 2,
      text: `const prices = [12, 45, 8, 99, 23];
const expensive = prices.filter((price) => price > 20);
const doubled = expensive.map((price) => price * 2);
const total = doubled.reduce((sum, price) => sum + price, 0);
console.log(total);`,
    },
    {
      title: '解构与展开',
      description: '对象解构、剩余属性与数组展开。',
      difficulty: 2,
      text: `const user = { name: "Mia", role: "admin", city: "Paris" };
const { name, ...rest } = user;
const tags = ["fast", "clean"];
const allTags = [...tags, "focused"];
console.log(name, rest, allTags);`,
    },
    {
      title: '可选链与空值合并',
      description: '安全读取深层属性，练习问号与双问号。',
      difficulty: 2,
      text: `function getCity(order) {
  return order?.customer?.address?.city ?? "unknown";
}
console.log(getCity({ customer: { address: { city: "Oslo" } } }));
console.log(getCity(null));`,
    },
    {
      title: 'Map 与 Set',
      description: '去重与计数，练习 Map / Set 的常用方法。',
      difficulty: 3,
      text: `const seen = new Set();
const visits = new Map();
for (const page of ["/", "/docs", "/", "/pricing"]) {
  if (!seen.has(page)) seen.add(page);
  visits.set(page, (visits.get(page) || 0) + 1);
}
console.log([...seen], [...visits.entries()]);`,
    },
    {
      title: '日期与时间',
      description: '格式化当前日期与时间，练习方法调用。',
      difficulty: 3,
      text: `const now = new Date();
const date = now.toISOString().slice(0, 10);
const time = now.toLocaleTimeString("en-US", { hour12: false });
const stamp = date + " " + time;
console.log("Report generated at " + stamp);`,
    },
    {
      title: 'JSON 处理',
      description: '解析与序列化 JSON，练习嵌套对象操作。',
      difficulty: 3,
      text: `const raw = '{"id":7,"tags":["a","b"],"active":true}';
const data = JSON.parse(raw);
data.count = data.tags.length;
const output = JSON.stringify(data, null, 2);
console.log(output);`,
    },
    {
      title: '正则提取与替换',
      description: 'matchAll 提取编号，replace 做脱敏。',
      difficulty: 3,
      text: `const text = "Order #1024 and #2048 are ready";
const ids = [...text.matchAll(/#(\\d+)/g)].map((m) => Number(m[1]));
const masked = text.replace(/#\\d+/g, "#****");
console.log(ids, masked);`,
    },
    {
      title: '异步错误处理',
      description: 'async / await 配合 try / catch 处理请求失败。',
      difficulty: 4,
      text: `async function loadUser(id) {
  try {
    const res = await fetch("/api/users/" + id);
    if (!res.ok) throw new Error("HTTP " + res.status);
    return await res.json();
  } catch (err) {
    console.error("load failed:", err.message);
    return null;
  }
}`,
    },
  ],
  ts: [
    {
      title: '泛型约束',
      description: '用 keyof 约束泛型键，安全读取对象属性。',
      difficulty: 2,
      text: `function getProperty<T, K extends keyof T>(obj: T, key: K): T[K] {
  return obj[key];
}
const user = { name: "Ada", age: 36 };
const name = getProperty(user, "name");
console.log(name.toUpperCase());`,
    },
    {
      title: '工具类型',
      description: 'Pick / Partial / Omit 组合出更新类型。',
      difficulty: 3,
      text: `interface Task {
  id: number;
  title: string;
  done: boolean;
}
type TaskPreview = Pick<Task, "id" | "title">;
type TaskUpdate = Partial<Omit<Task, "id">>;
const update: TaskUpdate = { done: true };
console.log(update);`,
    },
    {
      title: '类型守卫',
      description: '通过判别字段收窄联合类型。',
      difficulty: 3,
      text: `type Result = { ok: true; value: number } | { ok: false; error: string };
function unwrap(result: Result): number {
  if (result.ok) return result.value;
  throw new Error(result.error);
}
console.log(unwrap({ ok: true, value: 42 }));`,
    },
    {
      title: 'Record 权限表',
      description: '用 Record 约束角色到权限的映射。',
      difficulty: 2,
      text: `type Role = "admin" | "editor" | "viewer";
const permissions: Record<Role, string[]> = {
  admin: ["read", "write", "delete"],
  editor: ["read", "write"],
  viewer: ["read"],
};
console.log(permissions.editor);`,
    },
    {
      title: '字符串枚举',
      description: '字符串枚举配合分支返回中文标签。',
      difficulty: 2,
      text: `enum Status {
  Idle = "idle",
  Loading = "loading",
  Done = "done",
}
function label(status: Status): string {
  return status === Status.Done ? "完成" : "进行中";
}
console.log(label(Status.Loading));`,
    },
    {
      title: '异步返回类型',
      description: 'Promise 返回类型与 JSON 结果断言。',
      difficulty: 3,
      text: `async function fetchCount(url: string): Promise<number> {
  const res = await fetch(url);
  const data: { count: number } = await res.json();
  return data.count;
}
fetchCount("/api/stats").then((count) => console.log(count));`,
    },
    {
      title: '接口继承',
      description: '基础事件接口与点击事件扩展。',
      difficulty: 2,
      text: `interface BaseEvent {
  id: string;
  at: number;
}
interface ClickEvent extends BaseEvent {
  x: number;
  y: number;
}
const click: ClickEvent = { id: "e1", at: Date.now(), x: 12, y: 30 };
console.log(click);`,
    },
    {
      title: '泛型栈',
      description: '用泛型类实现一个简单的栈结构。',
      difficulty: 4,
      text: `class Stack<T> {
  private items: T[] = [];
  push(item: T): void {
    this.items.push(item);
  }
  pop(): T | undefined {
    return this.items.pop();
  }
  get size(): number {
    return this.items.length;
  }
}
const stack = new Stack<number>();
stack.push(1);
console.log(stack.pop(), stack.size);`,
    },
  ],
  py: [
    {
      title: '列表推导式',
      description: '筛选与格式化，练习推导式与格式字符串。',
      difficulty: 2,
      text: `numbers = [3, 8, 12, 5, 20]
squares = [n * n for n in numbers if n % 2 == 0]
labels = [f"item-{n:02d}" for n in numbers]
print(squares)
print(labels)`,
    },
    {
      title: '字典与集合',
      description: '更新字典并统计最高分，练习常用内置函数。',
      difficulty: 2,
      text: `scores = {"amy": 92, "ben": 87, "cara": 95}
scores["ben"] = 90
unique = set(scores.values())
best = max(scores, key=scores.get)
print(unique, best)`,
    },
    {
      title: '字符串清洗',
      description: '去空格、替换与大小写转换，练习链式方法。',
      difficulty: 2,
      text: `text = "  KeyFlow Typing Practice  "
clean = text.strip().lower().replace(" ", "-")
words = clean.split("-")
title = " ".join(word.capitalize() for word in words)
print(title)`,
    },
    {
      title: '日期与截止时间',
      description: 'datetime 计算未来日期并格式化输出。',
      difficulty: 3,
      text: `from datetime import datetime, timedelta

now = datetime.now()
deadline = now + timedelta(days=7)
print(now.strftime("%Y-%m-%d %H:%M"))
print(f"deadline: {deadline:%Y-%m-%d}")`,
    },
    {
      title: 'JSON 读写',
      description: '加载与导出 JSON，练习缩进与中文字符处理。',
      difficulty: 3,
      text: `import json

raw = '{"name": "Ada", "skills": ["python", "sql"]}'
data = json.loads(raw)
data["count"] = len(data["skills"])
print(json.dumps(data, ensure_ascii=False, indent=2))`,
    },
    {
      title: '类与继承',
      description: '账户类与储蓄账户继承，练习方法与构造。',
      difficulty: 3,
      text: `class Account:
    def __init__(self, owner, balance=0):
        self.owner = owner
        self.balance = balance

    def deposit(self, amount):
        self.balance += amount
        return self.balance

class Savings(Account):
    def add_interest(self, rate):
        self.deposit(self.balance * rate)

acc = Savings("Mia", 100)
acc.add_interest(0.05)
print(acc.balance)`,
    },
    {
      title: '生成器分批',
      description: '用 yield 把列表切成固定大小的批次。',
      difficulty: 3,
      text: `def read_batches(items, size):
    for start in range(0, len(items), size):
        yield items[start:start + size]

for batch in read_batches(list(range(10)), 3):
    print(batch)`,
    },
    {
      title: '类型标注',
      description: '为函数添加 Iterable 与返回类型标注。',
      difficulty: 3,
      text: `from typing import Iterable

def average(values: Iterable[float]) -> float:
    items = list(values)
    if not items:
        return 0.0
    return sum(items) / len(items)

print(average([88.5, 92.0, 79.5]))`,
    },
  ],
  java: [
    {
      title: 'Stream 过滤',
      description: '使用 Stream 过滤分数并逐行输出。',
      difficulty: 2,
      text: `import java.util.List;

public class Main {
    public static void main(String[] args) {
        List<Integer> scores = List.of(88, 95, 72, 60, 99);
        scores.stream()
              .filter(score -> score >= 80)
              .forEach(System.out::println);
    }
}`,
    },
    {
      title: '按首字母分组',
      description: 'Collectors.groupingBy 按首字母归类单词。',
      difficulty: 3,
      text: `import java.util.*;
import java.util.stream.*;

public class Main {
    public static void main(String[] args) {
        List<String> words = List.of("apple", "avocado", "berry", "banana");
        Map<Character, List<String>> groups = words.stream()
            .collect(Collectors.groupingBy(word -> word.charAt(0)));
        System.out.println(groups);
    }
}`,
    },
    {
      title: '泛型 Box',
      description: '泛型类保存任意类型值，练习类型参数。',
      difficulty: 2,
      text: `public class Box<T> {
    private final T value;

    public Box(T value) {
        this.value = value;
    }

    public T get() {
        return value;
    }

    public static void main(String[] args) {
        Box<String> box = new Box<>("keyflow");
        System.out.println(box.get());
    }
}`,
    },
    {
      title: '枚举与 switch',
      description: '枚举配合 switch 表达式返回状态标签。',
      difficulty: 2,
      text: `public class Main {
    enum Status {
        IDLE, LOADING, DONE
    }

    public static void main(String[] args) {
        Status status = Status.LOADING;
        String label = switch (status) {
            case IDLE -> "等待";
            case LOADING -> "加载中";
            case DONE -> "完成";
        };
        System.out.println(label);
    }
}`,
    },
    {
      title: 'Record 数据类',
      description: '使用 record 定义不可变数据与实例方法。',
      difficulty: 3,
      text: `public class Main {
    record Point(int x, int y) {
        int sum() {
            return x + y;
        }
    }

    public static void main(String[] args) {
        Point point = new Point(3, 5);
        System.out.println(point.sum());
    }
}`,
    },
    {
      title: '文件读取',
      description: 'Files.readAllLines 读取文本并逐行处理。',
      difficulty: 3,
      text: `import java.nio.file.*;
import java.util.List;

public class Main {
    public static void main(String[] args) throws Exception {
        Path path = Path.of("notes.txt");
        List<String> lines = Files.readAllLines(path);
        for (String line : lines) {
            System.out.println(line.trim());
        }
    }
}`,
    },
    {
      title: '自定义异常',
      description: '定义并抛出自定义异常，练习 try / catch。',
      difficulty: 4,
      text: `public class Main {
    static class InvalidScore extends Exception {
        InvalidScore(String message) {
            super(message);
        }
    }

    static void check(int score) throws InvalidScore {
        if (score < 0 || score > 100) {
            throw new InvalidScore("score out of range: " + score);
        }
    }

    public static void main(String[] args) {
        try {
            check(120);
        } catch (InvalidScore err) {
            System.out.println(err.getMessage());
        }
    }
}`,
    },
  ],
  c: [
    {
      title: '循环与数组',
      description: '遍历数组求和，练习 for 循环与格式化输出。',
      difficulty: 2,
      text: `#include <stdio.h>

int main(void) {
    int values[] = {4, 8, 15, 16, 23, 42};
    int sum = 0;
    for (int i = 0; i < 6; i++) {
        sum += values[i];
    }
    printf("sum = %d\\n", sum);
    return 0;
}`,
    },
    {
      title: '函数与指针',
      description: '通过指针交换两个变量，练习地址传递。',
      difficulty: 3,
      text: `#include <stdio.h>

void swap(int *a, int *b) {
    int temp = *a;
    *a = *b;
    *b = temp;
}

int main(void) {
    int x = 3, y = 9;
    swap(&x, &y);
    printf("%d %d\\n", x, y);
    return 0;
}`,
    },
    {
      title: '结构体',
      description: '定义结构体并保存玩家信息。',
      difficulty: 2,
      text: `#include <stdio.h>
#include <string.h>

typedef struct {
    char name[32];
    int score;
} Player;

int main(void) {
    Player p;
    strcpy(p.name, "Ada");
    p.score = 95;
    printf("%s: %d\\n", p.name, p.score);
    return 0;
}`,
    },
    {
      title: '动态内存',
      description: 'malloc 分配数组并释放，练习指针与内存。',
      difficulty: 4,
      text: `#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n = 5;
    int *values = malloc(n * sizeof(int));
    if (values == NULL) return 1;
    for (int i = 0; i < n; i++) {
        values[i] = i * i;
    }
    printf("%d\\n", values[n - 1]);
    free(values);
    return 0;
}`,
    },
    {
      title: '字符串统计',
      description: '统计大写字母数量，练习 ctype 与 strlen。',
      difficulty: 3,
      text: `#include <stdio.h>
#include <ctype.h>
#include <string.h>

int main(void) {
    char text[] = "KeyFlow";
    int upper = 0;
    for (size_t i = 0; i < strlen(text); i++) {
        if (isupper(text[i])) upper++;
    }
    printf("upper = %d\\n", upper);
    return 0;
}`,
    },
    {
      title: '文件读写',
      description: '写入两行文本再读取，练习文件指针。',
      difficulty: 4,
      text: `#include <stdio.h>

int main(void) {
    FILE *file = fopen("notes.txt", "w");
    if (file == NULL) return 1;
    fprintf(file, "line one\\n");
    fprintf(file, "line two\\n");
    fclose(file);

    char buffer[64];
    file = fopen("notes.txt", "r");
    while (fgets(buffer, sizeof(buffer), file)) {
        printf("%s", buffer);
    }
    fclose(file);
    return 0;
}`,
    },
    {
      title: '链表遍历',
      description: '头插法构建链表并按顺序输出。',
      difficulty: 4,
      text: `#include <stdio.h>
#include <stdlib.h>

typedef struct Node {
    int value;
    struct Node *next;
} Node;

int main(void) {
    Node *head = NULL;
    for (int i = 3; i >= 1; i--) {
        Node *node = malloc(sizeof(Node));
        node->value = i;
        node->next = head;
        head = node;
    }
    for (Node *p = head; p != NULL; p = p->next) {
        printf("%d\\n", p->value);
    }
    return 0;
}`,
    },
  ],
  sql: [
    {
      title: 'HAVING 过滤',
      description: '分组后过滤人数，练习聚合与排序。',
      difficulty: 2,
      text: `SELECT department, COUNT(*) AS total
FROM employees
WHERE active = 1
GROUP BY department
HAVING COUNT(*) >= 5
ORDER BY total DESC;`,
    },
    {
      title: 'CASE 分级',
      description: '用 CASE WHEN 把分数转换为等级。',
      difficulty: 2,
      text: `SELECT name,
       CASE
           WHEN score >= 90 THEN 'A'
           WHEN score >= 80 THEN 'B'
           ELSE 'C'
       END AS grade
FROM results
ORDER BY score DESC;`,
    },
    {
      title: 'CTE 月度统计',
      description: 'WITH 子句先聚合再筛选高活跃用户。',
      difficulty: 3,
      text: `WITH monthly AS (
    SELECT user_id, COUNT(*) AS attempts
    FROM results
    WHERE created_at >= '2026-01-01'
    GROUP BY user_id
)
SELECT user_id, attempts
FROM monthly
WHERE attempts > 20
ORDER BY attempts DESC;`,
    },
    {
      title: '窗口排名',
      description: 'RANK 按关卡给成绩排名。',
      difficulty: 3,
      text: `SELECT level_id, user_id, wpm,
       RANK() OVER (PARTITION BY level_id ORDER BY wpm DESC) AS rnk
FROM results
WHERE accuracy >= 95
ORDER BY level_id, rnk;`,
    },
    {
      title: '插入与更新',
      description: '写入一条成绩并更新速度。',
      difficulty: 2,
      text: `INSERT INTO results (user_id, level_id, wpm, accuracy)
VALUES (7, 'english-1', 68, 98.5);

UPDATE results
SET wpm = wpm + 2
WHERE user_id = 7 AND level_id = 'english-1';`,
    },
    {
      title: '索引与执行计划',
      description: '创建复合索引并查看查询计划。',
      difficulty: 4,
      text: `CREATE INDEX idx_results_level_wpm
ON results (level_id, wpm DESC);

EXPLAIN QUERY PLAN
SELECT user_id, wpm
FROM results
WHERE level_id = 'english-1'
ORDER BY wpm DESC
LIMIT 10;`,
    },
  ],
};

// ================= 随机键位关卡 =================

const RANDOM_KEY_LEVELS = [
  {
    id: 'keys-random-home',
    category: 'keys',
    index: 13,
    title: '随机字符 · 基准键',
    description: '每次开始随机生成一组 asdf jkl; 字符，练习基准键的即时反应。',
    difficulty: 2,
    text: 'asdf jkl; asdf jkl;',
  },
  {
    id: 'keys-random-alpha',
    category: 'keys',
    index: 14,
    title: '随机字符 · 全字母',
    description: '每次开始随机生成 a-z 字母组，练习全键盘字母定位。',
    difficulty: 3,
    text: 'the quick brown fox jumps over a lazy dog',
  },
  {
    id: 'keys-random-mixed',
    category: 'keys',
    index: 15,
    title: '随机字符 · 数字与符号',
    description: '每次开始随机生成字母、数字与符号组合，练习符号切换。',
    difficulty: 4,
    text: 'a1; b2, c3. d4/ e5= f6- g7; h8, i9.',
  },
  {
    id: 'keys-sprint',
    category: 'keys',
    index: 16,
    title: '找键反应',
    description:
      '屏幕一次只出现一个字符，用最快速度找到对应键位。可自定义大小写、数字、符号、出现方式与字符数。',
    difficulty: 3,
    text: 'asdf jkl;',
  },
];

// ================= 组装 =================

// 中文高频字池按 25 字一组，生成 15 关（前 59 字已在 chinese-1 中练习）
function buildChineseCharLevels() {
  const chars = [...new Set(Array.from(CHINESE_CHAR_POOL))];
  const start = 59;
  const levels = [];
  for (let i = 0; i < 15; i += 1) {
    const chunk = chars.slice(start + i * 25, start + i * 25 + 25).join('');
    levels.push({
      id: `chinese-${13 + i}`,
      category: 'chinese',
      index: 13 + i,
      title: `高频字 · 第 ${i + 1} 组`,
      description: '25 个高频汉字连打，练习拼音输入法的单字选码与节奏。',
      difficulty: 1,
      text: chunk,
    });
  }
  return levels;
}

// 中文主题词 20 关
function buildChineseWordLevels() {
  return CHINESE_WORD_THEMES.map(([theme, words], i) => ({
    id: `chinese-${28 + i}`,
    category: 'chinese',
    index: 28 + i,
    title: `主题词 · ${theme}`,
    description: `${theme}相关的 20 个常用词，练习词组输入与连续选字。`,
    difficulty: 2,
    text: words.split(/\s+/).join(''),
  }));
}

// 中文成语 20 关
function buildChineseIdiomLevels() {
  return CHINESE_IDIOM_BLOCKS.map((block, i) => ({
    id: `chinese-${48 + i}`,
    category: 'chinese',
    index: 48 + i,
    title: `成语连打 · 第 ${i + 1} 组`,
    description: '12 个四字成语连打，练习连续选字与固定节奏。',
    difficulty: 3,
    text: block.join(''),
  }));
}

// 中文古诗 10 关
function buildChinesePoemLevels() {
  return CHINESE_POEMS.map(([title, description, text], i) => ({
    id: `chinese-${68 + i}`,
    category: 'chinese',
    index: 68 + i,
    title,
    description,
    difficulty: 3,
    text,
  }));
}

// 中文短文 3 关
function buildChinesePassageLevels() {
  return CHINESE_PASSAGES.map(([title, description, text], i) => ({
    id: `chinese-${78 + i}`,
    category: 'chinese',
    index: 78 + i,
    title,
    description,
    difficulty: 4,
    text,
  }));
}

// 英文主题词 20 关 + 短文 48 关
function buildEnglishLevels() {
  const levels = ENGLISH_THEMES.map((theme, i) => ({
    id: `english-${13 + i}`,
    category: 'english',
    index: 13 + i,
    title: `主题词汇 · ${theme.title}`,
    description: `围绕${theme.title}的常用词，练习连续英文输入与空格节奏。`,
    difficulty: 2,
    text: theme.words,
  }));

  ENGLISH_PASSAGES.forEach((passage, i) => {
    levels.push({
      id: `english-${33 + i}`,
      category: 'english',
      index: 33 + i,
      title: passage.title,
      description: passage.description,
      difficulty: passage.difficulty,
      text: passage.text,
    });
  });

  return levels;
}

// 编程语言新增 44 关，补足到 80 关
function buildCodeLevels() {
  const levels = [];
  let index = 37;
  for (const [key, snippets] of Object.entries(CODE_SNIPPETS)) {
    const meta = CODE_LANG_META[key];
    snippets.forEach((snippet, i) => {
      levels.push({
        id: `code-${key}-${7 + i}`,
        category: 'code',
        lang: meta.lang,
        langName: meta.langName,
        index,
        title: snippet.title,
        description: snippet.description,
        difficulty: snippet.difficulty,
        text: snippet.text,
      });
      index += 1;
    });
  }
  return levels;
}

export const GENERATED_LEVELS = [
  ...buildEnglishLevels(),
  ...buildChineseCharLevels(),
  ...buildChineseWordLevels(),
  ...buildChineseIdiomLevels(),
  ...buildChinesePoemLevels(),
  ...buildChinesePassageLevels(),
  ...buildCodeLevels(),
  ...RANDOM_KEY_LEVELS,
];
