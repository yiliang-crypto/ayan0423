/* Local virtual catalogs — no real payment / delivery. */
window.AYAN_CATALOG = {
  shopCategories: ['全部','生活','服饰','数码','礼物','食品'],
  products: [
    {id:'p1',img:0,name:'手织羊毛围巾',cat:'服饰',price:89,emoji:'🧣',desc:'柔软保暖，冬天出门刚好。',specs:['米白','浅灰','雾蓝'],eta:2880},
    {id:'p2',img:1,name:'胶片相机（复刻版）',cat:'数码',price:399,emoji:'📷',desc:'小巧机身，记录日常。',specs:['银色','黑色'],eta:4320},
    {id:'p3',img:2,name:'香薰蜡烛 · 雪松',cat:'生活',price:59,emoji:'🕯️',desc:'淡淡的木质香。',specs:['小号','大号'],eta:1440},
    {id:'p4',img:3,name:'保温杯 500ml',cat:'生活',price:79,emoji:'🥤',desc:'一整天都温热。',specs:['奶白','浅蓝','粉色'],eta:1440},
    {id:'p5',img:4,name:'手账本套装',cat:'礼物',price:45,emoji:'📓',desc:'含贴纸与胶带。',specs:['春季','秋日'],eta:1440},
    {id:'p6',img:5,name:'无线耳机',cat:'数码',price:299,emoji:'🎧',desc:'降噪，续航一整天。',specs:['白色','黑色'],eta:2880},
    {id:'p7',img:6,name:'手工巧克力礼盒',cat:'食品',price:128,emoji:'🍫',desc:'六种口味，适合送人。',specs:['6 颗','12 颗'],eta:1440},
    {id:'p8',img:7,name:'帆布托特包',cat:'服饰',price:69,emoji:'👜',desc:'能装下书和雨伞。',specs:['原色','黑色'],eta:2880},
    {id:'p9',img:8,name:'桌面小台灯',cat:'生活',price:119,emoji:'💡',desc:'三档暖光。',specs:['白色','木色'],eta:2880},
    {id:'p10',img:9,name:'鲜花一束（当日）',cat:'礼物',price:99,emoji:'💐',desc:'当季花材，随机搭配。',specs:['温柔系','明亮系'],eta:240},
    {id:'p11',img:10,name:'蓝牙音箱',cat:'数码',price:259,emoji:'🔊',desc:'小体积，大声音。',specs:['灰色','蓝色'],eta:2880},
    {id:'p12',img:11,name:'蜂蜜柚子茶',cat:'食品',price:38,emoji:'🍯',desc:'冲泡即饮。',specs:['500g','1kg'],eta:1440}
  ],
  foodCategories: ['全部','韩餐','中餐','日料','咖啡甜点','快餐'],
  shops: [
    {id:'s1',img:0,name:'弘大暖汤馆',cat:'韩餐',emoji:'🍲',rating:4.8,eta:35,fee:3,menu:[
      {id:'m1',img:0,name:'泡菜豆腐汤',price:32,emoji:'🍲',opts:['微辣','中辣','不辣']},
      {id:'m2',img:1,name:'石锅拌饭',price:36,emoji:'🍚',opts:['加蛋','不加蛋']},
      {id:'m3',img:9,name:'海鲜葱饼',price:28,emoji:'🥞',opts:[]}]},
    {id:'s2',img:2,name:'巷子口面馆',cat:'中餐',emoji:'🍜',rating:4.7,eta:30,fee:2,menu:[
      {id:'m4',img:2,name:'牛肉面',price:30,emoji:'🍜',opts:['细面','宽面']},
      {id:'m5',img:3,name:'手工水饺（12只）',price:26,emoji:'🥟',opts:['猪肉白菜','韭菜鸡蛋']},
      {id:'m6',img:13,name:'凉拌黄瓜',price:12,emoji:'🥒',opts:[]}]},
    {id:'s3',img:4,name:'樱花寿司',cat:'日料',emoji:'🍣',rating:4.9,eta:45,fee:5,menu:[
      {id:'m7',img:4,name:'三文鱼寿司拼盘',price:68,emoji:'🍣',opts:['8贯','12贯']},
      {id:'m8',img:5,name:'味噌汤',price:15,emoji:'🍵',opts:[]},
      {id:'m9',img:6,name:'炸鸡块',price:34,emoji:'🍗',opts:['原味','辣味']}]},
    {id:'s4',img:7,name:'云朵咖啡',cat:'咖啡甜点',emoji:'☕',rating:4.8,eta:25,fee:2,menu:[
      {id:'m10',img:7,name:'拿铁',price:24,emoji:'☕',opts:['热','冰']},
      {id:'m11',img:8,name:'草莓蛋糕',price:32,emoji:'🍰',opts:[]},
      {id:'m12',img:9,name:'可颂',price:18,emoji:'🥐',opts:['原味','杏仁']}]},
    {id:'s5',img:10,name:'夜宵汉堡站',cat:'快餐',emoji:'🍔',rating:4.5,eta:28,fee:3,menu:[
      {id:'m13',img:10,name:'芝士汉堡',price:35,emoji:'🍔',opts:['单层','双层']},
      {id:'m14',img:11,name:'薯条',price:16,emoji:'🍟',opts:['小份','大份']},
      {id:'m15',img:12,name:'气泡水',price:10,emoji:'🥤',opts:['柠檬','桃子']}]}
  ]
};
