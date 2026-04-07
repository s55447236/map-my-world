
import { CountryData } from './types';

export const QUICK_PROCLAMATIONS = [
  { title: "开疆拓土", message: "凡目光所及之处，皆为王土！" },
  { title: "宣誓主权", message: "旗帜已插上，此地从此归入帝国版图。" },
  { title: "盛世伟业", message: "又一城池尽收囊中，统帅万岁！" },
  { title: "威震四海", message: "地图上的红色，是不可阻挡的意志。" },
  { title: "拓荒先锋", message: "征途的星辰大海，又多了一块坚实的基石。" },
  { title: "无上荣光", message: "历史将铭记这一刻，新的疆域已经诞生。" },
  { title: "霸业既定", message: "捷报频传，统帅的宏图正在一点点实现。" }
];

// ISO 3166-1 numeric codes to Chinese names and areas (km²)
export const COUNTRY_META: Record<string, CountryData> = {
  // --- 北美与北极 ---
  "304": { id: "304", name: "Greenland", chineseName: "格陵兰", area: 2166086 },
  "124": { id: "124", name: "Canada", chineseName: "加拿大", area: 9984670 },
  "840": { id: "840", name: "USA", chineseName: "美国", area: 9372610 },
  "484": { id: "484", name: "Mexico", chineseName: "墨西哥", area: 1964375 },

  // --- 亚洲 ---
  "156": { id: "156", name: "China", chineseName: "中国", area: 9600000 },
  "643": { id: "643", name: "Russia", chineseName: "俄罗斯", area: 17098242 },
  "356": { id: "356", name: "India", chineseName: "印度", area: 3287263 },
  "392": { id: "392", name: "Japan", chineseName: "日本", area: 377915 },
  "410": { id: "410", name: "South Korea", chineseName: "韩国", area: 100210 },
  "408": { id: "408", name: "North Korea", chineseName: "朝鲜", area: 120540 },
  "764": { id: "764", name: "Thailand", chineseName: "泰国", area: 513120 },
  "704": { id: "704", name: "Vietnam", chineseName: "越南", area: 331210 },
  "458": { id: "458", name: "Malaysia", chineseName: "马来西亚", area: 329847 },
  "360": { id: "360", name: "Indonesia", chineseName: "印度尼西亚", area: 1904569 },
  "608": { id: "608", name: "Philippines", chineseName: "菲律宾", area: 300000 },
  "586": { id: "586", name: "Pakistan", chineseName: "巴基斯坦", area: 881913 },
  "364": { id: "364", name: "Iran", chineseName: "伊朗", area: 1648195 },
  "682": { id: "682", name: "Saudi Arabia", chineseName: "沙特阿拉伯", area: 2149690 },
  "792": { id: "792", name: "Turkey", chineseName: "土耳其", area: 783356 },
  "398": { id: "398", name: "Kazakhstan", chineseName: "哈萨克斯坦", area: 2724900 },
  "417": { id: "417", name: "Kyrgyzstan", chineseName: "吉尔吉斯斯坦", area: 199951 },
  "795": { id: "795", name: "Turkmenistan", chineseName: "土库曼斯坦", area: 488100 },
  "860": { id: "860", name: "Uzbekistan", chineseName: "乌兹别克斯坦", area: 447400 },
  "762": { id: "762", name: "Tajikistan", chineseName: "塔吉克斯坦", area: 143100 },
  "496": { id: "496", name: "Mongolia", chineseName: "蒙古", area: 1564116 },

  // --- 欧洲 ---
  "250": { id: "250", name: "France", chineseName: "法国", area: 551695 },
  "276": { id: "276", name: "Germany", chineseName: "德国", area: 357022 },
  "826": { id: "826", name: "United Kingdom", chineseName: "英国", area: 242495 },
  "380": { id: "380", name: "Italy", chineseName: "意大利", area: 301340 },
  "724": { id: "724", name: "Spain", chineseName: "西班牙", area: 505990 },
  "804": { id: "804", name: "Ukraine", chineseName: "乌克兰", area: 603500 },
  "616": { id: "616", name: "Poland", chineseName: "波兰", area: 312685 },
  "578": { id: "578", name: "Norway", chineseName: "挪威", area: 385207 },
  "752": { id: "752", name: "Sweden", chineseName: "瑞典", area: 450295 },
  "246": { id: "246", name: "Finland", chineseName: "芬兰", area: 338424 },

  // --- 南美 ---
  "076": { id: "076", name: "Brazil", chineseName: "巴西", area: 8515767 },
  "032": { id: "032", name: "Argentina", chineseName: "阿根廷", area: 2780400 },
  "170": { id: "170", name: "Colombia", chineseName: "哥伦比亚", area: 1141748 },
  "604": { id: "604", name: "Peru", chineseName: "秘鲁", area: 1285216 },
  "152": { id: "152", name: "Chile", chineseName: "智利", area: 756102 },

  // --- 大洋洲 ---
  "036": { id: "036", name: "Australia", chineseName: "澳大利亚", area: 7692024 },
  "554": { id: "554", name: "New Zealand", chineseName: "新西兰", area: 268021 },
  "598": { id: "598", name: "Papua New Guinea", chineseName: "巴布亚新几内亚", area: 462840 },

  // --- 非洲 ---
  "710": { id: "710", name: "South Africa", chineseName: "南非", area: 1219090 },
  "818": { id: "818", name: "Egypt", chineseName: "埃及", area: 1001450 },
  "012": { id: "012", name: "Algeria", chineseName: "阿尔及利亚", area: 2381741 },
  "729": { id: "729", name: "Sudan", chineseName: "苏丹", area: 1886068 },
  "180": { id: "180", name: "DR Congo", chineseName: "刚果(金)", area: 2344858 },
  "231": { id: "231", name: "Ethiopia", chineseName: "埃塞俄比亚", area: 1104300 },
  "404": { id: "404", name: "Kenya", chineseName: "肯尼亚", area: 580367 },
  "566": { id: "566", name: "Nigeria", chineseName: "尼日利亚", area: 923768 },
  "434": { id: "434", name: "Libya", chineseName: "利比亚", area: 1759540 },
  "732": { id: "732", name: "Western Sahara", chineseName: "西撒哈拉", area: 266000 },

  // --- 其他主要领地 ---
  "010": { id: "010", name: "Antarctica", chineseName: "南极洲", area: 14000000 },
  "352": { id: "352", name: "Iceland", chineseName: "冰岛", area: 103000 },
};

export const EARTH_LAND_AREA = 148940000;
