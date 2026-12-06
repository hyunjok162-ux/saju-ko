/* ==========================================================================
   고양이 도사 — 만세력 · 여섯 장 · 도구 · 꿈해몽 · 채팅
   계산은 lunar-javascript(Solar/Lunar/EightChar)에 맡기고, 말은 여기서 짓는다.
   ========================================================================== */
(function () {
  "use strict";

  var D = window.KO_DATA;
  var EL = D.EL, SAENG = D.SAENG, GEUK = D.GEUK;
  var STEM = D.STEM, BRANCH = D.BRANCH, GOD = D.GOD, DAY = D.DAY;
  var DAY_BRANCH = D.DAY_BRANCH, SEASON = D.SEASON, DREAM = D.DREAM, SYMBOL = D.SYMBOL;

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var clamp = function (n, a, b) { return Math.max(a, Math.min(b, n)); };

  /* 한국어 조사 */
  function josa(word, pair) {
    var w = String(word || "");
    var last = w.charCodeAt(w.length - 1);
    var hasJong = (last - 0xac00) % 28 > 0;
    var p = pair.split("/");
    return w + (hasJong ? p[0] : p[1]);
  }

  /* ======================================================================
     1. 도시
     ====================================================================== */
  var CITIES = [
    { name: "서울", en: "Seoul", lon: 126.98, def: true },
    { name: "부산", en: "Busan", lon: 129.08 },
    { name: "대구", en: "Daegu", lon: 128.60 },
    { name: "인천", en: "Incheon", lon: 126.71 },
    { name: "광주", en: "Gwangju", lon: 126.85 },
    { name: "대전", en: "Daejeon", lon: 127.38 },
    { name: "울산", en: "Ulsan", lon: 129.31 },
    { name: "세종", en: "Sejong", lon: 127.29 },
    { name: "수원", en: "Suwon", lon: 127.03 },
    { name: "춘천", en: "Chuncheon", lon: 127.73 },
    { name: "강릉", en: "Gangneung", lon: 128.88 },
    { name: "전주", en: "Jeonju", lon: 127.15 },
    { name: "청주", en: "Cheongju", lon: 127.49 },
    { name: "포항", en: "Pohang", lon: 129.37 },
    { name: "창원", en: "Changwon", lon: 128.68 },
    { name: "제주", en: "Jeju", lon: 126.53 },
    { name: "해외", en: "Overseas", lon: 135 }
  ];

  /* ======================================================================
     2. 십신 계산
     ====================================================================== */
  function tenGod(dayGan, other) {
    var d = STEM[dayGan], o = STEM[other];
    if (!d || !o) return "";
    var same = d.yang === o.yang;
    if (o.el === d.el) return same ? "비견" : "겁재";
    if (SAENG[d.el] === o.el) return same ? "식신" : "상관";
    if (GEUK[d.el] === o.el) return same ? "편재" : "정재";
    if (GEUK[o.el] === d.el) return same ? "편관" : "정관";
    return same ? "편인" : "정인";
  }

  /* 라이브러리가 중국어로 돌려주는 이름 → 한국어 */
  var MAP_SS = {
    "比肩": "비견", "劫财": "겁재", "食神": "식신", "伤官": "상관",
    "偏财": "편재", "正财": "정재", "七杀": "편관", "正官": "정관",
    "偏印": "편인", "正印": "정인", "日主": "일간"
  };
  var MAP_NAYIN = {
    "海中金": "해중금", "炉中火": "노중화", "大林木": "대림목", "路旁土": "노방토",
    "剑锋金": "검봉금", "山头火": "산두화", "涧下水": "간하수", "城头土": "성두토",
    "白蜡金": "백납금", "杨柳木": "양류목", "泉中水": "천중수", "屋上土": "옥상토",
    "霹雳火": "벽력화", "松柏木": "송백목", "长流水": "장류수", "沙中金": "사중금",
    "山下火": "산하화", "平地木": "평지목", "壁上土": "벽상토", "金箔金": "금박금",
    "覆灯火": "복등화", "天河水": "천하수", "大驿土": "대역토", "钗钏金": "차천금",
    "桑柘木": "상자목", "大溪水": "대계수", "沙中土": "사중토", "天上火": "천상화",
    "石榴木": "석류목", "大海水": "대해수"
  };
  var MAP_DISHI = {
    "长生": "장생", "淋浴": "목욕", "沐浴": "목욕", "冠带": "관대", "临官": "임관",
    "帝旺": "제왕", "衰": "쇠", "病": "병", "死": "사", "墓": "묘",
    "绝": "절", "胎": "태", "养": "양"
  };
  var ssKo = function (x) { return MAP_SS[x] || x; };
  var nayinKo = function (x) { return MAP_NAYIN[x] || x; };
  var dishiKo = function (x) { return MAP_DISHI[x] || x; };

  var GROUP_OF = {
    "비견": "비겁", "겁재": "비겁", "식신": "식상", "상관": "식상",
    "편재": "재성", "정재": "재성", "편관": "관성", "정관": "관성",
    "편인": "인성", "정인": "인성"
  };
  var GROUP = {
    "비겁": { name: "나와 같은 기운", han: "비겁", line: "내 힘으로 서는 힘" },
    "식상": { name: "밖으로 뻗는 기운", han: "식상", line: "재주와 표현" },
    "재성": { name: "현실을 다루는 기운", han: "재성", line: "돈과 사람, 성과" },
    "관성": { name: "나를 조이는 기운", han: "관성", line: "책임과 질서" },
    "인성": { name: "나를 채우는 기운", han: "인성", line: "배움과 보호" }
  };

  /* ======================================================================
     3. 사주 계산
     ====================================================================== */
  function buildChart(inp) {
    var y = inp.y, m = inp.m, d = inp.d, hh = inp.h, mi = inp.mi;
    var solar;
    if (inp.calendar === "lunar") {
      var lm = inp.leap ? -m : m;
      var l = Lunar.fromYmd(y, lm, d);
      solar = Solar.fromYmdHms(l.getSolar().getYear(), l.getSolar().getMonth(), l.getSolar().getDay(), 12, 0, 0);
    } else {
      solar = Solar.fromYmdHms(y, m, d, 12, 0, 0);
    }

    // 진태양시 보정 — 한국 표준자오선 135°E 기준
    var offsetMin = 0;
    if (inp.trueSolar && inp.city) offsetMin = Math.round((inp.city.lon - 135) * 4);
    var totalMin = hh * 60 + mi + offsetMin;
    var corrH = Math.floor(totalMin / 60), corrM = totalMin % 60;
    var dayShift = 0;
    while (corrH < 0) { corrH += 24; dayShift -= 1; }
    while (corrH >= 24) { corrH -= 24; dayShift += 1; }

    var birth = Solar.fromYmdHms(solar.getYear(), solar.getMonth(), solar.getDay(), inp.noHour ? 12 : corrH, inp.noHour ? 0 : corrM, 0);
    if (dayShift) birth = birth.next(dayShift);

    var lunar = birth.getLunar();
    var ec = lunar.getEightChar();

    var raw = [
      { pos: "년", gz: ec.getYear(), hide: ec.getYearHideGan(), ssg: ec.getYearShiShenGan(), ssz: ec.getYearShiShenZhi(), nayin: ec.getYearNaYin(), dishi: ec.getYearDiShi() },
      { pos: "월", gz: ec.getMonth(), hide: ec.getMonthHideGan(), ssg: ec.getMonthShiShenGan(), ssz: ec.getMonthShiShenZhi(), nayin: ec.getMonthNaYin(), dishi: ec.getMonthDiShi() },
      { pos: "일", gz: ec.getDay(), hide: ec.getDayHideGan(), ssg: ec.getDayShiShenGan(), ssz: ec.getDayShiShenZhi(), nayin: ec.getDayNaYin(), dishi: ec.getDayDiShi() },
      { pos: "시", gz: ec.getTime(), hide: ec.getTimeHideGan(), ssg: ec.getTimeShiShenGan(), ssz: ec.getTimeShiShenZhi(), nayin: ec.getTimeNaYin(), dishi: ec.getTimeDiShi() }
    ];

    var pillars = raw.map(function (p) {
      var gan = p.gz.charAt(0), zhi = p.gz.charAt(1);
      return {
        pos: p.pos, gan: gan, zhi: zhi,
        ganKo: STEM[gan].ko, zhiKo: BRANCH[zhi].ko,
        ganEl: STEM[gan].el, zhiEl: BRANCH[zhi].el,
        ssGan: ssKo(p.ssg), ssZhi: (p.ssz || []).map(ssKo), hide: p.hide,
        nayin: nayinKo(p.nayin), dishi: dishiKo(p.dishi)
      };
    });
    if (inp.noHour) pillars = pillars.slice(0, 3);

    var dayGan = pillars[2].gan, dayZhi = pillars[2].zhi;

    /* 오행 세기 */
    var vis = { 목: 0, 화: 0, 토: 0, 금: 0, 수: 0 };
    var score = { 목: 0, 화: 0, 토: 0, 금: 0, 수: 0 };
    pillars.forEach(function (p, i) {
      vis[p.ganEl]++; vis[p.zhiEl]++;
      score[p.ganEl] += 1.0;
      var zw = p.pos === "월" ? 2.0 : 1.2;
      score[p.zhiEl] += zw;
      (p.hide || []).forEach(function (hg) {
        if (hg === p.gan) return;
        score[STEM[hg].el] += 0.35;
      });
    });
    var totalScore = 0;
    for (var k in score) totalScore += score[k];
    var myEl = STEM[dayGan].el;
    var inEl = null;
    for (var e in SAENG) if (SAENG[e] === myEl) inEl = e;
    var support = score[myEl] + (inEl ? score[inEl] : 0);
    var ratio = totalScore ? support / totalScore : 0.5;
    var strength = ratio > 0.58 ? "신강" : (ratio < 0.44 ? "신약" : "중화");

    /* 십신 집계 */
    var godCount = {};
    Object.keys(GOD).forEach(function (g) { godCount[g] = 0; });
    var groupCount = { 비겁: 0, 식상: 0, 재성: 0, 관성: 0, 인성: 0 };
    pillars.forEach(function (p) {
      if (p.pos !== "일") { godCount[p.ssGan] = (godCount[p.ssGan] || 0) + 1; groupCount[GROUP_OF[p.ssGan]] += 1; }
      (p.ssZhi || []).forEach(function (g, i) {
        var w = i === 0 ? 1 : 0.5;
        godCount[g] = (godCount[g] || 0) + w;
        groupCount[GROUP_OF[g]] += w;
      });
    });
    var topGroup = "비겁";
    Object.keys(groupCount).forEach(function (g) { if (groupCount[g] > groupCount[topGroup]) topGroup = g; });

    /* 화면에 보이는 개수(가중치 없는 정수) */
    var godVis = {};
    Object.keys(GOD).forEach(function (g) { godVis[g] = 0; });
    pillars.forEach(function (p) {
      if (p.pos !== "일") godVis[p.ssGan]++;
      if (p.ssZhi && p.ssZhi.length) godVis[p.ssZhi[0]]++;
    });

    var missing = [], strongest = null;
    Object.keys(vis).forEach(function (el) {
      if (vis[el] === 0) missing.push(el);
      if (!strongest || score[el] > score[strongest]) strongest = el;
    });

    /* 대운 */
    var yun = null, dayun = [], cur = null;
    try {
      yun = ec.getYun(inp.gender === "m" ? 1 : 0);
      dayun = yun.getDaYun().slice(1, 9).map(function (d) {
        return { ganzhi: d.getGanZhi(), startAge: d.getStartAge(), endAge: d.getEndAge(), startYear: d.getStartYear(), endYear: d.getEndYear() };
      });
    } catch (e) { dayun = []; }
    var nowYear = new Date().getFullYear();
    dayun.forEach(function (d) { if (nowYear >= d.startYear && nowYear <= d.endYear) cur = d; });
    if (!cur && dayun.length) cur = dayun[0];

    var monthZhi = pillars[1].zhi;
    var season = { "寅": "봄", "卯": "봄", "辰": "봄", "巳": "여름", "午": "여름", "未": "여름", "申": "가을", "酉": "가을", "戌": "가을", "亥": "겨울", "子": "겨울", "丑": "겨울" }[monthZhi];

    return {
      inp: inp,
      pillars: pillars,
      solar: solar,
      lunarDate: { y: lunar.getYear(), m: lunar.getMonth(), d: lunar.getDay() },
      birth: birth,
      corrH: corrH, corrM: corrM, offsetMin: offsetMin,
      dayGan: dayGan, dayZhi: dayZhi,
      myEl: myEl, inEl: inEl,
      vis: vis, score: score, ratio: ratio, strength: strength,
      godCount: godCount, godVis: godVis, groupCount: groupCount, topGroup: topGroup,
      missing: missing, strongest: strongest,
      dayun: dayun, curYun: cur,
      animal: BRANCH[pillars[0].zhi].animal,
      season: season
    };
  }

  /* ======================================================================
     4. 유틸: 흐름 문장
     ====================================================================== */
  var FLOW = {
    "비견": "내 이름으로 밀어붙이는 때. 혼자 결정할 일이 열려요.",
    "겁재": "경쟁이 붙는 때. 이기려다 새는 돈과 사람을 조심해요.",
    "식신": "편안하게 재주를 펴는 때. 만들고 먹이고 웃기는 일이 열려요.",
    "상관": "말과 재주가 튀는 때. 규칙과 부딪히기 쉬우니 한마디만 아껴요.",
    "편재": "돈이 밖에서 움직이는 때. 큰 건에 손대되 판부터 확인해요.",
    "정재": "꾸준히 쌓는 때. 월급과 살림이 단단해져요.",
    "편관": "압박이 오는 때. 버티면 실력이 남고, 안 버티면 몸이 상해요.",
    "정관": "책임이 늘어나는 때. 자리가 올라가거나 시험이 찾아와요.",
    "편인": "혼자 깊이 파는 때. 생각이 길어지니 결정은 미루지 마요.",
    "정인": "배우고 채우는 때. 자격·문서·윗사람 복이 붙어요."
  };

  function strengthText(c) {
    if (c.strength === "신강") {
      return "여덟 글자 안에서 " + D.GLOSS["일간"] + "(" + c.dayGan + ")을 밀어주는 기운이 더 많아요. 흔히 말하는 <strong>신강(身强)</strong>한 사주예요. 기운이 넘치니까 안으로만 쌓아두면 답답해져요. 밖으로 써야 편해지는 사람이에요.";
    }
    if (c.strength === "신약") {
      return "여덟 글자 안에서 나를 밀어주는 기운보다, 나를 쓰고 뺏는 기운이 더 많아요. 흔히 말하는 <strong>신약(身弱)</strong>한 사주예요. 그래서 혼자 다 짊어지면 금방 비어요. 나를 채워주는 사람·공부·잠을 먼저 챙겨야 힘이 나요.";
    }
    return "여덟 글자 안에서 나를 밀어주는 힘과 쓰는 힘이 거의 반반이에요. 흔히 말하는 <strong>중화(中和)</strong>에 가까운 사주라, 어느 한쪽으로 치우치지 않고 균형을 잡는 재주가 있어요.";
  }

  /* ======================================================================
     5. 여섯 장
     ====================================================================== */
  function chapters(c) {
    var day = DAY[c.dayGan];
    var nameBit = c.inp.name ? esc(c.inp.name) + "님의 " : "";
    var out = [];

    /* ── 1 ── */
    var g1 = GROUP[c.topGroup];
    out.push({
      n: 1, title: "타고난 기질", sub: "당신이라는 사람의 바탕",
      body:
        "<p>" + day.core[0] + "</p>" +
        "<p>" + day.core[1] + "</p>" +
        "<p class='quote'>한 줄로 말하면 — " + day.line + "</p>" +
        "<dl class='kv'>" +
          "<dt>일간</dt><dd>" + STEM[c.dayGan].ko + "(" + c.dayGan + ") · " + day.title + " · " + EL[c.myEl].ko + "(" + EL[c.myEl].han + ")</dd>" +
          "<dt>띠</dt><dd>" + c.animal + "띠 · " + c.season + "에 태어남</dd>" +
          "<dt>기운</dt><dd>" + c.strength + " · " + g1.name + "이 가장 강함</dd>" +
        "</dl>" +
        "<p>" + strengthText(c) + "</p>" +
        "<p>가장 세게 들어온 기운은 <strong>" + g1.name + "(" + g1.han + ")</strong> — " + g1.line + "이에요. " + GOD[dominantGod(c, c.topGroup)].body + "</p>" +
        "<p><strong>이 사람의 무기</strong>는 " + day.good + "</p>" +
        "<p><strong>이 사람의 그늘</strong>은 " + day.weak + "</p>"
    });

    /* ── 2 ── */
    var exp = (c.godVis["식신"] || 0) + (c.godVis["상관"] || 0);
    var off = (c.godVis["정관"] || 0) + (c.godVis["편관"] || 0);
    var stu = (c.godVis["정인"] || 0) + (c.godVis["편인"] || 0);
    var wea = (c.godVis["정재"] || 0) + (c.godVis["편재"] || 0);
    var body2 = "<p>" + day.work + "</p>";
    var byTop = {};
    byTop["식상"] = exp >= 1 ? "<p>여덟 글자에 <strong>표현하는 기운(식상)</strong>이 " + exp + "개 들어 있어요. 만들고, 말하고, 보여주는 일에서 남보다 빠르게 결과가 나와요. 손으로 뭔가를 만들었을 때 ‘이거 내 거다’ 싶은 느낌이 드는 일이면 거의 맞아요.</p>" : "";
    byTop["관성"] = off >= 1 ? "<p>여덟 글자에 <strong>책임지는 기운(관성)</strong>이 " + off + "개 들어 있어요. 남이 나를 믿고 맡기는 자리에서 강해요. 대신 ‘내가 없으면 안 돌아간다’는 생각이 들 때 이미 과로 직전이에요.</p>" : "";
    byTop["재성"] = wea >= 1 ? "<p>여덟 글자에 <strong>현실을 다루는 기운(재성)</strong>이 " + wea + "개 있어요. 숫자와 사람 사이에서 판을 굴리는 감각이 있어요. 기획보다 실행, 말보다 결과로 증명하는 쪽이에요.</p>" : "";
    byTop["인성"] = stu >= 1 ? "<p>여덟 글자에 <strong>배우고 품는 기운(인성)</strong>이 " + stu + "개 있어요. 파고들어 아는 힘이 좋아요. 다만 알게 된 걸 밖으로 꺼내는 연습이 없으면, 아는 사람으로만 남아요.</p>" : "";
    byTop["비겁"] = "<p>여덟 글자에 <strong>나와 같은 기운(비겁)</strong>이 " + ((c.godVis["비견"] || 0) + (c.godVis["겁재"] || 0)) + "개 있어요. 혼자서도 해내는 힘이 세요. 다만 부탁을 잘 못해서, 도움을 청하는 데만 익숙해지면 일이 두 배로 줄어요.</p>";
    if (byTop[c.topGroup]) body2 += byTop[c.topGroup];
    if (c.topGroup !== "식상" && exp >= 2) body2 += byTop["식상"];
    if (c.topGroup !== "관성" && off >= 2) body2 += byTop["관성"];
    body2 += "<p>일에서 힘이 빠지는 순간은 대개 <strong>실력이 모자랄 때</strong>가 아니라 <strong>내 방식이 아닌 일을 억지로 할 때</strong>예요. 그 신호가 오면 일을 바꾸기 전에 ‘무엇이 내 방식인지’ 먼저 적어보세요.</p>";
    out.push({ n: 2, title: "일과 재능", sub: "무엇을 할 때 힘이 나는가", body: body2 });

    /* ── 3 ── */
    var body3 = "<p>" + day.money + "</p>";
    body3 += "<p>재물의 그릇은 두 갈래로 봐요. 하나는 <strong>정재(正財)</strong> — 월급처럼 들어오는 돈, 다른 하나는 <strong>편재(偏財)</strong> — 사람과 판을 타고 들어오는 돈. 당신은 정재 " + (c.godVis["정재"] || 0) + "개, 편재 " + (c.godVis["편재"] || 0) + "개를 갖고 있어요.</p>";
    if (wea === 0) {
      body3 += "<p>재성(財星)이 겉으로는 거의 안 보여요. 이건 ‘돈이 없다’는 뜻이 아니라, <strong>돈을 목표로 삼지 않는다</strong>는 뜻이에요. 하고 싶은 일에 몰두하면 돈은 뒤따라오는 쪽이고, 반대로 돈부터 좇으면 흥이 식어요.</p>";
    } else if (wea >= 3) {
      body3 += "<p>재성이 여럿이라 돈 냄새를 잘 맡아요. 기회가 보이면 일단 계산이 서는 사람이에요. 대신 <strong>벌이는 여러 개인데 통장은 하나</strong>인 구조가 되기 쉬워요. 돈을 쪼개 담아두는 것만으로 결과가 달라져요.</p>";
    } else {
      body3 += "<p>재성이 알맞게 있어서 돈을 다루는 감각이 무난해요. 크게 잃지도 크게 벌지도 않는 대신, <strong>한 번 정한 저축 비율을 오래 지키는 힘</strong>이 이 사주의 진짜 재물복이에요.</p>";
    }
    body3 += "<p class='quote'>올해의 재물 습관 하나만 고르라면 — " + wealthHabit(c) + "</p>";
    out.push({ n: 3, title: "재물", sub: "돈이 들어오고 나가는 길", body: body3 });

    /* ── 4 ── */
    var spouseGod = c.inp.gender === "m" ? "재성" : "관성";
    var spouseCount = c.inp.gender === "m" ? (c.godVis["정재"] || 0) + (c.godVis["편재"] || 0) : (c.godVis["정관"] || 0) + (c.godVis["편관"] || 0);
    var db = DAY_BRANCH[c.dayZhi];
    var body4 = "<p>" + day.love + "</p>";
    body4 += "<p>배우자 자리(일지)는 <strong>" + c.dayZhi + "(" + BRANCH[c.dayZhi].animal + ")</strong> — " + db.feel + "의 자리예요. " + db.text + "</p>";
    if (c.inp.gender === "f") {
      body4 += "<p>여성 사주에서 남자를 보는 창은 <strong>관성(官星)</strong>이에요. 당신에게는 " + fmt(spouseCount) + "개만큼 들어 있어요. ";
    } else {
      body4 += "<p>남성 사주에서 여자를 보는 창은 <strong>재성(財星)</strong>이에요. 당신에게는 " + fmt(spouseCount) + "개만큼 들어 있어요. ";
    }
    if (spouseCount >= 3) body4 += "인연이 여러 번 스쳐요. 그중에서 ‘편한 사람’보다 <strong>나를 긴장시키는 사람</strong>에게 마음이 가는 경향이 있으니, 그 긴장이 설렘인지 불안인지 구분해 보세요.</p>";
    else if (spouseCount >= 1) body4 += "인연이 한두 번 또렷하게 들어오는 편이에요. 넓게 만나기보다 <strong>한 사람을 오래 보는 쪽</strong>이 맞아요.</p>";
    else body4 += "겉으로는 인연의 기운이 잘 안 보여요. 대신 <strong>스스로에게 충분해진 다음</strong>에 좋은 사람이 들어오는 사주예요. 급하게 만들면 오히려 흐려져요.</p>";
    body4 += "<p>이 사람이 사랑에서 조심할 건 — " + loveCaution(c) + "</p>";
    out.push({ n: 4, title: "연애와 관계", sub: "마음이 여는 방식", body: body4 });

    /* ── 5 ── */
    var body5 = "<p>" + day.body + "</p>";
    if (c.missing.length) {
      body5 += "<p>여덟 글자에 <strong>" + c.missing.map(function (x) { return EL[x].ko + "(" + EL[x].han + ")"; }).join("·") + "</strong> 기운이 비어 있어요. 비어 있는 기운은 그 <strong>장기</strong>가 먼저 신호를 보내는 자리예요 — " + c.missing.map(function (x) { return EL[x].organ; }).join(", ") + ". 병이 났다는 뜻이 아니라, 피로가 그쪽으로 먼저 쌓인다는 뜻이에요.</p>";
    } else {
      body5 += "<p>다섯 기운이 다 들어 있어서 큰 구멍은 없어요. 대신 <strong>가장 센 기운</strong>이 과열되는 쪽을 조심해요 — " + EL[c.strongest].ko + "(" + EL[c.strongest].han + ") 기운이 세니 " + EL[c.strongest].organ + " 쪽이 먼저 피곤해져요.</p>";
    }
    body5 += "<p>" + EL[c.strongest].ko + " 기운이 " + EL[c.strongest].mood + " 쪽으로 넘쳐요. 그래서 몸이 보내는 신호도 늘 그 방향이에요. " + seasonCare(c.season) + "</p>";
    body5 += "<ul><li>잠 — " + sleepTip(c) + "</li><li>먹 — " + foodTip(c) + "</li><li>몸 — " + moveTip(c) + "</li></ul>";
    out.push({ n: 5, title: "건강", sub: "몸이 먼저 말하는 곳", body: body5 });

    /* ── 6 ── */
    var body6 = "";
    if (c.curYun && c.curYun.ganzhi) {
      var yg = c.curYun.ganzhi.charAt(0);
      var yss = tenGod(c.dayGan, yg);
      body6 += "<p>지금 당신은 <strong>" + c.curYun.startAge + "~" + c.curYun.endAge + "세 대운</strong>, " + c.curYun.ganzhi + "(" + STEM[yg].ko + BRANCH[c.curYun.ganzhi.charAt(1)].ko + ") 흐름 안에 있어요. 이 10년의 색깔은 <strong>" + yss + "(" + GOD[yss].plain + ")</strong>이에요.</p>";
      body6 += "<p>" + FLOW[yss] + " 대운은 좋고 나쁨보다 <strong>무엇을 해야 힘이 나는지</strong>를 알려주는 지도예요. 이 10년은 " + GOD[yss].work + "</p>";
    }
    body6 += "<p>2027년은 <strong>정미(丁未)년</strong>, 양(羊)의 해예요. 당신의 일간 " + c.dayGan + " 기준으로 천간 정(丁)은 <strong>" + tenGod(c.dayGan, "丁") + "</strong>, 지지 미(未)는 <strong>" + tenGod(c.dayGan, "己") + "</strong> 자리예요.</p>";
    body6 += "<p>" + seun2027(c) + "</p>";
    body6 += "<p class='quote'>" + nextYearAction(c) + "</p>";
    out.push({ n: 6, title: "앞으로의 흐름", sub: "대운과 2027년", body: body6 });

    return out;
  }

  function fmt(n) { return (Math.round(n * 10) / 10).toString().replace(".0", ""); }

  function dominantGod(c, group) {
    var best = null, v = -1;
    Object.keys(c.godCount).forEach(function (g) {
      if (GROUP_OF[g] === group && c.godCount[g] > v) { v = c.godCount[g]; best = g; }
    });
    return best || "비견";
  }

  function wealthHabit(c) {
    var w = (c.godCount["정재"] || 0), p = (c.godCount["편재"] || 0);
    if (p > w) return "큰돈이 들어오면 그중 30%는 손대지 않는 통장으로 바로 옮겨두기.";
    if (w > p) return "쓰기 전에 ‘이번 달 고정’을 먼저 떼어두기. 남은 돈으로 살기.";
    if (c.strength === "신약") return "돈보다 나를 채우는 데 먼저 쓰기 — 배움, 몸, 잠. 그게 결국 돈이 돼요.";
    return "한 달에 한 번, 통장 세 개를 눈으로 확인하는 날을 정하기.";
  }

  function lovePattern(c) {
    if (c.topGroup === "비겁") return "좋아하는 사람 앞에서 자존심이 먼저 나와요. 메시지를 쓰다가 지우고, 먼저 연락하면 지는 것 같은 마음에 하루를 보내죠. 그런데 정작 상대가 다가오면 ‘왜 이제 와’ 하고 한 발 물러서요. 이 패턴이 반복되면 늘 한 걸음 늦은 사랑을 해요.";
    if (c.topGroup === "식상") return "재미가 곧 애정이라, 대화가 재미없어지면 마음이 먼저 나가요. 싫은 게 아니라 지루한 건데, 상대는 그걸 이별로 읽어요. 반대로 말은 잘 해서, 시작은 대개 당신이 먼저 해요.";
    if (c.topGroup === "재성") return "현실이 보이면 마음이 빨리 식어요. 좋아하다가도 ‘이 사람이면 내 생활이 어떻게 바뀔까’를 계산하고, 그 답이 안 나오면 조용히 멀어져요. 계산이 나쁜 게 아니라, 계산만 하면 설렘이 죽어요.";
    if (c.topGroup === "관성") return "상대의 기준에 나를 맞추다가 정작 내가 뭘 원하는지 잊어요. ‘이 사람이 좋아하는 나’를 연기하다 보면, 어느 날 갑자기 숨이 막혀요. 그때가 말해야 할 때인데, 보통은 그때 이미 늦어요.";
    return "혼자 결론을 다 내리고, 상대에게는 확인을 안 해요. ‘이 정도면 알겠지’ 하고 넘기는데 상대는 몰라요. 그 조용한 오해가 쌓여서 어느 날 관계가 끊어져요.";
  }

  function lovePattern2(c) {
    if (c.strength === "신약") return "그리고 기운이 얇은 편이라, 사람을 만나고 나면 혼자 회복하는 시간이 꼭 필요해요. 이걸 ‘싫증’으로 오해하는 사람을 만나면 서로 지쳐요. ‘나는 붙어 있는 시간보다 밀도가 중요해’라고 미리 말해두면 훨씬 편해져요.";
    if (c.strength === "신강") return "기운이 넘치는 편이라, 상대가 힘들어할 때도 ‘내가 하면 되지’ 하고 다 해버려요. 그게 사랑인 줄 알지만 상대는 자기 자리를 잃어요. 일부러 하나는 맡기는 연습이 필요해요.";
    return "기운이 균형 잡혀 있어서, 좋은 사람을 만나면 오래 가는 편이에요. 문제는 균형이 깨졌을 때인데, 그 신호를 늘 늦게 알아차려요. ‘요즘 내가 좀 불편하다’를 한 달에 한 번만 말해보세요.";
  }

  function matchPerson(c) {
    var inEl = c.inEl;
    var out;
    if (inEl) {
      out = "당신을 채워주는 기운은 <strong>" + EL[inEl].ko + "(" + EL[inEl].han + ")</strong>이에요. " +
        EL[inEl].mood + " 쪽을 가진 사람 — 같이 있으면 ‘좀 풀리는’ 사람이 그쪽이에요. 그런 사람 앞에서는 괜히 약해지고, 그게 편해요.";
    } else {
      out = "당신을 채워주는 기운이 여덟 글자 안에 이미 있어요. 그래서 특정한 사람에게 목마르기보다, 스스로를 채우는 쪽이 잘 맞아요.";
    }
    var drain = c.topGroup === "관성" ? "나를 자꾸 평가하는 사람" : (c.topGroup === "재성" ? "돈과 현실 이야기만 하는 사람" : "내 페이스를 자꾸 재는 사람");
    out += " 반대로 <strong>" + drain + "</strong>에게는 끌리지만, 오래 가면 지쳐요. 끌림과 편안함은 다르다는 걸 기억해두세요.";
    return out;
  }

  function loveCaution(c) {
    if (c.strength === "신강") return "내가 다 맞춰주는 쪽이 아니라, 상대에게도 <strong>나를 돌볼 자리</strong>를 남겨주는 거예요. 다 해주면 상대는 편해지고 나는 빈대떡처럼 얇아져요.";
    if (c.topGroup === "관성") return "상대의 기준에 나를 맞추다가 내 목소리를 잃지 않는 거예요. ‘싫어요’ 한마디를 아껴두면 결국 관계가 먼저 지쳐요.";
    if (c.topGroup === "식상") return "재미가 없어지면 마음이 먼저 나가요. 권태가 오면 사람을 바꾸기 전에 <strong>같이 할 새로운 것</strong>을 하나 만들어 보세요.";
    return "확신이 들 때까지 마음을 닫아두는 습관이에요. 70%만 확신이 들어도 한 걸음은 내디뎌도 돼요.";
  }

  function seasonCare(s) {
    if (s === "여름") return "여름 사주는 열이 많아 밤에 머리가 잘 안 식어요. 잠들기 한 시간 전에는 화면을 끄는 게 실제로 효과가 있어요.";
    if (s === "겨울") return "겨울 사주는 몸이 차기 쉬워요. 손발이 차면 잠이 얕아지니, 발을 따뜻하게 하고 자는 것만으로도 컨디션이 달라져요.";
    if (s === "가을") return "가을 사주는 건조함에 약해요. 물을 자주 마시고, 실내 습도를 조금만 올려도 목과 피부가 편해져요.";
    return "봄 사주는 기운이 위로 뻗어 목과 어깨가 굳기 쉬워요. 하루 두 번, 어깨를 뒤로 젖히는 스트레칭이 약이에요.";
  }

  function sleepTip(c) {
    if (c.missing.indexOf("수") >= 0) return "물과 잠이 당신의 약이에요. 11시 전에 눕는 날을 주 3회만 지켜보세요.";
    if (c.strength === "신강") return "몸이 뜨거워 잠이 얕아요. 자기 전 미지근한 물로 씻고 방을 서늘하게.";
    return "생각이 많아 잠들기까지 오래 걸려요. 눕기 전에 내일 할 일 세 개만 적고 덮으세요.";
  }

  function foodTip(c) {
    if (c.missing.indexOf("토") >= 0) return "위가 약한 편이에요. 차가운 것보다 따뜻한 밥, 단맛보다 단백질.";
    if (c.missing.indexOf("화") >= 0) return "몸이 차기 쉬워요. 생강·계피처럼 따뜻한 향신료를 조금씩.";
    if (c.missing.indexOf("금") >= 0) return "폐와 기관지가 건조해요. 배·무·도라지처럼 목을 적셔주는 것.";
    return "과식이 제일 큰 적이에요. 배부르기 8분 전에 젓가락을 놓는 연습.";
  }

  function moveTip(c) {
    if (c.myEl === "수") return "수영·걷기처럼 물과 닮은 운동이 맞아요. 무리한 근력보다 리듬.";
    if (c.myEl === "목") return "스트레칭과 요가처럼 몸을 길게 늘이는 운동. 근육을 뭉치게 두면 간이 먼저 피곤해해요.";
    if (c.myEl === "화") return "숨이 차는 유산소가 좋아요. 대신 밤 늦은 운동은 잠을 망쳐요.";
    if (c.myEl === "토") return "천천히 오래 걷기. 앉아 있는 시간이 길면 위가 먼저 굳어요.";
    return "호흡을 쓰는 운동이 맞아요. 달리기보다 수영·등산처럼 숨을 길게 쓰는 쪽.";
  }

  function seun2027(c) {
    var g = tenGod(c.dayGan, "丁");
    var z = tenGod(c.dayGan, "己");
    var parts = [];
    if (g === "정인" || g === "편인") parts.push("2027년은 <strong>배우고 정리하는 해</strong>예요. 새로 벌이기보다 이미 가진 것을 다듬을 때 성과가 나요. 자격·공부·문서에서 좋은 일이 생기고, 윗사람의 도움도 붙어요.");
    else if (g === "식신" || g === "상관") parts.push("2027년은 <strong>표현이 통하는 해</strong>예요. 만들고, 말하고, 보여주는 일에서 반응이 와요. 특히 상반기에 시작한 콘텐츠가 하반기에 힘을 받아요.");
    else if (g === "정재" || g === "편재") parts.push("2027년은 <strong>돈이 움직이는 해</strong>예요. 들어오는 길이 넓어지는 대신 나가는 길도 함께 넓어져요. 큰 지출은 상반기에 미리 정해두는 게 안전해요.");
    else if (g === "정관" || g === "편관") parts.push("2027년은 <strong>책임이 커지는 해</strong>예요. 자리가 올라가거나, 시험·심사·평가 같은 관문이 찾아와요. 벌려놓은 일을 정리해야 새 자리가 들어와요.");
    else parts.push("2027년은 <strong>내 힘이 세지는 해</strong>예요. 혼자 결정할 일이 많아지고, 내 이름을 걸 수 있는 일이 열려요.");
    if (z === "편인" || z === "정인") parts.push("아래로는 배움과 보호의 기운이 깔려서, 공부를 시작하거나 몸을 돌보기에 좋아요.");
    else if (z === "편재" || z === "정재") parts.push("아래로는 재물의 기운이 깔려서, 버는 힘과 모으는 힘이 같이 움직여요.");
    else if (z === "편관" || z === "정관") parts.push("아래로는 책임의 기운이 깔려서, 몸이 긴장을 오래 달고 살 수 있어요. 일정 사이에 빈칸을 꼭 넣으세요.");
    else if (z === "식신" || z === "상관") parts.push("아래로는 표현의 기운이 깔려서, 말과 재주로 사람을 움직이기 좋아요.");
    else parts.push("아래로는 경쟁의 기운이 깔려서, 사람 사이에서 내 몫을 또렷하게 챙겨야 해요.");
    if (c.dayZhi === "축") parts.push("일지가 미(未)와 부딪히는 해라(축미충), 몸과 관계에 변화가 큽니다. 큰 결정은 서두르지 마세요.");
    else if (c.dayZhi === "오") parts.push("일지와 미(未)가 합을 이뤄서(오미합), 사람 인연이 부드럽게 이어지는 해예요.");
    return parts.join(" ");
  }

  function nextYearAction(c) {
    var g = tenGod(c.dayGan, "丁");
    if (g === "정인" || g === "편인") return "2027년에 할 일 하나 — 지금 미뤄둔 공부나 자격 하나를 1월에 접수해 두세요.";
    if (g === "식신" || g === "상관") return "2027년에 할 일 하나 — 만들던 것을 1월 안에 하나는 세상에 꺼내놓으세요.";
    if (g === "정재" || g === "편재") return "2027년에 할 일 하나 — 1월에 ‘올해 쓰지 않을 돈’을 먼저 떼어두세요.";
    if (g === "정관" || g === "편관") return "2027년에 할 일 하나 — 1월에 책임질 일을 세 개로 줄이세요.";
    return "2027년에 할 일 하나 — 1월에 내 이름으로 된 작은 것 하나를 시작하세요.";
  }

  /* ======================================================================
     6. 도구 — 연애 / 재물 / 건강 / 2027 / 궁합
     ====================================================================== */
  function lovePanel(c) {
    var day = DAY[c.dayGan], db = DAY_BRANCH[c.dayZhi];
    var spouseGod = c.inp.gender === "m" ? "재성" : "관성";
    var sc = c.inp.gender === "m" ? (c.godVis["정재"] || 0) + (c.godVis["편재"] || 0) : (c.godVis["정관"] || 0) + (c.godVis["편관"] || 0);
    var blocks = [];

    blocks.push({
      h: "지금 당신의 연애 체질",
      html: "<div class='tag-row'><span class='tag purple'>" + day.title + "</span><span class='tag'>" + db.feel + "</span><span class='tag gold'>" + c.dayZhi + "일지</span></div>" +
        "<p>" + day.love + "</p><p>" + db.text + "</p>"
    });

    blocks.push({
      h: "끌리는 사람, 끌리는 이유",
      html: "<p>당신이 마음을 여는 사람은 대개 <strong>" + db.feel + "</strong> 쪽이에요. 그런데 정작 오래 가는 사람은 조금 다를 수 있어요. " +
        (c.missing.length ? "당신에게는 <strong>" + c.missing.map(function (x) { return EL[x].ko; }).join("·") + "</strong> 기운이 없어서, 그 기운을 가진 사람에게 무의식적으로 끌려요. 그 끌림은 진짜 사랑일 때도 있고, 내 빈자리를 채우려는 마음일 때도 있어요." : "다섯 기운이 다 있어서 특정한 사람에게 과하게 끌리기보다는, 대화가 통하는지로 마음이 정해져요.") + "</p>"
    });

    blocks.push({
      h: "연애에서 반복하는 패턴",
      html: "<p>" + lovePattern(c) + "</p><p>" + lovePattern2(c) + "</p>"
    });

    blocks.push({
      h: "잘 맞는 사람, 조심할 사람",
      html: "<p>" + matchPerson(c) + "</p>"
    });

    blocks.push({
      h: "오래 가는 관계의 조건",
      html: "<p>" + (sc >= 3 ? "인연의 문이 여러 개 열려 있는 사주예요. 그래서 ‘좋은 사람’을 고르는 것보다 <strong>한 사람에게 집중하는 연습</strong>이 더 중요해요." :
        sc >= 1 ? "인연이 또렷하게 들어오는 사주예요. 한 사람을 오래 보는 쪽이 맞아요. 대신 그 사람에게 내 하루를 다 걸지 않도록 나만의 시간을 남겨두세요." :
        "인연의 기운이 겉으로는 약해요. 급하게 만들면 흐려지고, 스스로 충분해질 때 좋은 사람이 들어와요.") + "</p>" +
        "<p class='quote'>" + loveCaution(c) + "</p>"
    });

    blocks.push({
      h: "2027년, 인연의 타이밍",
      html: "<p>" + loveTiming(c) + "</p>"
    });

    return blocks;
  }

  function loveTiming(c) {
    var z = tenGod(c.dayGan, "己");
    var base = "2027년(정미년)은 감정이 <strong>천천히 데워지는 해</strong>예요. 불같이 타오르는 인연보다, 몇 번 만나면서 스며드는 쪽이 오래가요.";
    if (z === "정관" || z === "편관") return base + " 특히 <strong>일이나 모임에서 만나는 사람</strong> — 처음엔 업무 관계였는데 자꾸 보게 되는 사이 — 가 눈에 들어와요. 5~7월, 11월에 그런 자리가 생겨요.";
    if (z === "정재" || z === "편재") return base + " <strong>현실적인 조건이 맞는 사람</strong>에게 마음이 가요. 소개나 소개팅처럼 목적이 분명한 자리가 오히려 잘 맞아요. 3~4월, 9월이 눈여겨볼 달이에요.";
    if (z === "식신" || z === "상관") return base + " <strong>같이 웃을 수 있는 사람</strong>이 중요해요. 취미나 콘텐츠를 통해 만나는 인연이 자연스러워요. 6~8월이 그런 달이에요.";
    if (z === "정인" || z === "편인") return base + " <strong>대화가 깊은 사람</strong>에게 마음이 가요. 오래 알고 지낸 사람이 갑자기 다르게 보일 수 있어요. 2월과 10월을 보세요.";
    return base + " <strong>나와 비슷한 사람</strong>에게 끌리는 해예요. 친구가 연인이 되는 쪽이 자연스러워요. 4월과 8월이 그런 달이에요.";
  }

  function wealthPanel(c) {
    var day = DAY[c.dayGan];
    var wea = (c.godVis["정재"] || 0) + (c.godVis["편재"] || 0);
    var blocks = [];
    blocks.push({
      h: "당신의 재물 체질",
      html: "<div class='tag-row'><span class='tag gold'>정재 " + (c.godVis["정재"] || 0) + "</span><span class='tag gold'>편재 " + (c.godVis["편재"] || 0) + "</span><span class='tag'>" + c.strength + "</span></div>" +
        "<p>" + day.money + "</p><p>" +
        (wea >= 3 ? "재성이 여럿이라 <strong>돈을 버는 길이 여러 개</strong>예요. 여러 개를 동시에 굴리면 잘 돌아가지만, 하나라도 관리가 비면 그쪽에서 새요." :
          wea === 0 ? "재성이 겉으로 드러나지 않아요. 대신 <strong>내가 좋아하는 일을 오래 하면 돈이 따라오는</strong> 구조예요. 돈을 목표로 삼는 순간 흥이 꺾여요." :
            "재성이 한두 개로 알맞아요. 크게 흔들리지 않는 대신, <strong>한 번 잡은 습관이 오래 남는</strong> 사주예요.") + "</p>"
    });

    blocks.push({
      h: "돈이 새는 지점",
      html: "<p>" + leakPoint(c) + "</p>"
    });

    blocks.push({
      h: "돈이 모이는 방식",
      html: "<p>" + (c.strength === "신강"
        ? "기운이 넘치는 사주라 <strong>쓰면서 버는</strong> 쪽이 맞아요. 아끼기만 하면 흐름이 막혀요. 대신 큰돈이 들어오면 30%는 자동이체로 먼저 빼두세요."
        : "기운이 얇은 사주라 <strong>모으면서 버는</strong> 쪽이 맞아요. 작게 여러 번 들어오는 구조를 만들면 안정돼요.") +
        " 그리고 " + wealthHabit(c) + "</p>"
    });

    blocks.push({
      h: "2027년 재물 달력",
      html: "<p>" + seun2027Wealth(c) + "</p>"
    });
    return blocks;
  }

  function leakPoint(c) {
    if ((c.godCount["겁재"] || 0) >= 1) return "가장 큰 구멍은 <strong>사람</strong>이에요. 좋아하는 사람에게 쓰는 돈, 같이 하자는 말에 들어가는 돈. 이건 성격이라 없앨 수 없으니 ‘한 달 인심 예산’을 정해두면 새는 양이 눈에 보여요.";
    if ((c.godCount["상관"] || 0) >= 1) return "구멍은 <strong>기분</strong>이에요. 기분이 좋으면 쓰고, 나쁘면 더 써요. 결제 전에 장바구니에 하루만 두는 규칙이 실제로 효과가 있어요.";
    if ((c.godCount["편인"] || 0) >= 1) return "구멍은 <strong>갑자기 꽂히는 것</strong>이에요. 어느 날 갑자기 장비를 사고, 어느 날 갑자기 수업을 끊어요. 시작할 때 ‘3개월만’ 기간을 정해두세요.";
    if (c.missing.indexOf("금") >= 0) return "구멍은 <strong>정리하지 않는 습관</strong>이에요. 안 쓰는 구독, 안 보는 멤버십이 조용히 빠져나가요. 결제 내역을 한 달만 훑어보세요.";
    return "구멍은 <strong>큰 결정</strong>이에요. 작은 돈은 잘 챙기는데 큰돈 앞에서 판단이 흐려져요. 50만 원이 넘는 결제는 하루 뒤에 하세요.";
  }

  function seun2027Wealth(c) {
    var z = tenGod(c.dayGan, "己");
    if (z === "정재" || z === "편재") return "2027년은 <strong>재물의 해</strong>라 5~8월에 들어오는 길이 가장 넓어요. 대신 같은 달에 나가는 돈도 커져요. 벌 때 모으는 비율을 미리 정해두면 이 해가 남는 해가 돼요.";
    if (z === "정관" || z === "편관") return "2027년은 재물이 <strong>책임을 통해</strong> 들어와요. 일이 늘고 자리가 올라가면서 수입이 따라오는 구조예요. 3~4월과 9~10월이 그런 달이에요.";
    if (z === "식신" || z === "상관") return "2027년은 <strong>재주가 돈이 되는</strong> 해예요. 만든 것, 가르친 것, 보여준 것이 수입이 되는 달이 6~8월에 몰려요.";
    if (z === "정인" || z === "편인") return "2027년은 <strong>쌓아두는 해</strong>예요. 크게 벌기보다 새는 걸 막는 쪽이 성과예요. 2월과 11월에 정기결제를 한 번 정리해 보세요.";
    return "2027년은 <strong>내 힘으로 버는 해</strong>예요. 혼자 시작한 일이 5~7월에 첫 결실을 봐요. 대신 동업·공동지출은 경계를 정확히 하세요.";
  }

  function healthPanel(c) {
    var day = DAY[c.dayGan];
    var blocks = [];
    blocks.push({
      h: "타고난 몸의 결",
      html: "<div class='tag-row'><span class='tag'>" + EL[c.myEl].ko + "(" + EL[c.myEl].han + ") 일간</span><span class='tag'>" + c.season + " 출생</span><span class='tag gold'>" + c.strength + "</span></div>" +
        "<p>" + day.body + "</p><p>" + seasonCare(c.season) + "</p>"
    });

    blocks.push({
      h: "먼저 피곤해지는 곳",
      html: "<p>" + (c.missing.length
        ? "비어 있는 기운이 <strong>" + c.missing.map(function (x) { return EL[x].ko; }).join("·") + "</strong>이에요. 그 기운의 장기 — " + c.missing.map(function (x) { return EL[x].organ; }).join(", ") + " 쪽이 피로를 먼저 받아요. 병이 아니라 <strong>신호</strong>예요. 그쪽이 불편하면 몸이 ‘쉬어라’고 말하는 거예요."
        : "다섯 기운이 다 있어 큰 구멍은 없어요. 대신 <strong>" + EL[c.strongest].ko + "</strong> 기운이 세서 " + EL[c.strongest].organ + " 쪽이 과열되기 쉬워요.") + "</p>" +
        "<p>" + EL[c.strongest].ko + " 기운이 " + EL[c.strongest].mood + " 쪽으로 넘쳐요. 그래서 스트레스를 받으면 <strong>" + EL[c.strongest].organ + "</strong>이 먼저 반응해요. 이걸 알아두면 몸이 보내는 신호를 훨씬 빨리 읽을 수 있어요.</p>"
    });

    blocks.push({
      h: "이 사주에게 맞는 관리 셋",
      html: "<ul><li><strong>잠</strong> — " + sleepTip(c) + "</li><li><strong>먹</strong> — " + foodTip(c) + "</li><li><strong>몸</strong> — " + moveTip(c) + "</li></ul>" +
        "<p class='quote'>컨디션이 흔들리는 달은 대개 " + weakMonths(c) + "예요. 그 달은 일정을 조금 비워두세요.</p>"
    });
    return blocks;
  }

  function weakMonths(c) {
    var m = c.inp.m ? parseInt(c.inp.m, 10) : 6;
    var list = [];
    [m, (m + 6 - 1) % 12 + 1].forEach(function (x) { if (list.indexOf(x) < 0) list.push(x); });
    return list.map(function (x) { return x + "월"; }).join(", ");
  }

  /* ── 2027 월별 ───────────────────────────────────────── */
  function months2027(c) {
    var rows = [];
    for (var m = 1; m <= 12; m++) {
      var s = Solar.fromYmdHms(2027, m, 15, 12, 0, 0);
      var l = s.getLunar();
      var gz = l.getMonthInGanZhiExact();
      var g = gz.charAt(0), z = gz.charAt(1);
      var gSS = tenGod(c.dayGan, g), zSS = tenGod(c.dayGan, z);
      rows.push({
        m: m, gz: gz,
        g: STEM[g].ko, z: BRANCH[z].ko,
        ss: gSS,
        line: monthLine(gSS, zSS, c)
      });
    }
    return rows;
  }

  function monthLine(g, z, c) {
    var base = FLOW[g] || "";
    if (z === "정관" || z === "편관") base += " 아래로 책임의 기운이 깔려 일이 몰려요.";
    else if (z === "정재" || z === "편재") base += " 아래로 돈의 기운이 깔려 지출이 커져요.";
    else if (z === "식신" || z === "상관") base += " 아래로 표현의 기운이 깔려 말이 잘 통해요.";
    else if (z === "정인" || z === "편인") base += " 아래로 배움의 기운이 깔려 정리에 좋아요.";
    else base += " 아래로 경쟁의 기운이 깔려 사람 사이가 분주해요.";
    return base;
  }

  function year2027Panel(c) {
    var rows = months2027(c);
    var g = tenGod(c.dayGan, "丁");
    var list = "<div class='m-list'>" + rows.map(function (r) {
      return "<div class='m-item'><div class='m-head'><span class='m-month'>" + r.m + "월</span>" +
        "<span class='m-gz'>" + r.gz + "</span><span class='m-ss'>" + r.ss + "</span></div>" +
        "<p>" + r.line + "</p></div>";
    }).join("") + "</div>";
    return [
      { h: "2027년은 어떤 해인가", html: "<div class='tag-row'><span class='tag gold'>정미(丁未)년</span><span class='tag'>양(羊)의 해</span><span class='tag purple'>" + g + "</span></div><p>" + seun2027(c) + "</p><p class='quote'>" + nextYearAction(c) + "</p>" },
      { h: "달마다의 흐름", html: "<p class='hint'>절기(節氣) 기준으로 나눈 달이에요. 양력 달과 며칠 차이가 나요.</p>" + list },
      { h: "주의할 달, 기회의 달", html: "<p><strong>주의</strong> — " + cautionMonths(rows) + "</p><p><strong>기회</strong> — " + goodMonths(rows) + "</p>" }
    ];
  }

  function cautionMonths(rows) {
    var bad = rows.filter(function (r) { return r.ss === "편관" || r.ss === "겁재"; });
    if (!bad.length) return "특별히 무거운 달은 없어요. 대신 몸이 피곤한 달은 그냥 쉬세요.";
    return bad.map(function (r) { return r.m + "월(" + r.ss + ")"; }).join(", ") + " — 압박과 경쟁이 세지는 달이에요. 큰 결정은 한 박자 늦게.";
  }
  function goodMonths(rows) {
    var good = rows.filter(function (r) { return r.ss === "정재" || r.ss === "정인" || r.ss === "식신"; });
    if (!good.length) return "흐름이 고르게 깔려 있어요. 꾸준함이 제일 큰 기회예요.";
    return good.map(function (r) { return r.m + "월(" + r.ss + ")"; }).join(", ") + " — 돈과 배움, 표현이 함께 열리는 달이에요.";
  }

  /* ======================================================================
     7. 궁합
     ====================================================================== */
  var YUKHAP = { "자축": 1, "축자": 1, "인해": 1, "해인": 1, "묘술": 1, "술묘": 1, "진유": 1, "유진": 1, "사신": 1, "신사": 1, "오미": 1, "미오": 1 };
  var CHUNG = { "자오": 1, "오자": 1, "축미": 1, "미축": 1, "인신": 1, "신인": 1, "묘유": 1, "유묘": 1, "진술": 1, "술진": 1, "사해": 1, "해사": 1 };
  var SAMHAP = [["신", "자", "진"], ["해", "묘", "미"], ["인", "오", "술"], ["사", "유", "축"]];

  function compatScore(a, b) {
    var score = 50 + (10 - Math.abs(a.ratio - b.ratio) * 20);
    var rel = "";
    if (a.myEl === b.myEl) { score += 8; rel = "같은 결"; }
    else if (SAENG[a.myEl] === b.myEl || SAENG[b.myEl] === a.myEl) { score += 12; rel = "서로 낳아주는 사이"; }
    else if (GEUK[a.myEl] === b.myEl || GEUK[b.myEl] === a.myEl) { score += 2; rel = "서로 눌러주는 사이"; }
    var pair = a.dayZhi + b.dayZhi;
    if (YUKHAP[pair]) { score += 10; }
    if (CHUNG[pair]) { score -= 8; }
    var sam = 0;
    SAMHAP.forEach(function (t) {
      var hasA = t.indexOf(a.dayZhi) >= 0, hasB = t.indexOf(b.dayZhi) >= 0;
      if (hasA && hasB) sam = 1;
    });
    if (sam) score += 6;
    return { score: clamp(Math.round(score), 28, 97), rel: rel, pair: pair, yukhap: !!YUKHAP[pair], chung: !!CHUNG[pair], sam: !!sam };
  }

  function compatPanel(me, other) {
    var r = compatScore(me, other);
    var blocks = [];
    var meName = me.inp.name ? esc(me.inp.name) : "나";
    var otName = other.inp.name ? esc(other.inp.name) : "상대";
    blocks.push({
      h: "두 사람의 여덟 글자",
      html: "<div class='score-ring'><div class='score-num'>" + r.score + "<small>/100</small></div><div class='score-desc'>" +
        r.rel + "이고, 일지 " + BRANCH[me.dayZhi].ko + "(" + me.dayZhi + ")" + josa(BRANCH[me.dayZhi].ko, "과/와").slice(BRANCH[me.dayZhi].ko.length) + " " + BRANCH[other.dayZhi].ko + "(" + other.dayZhi + ")는 " + (r.yukhap ? "합을 이뤄요." : r.chung ? "서로 부딪혀요." : "특별히 얽히지는 않아요.") +
        "</div></div><p>" + josa(meName, "은/는") + " <strong>" + STEM[me.dayGan].ko + "(" + me.dayGan + ")</strong> — " + STEM[me.dayGan].nick + ", " + josa(otName, "은/는") + " <strong>" + STEM[other.dayGan].ko + "(" + other.dayGan + ")</strong> — " + STEM[other.dayGan].nick + "이에요.</p>"
    });
    blocks.push({
      h: "기운의 관계",
      html: "<p>" + relText(me, other, meName, otName) + "</p>"
    });
    blocks.push({
      h: "두 사람 한눈에",
      html: miniCompare(me, other, meName, otName)
    });
    blocks.push({
      h: "잘 맞는 점",
      html: "<ul>" + goodPoints(me, other, meName, otName).map(function (s) { return "<li>" + s + "</li>"; }).join("") + "</ul>"
    });
    blocks.push({
      h: "부딪히는 점과 넘는 법",
      html: "<p>" + frictionText(me, other, meName, otName) + "</p>"
    });
    blocks.push({
      h: "이 관계를 오래 가게 하는 셋",
      html: "<ul>" + keepThree(me, other, r).map(function (s) { return "<li>" + s + "</li>"; }).join("") + "</ul>" +
        "<p class='quote'>" + verdict(r) + "</p>"
    });
    return blocks;
  }

  function miniCompare(a, b, an, bn) {
    function line(c, n) {
      return "<p style='margin-bottom:6px'><strong>" + n + "</strong> — " + STEM[c.dayGan].ko + "(" + c.dayGan + ") 일간 · " +
        BRANCH[c.dayZhi].ko + "(" + c.dayZhi + ") 일지 · " + c.strength +
        " · 가장 센 기운 " + EL[c.strongest].ko + (c.missing.length ? " · 빈 기운 " + c.missing.map(function (x) { return EL[x].ko; }).join("·") : "") + "</p>";
    }
    return line(a, an) + line(b, bn) +
      "<p>" + (a.missing.length && b.missing.length
        ? "서로에게 없는 기운이 달라서, 한 사람이 다른 사람에게 ‘없던 것’을 채워주는 관계예요."
        : "두 사람이 가진 기운이 겹치는 편이라, 편한 대신 자극은 적어요. 함께 새로운 걸 시작하면 그 빈자리가 채워져요.") + "</p>";
  }

  function keepThree(a, b, r) {
    var out = [];
    out.push(r.chung
      ? "싸울 때 <strong>한 시간 안에</strong> 말로 풀기. 밤에 넘기면 다음 날 더 커져요."
      : "고맙다고 <strong>말로</strong> 하기. 이 관계는 말하지 않으면 모르는 쪽이 있어요.");
    out.push(a.strength !== b.strength
      ? "기운이 센 쪽이 <strong>한 박자 기다리기</strong>. 그 한 박자가 상대에게는 하루예요."
      : "비슷한 사람끼리라 <strong>각자의 자리</strong>를 꼭 남겨두기. 붙어 있는 시간과 떨어져 있는 시간의 비율이 중요해요.");
    out.push(r.sam
      ? "같이 하면 잘 되는 일이 있어요. <strong>공동의 목표</strong> 하나를 만들어 보세요."
      : "<strong>같이 하는 작은 일</strong> 하나 — 산책, 요리, 같은 드라마 — 를 만들어 두세요. 그게 관계의 바닥이 돼요.");
    return out;
  }

  function verdict(r) {
    if (r.score >= 80) return "타고난 결이 잘 맞는 편이에요. 다만 잘 맞는다고 안 해도 되는 건 아니에요. 이 관계는 ‘노력 안 해도 되는 사이’가 아니라 ‘노력하면 아주 멀리 가는 사이’예요.";
    if (r.score >= 65) return "무난하게 오래 갈 수 있는 관계예요. 세게 끌리는 쪽은 아니지만, 시간이 지날수록 편해지는 쪽이에요.";
    if (r.score >= 50) return "맞는 부분과 부딪히는 부분이 반반이에요. 서로 다른 걸 인정하면 자극이 되고, 같아지려 하면 힘들어져요.";
    return "결이 꽤 다른 두 사람이에요. 그런데 이런 관계가 오히려 서로에게 없는 걸 채워주기도 해요. 같아지려는 시도만 멈추면 돼요.";
  }

  function relText(a, b, an, bn) {
    if (a.myEl === b.myEl) return "두 사람 모두 " + EL[a.myEl].ko + "(" + EL[a.myEl].han + ") 기운이 바탕이에요. 비슷한 결이라 설명이 필요 없을 만큼 편한데, 대신 같은 곳에서 같이 막혀요. 한 사람이 다른 방향을 봐줘야 판이 커져요.";
    if (SAENG[a.myEl] === b.myEl) return an + "의 " + EL[a.myEl].ko + " 기운이 " + bn + "의 " + EL[b.myEl].ko + " 기운을 낳아줘요. 한쪽이 자연스럽게 다른 쪽을 키워주는 사이예요. 키워주는 쪽이 지치지 않게, 받는 쪽이 고맙다고 말해주는 게 오래 가는 비결이에요.";
    if (SAENG[b.myEl] === a.myEl) return bn + "의 " + EL[b.myEl].ko + " 기운이 " + an + "의 " + EL[a.myEl].ko + " 기운을 낳아줘요. " + josa(bn, "이/가") + " " + josa(an, "을/를") + " 편하게 해주는 사이예요. 다만 받는 쪽이 당연하게 느끼면 힘이 빠져요.";
    if (GEUK[a.myEl] === b.myEl) return an + "의 " + EL[a.myEl].ko + " 기운이 " + bn + "의 " + EL[b.myEl].ko + " 기운을 누르는 사이예요. 초반엔 끌림이 강한데, 시간이 지나면 한쪽이 자꾸 참게 돼요. 말로 풀지 않으면 조용히 쌓여요.";
    return bn + "의 " + EL[b.myEl].ko + " 기운이 " + josa(an, "을/를") + " 누르는 사이예요. " + josa(bn, "이/가") + " 기준을 쥐고 " + josa(an, "이/가") + " 맞추는 그림이 되기 쉬워요. 번갈아 기준을 잡으면 훨씬 편해져요.";
  }

  function goodPoints(a, b, an, bn) {
    var out = [];
    if (a.dayZhi === b.dayZhi) out.push("일지가 같아서 생활 리듬이 비슷해요. 같이 있으면 편한데, 지루함이 오면 새로운 걸 같이 해보세요.");
    else if (YUKHAP[a.dayZhi + b.dayZhi]) out.push("일지가 합(合)을 이뤄요. 함께 있을 때 마음이 편하고, 집에 있는 시간이 즐거운 사이예요.");
    else if (CHUNG[a.dayZhi + b.dayZhi]) out.push("일지가 부딪히지만, 그 부딪힘이 서로를 자극해서 지루할 틈이 없어요. 싸우고 화해하는 사이가 오히려 오래 가요.");
    else out.push("일지가 서로 다른 방향이라 각자의 자리가 있어요. 붙어 있지 않아도 신뢰가 쌓이는 사이예요.");
    if (a.myEl === b.myEl) out.push("말이 통하는 편이에요. 같은 상황에서 같은 걸 웃을 수 있어요.");
    else if (SAENG[a.myEl] === b.myEl || SAENG[b.myEl] === a.myEl) out.push("한쪽이 다른 쪽을 자연스럽게 채워줘요. 같이 있으면 기분이 풀리는 쪽이 있어요.");
    if (a.missing.length && b.missing.length) {
      var fillA = a.missing.filter(function (x) { return !b.missing.includes(x); });
      if (fillA.length) out.push("서로에게 없는 기운을 조금씩 나눠 가져요. 한 사람이 다른 사람의 빈자리를 채워주는 관계예요.");
    }
    return out;
  }

  function frictionText(a, b, an, bn) {
    if (CHUNG[a.dayZhi + b.dayZhi]) return "일지가 부딪히는 자리(충)예요. 화가 날 때 말이 세지고, 끝까지 붙잡는 쪽과 도망가는 쪽으로 갈라져요. 싸움의 규칙 하나만 정해두세요 — ‘잠들기 전에 끝내지 않기’. 그거 하나로 오래 갑니다.";
    if (GEUK[a.myEl] === b.myEl || GEUK[b.myEl] === a.myEl) return "누르는 기운이 있어서, 한쪽이 자꾸 ‘내가 맞다’고 느낄 자리가 생겨요. 서로의 방식이 다르다는 걸 인정하면 이 관계의 가장 큰 무기가 돼요.";
    if (a.strength !== b.strength) return "한쪽은 밀어붙이고 한쪽은 물러서는 편이에요. 세게 미는 쪽이 조금만 기다리고, 물러서는 쪽이 한 번만 말해주면 균형이 잡혀요.";
    return "특별히 부딪히는 자리는 없어요. 대신 서로 편해서 안 하는 말이 쌓이면 조용히 멀어져요. 한 달에 한 번은 ‘요즘 어떤지’ 물어봐 주세요.";
  }

  /* ======================================================================
     8. 꿈해몽
     ====================================================================== */
  function dreamResult(sel, free, c) {
    var place = DREAM.place.filter(function (x) { return x.k === sel.place; })[0];
    var who = DREAM.who.filter(function (x) { return x.k === sel.who; })[0];
    var act = DREAM.act.filter(function (x) { return x.k === sel.act; })[0];
    var end = DREAM.end.filter(function (x) { return x.k === sel.end; })[0];
    var feel = DREAM.feel.filter(function (x) { return x.k === sel.feel; })[0];
    var syms = matchSymbols(free);

    var summary = dreamSummary(place, who, act, end, feel);
    var storyHtml = "<div class='tag-row'>" +
      [place, who, act, end, feel].filter(Boolean).map(function (x) { return "<span class='tag purple'>" + x.label + "</span>"; }).join("") +
      syms.map(function (s) { return "<span class='tag gold'>" + s.label + "</span>"; }).join("") +
      "</div><p>";
    if (end) storyHtml += "꿈은 <strong>" + (end.say || end.label) + "</strong>. ";
    if (feel) storyHtml += "깨고 나서 남은 감정은 <strong>" + feel.label + "</strong>이었어요. ";
    if (syms.length) storyHtml += "거기에 " + syms.map(function (s) { return "<strong>" + s.label + "</strong>"; }).join("·") + "도 함께 나왔고요. ";
    storyHtml += "한 장면으로 다시 그려보면 — " + (place ? place.label + "에서 " : "어딘가에서 ") + (who ? josa(who.label, "을/를") + " 만나 " : "") + (act ? act.label.replace(/다$/, "") + "어요" : "서성였어요") + ".</p>";

    var detail = "";
    [place, who, act].forEach(function (x) { if (x) detail += "<p><strong>" + x.label + "</strong> — " + x.deep + "</p>"; });
    syms.forEach(function (s) { detail += "<p><strong>" + s.label + "</strong> — " + s.deep + "</p>"; });
    if (end) detail += "<p><strong>" + end.label + "</strong> — " + end.deep + "</p>";
    if (feel) detail += "<p><strong>깨고 난 감정, " + feel.label + "</strong> — " + feel.deep + "</p>";

    var link = dreamSajuLink(c, syms, place, feel);

    var todo = [];
    if (act && act.k === "찾아다녔다") todo.push("잃어버린 것 같은 게 뭔지 노트에 세 개만 적어보기. 답이 아니라 목록이 먼저예요.");
    if (act && act.k === "쫓겼다") todo.push("미뤄둔 일 하나를 이번 주에 끝내기. 그것만 치워도 쫓기는 꿈은 줄어요.");
    if (act && act.k === "울었다") todo.push("혼자 울 수 있는 시간을 30분 만들어 두기. 밖에서 우는 것보다 안전해요.");
    if (end && end.k === "중간에 깼다") todo.push("결정해야 할 일을 종이에 두 줄로 적고, 3일 뒤에 다시 보기.");
    if (feel && feel.k === "혼란") todo.push("서로 반대되는 두 마음을 각각 한 줄로 적기. 둘 다 맞을 수 있어요.");
    if (feel && feel.k === "부담") todo.push("지금 지고 있는 일 중 하나를 이번 주에 내려놓기. 거절 한 번이면 돼요.");
    if (feel && feel.k === "그리움") todo.push("생각난 사람에게 짧은 안부 하나 보내기. 길게 쓰지 말고 한 줄.");
    if (syms.some(function (s) { return s.label === "수달"; })) todo.push("이번 주에 딱 한 시간, 아무 목적 없는 놀이를 예약하기. 수달이 보낸 숙제예요.");
    if (syms.some(function (s) { return s.label === "이빨"; })) todo.push("하고 싶었는데 못 한 말 한 문장을 연습해 보기. 거울 앞에서요.");
    if (syms.some(function (s) { return s.label === "돈"; })) todo.push("이번 주 카드 내역 한 번 훑기. 돈 꿈은 대개 ‘내 몫’의 문제예요.");
    if (todo.length < 3) todo.push("잠들기 전 5분, 오늘 기분이 제일 좋았던 순간 하나 떠올리기.");
    if (todo.length < 3) todo.push("꿈 이야기를 누군가에게 말해보기. 말하는 순간 해석이 절반 끝나요.");

    var question = dreamQuestion(feel, act, syms);

    return {
      summary: summary,
      story: storyHtml,
      detail: detail,
      link: link,
      todo: todo.slice(0, 3),
      question: question,
      syms: syms
    };
  }

  function matchSymbols(text) {
    if (!text) return [];
    var t = String(text);
    var out = [];
    SYMBOL.forEach(function (s) {
      for (var i = 0; i < s.keys.length; i++) {
        if (t.indexOf(s.keys[i]) >= 0) { out.push(s); return; }
      }
    });
    return out.slice(0, 3);
  }

  function dreamSummary(place, who, act, end, feel) {
    var punch = "";
    if (act && act.k === "찾아다녔다") punch = "지금 당신은 답보다 <strong>방향</strong>을 먼저 찾고 있어요.";
    else if (act && act.k === "쫓겼다") punch = "미뤄둔 하나가 당신을 쫓고 있어요. 괴물이 아니라 숙제예요.";
    else if (act && act.k === "날았다") punch = "잠깐 무게를 내려놓고 싶은 마음이에요.";
    else if (act && act.k === "떨어졌다") punch = "통제를 놓칠까 봐 두려운 마음이 먼저 온 거예요.";
    else if (act && act.k === "숨었다") punch = "잠깐 숨고 싶은 마음, 그 자체가 신호예요.";
    else if (act && act.k === "싸웠다") punch = "꿈에서 싸운 건, 말하지 못한 게 있다는 뜻이에요.";
    else if (act && act.k === "울었다") punch = "마음의 배수구가 열린 거예요. 나쁜 꿈이 아니에요.";
    else if (act && act.k === "잃어버렸다") punch = "이미 떨어져 나간 것에 대한 마음이에요.";
    else if (feel) punch = feel.tag + " — " + feel.label + "이 남았다는 게 이 꿈의 핵심이에요.";
    var head = (place ? place.tag : "어딘가") + "에서 ";
    if (who && act) head += josa(who.label, "을/를") + " " + act.adj;
    else if (who) head += josa(who.label, "을/를") + " 만나던";
    else if (act) head += act.adj;
    else head += "서성대던";
    return head + " 꿈. " + punch;
  }

  function dreamSajuLink(c, syms, place, feel) {
    if (!c) return "<p>사주를 아직 안 봤다면, 꿈은 아직 내 것으로 온전히 읽히지 않아요. 위에서 생년월일시를 먼저 넣어보면 꿈과 사주를 이어서 읽어드릴게요.</p>";
    var out = "<p>";
    var linkEl = null;
    if (syms.length) {
      syms.forEach(function (s) {
        if (s.label === "물" && c.myEl === "수") linkEl = "물";
        if (s.label === "수달" && c.missing.indexOf("수") >= 0) linkEl = "수달";
        if (s.label === "불" && c.missing.indexOf("화") >= 0) linkEl = "불";
        if (s.label === "돈" && (c.godCount["편재"] || 0) > 0) linkEl = "돈";
      });
    }
    if (linkEl === "수달") out += "당신의 여덟 글자에는 <strong>수(水)</strong> 기운이 비어 있어요. 그래서 물에서 노는 수달이 꿈에 나온 거예요. 비어 있는 기운은 꿈에서 동물로 와서 ‘이게 필요하다’고 알려줘요.";
    else if (linkEl === "물") out += "당신은 <strong>수(水)</strong>가 바탕인 사주예요. 물은 당신의 원래 결이라, 감정이 넘칠 때 꿈에서 물이 먼저 나와요.";
    else if (linkEl === "불") out += "당신의 여덟 글자에는 <strong>화(火)</strong>가 비어 있어요. 그래서 불이 꿈에 나왔다면, 요즘 열정이나 표현이 목마르다는 신호예요.";
    else if (linkEl === "돈") out += "당신에게는 <strong>재성(財星)</strong>이 있어서 돈이 꿈에 자주 나와요. 돈 꿈은 내 몫을 챙겼는지 묻는 신호예요.";
    else {
      if (feel && feel.k === "혼란") out += "당신은 <strong>" + c.strength + "</strong>한 사주라 " + (c.strength === "신강" ? "기운이 안으로 쌓이면 답답해져요. 꿈에서 혼란스러운 건 그 기운이 밖으로 나갈 길을 찾는 중이라는 뜻이에요." : "기운이 얇아서 생각이 많아지면 마음이 흔들려요. 꿈의 혼란은 쉬라는 신호에 가까워요.");
      else if (feel && feel.k === "부담") out += "당신은 <strong>" + GROUP[c.topGroup].name + "</strong>이 강한 사주예요. " + GROUP[c.topGroup].line + "이 강점인데, 그게 과해지면 짐이 돼요. 꿈의 부담은 그 짐을 내려놓으라는 신호예요.";
      else out += "당신의 일간은 <strong>" + c.dayGan + "(" + DAY[c.dayGan].title + ")</strong>이에요. " + DAY[c.dayGan].line + " 이 결이 꿈에서 " + (place ? place.label : "장소") + "로 나타났어요.";
    }
    out += "</p><p>" + (c.missing.length ? "이번 주는 비어 있는 <strong>" + c.missing.map(function (x) { return EL[x].ko; }).join("·") + "</strong> 기운을 채워주세요 — " + c.missing.map(function (x) { return EL[x].verb; }).join(", ") + " 쪽으로 아주 작게." : "다섯 기운이 다 있어서, 이번 주는 <strong>" + EL[c.strongest].ko + "</strong> 기운을 조금 덜어내는 쪽이 좋아요.") + "</p>";
    return out;
  }

  function dreamQuestion(feel, act, syms) {
    if (syms.some(function (s) { return s.label === "수달"; })) return "마지막으로 놀았던 날이 언제였나요? 그날 이후로 무엇이 달라졌나요?";
    if (feel && feel.k === "혼란") return "지금 마음속에서 서로 싸우는 두 목소리는 각각 무슨 말을 하고 있나요?";
    if (feel && feel.k === "그리움") return "그 사람에게 지금 전하고 싶은 한 문장은 무엇인가요?";
    if (feel && feel.k === "부담") return "지금 지고 있는 것 중, 내려놓아도 아무도 다치지 않는 것은 무엇인가요?";
    if (act && act.k === "찾아다녔다") return "무엇을 찾고 있었나요? 그걸 찾으면 무엇이 달라질까요?";
    return "이 꿈이 당신에게 말을 건다면, 첫 문장은 무엇일까요?";
  }

  /* ======================================================================
     9. 채팅
     ====================================================================== */
  function chatAnswer(text, c) {
    var t = String(text);
    function has() { for (var i = 0; i < arguments.length; i++) if (t.indexOf(arguments[i]) >= 0) return true; return false; }

    if (has("안녕", "하이", "hello", "반가")) return { say: "어서 와라냥. 나는 여덟 글자를 읽는 고양이 도사야. 생년월일시를 넣어주면 네 결부터 읽어볼게.", jump: null };

    if (has("꿈", "해몽", "잠", "악몽")) return { say: "꿈은 마음이 보낸 편지라냥. 🌙 꿈해몽 문을 열면 다섯 가지만 골라도 바로 풀어줄게. 물가·동물·찾아다녔다처럼 골라봐.", jump: { label: "🌙 꿈해몽 열기", to: "dream" } };

    if (!c) {
      return { say: "아직 네 여덟 글자를 못 봤어. 태어난 날과 시각을 알려주면 그때부터 제대로 읽어줄 수 있어. 위에 있는 입력창에 넣어줘 — 시각을 모르면 ‘모름’을 눌러도 돼.", jump: { label: "생년월일시 넣기", to: "form" } };
    }

    if (has("연애", "사랑", "결혼", "인연", "남자", "여자", "애인", "썸")) {
      var sc = c.inp.gender === "m" ? (c.godVis["정재"] || 0) + (c.godVis["편재"] || 0) : (c.godVis["정관"] || 0) + (c.godVis["편관"] || 0);
      return { say: DAY[c.dayGan].love + " 배우자 자리는 " + BRANCH[c.dayZhi].ko + "(" + c.dayZhi + ")라 " + DAY_BRANCH[c.dayZhi].feel + "에게 마음이 열려. 인연의 기운은 " + sc + "개쯤 보여.", jump: { label: "💗 연애운 더 보기", to: "love" } };
    }
    if (has("돈", "재물", "재산", "월급", "투자", "빚")) {
      return { say: DAY[c.dayGan].money + " 정재 " + (c.godVis["정재"] || 0) + "개, 편재 " + (c.godVis["편재"] || 0) + "개라냥. 새는 지점은 따로 있어.", jump: { label: "💰 재물운 더 보기", to: "wealth" } };
    }
    if (has("건강", "몸", "아프", "병", "잠", "피로")) {
      return { say: DAY[c.dayGan].body + (c.missing.length ? " 게다가 " + c.missing.map(function (x) { return EL[x].ko; }).join("·") + " 기운이 비어 있어서 " + c.missing.map(function (x) { return EL[x].organ; }).join(", ") + " 쪽이 먼저 신호를 보내." : ""), jump: { label: "🩺 건강운 더 보기", to: "health" } };
    }
    if (has("2027", "내년", "올해", "운세", "세운", "대운", "흐름")) {
      return { say: "2027년은 정미(丁未)년, 양의 해야. 너의 일간 " + STEM[c.dayGan].ko + "(" + c.dayGan + ") 기준으로는 " + tenGod(c.dayGan, "丁") + " 자리라냥. " + (c.curYun ? "지금은 " + c.curYun.startAge + "~" + c.curYun.endAge + "세 " + c.curYun.ganzhi + " 대운 안에 있고." : ""), jump: { label: "📅 2027 운세 보기", to: "year2027" } };
    }
    if (has("궁합", "잘맞", "맞는지", "상대", "둘이")) {
      return { say: "궁합은 두 사람의 여덟 글자를 맞춰보는 거라냥. 상대 생년월일만 넣으면 기운의 관계와 부딪히는 자리까지 짚어줄게.", jump: { label: "💞 궁합 보기", to: "compat" } };
    }
    if (has("성격", "기질", "나는", "사주", "팔자", "요약")) {
      return { say: "너는 " + STEM[c.dayGan].ko + "(" + c.dayGan + ") 일간 — " + josa(DAY[c.dayGan].title, "이/야") + ". " + DAY[c.dayGan].line + " 여덟 글자 안에서 " + GROUP[c.topGroup].name + "이 제일 세고, " + c.strength + "한 편이야.", jump: { label: "📜 여섯 장 읽기", to: "chapters" } };
    }
    if (has("오늘", "한마디", "운", "기운")) {
      var d = dailyLine(c);
      return { say: d, jump: null };
    }
    if (has("고마", "감사", "땡큐")) return { say: "뭘. 너 잘되면 내가 좋지 냥.", jump: null };
    if (has("누구", "누구야", "정체")) return { say: "나는 이 사이트를 지키는 고양이 도사야. 여덟 글자 읽고, 꿈 풀고, 심심하면 말동무도 해줘.", jump: null };

    return { say: "흠… 그건 내가 바로 못 알아들었어. 이렇게 물어봐 주면 좋아 — 연애운, 재물운, 건강운, 2027 운세, 궁합, 꿈해몽. 아니면 궁금한 걸 한 줄로 적어줘도 돼.", jump: null };
  }

  function dailyLine(c) {
    var t = new Date();
    var gz = Solar.fromDate(t).getLunar().getDayInGanZhi();
    var g = gz.charAt(0);
    var ss = tenGod(c.dayGan, g);
    var map = {
      "비견": "오늘은 내 페이스로 가는 날. 남 눈치 보지 말고 하나만 밀어.",
      "겁재": "오늘은 비교가 많아지는 날. 남 것 세지 말고 내 것만 봐.",
      "식신": "오늘은 입이 잘 풀리는 날. 맛있는 거 먹고 좋은 말 해.",
      "상관": "오늘은 말이 세지는 날. 하고 싶은 말, 반 박자 늦춰서 해.",
      "편재": "오늘은 돈이 움직이는 날. 쓸 거면 계획대로, 안 쓸 거면 지갑 닫아.",
      "정재": "오늘은 꾸준함이 이기는 날. 미뤄둔 잔일 하나 끝내.",
      "편관": "오늘은 압박이 오는 날. 버티면 실력이 남아.",
      "정관": "오늘은 책임이 늘어나는 날. 약속 하나만 확실히 지켜.",
      "편인": "오늘은 혼자 있고 싶은 날. 30분만 아무것도 안 해도 돼.",
      "정인": "오늘은 배우기 좋은 날. 궁금했던 거 하나 검색해봐."
    };
    return "오늘 일진은 " + STEM[gz.charAt(0)].ko + BRANCH[gz.charAt(1)].ko + "(" + gz + "). 너한테는 " + ss + " 자리라냥. " + map[ss];
  }

  /* ======================================================================
     10. 화면
     ====================================================================== */
  var state = { gender: "f", calendar: "solar", noHour: false, chart: null, data: null, panel: null };

  function bootForm() {
    var ySel = $("#byear"), mSel = $("#bmonth"), dSel = $("#bday"), hSel = $("#bhour"), miSel = $("#bmin"), citySel = $("#bcity");
    var nowY = new Date().getFullYear();
    var opts = "";
    for (var y = nowY; y >= 1920; y--) opts += "<option value='" + y + "'>" + y + "년</option>";
    ySel.innerHTML = opts;
    ySel.value = 1983;
    mSel.innerHTML = Array.from({ length: 12 }, function (_, i) { return "<option value='" + (i + 1) + "'>" + (i + 1) + "월</option>"; }).join("");
    mSel.value = 6;
    hSel.innerHTML = Array.from({ length: 12 }, function (_, i) { var h = i + 1; return "<option value='" + h + "'>" + h + "시</option>"; }).join("");
    hSel.value = 10;
    miSel.innerHTML = Array.from({ length: 60 }, function (_, i) { return "<option value='" + i + "'>" + (i < 10 ? "0" : "") + i + "분</option>"; }).join("");
    miSel.value = 20;
    citySel.innerHTML = CITIES.map(function (c, i) { return "<option value='" + i + "'" + (c.def ? " selected" : "") + ">" + c.name + (c.en ? " · " + c.en : "") + "</option>"; }).join("");
    fillDays();

    mSel.addEventListener("change", fillDays);
    ySel.addEventListener("change", fillDays);

    $$(".seg-btn[data-gender]").forEach(function (b) {
      b.addEventListener("click", function () {
        state.gender = b.getAttribute("data-gender");
        $$(".seg-btn[data-gender]").forEach(function (x) { x.classList.toggle("on", x === b); x.setAttribute("aria-checked", x === b ? "true" : "false"); });
      });
    });
    $$(".seg-btn[data-cal]").forEach(function (b) {
      b.addEventListener("click", function () {
        state.calendar = b.getAttribute("data-cal");
        $$(".seg-btn[data-cal]").forEach(function (x) { x.classList.toggle("on", x === b); x.setAttribute("aria-checked", x === b ? "true" : "false"); });
        $("#leap-wrap").hidden = state.calendar !== "lunar";
        fillDays();
      });
    });
    $("#unknown-hour").addEventListener("click", function () {
      state.noHour = !state.noHour;
      this.classList.toggle("on", state.noHour);
      this.textContent = state.noHour ? "모름 ✓" : "모름";
      hSel.disabled = miSel.disabled = $("#bampm").disabled = state.noHour;
    });

    var saved = loadSaved();
    if (saved) {
      $("#saved-bar").hidden = false;
      $("#saved-text").textContent = (saved.name ? saved.name + "님 · " : "") + saved.year + "년 " + saved.month + "월 " + saved.day + "일 생 사주";
      $("#saved-open").addEventListener("click", function () {
        restoreInput(saved);
        $("#birth-form").dispatchEvent(new Event("submit", { cancelable: true }));
      });
    }

    $("#birth-form").addEventListener("submit", function (ev) {
      ev.preventDefault();
      var inp = readInput();
      if (!inp) return;
      try {
        var ch = buildChart(inp);
        state.chart = ch;
        state.data = chapters(ch);
        saveInput(inp);
        renderResult(ch);
        $("#saved-bar").hidden = true;
        closePanel();
        var card = $("#chart-card");
        window.scrollTo({ top: card.getBoundingClientRect().top + window.pageYOffset - 10, behavior: "smooth" });
        $("#dock-input").placeholder = "궁금한 거 물어봐 — 연애운, 재물운, 2027 운세…";
      } catch (e) {
        alert("생년월일을 다시 확인해 줘. 그 날짜는 달력에 없어.");
      }
    });
  }

  function fillDays() {
    var y = parseInt($("#byear").value, 10), m = parseInt($("#bmonth").value, 10);
    var leap = $("#bleap") && $("#bleap").checked;
    var dim;
    if (state.calendar === "lunar") {
      try {
        var l = Lunar.fromYmd(y, leap ? -m : m, 1);
        dim = l.getMonthDays ? l.getMonthDays() : 30;
      } catch (e) { dim = 30; }
    } else {
      dim = new Date(y, m, 0).getDate();
    }
    var dSel = $("#bday");
    var keep = parseInt(dSel.value, 10) || 1;
    dSel.innerHTML = Array.from({ length: dim }, function (_, i) { return "<option value='" + (i + 1) + "'>" + (i + 1) + "일</option>"; }).join("");
    dSel.value = Math.min(keep, dim);
  }

  function readInput() {
    var name = ($("#bname").value || "").trim();
    var y = parseInt($("#byear").value, 10), m = parseInt($("#bmonth").value, 10), d = parseInt($("#bday").value, 10);
    var h = parseInt($("#bhour").value, 10), mi = parseInt($("#bmin").value, 10);
    if ($("#bampm").value === "PM" && h < 12) h += 12;
    if ($("#bampm").value === "AM" && h === 12) h = 0;
    var city = CITIES[parseInt($("#bcity").value, 10)] || CITIES[0];
    return {
      name: name, y: y, m: m, d: d, h: h, mi: mi,
      gender: state.gender, calendar: state.calendar,
      leap: !!(document.getElementById("bleap") && $("#bleap").checked),
      city: city, trueSolar: $("#btrue").checked, noHour: state.noHour
    };
  }

  function restoreInput(s) {
    $("#bname").value = s.name || "";
    $("#byear").value = s.y; $("#bmonth").value = s.m; fillDays(); $("#bday").value = s.d;
    var hh = s.h, ampm = "AM";
    if (hh >= 12) { ampm = "PM"; if (hh > 12) hh -= 12; }
    if (hh === 0) hh = 12;
    $("#bampm").value = ampm; $("#bhour").value = hh; $("#bmin").value = s.mi;
    state.gender = s.gender;
    $$(".seg-btn[data-gender]").forEach(function (x) { var on = x.getAttribute("data-gender") === s.gender; x.classList.toggle("on", on); x.setAttribute("aria-checked", on); });
    state.calendar = s.calendar || "solar";
    $$(".seg-btn[data-cal]").forEach(function (x) { var on = x.getAttribute("data-cal") === state.calendar; x.classList.toggle("on", on); x.setAttribute("aria-checked", on); });
    $("#leap-wrap").hidden = state.calendar !== "lunar";
    $("#bleap").checked = !!s.leap;
    if (s.noHour) $("#unknown-hour").click();
    $("#bcity").value = s.cityIndex != null ? s.cityIndex : 0;
    $("#btrue").checked = s.trueSolar !== false;
  }

  function saveInput(inp) {
    try {
      localStorage.setItem("ko_saju_v1", JSON.stringify({
        name: inp.name, y: inp.y, m: inp.m, d: inp.d, h: inp.h, mi: inp.mi,
        gender: inp.gender, calendar: inp.calendar, leap: inp.leap,
        cityIndex: CITIES.indexOf(inp.city), trueSolar: inp.trueSolar, noHour: inp.noHour
      }));
    } catch (e) { }
  }
  function loadSaved() { try { return JSON.parse(localStorage.getItem("ko_saju_v1") || "null"); } catch (e) { return null; } }

  /* ── 결과 렌더 ─────────────────────────────────────── */
  function renderResult(c) {
    $("#result").hidden = false;

    // 표
    var head = "<div class='pg-head'></div>" + c.pillars.map(function (p) {
      return "<div class='pg-head" + (p.pos === "일" ? " is-day" : "") + "'>" + p.pos + "주" + (p.pos === "일" ? " · 나" : "") + "</div>";
    }).join("");
    function row(label, fn) {
      return "<div class='pg-label'>" + label + "</div>" + c.pillars.map(function (p) {
        return "<div class='pg-cell" + (p.pos === "일" ? " day" : "") + "'>" + fn(p) + "</div>";
      }).join("");
    }
    var html = head +
      row("십신", function (p) { return "<span class='pg-ss'>" + (p.pos === "일" ? "일간" : p.ssGan) + "</span>"; }) +
      row("천간", function (p) { return "<div class='pg-stack'><span class='pg-gan el-" + p.ganEl + "'>" + p.ganKo + "</span><span class='pg-han'>" + p.gan + " · " + EL[p.ganEl].ko + "</span></div>"; }) +
      row("지지", function (p) { return "<div class='pg-stack'><span class='pg-zhi el-" + p.zhiEl + "'>" + p.zhiKo + "</span><span class='pg-han'>" + p.zhi + " · " + BRANCH[p.zhi].animal + "</span></div>"; }) +
      row("지장간", function (p) { return "<span class='pg-hide'>" + (p.hide || []).map(function (h) { return STEM[h].ko; }).join(" ") + "</span>"; }) +
      row("십신(지)", function (p) { return "<span class='pg-ss'>" + (p.ssZhi || []).join("·") + "</span>"; }) +
      row("십이운성", function (p) { return "<span class='pg-nayin'>" + p.dishi + "</span>"; }) +
      row("납음", function (p) { return "<span class='pg-nayin'>" + p.nayin + "</span>"; });
    $("#pillar-grid").innerHTML = html;

    var meta = (c.inp.name ? esc(c.inp.name) + " · " : "") +
      c.solar.toYmd() + " " + (c.inp.noHour ? "시각 모름" : pad(c.corrH) + ":" + pad(c.corrM)) +
      " · " + c.inp.city.name + " · " + (c.inp.gender === "m" ? "남성" : "여성");
    $("#chart-title").textContent = c.pillars.length === 3 ? "당신의 여섯 글자" : "당신의 여덟 글자";
    $("#chart-meta").textContent = meta;

    var notes = [];
    notes.push("음력으로는 " + c.lunarDate.y + "년 " + c.lunarDate.m + "월 " + c.lunarDate.d + "일이에요.");
    if (!c.inp.noHour && c.offsetMin) notes.push("입력한 시각 " + pad(c.inp.h) + ":" + pad(c.inp.mi) + "에서 " + (c.offsetMin > 0 ? "+" : "") + c.offsetMin + "분 보정한 <b>" + pad(c.corrH) + ":" + pad(c.corrM) + "</b>으로 읽었어요(진태양시).");
    if (c.inp.noHour) notes.push("태어난 시각을 몰라 <b>세 기둥(여섯 글자)</b>로 읽었어요. 시주 하나가 빠지면 정밀함은 조금 떨어지지만, 결을 보는 데는 충분해요.");
    notes.push("일간(태어난 날의 하늘 글자)은 <b>" + STEM[c.dayGan].ko + "(" + c.dayGan + ") — " + DAY[c.dayGan].title + "</b>. 이 글자가 ‘나’예요.");
    $("#chart-note").innerHTML = notes.join("<br>");

    // 요약
    var sum = DAY[c.dayGan].line + " 여덟 글자 안에서는 " + GROUP[c.topGroup].name + "(" + GROUP[c.topGroup].han + ")이 가장 세고, " + c.strength + "한 편이에요.";
    if (c.missing.length) sum += " " + c.missing.map(function (x) { return EL[x].ko; }).join("·") + " 기운이 비어 있어요.";
    $("#sum-line").innerHTML = sum;

    // 오행
    var max = 1;
    Object.keys(c.vis).forEach(function (k) { if (c.vis[k] > max) max = c.vis[k]; });
    $("#elements").innerHTML = Object.keys(c.vis).map(function (k) {
      return "<div class='el-row'><span class='el-name el-" + k + "'>" + EL[k].ko + "(" + EL[k].han + ")</span>" +
        "<span class='el-track'><span class='el-fill' style='background:" + EL[k].color + ";box-shadow:0 0 12px " + EL[k].color + "55'></span></span>" +
        "<span class='el-count'>" + c.vis[k] + "개</span></div>";
    }).join("");

    var elNote = "겉으로 드러난 여덟 글자만 센 거예요. 가장 센 기운은 <b>" + EL[c.strongest].ko + "(" + EL[c.strongest].han + ")</b> — " + EL[c.strongest].mood + " 쪽으로 기울어 있어요.";
    if (c.missing.length) elNote += " 비어 있는 기운은 <b>" + c.missing.map(function (x) { return EL[x].ko; }).join("·") + "</b>이에요. 비었다고 나쁜 게 아니라, 그 기운을 <em>일부러 채워주면</em> 균형이 잡혀요.";
    $("#elements-note").innerHTML = elNote;

    // 여섯 장
    $("#chapters").innerHTML = state.data.map(function (ch, i) {
      return "<details class='chapter'" + (i === 0 ? " open" : "") + ">" +
        "<summary><span class='ch-num'>" + ch.n + "</span><span class='ch-titles'><h3>" + ch.title + "</h3><p>" + ch.sub + "</p></span><span class='ch-arrow'>▾</span></summary>" +
        "<div class='ch-body'>" + ch.body + "</div></details>";
    }).join("");

    // 도구
    var tools = [
      { k: "love", ico: "💗", name: "연애운", desc: "마음이 여는 방식과 인연의 때" },
      { k: "wealth", ico: "💰", name: "재물운", desc: "돈이 들어오고 새는 길" },
      { k: "health", ico: "🩺", name: "건강운", desc: "먼저 피곤해지는 곳" },
      { k: "year2027", ico: "📅", name: "2027 운세", desc: "달마다의 흐름" },
      { k: "compat", ico: "💞", name: "궁합", desc: "두 사람의 여덟 글자" },
      { k: "dream", ico: "🌙", name: "꿈해몽", desc: "다섯 가지만 골라도 풀려요" }
    ];
    $("#tool-grid").innerHTML = tools.map(function (t) {
      return "<button type='button' class='tool' data-open='" + t.k + "'><span class='tool-ico'>" + t.ico + "</span><span class='tool-name'>" + t.name + "</span><span class='tool-desc'>" + t.desc + "</span></button>";
    }).join("");
    $$("[data-open]").forEach(function (b) { b.addEventListener("click", function () { openPanel(b.getAttribute("data-open")); }); });

    // 용어 풀이
    var gloss = "";
    Object.keys(D.GLOSS).forEach(function (k) {
      gloss += "<dt>" + k + "</dt><dd>" + D.GLOSS[k] + "</dd>";
    });
    var gl = $("#gloss-list");
    if (gl) gl.innerHTML = gloss;

    // 오행 막대 애니메이션
    requestAnimationFrame(function () {
      $$("#elements .el-fill").forEach(function (f, i) {
        var k = Object.keys(c.vis)[i];
        f.style.width = Math.round(c.vis[k] / max * 100) + "%";
      });
    });
  }

  function pad(n) { return (n < 10 ? "0" : "") + n; }

  /* ── 패널 ─────────────────────────────────────────── */
  var PANEL_META = {
    love: { ico: "💗", title: "연애운", sub: "마음이 여는 방식, 그리고 인연의 때" },
    wealth: { ico: "💰", title: "재물운", sub: "돈이 들어오고 새는 길" },
    health: { ico: "🩺", title: "건강운", sub: "몸이 먼저 말하는 곳" },
    year2027: { ico: "📅", title: "2027년 운세", sub: "정미년, 달마다의 흐름" },
    compat: { ico: "💞", title: "궁합", sub: "두 사람의 여덟 글자를 맞춰봐요" },
    dream: { ico: "🌙", title: "꿈해몽", sub: "다섯 가지만 골라도 풀려요" }
  };

  function openPanel(key) {
    var c = state.chart;
    if (key !== "dream" && !c) { $("#input-box").scrollIntoView({ behavior: "smooth" }); catSay("먼저 생년월일시를 넣어줘. 그다음에 그 문이 열려.", { label: "생년월일시 넣기", to: "form" }); return; }
    closePanel();
    state.panel = key;
    $(".hero").hidden = true;
    $("#input-box").hidden = true;
    $("#result").hidden = true;
    var el = $("#panel-" + key);
    el.hidden = false;
    var m = PANEL_META[key];
    var head = "<div class='panel-top'><button type='button' class='back-btn' id='panel-back'>← 돌아가기</button><span class='panel-tag'>" + m.ico + " " + m.title + "</span></div>" +
      "<div class='panel-hero'><div class='ph-ico'>" + m.ico + "</div><h2>" + m.title + "</h2><p>" + m.sub + "</p></div>";

    var html = head;
    if (key === "love") html += blocksToHtml(lovePanel(c));
    else if (key === "wealth") html += blocksToHtml(wealthPanel(c));
    else if (key === "health") html += blocksToHtml(healthPanel(c));
    else if (key === "year2027") html += blocksToHtml(year2027Panel(c));
    else if (key === "compat") html += compatHtml();
    else if (key === "dream") html += dreamHtml();

    el.innerHTML = html;
    $("#panel-back").addEventListener("click", function () { closePanel(); $("#tools-card").scrollIntoView({ behavior: "smooth" }); });
    if (key === "compat") wireCompat();
    if (key === "dream") wireDream();
    el.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function closePanel() {
    $$(".panel").forEach(function (p) { p.hidden = true; p.innerHTML = ""; });
    var wasOpen = !!state.panel;
    state.panel = null;
    if (wasOpen) {
      $(".hero").hidden = false;
      $("#input-box").hidden = false;
      if (state.chart) $("#result").hidden = false;
    }
  }

  function blocksToHtml(blocks) {
    return blocks.map(function (b, i) {
      return "<div class='block'><h3><span class='n'>" + (i + 1) + "</span>" + b.h + "</h3>" + b.html + "</div>";
    }).join("");
  }

  /* ── 궁합 ─────────────────────────────────────────── */
  function compatHtml() {
    var me = state.chart;
    return "<div class='block'><h3><span class='n'>1</span>상대의 생년월일</h3>" +
      "<p class='hint'>" + (me.inp.name ? esc(me.inp.name) : "나") + "(" + me.solar.toYmd() + ")와 비교할 사람이에요.</p>" +
      "<div class='compat-form'>" +
      "<input type='text' id='c-name' placeholder='상대 이름 (안 써도 됨)' maxlength='20'>" +
      "<div class='row'><select id='c-y'></select><select id='c-m'></select><select id='c-d'></select></div>" +
      "<div class='row'><select id='c-gender'><option value='f'>여성</option><option value='m'>남성</option></select>" +
      "<select id='c-ampm'><option value='AM'>오전</option><option value='PM'>오후</option></select>" +
      "<select id='c-h'></select></div>" +
      "<button type='button' class='btn-main' id='c-go'><span>궁합 보기</span><span class='btn-cat'>🐾</span></button>" +
      "</div></div><div id='c-out'></div>";
  }

  function wireCompat() {
    var yS = $("#c-y"), mS = $("#c-m"), dS = $("#c-d"), hS = $("#c-h");
    var nowY = new Date().getFullYear();
    yS.innerHTML = Array.from({ length: 90 }, function (_, i) { return "<option value='" + (nowY - i) + "'>" + (nowY - i) + "년</option>"; }).join("");
    yS.value = 1985;
    mS.innerHTML = Array.from({ length: 12 }, function (_, i) { return "<option value='" + (i + 1) + "'>" + (i + 1) + "월</option>"; }).join("");
    mS.value = 5;
    dS.innerHTML = Array.from({ length: 31 }, function (_, i) { return "<option value='" + (i + 1) + "'>" + (i + 1) + "일</option>"; }).join("");
    hS.innerHTML = Array.from({ length: 12 }, function (_, i) { return "<option value='" + (i + 1) + "'>" + (i + 1) + "시</option>"; }).join("");
    mS.addEventListener("change", function () {
      var y = parseInt(yS.value, 10), m = parseInt(mS.value, 10);
      var dim = new Date(y, m, 0).getDate();
      var keep = parseInt(dS.value, 10) || 1;
      dS.innerHTML = Array.from({ length: dim }, function (_, i) { return "<option value='" + (i + 1) + "'>" + (i + 1) + "일</option>"; }).join("");
      dS.value = Math.min(keep, dim);
    });
    $("#c-go").addEventListener("click", function () {
      var h = parseInt(hS.value, 10);
      if ($("#c-ampm").value === "PM" && h < 12) h += 12;
      if ($("#c-ampm").value === "AM" && h === 12) h = 0;
      var inp = {
        name: ($("#c-name").value || "").trim(),
        y: parseInt(yS.value, 10), m: parseInt(mS.value, 10), d: parseInt(dS.value, 10),
        h: h, mi: 0, gender: $("#c-gender").value, calendar: "solar", leap: false,
        city: CITIES[0], trueSolar: true, noHour: false
      };
      var other;
      try { other = buildChart(inp); } catch (e) { alert("날짜를 다시 확인해 줘."); return; }
      var blocks = compatPanel(state.chart, other);
      $("#c-out").innerHTML = blocksToHtml(blocks);
      setTimeout(function () { $("#c-out").scrollIntoView({ behavior: "smooth", block: "start" }); }, 60);
    });
  }

  /* ── 꿈해몽 ───────────────────────────────────────── */
  var dreamSel = {};

  function chipGroup(step, title, sub, items, key) {
    return "<div class='dream-step' data-step='" + step + "' " + (step > 1 ? "hidden" : "") + ">" +
      "<div class='ds-head'><span class='ds-num'>" + step + "</span><span class='ds-title'>" + title + " <span>" + sub + "</span></span></div>" +
      "<div class='chips' data-key='" + key + "'>" + items.map(function (x) {
        return "<button type='button' class='chip' data-val='" + esc(x.k) + "'>" + x.label + "</button>";
      }).join("") + "</div></div>";
  }

  function dreamHtml() {
    dreamSel = {};
    return "<div class='block' id='dream-box'>" +
      "<p class='hint' style='margin-bottom:14px'>꿈에서 기억나는 것만 골라줘. 다섯 개를 다 고를 필요는 없어요. 하나씩 고르면 다음 질문이 열려요.</p>" +
      chipGroup(1, "어디였나요", "장소", DREAM.place, "place") +
      chipGroup(2, "누가 있었나요", "사람", DREAM.who, "who") +
      chipGroup(3, "무엇을 하고 있었나요", "행동", DREAM.act, "act") +
      chipGroup(4, "꿈은 어떻게 끝났나요", "결말", DREAM.end, "end") +
      chipGroup(5, "깨고 나서 기분은", "감정", DREAM.feel, "feel") +
      "<div class='dream-step' data-step='6' hidden><div class='ds-head'><span class='ds-num'>+</span><span class='ds-title'>더 기억나는 것 <span>선택</span></span></div>" +
      "<div class='dream-free'><input type='text' id='dream-free' placeholder='예: 수달, 뱀, 이빨, 돈, 조상, 아기' maxlength='60'></div>" +
      "<p class='hint' style='margin-top:7px'>동물·사물·사람 이름을 한두 개 적어보세요. 없으면 비워두세요.</p></div>" +
      "<button type='button' class='btn-main dream-go' id='dream-go'><span>꿈 풀기</span><span class='btn-cat'>🌙</span></button>" +
      "</div><div class='dream-out' id='dream-out'></div>";
  }

  function wireDream() {
    $$("#panel-dream .chips").forEach(function (row) {
      row.addEventListener("click", function (ev) {
        var b = ev.target.closest(".chip");
        if (!b) return;
        var key = row.getAttribute("data-key");
        $$(".chip", row).forEach(function (x) { x.classList.toggle("on", x === b); });
        dreamSel[key] = b.getAttribute("data-val");
        var step = parseInt(row.parentNode.getAttribute("data-step"), 10);
        var next = $("#panel-dream .dream-step[data-step='" + (step + 1) + "']");
        if (next) { next.hidden = false; }
        if (step === 5) {
          var free = $("#panel-dream .dream-step[data-step='6']");
          if (free) free.hidden = false;
        }
      });
    });
    $("#dream-go").addEventListener("click", function () {
      var free = ($("#dream-free") && $("#dream-free").value) || "";
      if (!dreamSel.place && !dreamSel.act && !free) {
        catSay("꿈에서 뭐라도 기억나? 장소든 사람이든 하나만 골라줘.", null);
        return;
      }
      var r = dreamResult(dreamSel, free, state.chart);
      $("#dream-out").innerHTML =
        "<div class='block'><h3><span class='n'>1</span>한 줄 요약</h3><p class='one-line'>" + r.summary + "</p></div>" +
        "<div class='block'><h3><span class='n'>2</span>어떤 꿈인가</h3>" + r.story + "</div>" +
        "<div class='block'><h3><span class='n'>3</span>상세 해석</h3>" + r.detail + "</div>" +
        "<div class='block'><h3><span class='n'>4</span>사주와의 연결</h3>" + r.link + "</div>" +
        "<div class='block'><h3><span class='n'>5</span>이번 주 할 일</h3><ul>" + r.todo.map(function (t) { return "<li>" + t + "</li>"; }).join("") + "</ul></div>" +
        "<div class='block'><h3><span class='n'>6</span>마음에 담아둘 질문</h3><p class='quote'>" + r.question + "</p></div>";
      setTimeout(function () { $("#dream-out").scrollIntoView({ behavior: "smooth", block: "start" }); }, 60);
    });
  }

  /* ── 채팅 ─────────────────────────────────────────── */
  function catSay(text, jump) {
    var log = $("#dock-log");
    var div = document.createElement("div");
    div.className = "msg cat";
    div.innerHTML = esc(text);
    if (jump) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "jump";
      b.textContent = jump.label;
      b.addEventListener("click", function () { jumpTo(jump.to); });
      div.appendChild(b);
    }
    log.appendChild(div);
    log.scrollTop = log.scrollHeight;
    document.body.classList.add("chat-open");
  }

  function meSay(text) {
    var log = $("#dock-log");
    var div = document.createElement("div");
    div.className = "msg me";
    div.textContent = text;
    log.appendChild(div);
    log.scrollTop = log.scrollHeight;
  }

  function jumpTo(to) {
    if (to === "form") {
      closePanel();
      $("#input-box").scrollIntoView({ behavior: "smooth" });
      $("#bname").focus({ preventScroll: true });
      return;
    }
    if (to === "chapters") {
      closePanel();
      $("#chapters").scrollIntoView({ behavior: "smooth" });
      return;
    }
    openPanel(to);
  }

  function wireChat() {
    var chips = [
      { label: "연애운", q: "내 연애운 어때?" },
      { label: "재물운", q: "재물운 알려줘" },
      { label: "건강운", q: "건강은 어때?" },
      { label: "2027 운세", q: "2027년 운세 알려줘" },
      { label: "궁합", q: "궁합 보고 싶어" },
      { label: "꿈해몽", q: "꿈 해몽해줘" },
      { label: "오늘의 한마디", q: "오늘의 한마디" },
      { label: "내 사주 요약", q: "내 사주 요약해줘" }
    ];
    $("#dock-chips").innerHTML = chips.map(function (c, i) {
      return "<button type='button' class='qchip' data-i='" + i + "'>" + c.label + "</button>";
    }).join("");
    $$("#dock-chips .qchip").forEach(function (b) {
      b.addEventListener("click", function () {
        var c = chips[parseInt(b.getAttribute("data-i"), 10)];
        ask(c.q);
      });
    });

    $("#dock-form").addEventListener("submit", function (ev) {
      ev.preventDefault();
      var v = ($("#dock-input").value || "").trim();
      if (!v) return;
      $("#dock-input").value = "";
      ask(v);
    });

    $("#dock-open").addEventListener("click", function () {
      document.body.classList.remove("chat-min");
      $("#dock").style.display = "";
      $("#dock-open").hidden = true;
    });

    $("#dock-mini").addEventListener("click", function () {
      $("#dock-log").innerHTML = "";
      document.body.classList.remove("chat-open");
    });
  }

  var chatQueue = Promise.resolve();

  function ask(text) {
    chatQueue = chatQueue.then(function () {
      meSay(text);
      return new Promise(function (done) {
        var log = $("#dock-log");
        var dots = document.createElement("div");
        dots.className = "msg cat";
        dots.innerHTML = "<span class='dots'><i></i><i></i><i></i></span>";
        log.appendChild(dots);
        log.scrollTop = log.scrollHeight;
        document.body.classList.add("chat-open");
        setTimeout(function () {
          dots.remove();
          var a = chatAnswer(text, state.chart);
          catSay(a.say, a.jump);
          done();
        }, 480);
      });
    });
  }

  /* ── 작은 동작 ────────────────────────────────────── */
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && state.panel) { closePanel(); }
  });

  window.KO_APP = { buildChart: buildChart, chapters: chapters, dreamResult: dreamResult, chatAnswer: chatAnswer };

  function wireVoice() {
    var btn = $("#voice-btn");
    if (!btn) return;
    var label = $("#voice-label");
    var audio = new Audio("assets/intro_ko.mp3");
    audio.preload = "none";
    audio.addEventListener("ended", function () { btn.classList.remove("playing"); label.textContent = "도사 목소리"; });
    audio.addEventListener("error", function () { btn.hidden = true; });
    btn.addEventListener("click", function () {
      if (audio.paused) {
        audio.play().then(function () {
          btn.classList.add("playing");
          label.textContent = "멈추기";
        }).catch(function () { btn.hidden = true; });
      } else {
        audio.pause();
        audio.currentTime = 0;
        btn.classList.remove("playing");
        label.textContent = "도사 목소리";
      }
    });
  }

  function init() {
    if (typeof Solar === "undefined" || typeof Lunar === "undefined") {
      $("#hero-line").textContent = "만세력 책을 못 찾았어요. 잠시 뒤에 다시 열어주세요.";
      return;
    }
    bootForm();
    wireChat();
    wireVoice();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
