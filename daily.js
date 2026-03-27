// daily.js

const dailySentences = [
    { zh: "每天都是一個新的開始。", en: "Every day is a new beginning.", ko: "매일이 새로운 시작입니다." },
    { zh: "相信自己，你能做到。", en: "Believe in yourself, you can do it.", ko: "자신을 믿으세요, 당신은 할 수 있습니다." },
    { zh: "保持微笑，好運自然來。", en: "Keep smiling, good luck will naturally come.", ko: "웃음을 유지하세요, 행운이 자연스럽게 찾아올 거예요." },
    { zh: "不要害怕失敗，它是成功的基石。", en: "Don't be afraid of failure, it's the stepping stone to success.", ko: "실패를 두려워하지 마세요, 그것은 성공의 초석입니다." },
    { zh: "活在當下，珍惜每一刻。", en: "Live in the moment, cherish every second.", ko: "현재를 살고 매 순간을 소중히 여기세요." },
    { zh: "健康的身體是最大的財富。", en: "Good health is the greatest wealth.", ko: "건강한 몸이 가장 큰 재산입니다." },
    { zh: "簡單的生活才是真幸福。", en: "A simple life is a true happy life.", ko: "단순한 삶이 진정한 행복입니다." },
    { zh: "努力不一定成功，但放棄一定失敗。", en: "Effort doesn't guarantee success, but giving up guarantees failure.", ko: "노력이 반드시 성공을 보장하지는 않지만, 포기는 반드시 실패로 이어집니다." }
];

const englishWords = [
    { word: "Breakfast", zh: "早餐", ipa: "/ˈbrekfəst/" }, { word: "Commute", zh: "通勤", ipa: "/kəˈmjuːt/" }, 
    { word: "Meeting", zh: "會議", ipa: "/ˈmiːtɪŋ/" }, { word: "Deadline", zh: "截止日期", ipa: "/ˈdedlaɪn/" },
    { word: "Grocery", zh: "雜貨", ipa: "/ˈɡroʊsəri/" }, { word: "Exercise", zh: "運動", ipa: "/ˈeksərsaɪz/" },
    { word: "Relax", zh: "放鬆", ipa: "/rɪˈlæks/" }, { word: "Coffee shop", zh: "咖啡店", ipa: "/ˈkɔːfi ʃɑːp/" }
];

const koreanWords = [
    { word: "커피", zh: "咖啡 (Keo-pi)", ipa: "/kʰʌ.pʰi/" }, { word: "아침", zh: "早上/早餐 (A-chim)", ipa: "/a.tɕʰim/" },
    { word: "회사", zh: "公司 (Hoe-sa)", ipa: "/hø.sa/" }, { word: "친구", zh: "朋友 (Chin-gu)", ipa: "/tɕʰin.gu/" },
    { word: "운동", zh: "運動 (Un-dong)", ipa: "/un.doŋ/" }, { word: "식사", zh: "用餐 (Sik-sa)", ipa: "/ɕik.s͈a/" }
];

const hangulLessons = [
    { char: "ㄱ", name: "Giyeok", sound: "g/k", zh: "ㄍ/ㄎ", example: "가구 (Ga-gu) - 家具" },
    { char: "ㄴ", name: "Nieun", sound: "n", zh: "ㄋ", example: "나무 (Na-mu) - 樹" },
    { char: "ㄷ", name: "Digeut", sound: "d/t", zh: "ㄉ/ㄊ", example: "다리 (Da-ri) - 橋/腿" },
    { char: "ㄹ", name: "Rieul", sound: "r/l", zh: "ㄌ/彈舌", example: "라디오 (Ra-di-o) - 收音機" },
    { char: "ㅁ", name: "Mieum", sound: "m", zh: "ㄇ", example: "모자 (Mo-ja) - 帽子" },
    { char: "ㅂ", name: "Bieup", sound: "b/p", zh: "ㄅ/ㄆ", example: "바지 (Ba-ji) - 褲子" },
    { char: "ㅅ", name: "Siot", sound: "s", zh: "ㄙ", example: "사과 (Sa-gwa) - 蘋果" },
    { char: "ㅇ", name: "Ieung", sound: "ng", zh: "無聲/鼻音", example: "우유 (U-yu) - 牛奶" },
    { char: "ㅈ", name: "Jieut", sound: "j", zh: "ㄓ", example: "지도 (Ji-do) - 地圖" },
    { char: "ㅊ", name: "Chieut", sound: "ch", zh: "ㄔ", example: "차 (Cha) - 車/茶" },
    { char: "ㅋ", name: "Kieuk", sound: "k", zh: "ㄎ (送氣)", example: "카메라 (Ka-me-ra) - 相機" },
    { char: "ㅌ", name: "Tieut", sound: "t", zh: "ㄊ (送氣)", example: "토끼 (To-kki) - 兔子" },
    { char: "ㅍ", name: "Pieup", sound: "p", zh: "ㄆ (送氣)", example: "포도 (Po-do) - 葡萄" },
    { char: "ㅎ", name: "Hieut", sound: "h", zh: "ㄏ", example: "하늘 (Ha-neul) - 天空" },
    { char: "ㅏ", name: "A", sound: "a", zh: "ㄚ", example: "아기 (A-gi) - 嬰兒" },
    { char: "ㅑ", name: "Ya", sound: "ya", zh: "ㄧㄚ", example: "야구 (Ya-gu) - 棒球" },
    { char: "ㅓ", name: "Eo", sound: "eo", zh: "ㄛ (大嘴)", example: "어머니 (Eo-meo-ni) - 母親" },
    { char: "ㅕ", name: "Yeo", sound: "yeo", zh: "ㄧㄛ", example: "여우 (Yeo-u) - 狐狸" },
    { char: "ㅗ", name: "O", sound: "o", zh: "ㄛ (縮圓)", example: "오이 (O-i) - 小黃瓜" },
    { char: "ㅛ", name: "Yo", sound: "yo", zh: "ㄧㄛ (縮圓)", example: "요리 (Yo-ri) - 料理" },
    { char: "ㅜ", name: "U", sound: "u", zh: "ㄨ", example: "우유 (U-yu) - 牛奶" },
    { char: "ㅠ", name: "Yu", sound: "yu", zh: "ㄧㄨ", example: "유리 (Yu-ri) - 玻璃" },
    { char: "ㅡ", name: "Eu", sound: "eu", zh: "ㄜ (扁嘴)", example: "음악 (Eum-ak) - 音樂" },
    { char: "ㅣ", name: "I", sound: "i", zh: "ㄧ", example: "이름 (I-reum) - 名字" }
];

const basicVocabLessons = [
    { category: "交際問候", words: [] }, { category: "家庭人物", words: [] }, { category: "美食料理", words: [] },
    { category: "常用動作", words: [] }, { category: "情緒性質", words: [] }, { category: "生活地點", words: [] },
    { category: "時間數字", words: [] }, { category: "居家雜貨", words: [] }, { category: "工作學習", words: [] },
    { category: "交通旅遊", words: [] }
];

function populateVocab() {
    const rawData = {
        "交際問候": [
            { word: "안녕하세요", kana: "An-nyeong-ha-se-yo", zh: "你好", example: "선생님, 안녕하세요." },
            { word: "감사합니다", kana: "Gam-sa-ham-ni-da", zh: "謝謝", example: "정말 감사합니다." },
            { word: "죄송합니다", kana: "Joe-song-ham-ni-da", zh: "對不起", example: "늦어서 죄송합니다." },
            { word: "반갑습니다", kana: "Ban-gap-seum-ni-da", zh: "見到你很高興", example: "만나서 반갑습니다." },
            { word: "잘 부탁드립니다", kana: "Jal bu-tak-deu-rim-ni-da", zh: "請多指教", example: "앞으로 잘 부탁드립니다." },
            { word: "실례합니다", kana: "Sil-lye-ham-ni-da", zh: "打擾一下", example: "저, 실례합니다." },
            { word: "수고하셨습니다", kana: "Su-go-ha-syeot-seum-ni-da", zh: "辛苦了", example: "오늘도 수고하셨습니다." },
            { word: "축하해요", kana: "Chuk-ha-hae-yo", zh: "恭喜", example: "진심으로 축하해요." },
            { word: "오랜만이에요", kana: "O-raen-man-i-e-yo", zh: "好久不見", example: "은수 씨, 오랜만이에요." },
            { word: "맛있게 드세요", kana: "Mas-iss-ge deu-se-yo", zh: "請慢用", example: "점심 맛있게 드세요." },
            { word: "안녕히 주무세요", kana: "An-nyeong-hi ju-mu-se-yo", zh: "晚安", example: "안녕히 주무세요, 엄마." },
            { word: "잘 가요", kana: "Jal-ga-yo", zh: "再見/慢走", example: "조심히 잘 가요." },
            { word: "어디 가세요?", kana: "Eo-di ga-se-yo?", zh: "去哪裡？", example: "지금 어디 가세요?" },
            { word: "이름이 뭐예요?", kana: "I-reum-i mwo-ye-yo?", zh: "叫什麼名字？", example: "성함이 어떻게 되세요?" },
            { word: "네", kana: "Ne", zh: "是", example: "네, 맞습니다." },
            { word: "아니요", kana: "A-ni-yo", zh: "不是", example: "아니요, 틀렸어요." },
            { word: "괜찮아요", kana: "Gwaen-chan-a-yo", zh: "沒關係", example: "아, 정말 괜찮아요." },
            { word: "천만에요", kana: "Cheon-man-e-yo", zh: "不客氣", example: "고맙긴요, 천만에요." },
            { word: "뭐라고요?", kana: "Mwo-ra-go-yo?", zh: "你說什麼？", example: "다시 한번 말해 줄래요?" },
            { word: "도와주세요", kana: "Do-wa-ju-se-yo", zh: "請幫幫我", example: "잠시만 도와주세요." }
        ],
        "家庭人物": [
            { word: "가족", kana: "Ga-jok", zh: "家族/家庭", example: "우리 가족은 네 명이에요." },
            { word: "할아버지", kana: "Hal-a-beo-ji", zh: "爺爺", example: "할아버지가 숲에 계셔요." },
            { word: "할머니", kana: "Hal-meo-ni", zh: "奶奶", example: "우리 할머니는 친절해요." },
            { word: "아버지", kana: "A-beo-ji", zh: "父親", example: "아버지가 신문을 읽어요." },
            { word: "어머니", kana: "Eo-meo-ni", zh: "母親", example: "어머니는 요리를 잘해요." },
            { word: "형", kana: "Hyeong", zh: "哥哥(男稱)", example: "우리 형은 대학생이에요." },
            { word: "오빠", kana: "O-ppa", zh: "哥哥(女稱)", example: "오빠, 어디 가요?" },
            { word: "누나", kana: "Nu-na", zh: "姊姊(男稱)", example: "누나가 예뻐요." },
            { word: "언니", kana: "Eon-ni", zh: "姊姊(女稱)", example: "언니, 밥 먹었어요?" },
            { word: "남동생", kana: "Nam-dong-saeng", zh: "弟弟", example: "남동생이 귀여워요." },
            { word: "여동생", kana: "Yeo-dong-saeng", zh: "妹妹", example: "여동생은 중학생이에요." },
            { word: "친구", kana: "Chin-gu", zh: "朋友", example: "단짝 친구예요." },
            { word: "남편", kana: "Nam-pyeon", zh: "丈夫", example: "제 남편은 회사원이에요." },
            { word: "아내", kana: "A-nae", zh: "妻子", example: "아내가 집에서 쉬어요." },
            { word: "아이", kana: "A-i", zh: "孩子/小孩", example: "아이들이 공원에서 놀아요." },
            { word: "부모님", kana: "Bu-mo-nim", zh: "父母親", example: "부모님께 편지를 써요." },
            { word: "고객", kana: "Go-gaek", zh: "顧客", example: "손님, 무엇을 도와드릴까요?" },
            { word: "아기", kana: "A-gi", zh: "嬰兒", example: "아기가 쌔근쌔근 자요." },
            { word: "이웃", kana: "I-ut", zh: "鄰居", example: "이웃 사촌이 좋아요." },
            { word: "사람", kana: "Sa-ram", zh: "人", example: "한국 사람이에요?" }
        ],
        "美食料理": [
            { word: "김밥", kana: "Gim-bap", zh: "紫菜包飯", example: "김밥은 소풍 필수품!" },
            { word: "비빔밥", kana: "Bi-bim-bap", zh: "拌飯", example: "비빔밥을 쓱쓱 비벼요." },
            { word: "불고기", kana: "Bul-go-gi", zh: "烤小牛肉", example: "달콤한 불고기가 맛있어요." },
            { word: "삼겹살", kana: "Sam-gyeop-sal", zh: "五花肉", example: "저녁에 삼겹살 어때요?" },
            { word: "떡볶이", kana: "Tteok-bok-ki", zh: "辣炒年糕", example: "시장에서 떡볶이를 먹어요." },
            { word: "냉면", kana: "Naeng-myeon", zh: "冷麵", example: "여름엔 시원한 냉면이죠." },
            { word: "김치찌개", kana: "Gim-chi-jji-gae", zh: "泡菜鍋", example: "엄마 손맛 김치찌개." },
            { word: "된장찌개", kana: "Doen-jang-jji-gae", zh: "大醬湯", example: "구수한 된장찌개 냄새." },
            { word: "치킨", kana: "Chi-kin", zh: "炸雞", example: "오늘 야식은 치킨이에요." },
            { word: "라면", kana: "Ra-myeon", zh: "泡麵", example: "라면에 달걀 하나 톡." },
            { word: "물", kana: "Mul", zh: "水", example: "시원한 물 한 잔." },
            { word: "우유", kana: "U-yu", zh: "牛奶", example: "아침에 고소한 우유." },
            { word: "사과", kana: "Sa-gwa", zh: "蘋果", example: "빨간 사과가 달아요." },
            { word: "배", kana: "Bae", zh: "梨子", example: "시원한 배를 깎아요." },
            { word: "포도", kana: "Po-do", zh: "葡萄", example: "보라색 포도가 맛있어요." },
            { word: "수박", kana: "Su-bak", zh: "西瓜", example: "수박 한 통이 커요." },
            { word: "빵", kana: "Ppang", zh: "麵包", example: "갓 구운 빵 냄새." },
            { word: "커피", kana: "Keo-pi", zh: "咖啡", example: "따뜻한 커피 한 잔." },
            { word: "설탕", kana: "Seol-tang", zh: "糖", example: "커피에 설탕을 넣어요." },
            { word: "소금", kana: "So-geum", zh: "鹽", example: "국에 소금을 쳐요." }
        ],
        "常用動作": [
            { word: "가다", kana: "Ga-da", zh: "去", example: "학교에 일찍 가요." },
            { word: "오다", kana: "O-da", zh: "來", example: "집으로 얼른 오세요." },
            { word: "먹다", kana: "Meok-da", zh: "吃", example: "밥을 맛있게 먹어요." },
            { word: "마시다", kana: "Ma-si-da", zh: "喝", example: "주스 한 잔 마셔요." },
            { word: "보다", kana: "Bo-da", zh: "看", example: "드라마를 보고 있어요." },
            { word: "듣다", kana: "Deut-da", zh: "聽", example: "좋아하는 음악을 들어요." },
            { word: "말하다", kana: "Mal-ha-da", zh: "說", example: "천천히 말해 주세요." },
            { word: "읽다", kana: "Ik-da", zh: "讀/看書", example: "책을 매일 읽어요." },
            { word: "쓰다", kana: "Sseu-da", zh: "寫/戴/用", example: "일기를 매일 써요." },
            { word: "자다", kana: "Ja-da", zh: "睡覺", example: "어젯밤 잘 잤어요?" },
            { word: "걷다", kana: "Geot-da", zh: "走路", example: "공원을 천천히 걸어요." },
            { word: "뛰다", kana: "Ttyui-da", zh: "跑/跳", example: "숨이 차게 뛰었어요." },
            { word: "사다", kana: "Sa-da", zh: "買", example: "마트에서 옷을 사요." },
            { word: "노래하다", kana: "No-rae-ha-da", zh: "唱歌", example: "즐겁게 노래해요." },
            { word: "일하다", kana: "Il-ha-da", zh: "工作", example: "회사에서 열심히 일해요." },
            { word: "공부하다", kana: "Gong-bu-ha-da", zh: "學習", example: "도서관에서 공부해요." },
            { word: "사랑하다", kana: "Sa-rang-ha-da", zh: "愛", example: "부모님을 사랑해요." },
            { word: "좋아하다", kana: "Jo-a-ha-da", zh: "喜歡", example: "한국 음식을 좋아해요." },
            { word: "만나다", kana: "Man-na-da", zh: "見面", example: "친구를 밖에서 만나요." },
            { word: "기다리다", kana: "Gi-da-ri-da", zh: "等待", example: "버스 정류장에서 기다려요." }
        ],
        "情緒性質": [
            { word: "기쁘다", kana: "Gi-ppeu-da", zh: "高興", example: "합격해서 정말 기뻐요." },
            { word: "슬프다", kana: "Seul-peu-da", zh: "悲傷", example: "영화가 너무 슬퍼요." },
            { word: "행복하다", kana: "Haeng-bok-ha-da", zh: "幸福", example: "가족과 있어 행복해요." },
            { word: "화나다", kana: "Hwa-na-da", zh: "生氣", example: "동생이 말을 안 들어 화나요." },
            { word: "무섭다", kana: "Mu-seop-da", zh: "害怕", example: "귀신 영화는 무서워요." },
            { word: "피곤하다", kana: "Pi-gon-ha-da", zh: "疲勞/累", example: "오늘은 너무 피곤해요." },
            { word: "크다", kana: "Keu-da", zh: "大", example: "방이 아주 커요." },
            { word: "작다", kana: "Jak-da", zh: "小", example: "선물이 아주 작아요." },
            { word: "많다", kana: "Man-ta", zh: "多", example: "사람이 진짜 많아요." },
            { word: "적다", kana: "Jeok-da", zh: "少", example: "먹을 게 너무 적어요." },
            { word: "넓다", kana: "Neol-da", zh: "寬/廣", example: "운동장이 정말 넓어요." },
            { word: "좁다", kana: "Jop-da", zh: "窄", example: "길이 너무 좁아요." },
            { word: "덥다", kana: "Deop-da", zh: "熱", example: "여름은 너무 더워요." },
            { word: "춥다", kana: "Chup-da", zh: "冷", example: "겨울은 매우 추워요." },
            { word: "예쁘다", kana: "Ye-ppeu-da", zh: "漂亮", example: "그 꽃이 참 예뻐요." },
            { word: "멋지다", kana: "Meot-ji-da", zh: "帥氣", example: "정말 멋진 차예요." },
            { word: "비싸다", kana: "Bi-ssa-da", zh: "貴", example: "이건 너무 비싸요." },
            { word: "싸다", kana: "Ssa-da", zh: "便宜", example: "가격이 정말 싸요." },
            { word: "바쁘다", kana: "Ba-ppeu-da", zh: "忙碌", example: "요즘 일이 많아 바빠요." },
            { word: "심심하다", kana: "Sim-sim-ha-da", zh: "無聊", example: "혼자라 너무 심심해요." }
        ],
        "生活地點": [
            { word: "집", kana: "Jip", zh: "家", example: "집에서 푹 쉬어요." },
            { word: "학교", kana: "Hak-gyo", zh: "學校", example: "학교에 공부하러 가요." },
            { word: "회사", kana: "Hoe-sa", zh: "公司", example: "회사가 정말 멀어요." },
            { word: "식당", kana: "Sik-dang", zh: "餐廳", example: "이 식당은 맛있어요." },
            { word: "공원", kana: "Gong-won", zh: "公園", example: "공원에서 운동해요." },
            { word: "시장", kana: "Si-jang", zh: "市場", example: "시장에서 장을 봐요." },
            { word: "은행", kana: "Eun-haeng", zh: "銀行", example: "은행에서 돈을 찾아요." },
            { word: "병원", kana: "Byeong-won", zh: "醫院", example: "아프면 병원에 가요." },
            { word: "약국", kana: "Yak-guk", zh: "藥局", example: "약국에서 비타민을 사요." },
            { word: "도서관", kana: "Do-seo-gwan", zh: "圖書館", example: "도서관에서 책을 빌려요." },
            { word: "백화점", kana: "Baek-hwa-jeom", zh: "百貨公司", example: "백화점에서 쇼핑해요." },
            { word: "커피숍", kana: "Keo-pi-syop", zh: "咖啡店", example: "커피숍에서 만나요." },
            { word: "영화관", kana: "Yeong-hwa-gwan", zh: "電影院", example: "영화관에서 팝콘을 먹어요." },
            { word: "지하철역", kana: "Ji-ha-cheol-yeok", zh: "地鐵站", example: "강남역에서 내려요." },
            { word: "버스정류장", kana: "Beo-seu-jeong-ryu-jang", zh: "巴士站", example: "여기서 버스를 타요." },
            { word: "우체국", kana: "U-che-guk", zh: "郵局", example: "우체국에서 소포를 보내요." },
            { word: "편의점", kana: "Pyeon-ui-jeom", zh: "便利商店", example: "편의점에서 우유를 사요." },
            { word: "바다", kana: "Ba-da", zh: "海", example: "바다가 참 푸르네요." },
            { word: "산", kana: "San", zh: "山", example: "주말에 산에 가요." },
            { word: "호주", kana: "Ho-ju", zh: "澳洲(地名例)", example: "호주 여행을 가고 싶어요." }
        ],
        "時間數字": [
            { word: "오늘", kana: "O-neul", zh: "今天", example: "오늘은 참 맑네요." },
            { word: "내일", kana: "Nae-il", zh: "明天", example: "내일 친구를 만나요." },
            { word: "어제", kana: "Eo-je", zh: "昨天", example: "어제는 비가 왔어요." },
            { word: "지금", kana: "Ji-geum", zh: "現在", example: "지금 몇 시예요?" },
            { word: "오전", kana: "O-jeon", zh: "上午", example: "오전에 회의가 있어요." },
            { word: "오후", kana: "O-hu", zh: "下午", example: "오후에 쇼핑가요." },
            { word: "아침", kana: "A-chim", zh: "早上/早餐", example: "아침을 꼭 챙겨 드세요." },
            { word: "저녁", kana: "Jeo-nyeok", zh: "晚上", example: "저녁에 술 한 잔 해요." },
            { word: "새벽", kana: "Sae-byeok", zh: "凌晨", example: "새벽에 일찍 일어나요." },
            { word: "월요일", kana: "Wol-yo-il", zh: "星期一", example: "월요병이 있어요." },
            { word: "금요일", kana: "Geum-yo-il", zh: "星期五", example: "불타는 금요일!" },
            { word: "일요일", kana: "Il-yo-il", zh: "星期日", example: "일요일은 교회에 가요." },
            { word: "주말", kana: "Ju-mal", zh: "週末", example: "주말에 뭐 할 거예요?" },
            { word: "한 시", kana: "Han-si", zh: "一點", example: "오후 한 시에 만나요." },
            { word: "십 분", kana: "Sip-bun", zh: "十分鐘", example: "십 분만 더 잘래요." },
            { word: "일 년", kana: "Il-nyeon", zh: "一年", example: "일 년이 금방 가요." },
            { word: "하루", kana: "Ha-ru", zh: "一天", example: "하루 종일 바빠요." },
            { word: "평일", kana: "Pyeong-il", zh: "平日", example: "평일에는 일해요." },
            { word: "시각", kana: "Si-gak", zh: "時刻", example: "출근 시각이에요." },
            { word: "날짜", kana: "Nal-jja", zh: "日期", example: "오늘 날짜가 뭐예요?" }
        ],
        "居家雜貨": [
            { word: "침대", kana: "Chim-dae", zh: "床", example: "침대가 푹신해요." },
            { word: "의자", kana: "Ui-ja", zh: "椅子", example: "의자에 앉아서 쉬어요." },
            { word: "책상", kana: "Chaek-sang", zh: "書桌", example: "책상 위가 지저분해요." },
            { word: "소파", kana: "So-pa", zh: "沙發", example: "소파에서 잠들었어요." },
            { word: "옷장", kana: "Ot-jang", zh: "衣櫃", example: "옷장이 꽉 찼어요." },
            { word: "냉장고", kana: "Naeng-jang-go", zh: "冰箱", example: "냉장고에 과일이 많아요." },
            { word: "세탁기", kana: "Se-tak-gi", zh: "洗衣機", example: "세탁기를 돌려요." },
            { word: "거울", kana: "Geo-ul", zh: "鏡子", example: "거울을 한참 봤어요." },
            { word: "텔레비전", kana: "Tel-le-bi-jeon", zh: "電視", example: "티비를 봐요." },
            { word: "컴퓨터", kana: "Keom-pyu-teo", zh: "電腦", example: "컴퓨터로 일해요." },
            { word: "휴대폰", kana: "Hyu-dae-pon", zh: "手機", example: "폰을 어제 잃어버렸어요." },
            { word: "가방", kana: "Ga-bang", zh: "包包", example: "새 가방을 샀어요." },
            { word: "여권", kana: "Yeo-gwon", zh: "護照", example: "서랍에 여권이 있어요." },
            { word: "자전거", kana: "Ja-jeon-geo", zh: "自行車", example: "공원에서 자전거 타요." },
            { word: "우산", kana: "U-san", zh: "雨傘", example: "비 오니까 우산 챙겨요." },
            { word: "신발", kana: "Sin-bal", zh: "鞋子", example: "예쁜 신발을 신어요." },
            { word: "모자", kana: "Mo-ja", zh: "帽子", example: "머리 안 감아 모자 썼어요." },
            { word: "장난감", kana: "Jang-nan-gam", zh: "玩具", example: "아이가 장난감을 좋아해요." },
            { word: "수건", kana: "Su-geon", zh: "毛巾", example: "뽀송뽀송한 수건." },
            { word: "시계", kana: "Si-gye", zh: "時鐘/手錶", example: "벽에 시계가 있어요." }
        ],
        "工作學習": [
            { word: "회사원", kana: "Hoe-sa-won", zh: "公司職員", example: "저는 회사원입니다." },
            { word: "선생님", kana: "Seon-saeng-nim", zh: "老師", example: "우리 선생님은 예뻐요." },
            { word: "학생", kana: "Hak-saeng", zh: "學生", example: "열심히 공부하는 학생." },
            { word: "요리사", kana: "Yo-ri-sa", zh: "廚師", example: "멋진 요리사예요." },
            { word: "회의", kana: "Hoe-ui", zh: "會議", example: "긴 회의가 끝났어요." },
            { word: "업무", kana: "Eom-mu", zh: "業務", example: "업무량이 너무 많아요." },
            { word: "서류", kana: "Seo-ryu", zh: "文件", example: "서류를 검토하세요." },
            { word: "성공", kana: "Seong-gong", zh: "成功", example: "꼭 성공하고 싶어요." },
            { word: "실패", kana: "Sil-pae", zh: "失敗", example: "실패는 성공의 어머니." },
            { word: "시험", kana: "Si-heom", zh: "考試", example: "내일이 기말고사예요." },
            { word: "질문", kana: "Jil-mun", zh: "提問", example: "질문이 하나 있어요." },
            { word: "수업", kana: "Su-eop", zh: "上課", example: "한국어 수업을 들어요." },
            { word: "사무실", kana: "Sa-mu-sil", zh: "辦公室", example: "사무실이 참 깨끗해요." },
            { word: "컴퓨터", kana: "Keom-pyu-teo", zh: "電腦", example: "컴퓨터 전원을 켜요." },
            { word: "연필", kana: "Yeon-pil", zh: "鉛筆", example: "연필로 글을 써요." },
            { word: "노트", kana: "No-teu", zh: "筆記本", example: "노트에 필기해요." },
            { word: "숙제", kana: "Suk-je", zh: "作業", example: "숙제를 다 했어요." },
            { word: "졸업", kana: "Jol-eop", zh: "畢業", example: "대학 졸업을 축하해." },
            { word: "취직", kana: "Chwi-jik", zh: "就職/找工作", example: "드디어 취직했어요." },
            { word: "월급", kana: "Wol-geup", zh: "月薪", example: "월급날만 기다려요." }
        ],
        "交通旅遊": [
            { word: "버스", kana: "Beo-seu", zh: "巴士/公車", example: "정류장에서 버스 타요." },
            { word: "지하철", kana: "Ji-ha-cheol", zh: "地鐵", example: "지하철이 정말 빨라요." },
            { word: "택시", kana: "Taek-si", zh: "計程車", example: "택시비가 좀 비싸요." },
            { word: "기차", kana: "Gi-cha", zh: "火車", example: "KTX 기차를 타요." },
            { word: "비행기", kana: "Bi-haeng-gi", zh: "飛機", example: "비행기 표를 사요." },
            { word: "자전거", kana: "Ja-jeon-geo", zh: "自行車", example: "자전거 타고 운동해요." },
            { word: "오토바이", kana: "O-to-ba-i", zh: "摩托車", example: "배달 오토바이가 많아요." },
            { word: "여행", kana: "Yeo-haeng", zh: "旅行", example: "제주도 여행을 가요." },
            { word: "호텔", kana: "Ho-tel", zh: "酒店/飯店", example: "호텔에서 쉬고 싶어요." },
            { word: "지도", kana: "Ji-do", zh: "地圖", example: "지도를 보고 길 찾아요." },
            { word: "배낭", kana: "Bae-nang", zh: "背包", example: "배낭을 짊어지고 가요." },
            { word: "짐", kana: "Jim", zh: "行李", example: "짐을 공항에 맡겨요." },
            { word: "예약", kana: "Ye-yak", zh: "預約", example: "식당을 미리 예약해요." },
            { word: "수영장", kana: "Su-yeong-jang", zh: "游泳池", example: "수영장에서 수영해요." },
            { word: "바다", kana: "Ba-da", zh: "大海", example: "바닷바람이 시원해요." },
            { word: "풍경", kana: "Pung-gyeong", zh: "風景", example: "산 위 풍경이 멋져요." },
            { word: "사진기", kana: "Sa-jin-gi", zh: "照相機", example: "사진기로 찍어요." },
            { word: "쇼핑", kana: "Syo-pping", zh: "購物", example: "동대문 쇼핑 가요." },
            { word: "기념품", kana: "Gi-nyeom-pum", zh: "紀念品", example: "가족 기념품을 사요." },
            { word: "관광", kana: "Gwan-gwang", zh: "觀光", example: "서울 관광을 해요." }
        ]
    };

    basicVocabLessons.forEach(categoryObj => {
        const uniqueWords = rawData[categoryObj.category] || [];
        // Ensure only unique items are stored
        categoryObj.words = [...uniqueWords];
        // If there are less than 100, we just show what we have uniquely to avoid repetition.
        // We do NOT recycle items.
    });

    console.log("Vocabulary system populated with UNIQUE real practical items.");
}

function getDayOfYear() {
    const now = new Date();
    const start = new Date(now.getFullYear(), 0, 0);
    const diff = (now - start) + ((start.getTimezoneOffset() - now.getTimezoneOffset()) * 60 * 1000);
    const oneDay = 1000 * 60 * 60 * 24;
    return Math.floor(diff / oneDay);
}

function initDailyGoodWords() {
    populateVocab();
    const dayOfYear = getDayOfYear();
    const sentence = dailySentences[dayOfYear % dailySentences.length];
    const eng = englishWords[dayOfYear % englishWords.length];
    const kor = koreanWords[dayOfYear % koreanWords.length];

    if (sentence) {
        document.getElementById('daily-sentence-zh').textContent = sentence.zh;
        document.getElementById('daily-sentence-en').textContent = sentence.en;
        document.getElementById('daily-sentence-kor').textContent = sentence.ko;
        document.getElementById('sentence-audio').onclick = () => playSpeech(sentence.en, "en-US");
        document.getElementById('sentence-kor-audio').onclick = () => playSpeech(sentence.ko, "ko-KR");
    }
    if (eng) {
        document.getElementById('eng-word').textContent = eng.word;
        document.getElementById('eng-zh').textContent = eng.zh;
        document.getElementById('eng-audio').onclick = () => playSpeech(eng.word, "en-US");
    }
    if (kor) {
        document.getElementById('kor-word').textContent = kor.word;
        document.getElementById('kor-zh').textContent = kor.zh;
        document.getElementById('kor-audio').onclick = () => playSpeech(kor.word, "ko-KR");
    }

    renderHangulLesson();
    renderBasicVocabLesson();
}

function renderHangulLesson() {
    let idx = parseInt(localStorage.getItem('currentHangulLessonIdx')) || 0;
    const hangul = hangulLessons[idx];
    if (!hangul) return;

    document.getElementById('hangul-char').textContent = hangul.char;
    document.getElementById('hangul-name').textContent = hangul.name;
    document.getElementById('hangul-sound').textContent = hangul.sound;
    document.getElementById('hangul-zh').textContent = hangul.zh;
    document.getElementById('hangul-ex').textContent = hangul.example;
    document.getElementById('hangul-audio').onclick = () => playSpeech(hangul.char, "ko-KR");
    document.getElementById('hangul-ex-audio').onclick = () => playSpeech(hangul.example.split(' ')[0], "ko-KR");
    renderHangulList();
}

function renderHangulList() {
    const list = document.getElementById('hangul-selection-list');
    const currentIdx = parseInt(localStorage.getItem('currentHangulLessonIdx')) || 0;
    list.innerHTML = '';
    hangulLessons.forEach((lesson, index) => {
        const item = document.createElement('div');
        item.textContent = lesson.char;
        item.className = index === currentIdx ? 'list-item-active' : 'list-item';
        item.style.cssText = `width: 40px; height: 40px; display: flex; align-items: center; justify-content: center; background: ${index === currentIdx ? 'var(--accent-1)' : 'white'}; color: ${index === currentIdx ? 'white' : 'var(--text-primary)'}; border-radius: 10px; cursor: pointer; font-weight: 700; border: 1px solid var(--glass-border);`;
        item.onclick = () => { localStorage.setItem('currentHangulLessonIdx', index); renderHangulLesson(); };
        list.appendChild(item);
    });
}

window.changeHangulLesson = (delta) => {
    let idx = (parseInt(localStorage.getItem('currentHangulLessonIdx')) || 0) + delta;
    if (idx < 0) idx = hangulLessons.length - 1;
    if (idx >= hangulLessons.length) idx = 0;
    localStorage.setItem('currentHangulLessonIdx', idx);
    renderHangulLesson();
};

function renderBasicVocabLesson() {
    let idx = parseInt(localStorage.getItem('currentVocabLessonIdx')) || 0;
    const lesson = basicVocabLessons[idx];
    if (!lesson) return;

    document.getElementById('vocab-category-title').textContent = lesson.category;
    const container = document.getElementById('vocab-words-container');
    container.innerHTML = '';
    
    lesson.words.forEach(item => {
        const card = document.createElement('div');
        card.className = 'vocab-card-small';
        card.style.cssText = `background: rgba(255,255,255,0.8); padding: 12px; border-radius: 12px; border: 1px solid var(--glass-border); display: flex; flex-direction: column; gap: 5px; cursor: pointer; position: relative;`;
        card.innerHTML = `
            <div style="display: flex; justify-content: space-between; align-items: center;"><span style="font-size: 18px; font-weight: 800; color: #4c1d95;">${item.word}</span><span>🔊</span></div>
            <div style="font-size: 11px; color: #7c3aed;">${item.kana}</div>
            <div style="font-size: 13px;">${item.zh}</div>
            <div class="tooltip" style="display:none; position: absolute; bottom: 100%; left: 0; background: white; padding: 8px; border-radius: 8px; box-shadow: 0 4px 10px rgba(0,0,0,0.1); font-size: 11px; z-index: 10;">${item.example}</div>
        `;
        card.onclick = () => {
            const tt = card.querySelector('.tooltip');
            const wasShown = tt.style.display === 'block';
            document.querySelectorAll('.tooltip').forEach(t => t.style.display = 'none');
            tt.style.display = wasShown ? 'none' : 'block';
            playSpeech(item.word, "ko-KR");
        };
        container.appendChild(card);
    });
    renderVocabList();
}

function renderVocabList() {
    const list = document.getElementById('vocab-selection-list');
    const currentIdx = parseInt(localStorage.getItem('currentVocabLessonIdx')) || 0;
    list.innerHTML = '';
    basicVocabLessons.forEach((lesson, index) => {
        const item = document.createElement('div');
        item.textContent = lesson.category;
        item.style.cssText = `padding: 5px 12px; border-radius: 8px; font-size: 12px; font-weight: 700; cursor: pointer; background: ${index === currentIdx ? '#8b5cf6' : 'white'}; color: ${index === currentIdx ? 'white' : '#4c1d95'}; border: 1px solid var(--glass-border);`;
        item.onclick = () => { localStorage.setItem('currentVocabLessonIdx', index); renderBasicVocabLesson(); };
        list.appendChild(item);
    });
}

function playSpeech(text, lang) {
    if (!text || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang;
    utterance.pitch = 1.35;
    utterance.rate = 0.85;
    const voices = window.speechSynthesis.getVoices();
    const bestVoice = voices.find(v => v.lang.startsWith(lang.split('-')[0]) && (v.name.includes('Female') || v.name.includes('Google') || v.name.includes('Sun-Hi')));
    if (bestVoice) utterance.voice = bestVoice;
    window.speechSynthesis.speak(utterance);
}

if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', initDailyGoodWords); } else { initDailyGoodWords(); }
