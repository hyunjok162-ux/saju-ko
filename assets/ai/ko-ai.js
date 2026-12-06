/* ==========================================================================
   한국어판 · AI 팩폭 해석 레이어  (ko-ai.js)
   --------------------------------------------------------------------------
   이 파일 하나가 사주 사이트의 "글"을 맡는다.

     · 만세력·오행·십성·대운은 이 파일이 계산하지 않는다. 이미 사이트가
       계산해 둔 window.ACTIVE_CHART_RESULT 를 그대로 읽어 JSON 문맥으로 넘긴다.
     · 넘겨받은 AI는 그 문맥으로만 쓴다. 6장 본문과 2027 총평을 한 번에 받아
       각 장의 자리에 넣고, 채팅 독에 직접 친 질문은 그 자리에서 답한다.
     · 호출이 실패하면 조용히 원래 화면으로 돌아간다(계산된 표·본문은 그대로).
       방문자에게 오류를 쏟지 않는다.

   ┌─ 엔드포인트 바꾸는 곳 ───────────────────────────────────────────────┐
   │ 아래 FPKO_CFG 한 줄만 고치면 된다. 지금 기본값은 키 없이 쓰는 공개   │
   │ 엔드포인트(IP당 45초에 1회)다. 제대로 된 키를 쓰려면 endpoint 를     │
   │ 자기 프록시(Cloudflare Worker 등)나 Gemini/OpenRouter 주소로 바꾸고  │
   │ key 에 키를 넣으면 아래 요청 형식 그대로 동작한다.                   │
   └──────────────────────────────────────────────────────────────────────┘
   ========================================================================== */

window.FPKO_CFG = window.FPKO_CFG || {
  /* OpenAI 호환 chat/completions 주소. 빈 문자열이면 AI 층을 끈다. */
  endpoint: "https://text.pollinations.ai/openai",
  model: "openai",
  /* 프록시가 아니라면 비워 둔다(공개 엔드포인트는 키를 받지 않는다). */
  key: "",
  /* 익명 사용 한도를 붙여 주는 서비스용 표기. 다른 곳에서는 무시된다. */
  referrer: "ko.fourpillarsbazi.com",
  /* 한 번에 받는 최대 시간(ms) */
  timeout: 90000
};

(function () {
  "use strict";

  var CFG = window.FPKO_CFG || {};
  var ENDPOINT = String(CFG.endpoint || "").trim();
  var MODEL = String(CFG.model || "openai");
  var KEY = String(CFG.key || "").trim();
  var REF = String(CFG.referrer || "").trim();
  var TIMEOUT = Number(CFG.timeout) || 90000;

  var CACHE = "fpko_ai_v2_";
  var KINDS = ["1", "2", "3", "4", "5", "6", "2027"];

  /* ---- 한국어 이름표 (계산 결과는 한자로 오므로 여기서만 옮긴다) -------- */
  var STEM_KO = { "甲": "갑", "乙": "을", "丙": "병", "丁": "정", "戊": "무", "己": "기", "庚": "경", "辛": "신", "壬": "임", "癸": "계" };
  var BR_KO   = { "子": "자", "丑": "축", "寅": "인", "卯": "묘", "辰": "진", "巳": "사", "午": "오", "未": "미", "申": "신", "酉": "유", "戌": "술", "亥": "해" };
  var STEM_EL = { "甲": "목", "乙": "목", "丙": "화", "丁": "화", "戊": "토", "己": "토", "庚": "금", "辛": "금", "壬": "수", "癸": "수" };
  var BR_EL   = { "寅": "목", "卯": "목", "巳": "화", "午": "화", "辰": "토", "戌": "토", "丑": "토", "未": "토", "申": "금", "酉": "금", "亥": "수", "子": "수" };
  var ANIMAL  = { "子": "쥐", "丑": "소", "寅": "호랑이", "卯": "토끼", "辰": "용", "巳": "뱀", "午": "말", "未": "양", "申": "원숭이", "酉": "닭", "戌": "개", "亥": "돼지" };
  var EL_KO   = { Wood: "목", Fire: "화", Earth: "토", Metal: "금", Water: "수" };
  var TG_KO   = {
    "比肩": "비견", "劫財": "겁재", "劫财": "겁재", "食神": "식신", "傷官": "상관", "伤官": "상관",
    "偏財": "편재", "偏财": "편재", "正財": "정재", "正财": "정재", "七殺": "칠살", "七杀": "칠살",
    "正官": "정관", "偏印": "편인", "正印": "정인"
  };
  var POS_KO = { year: "년주", month: "월주", day: "일주", time: "시주", hour: "시주" };
  var REL_KO = { chong: "충", xing: "형", po: "파", hai: "해", selfxing: "자형" };

  /* ---- 상태 ------------------------------------------------------------ */
  var S = {
    key: "",          // 지금 보고 있는 명식의 캐시 키
    loading: false,
    failed: false,
    err: "",
    sections: {},     // { "1": "...", "2027": "..." }
    dead: {},         // 이 구획은 불러오기 실패 → 원래 내용을 펼친다
    stale: {},        // 캐시가 있어도 새로 쓸 구획 (다시 쓰기)
    dockBusy: false
  };

  function ko(el) { return EL_KO[el] || el || ""; }
  function tg(v) {
    if (!v) return "";
    var arr = Object.prototype.toString.call(v) === "[object Array]" ? v : [v];
    var out = [];
    for (var i = 0; i < arr.length; i++) {
      var s = String(arr[i] || "");
      if (!s || /日干|core element/i.test(s)) continue;
      out.push(TG_KO[s] || s);
    }
    return out.join("·");
  }
  function pillarKo(p) {
    if (!p || !p.gan || !p.zhi) return "—";
    return STEM_KO[p.gan] + BR_KO[p.zhi] + "(" + p.gan + p.zhi + ")";
  }
  function yearPillar(y) {
    var st = "甲乙丙丁戊己庚辛壬癸", br = "子丑寅卯辰巳午未申酉戌亥";
    var gi = ((y - 4) % 10 + 10) % 10, zi = ((y - 4) % 12 + 12) % 12;
    return st.charAt(gi) + br.charAt(zi) + "(" + STEM_KO[st.charAt(gi)] + BR_KO[br.charAt(zi)] + "년)";
  }

  function chart() { return window.ACTIVE_CHART_RESULT || null; }

  function solarText() {
    var el = document.getElementById("solar-display");
    var v = el ? String(el.innerText || el.textContent || "").trim() : "";
    return (v && v.indexOf("--") < 0) ? v : "";
  }

  function chartKey() {
    var C = chart();
    if (!C) return "";
    var city = (typeof currentCityKey !== "undefined" && currentCityKey) ? currentCityKey : "Seoul";
    return [C.y, C.m, C.d, C.h, C.mi, C.noTime ? "notime" : "time", city, solarText()].join("|");
  }

  /* ---- 1. 명식 문맥 (AI에 넘기는 유일한 사실) ------------------------- */
  function buildContext() {
    var C = chart();
    if (!C) return null;
    var F = (typeof fpFacts === "function") ? fpFacts(C) : null;
    var P = C.pillars || {};
    var gy = C.gyeokInfo || {};
    var pcts = C.elemPcts || {};
    var elKo = {};
    for (var k in pcts) if (Object.prototype.hasOwnProperty.call(pcts, k)) elKo[ko(k)] = pcts[k];

    var hits = [];
    var rel = (C.relations && C.relations.hits) || [];
    var pkey = function (k) { return k === "hour" ? "time" : k; };
    for (var i = 0; i < rel.length; i++) {
      var h = rel[i];
      var a = P[pkey(h.a)] || {}, b = P[pkey(h.b)] || {};
      hits.push((POS_KO[h.a] || h.a) + " " + (BR_KO[a.zhi] || "") + " ↔ " +
                (POS_KO[h.b] || h.b) + " " + (BR_KO[b.zhi] || "") + " : " + (REL_KO[h.type] || h.type));
    }

    var thisYear = new Date().getFullYear();
    var years = [];
    for (var y = thisYear; y <= thisYear + 5; y++) years.push(y + "년 " + yearPillar(y));

    var cd = C.currentDaYun || null;
    var out = {
      생년월일시: C.y + "-" + (C.m < 10 ? "0" : "") + C.m + "-" + (C.d < 10 ? "0" : "") + C.d + " " +
                  (C.h < 10 ? "0" : "") + C.h + ":" + (C.mi < 10 ? "0" : "") + C.mi +
                  (solarText() ? " (입력 시각 · 진태양시로는 " + solarText() + ")" : ""),
      성별: (typeof fpActiveGender === "function") ? (fpActiveGender() === "F" ? "여성" : "남성") : "",
      출생도시: (typeof currentCityKey !== "undefined" && currentCityKey) ? currentCityKey : "서울",
      진태양시: solarText() || "보정 적용",      기둥: {
        년주: pillarKo(P.year), 월주: pillarKo(P.month), 일주: pillarKo(P.day), 시주: pillarKo(P.time)
      },
      십성: {
        년간: tg(P.year && P.year.tg_s), 월간: tg(P.month && P.month.tg_s),
        시간: tg(P.time && P.time.tg_s),
        일지: tg(P.day && P.day.tg_z), 월지: tg(P.month && P.month.tg_z)
      },
      일간: (STEM_KO[C.dm] || C.dm) + (STEM_EL[C.dm] || "") + "(" + C.dm + ")" +
            ((C.dmProfile && C.dmProfile.polarity === "Yang") ? " · 양" : (C.dmProfile && C.dmProfile.polarity === "Yin" ? " · 음" : "")),
      격국: (gy.ko || "") + (gy.hanja ? "(" + gy.hanja + ")" : ""),
      강약: F ? ((F.strength === "strong" ? "신강" : (F.strength === "weak" ? "신약" : "중화")) + " · 지원 " + F.support + "%") : (C.yongNote || ""),
      오행비율: elKo,
      가장강한오행: F && F.top ? ko(F.top[0]) + " " + F.top[1] + "%" : "",
      가장얇은오행: F && F.low ? ko(F.low[0]) + " " + F.low[1] + "%" : "",
      보충오행: F && F.yong ? ko(F.yong) : "",
      지지관계: hits,
      대운: cd ? (cd.gz + " (" + cd.sYear + "–" + cd.eYear + ", " + cd.sAge + "–" + cd.eAge + "세)") : "",
      세운: years,
      오늘: new Date().toISOString().slice(0, 10)
    };
    /* 빈 값은 보내지 않는다 */
    for (var f in out) {
      if (out[f] === "" || (Object.prototype.toString.call(out[f]) === "[object Array]" && !out[f].length)) delete out[f];
    }
    return out;
  }
  window.FPKO_context = buildContext;      // 확인용

  /* ---- 2. 프롬프트 ----------------------------------------------------- */
  var SYS = [
    "너는 '고양이 도사'다. 한국에서 30년 넘게 사주를 봐온 상담가이고, 말버릇은 사정없는 반말이다.",
    "[말투]",
    "· 한국어 반말만 쓴다. '~습니다/~해요' 금지. '당신' 대신 '너'를 쓰거나 생략한다.",
    "· 번역투를 쓰지 않는다. '~하는 경향이 있다', '~할 수 있습니다', '~에 주목해야 한다' 같은 문어체 대신 한국인이 실제로 말하는 구어를 쓴다.",
    "· 영어 단어와 한자 병기를 쓰지 않는다. '임수', '정관격'처럼 한국어로만 쓴다.",
    "[내용]",
    "· 주어진 명식의 근거를 반드시 댄다: 일간, 격국, 오행 비율(가장 강한 것과 가장 얇은 것), 십성, 지지 관계, 지금 대운, 세운. 명식에 없는 숫자를 지어내지 않는다.",
    "· 좋은 말만 하지 않는다. 반복되는 실수와 약점을 이름 붙여 말한다. 대신 문단마다 바로 할 수 있는 행동 하나를 붙인다.",
    "· 단정하되 협박하지 않는다. 의료·법률·투자·수익을 보장하지 않고 진단하지 않는다.",
    "[형식]",
    "· 아래 구획을 정확히 이 표식으로 나눠 쓴다: <<<1>>> <<<2>>> <<<3>>> <<<4>>> <<<5>>> <<<6>>> <<<2027>>>",
    "· 1~6 구획은 각각 2문단(문단마다 2~3문장) 280~340자, 2027 구획은 3문단 380~450자.",
    "· 전체를 2,300자 안으로 맞춘다. 길게 늘리다 뒤 구획을 빼먹으면 안 된다.",
    "· 인사말, 제목, 번호, 이모지, 마크다운을 쓰지 않는다. 문단은 빈 줄로 구분하고, 목록은 '· '로 시작하는 줄만 쓴다."
  ].join("\n");

  var ASK = [
    "[구획]",
    "1 = 본질: 일간과 격국이 만드는 이 사람의 기본값, 평생 반복하는 실수 하나, 그래서 이 재능을 어떻게 써야 하는지",
    "2 = 대운과 세운: 지금 대운이 요구하는 것, 앞으로 6년 중 밀어야 할 해와 접어야 할 해, 올해 남은 달에 할 일",
    "3 = 돈: 돈이 새는 곳 셋(하나씩 이름 붙여서), 막는 순서, 직업에서 값을 받는 방식",
    "4 = 사랑: 배우자궁이 말하는 끌리는 사람의 유형, 같은 논쟁이 반복되는 구조, 필요한 경계 규칙 하나",
    "5 = 몸: 가장 강한 오행이 혹사하는 곳, 가장 얇은 오행이 비워둔 곳, 매일 지킬 세 가지",
    "6 = 시기: 앞으로 6년 중 큰 결정을 놓을 달과 피할 달, 서명·이사·계약의 기준",
    "2027 = 2027년 한 해 총평: 그해 세운이 일간과 어떻게 맞물리는지, 상반기와 하반기 흐름, 2027년에 반드시 정리할 것 하나, 돈·일·관계를 각각 한 문장씩"
  ].join("\n");

  var SYS_DOCK = [
    "너는 '고양이 도사'다. 한국에서 30년 넘게 사주를 봐온 상담가이고, 말버릇은 사정없는 반말이다.",
    "방문자가 방금 한 질문에 네 명식으로 답한다.",
    "[말투]",
    "· 한국어 반말만. '~습니다/~해요' 금지. '당신' 대신 '너'.",
    "· 번역투 금지. 살아있는 구어로. 영어 단어, 한자 병기 금지.",
    "[내용]",
    "· 3~5문장. 명식 근거(일간, 격국, 오행 비율, 십성, 대운, 세운 중 최소 둘)를 콕 집어 대고, 그래서 지금 뭘 하라는지로 끝낸다.",
    "· 좋은 말만 하지 않는다. 약점이나 반복되는 실수를 한 번은 찌른다.",
    "· 인사말, 자기소개, 면책 문구, 이모지, 마크다운 금지. 본문만 쓴다.",
    "· 의료·법률·투자를 단정하지 않는다."
  ].join("\n");

  /* ---- 3. 호출 ---------------------------------------------------------- */
  function call(system, user) {
    if (!ENDPOINT) return Promise.reject(new Error("no endpoint"));
    var body = {
      model: MODEL,
      messages: [
        { role: "system", content: system },
        { role: "user", content: user }
      ],
      temperature: 0.85,
      max_tokens: 4200,
      stream: false
    };
    if (REF) body.referrer = REF;
    var headers = { "Content-Type": "application/json" };
    if (KEY) headers.Authorization = "Bearer " + KEY;
    var ctl = ("AbortController" in window) ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctl) ctl.abort(); }, TIMEOUT);
    var opt = { method: "POST", headers: headers, body: JSON.stringify(body) };
    if (ctl) opt.signal = ctl.signal;

    return fetch(ENDPOINT, opt).then(function (r) {
      return r.text().then(function (t) {
        if (!r.ok) {
          var msg = "HTTP " + r.status;
          try {
            var j = JSON.parse(t);
            if (j && j.error && j.error.message) msg = j.error.message;
            else if (j && j.error) msg = String(j.error);
          } catch (e) {}
          var err = new Error(msg);
          err.status = r.status;
          throw err;
        }
        var out = "";
        try {
          var data = JSON.parse(t);
          if (data && data.choices && data.choices[0]) {
            var m = data.choices[0].message || data.choices[0];
            out = (m && (m.content || m.text)) || "";
          } else if (data && data.candidates && data.candidates[0]) {
            var cc = data.candidates[0].content;
            out = (cc && cc.parts && cc.parts[0] && cc.parts[0].text) || "";
          } else if (typeof data === "string") {
            out = data;
          } else if (data && data.text) {
            out = data.text;
          }
        } catch (e) {
          out = t;                     // 순수 텍스트로 오는 엔드포인트
        }
        out = String(out || "").trim();
        if (!out) throw new Error("empty reply");
        return out;
      });
    }).then(function (v) {
      clearTimeout(timer);
      return v;
    }, function (e) {
      clearTimeout(timer);
      throw e;
    });
  }

  /* ---- 4. 답을 구획으로 쪼개기 ----------------------------------------- */
  function splitSections(raw) {
    var out = {}, txt = String(raw || "").replace(/\r/g, "");
    var re = /<<<\s*(\d{4}|\d)\s*>>>/g, marks = [], m;
    while ((m = re.exec(txt))) marks.push({ k: m[1], i: m.index, e: re.lastIndex });
    if (!marks.length) return null;
    for (var i = 0; i < marks.length; i++) {
      var end = (i + 1 < marks.length) ? marks[i + 1].i : txt.length;
      var body = txt.slice(marks[i].e, end).trim();
      if (body) out[marks[i].k] = body;
    }
    return Object.keys(out).length ? out : null;
  }

  /* ---- 5. 캐시 --------------------------------------------------------- */
  function cacheGet(kind) {
    if (!S.key) return null;
    if (S.sections && S.sections[kind]) return S.sections[kind];
    try {
      var raw = sessionStorage.getItem(CACHE + S.key);
      if (!raw) return null;
      var obj = JSON.parse(raw);
      if (!obj || !obj.sections || !obj.sections[kind]) return null;
      return obj.sections[kind];
    } catch (e) { return null; }
  }
  function cacheAll() {
    if (!S.key || !S.sections) return null;
    try {
      var raw = sessionStorage.getItem(CACHE + S.key);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }
  function cacheSet(sections) {
    if (!S.key) return;
    try { sessionStorage.setItem(CACHE + S.key, JSON.stringify({ sections: sections, at: Date.now() })); } catch (e) {}
  }
  function cacheClear() {
    if (!S.key) return;
    try { sessionStorage.removeItem(CACHE + S.key); } catch (e) {}
    S.sections = {};
  }

  /* ---- 6. 글 → HTML (모델 출력은 전부 escape 한다) -------------------- */
  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }
  function boldify(s) {
    return s.replace(/\*\*([^*]{1,60})\*/g, "<strong>$1</strong>");
  }
  function toHtml(text) {
    var raw = String(text || "").replace(/\r/g, "").trim();
    if (!raw) return "";
    /* 모델이 그래도 붙이는 머리표를 걷어낸다 */
    raw = raw.replace(/^#{1,6}\s*/gm, "")
             .replace(/^\s*(\d{1,2}[.)]\s+)/gm, "")
             .replace(/^[◾▪■●○◇◆→\-\*]\s+/gm, "· ");
    var blocks = raw.split(/\n{2,}/), html = "";
    for (var i = 0; i < blocks.length; i++) {
      var lines = blocks[i].split("\n"), buf = [], ps = [];
      function flushList() {
        if (buf.length) {
          html += "<ul>" + buf.map(function (x) { return "<li>" + boldify(esc(x)) + "</li>"; }).join("") + "</ul>";
          buf = [];
        }
      }
      for (var j = 0; j < lines.length; j++) {
        var ln = lines[j].trim();
        if (!ln) continue;
        if (/^[·•‧∙]\s*/.test(ln)) buf.push(ln.replace(/^[·•‧∙]\s*/, ""));
        else ps.push(ln);
      }
      flushList();
      if (ps.length) html += "<p>" + boldify(esc(ps.join(" "))) + "</p>";
    }
    return html;
  }

  /* ---- 7. 슬롯 채우기 -------------------------------------------------- */
  function noteLine() {
    return '<div class="koai-n">AI가 네 명식으로 방금 쓴 해석 · 입력한 생년월일시는 해석 생성을 위해 AI 서비스로 전송됩니다' +
           ' · 사주는 경향과 시기이고 운명이 아니에요.</div>';
  }
  function shell(kind, inner, withRetry) {
    return '<div class="koai" data-fp-i18n-skip>' +
      '<div class="koai-h"><span class="koai-k">🐱 <b>고양이 도사 팩폭</b> · ' +
        (kind === "2027" ? "2027년 한 해" : "이 장을 네 명식으로") + '</span>' +
        (withRetry ? '<button type="button" class="koai-re" onclick="FPKO.retry()">다시 쓰기 ↻</button>' : '') +
      '</div>' + inner + noteLine() + '</div>';
  }
  function paintWait(slot) {
    if (slot.getAttribute("data-fpko-state") === "wait") return;
    slot.setAttribute("data-fpko-state", "wait");
    slot.innerHTML = shell(slot.getAttribute("data-koai"),
      '<div class="koai-wait"><i></i>명식을 읽는 중… 처음 한 번은 20초쯤 걸려</div>' +
      '<div class="koai-sk"><span></span><span></span><span></span><span></span></div>', false);
  }
  function paintText(slot, text) {
    var h = String(text).length + ":" + String(text).slice(0, 24);
    if (slot.getAttribute("data-fpko-state") === "ok" && slot.getAttribute("data-fpko-h") === h) return;
    slot.setAttribute("data-fpko-state", "ok");
    slot.setAttribute("data-fpko-h", h);
    slot.innerHTML = shell(slot.getAttribute("data-koai"), '<div class="koai-b">' + toHtml(text) + '</div>', true);
    unfold();
  }
  function paintErr(slot) {
    if (slot.getAttribute("data-fpko-state") === "err") return;   // 같은 화면을 다시 그리지 않는다
    slot.setAttribute("data-fpko-state", "err");
    slot.innerHTML = shell(slot.getAttribute("data-koai"),
      '<div class="koai-err"><b>고양이가 지금 자리를 비웠어.</b> ' +
      '해석은 못 썼지만 아래 계산 내용은 네 명식 그대로야. 잠시 뒤 <b>다시 쓰기</b>를 눌러봐.</div>', true);
  }

  /* AI 해석이 없을 때는 원래 본문(표·계산)을 펼쳐 둔다 */
  function unfold(open) {
    var f = document.querySelectorAll("[data-koai-fold]");
    for (var i = 0; i < f.length; i++) f[i].open = !!open;
  }

  /* 한 응답에는 구획이 여섯 개까지 들어간다. 응답 길이 한도(약 1,500토큰)에
     걸려 뒤 구획이 잘리는 일이 없도록, 6장과 2027은 따로 부른다. */
  var MAIN = ["1", "2", "3", "4", "5", "6"];

  function inflight() { return S.inflight || (S.inflight = {}); }

  function fillSlots() {
    var slots = document.querySelectorAll("[data-koai]");
    if (!slots.length) return;
    if (!chart() || !ENDPOINT) {
      for (var z = 0; z < slots.length; z++) slots[z].innerHTML = "";
      unfold(true);
      return;
    }
    var needMain = false, need2027 = false, anyDead = false;
    for (var i = 0; i < slots.length; i++) {
      var slot = slots[i], kind = slot.getAttribute("data-koai");
      var have = cacheGet(kind);
      if (have && !S.stale[kind]) { paintText(slot, have); continue; }
      if (S.dead[kind]) { paintErr(slot); anyDead = true; continue; }
      paintWait(slot);
      if (kind === "2027") need2027 = true; else needMain = true;
    }
    if (needMain) request(MAIN);
    if (need2027) request(["2027"]);
    /* 해석이 아예 없을 때만 원래 본문을 펼친다 (한 장만 실패하면 그 장만) */
    if (anyDead && !document.querySelector('[data-koai][data-fpko-state="ok"]')) unfold(true);
  }

  /* kinds: 이번 응답에서 쓸 구획. 하나면 그 구획만 집중해서 쓴다. */
  function request(kinds) {
    kinds = kinds || MAIN;
    var tag = kinds.length === 1 ? kinds[0] : "main";
    if (inflight()[tag]) return;
    var ctx = buildContext();
    if (!ctx) return;
    inflight()[tag] = true;

    var guide = (kinds.length === 1 && kinds[0] === "2027")
      ? ASK.replace(/^\[구획\][\s\S]*$/, "[구획]\n2027 = 2027년 한 해 총평: 그해 세운이 일간과 어떻게 맞물리는지, 상반기와 하반기 흐름, 2027년에 반드시 정리할 것 하나, 돈·일·관계를 각각 한 문장씩")
      : ASK;
    var meters = kinds.map(function (k) { return "<<<" + k + ">>>"; }).join(" ");
    var budget = (kinds.length === 1) ? "3문단 380~450자" : "전체 2,000자 안";
    var user = "[명식]\n" + JSON.stringify(ctx, null, 1) + "\n\n" + guide +
               "\n\n아래 구획만 써라: " + meters +
               "\n길이는 " + budget + ". 표식을 정확히 지켜라.";

    call(SYS, user).then(function (txt) {
      var sec = splitSections(txt);
      if (!sec) throw new Error("no markers");
      S.dead[tag] = false;
      for (var k in sec) {
        if (!sec[k]) continue;
        /* 문장이 끝나지 않은 채 잘린 구획은 버린다 */
        if (!/[.!?…"\'」』)\]]$/.test(String(sec[k]).trim())) continue;
        S.sections[k] = sec[k];
        S.stale[k] = false;
      }
      cacheSet(S.sections);
      var got = false;
      for (var q = 0; q < kinds.length; q++) if (S.sections[kinds[q]]) got = true;
      if (!got) throw new Error("empty reply");
    }).catch(function (e) {
      S.err = String((e && e.message) || e);
      for (var q = 0; q < kinds.length; q++) S.dead[kinds[q]] = true;
      /* 해석이 아예 없으면 원래 계산 본문을 펼쳐서라도 보여준다 */
      if (!S.sections[kinds[0]]) unfold(true);
    }).then(function () {
      inflight()[tag] = false;
      S.key = chartKey();
      fillSlots();
      setTimeout(fillSlots, 260);
    });
  }

  function retry() {
    if (!chart() || !ENDPOINT) return;
    cacheClear();
    S.key = chartKey();
    S.err = "";
    S.sections = {};
    S.dead = {};
    S.stale = {};
    S.inflight = {};
    var slots = document.querySelectorAll("[data-koai]");
    for (var i = 0; i < slots.length; i++) slots[i].setAttribute("data-fpko-state", "");
    foldClosed();
    fillSlots();
  }

  function foldClosed() { unfold(false); }

  /* ---- 8. 채팅 독 ------------------------------------------------------ */
  function dockTurn(text, key, ui) {
    if (!ENDPOINT || !chart() || !ui) return false;
    if (S.dockBusy) return true;              // 앞 질문에 답하는 중: 줄 세운다
    S.dockBusy = true;
    var ctx = buildContext();
    try { ui.me(text); } catch (e) {}
    var log = document.getElementById("fp-dock-log");
    var bubble = null;
    try {
      bubble = ui.typing();
      if (bubble && log) log.appendChild(bubble);
    } catch (e) {}

    function finish(catHtml) {
      if (bubble && bubble.parentNode) bubble.parentNode.removeChild(bubble);
      if (catHtml) { try { ui.cat(catHtml); } catch (e) {} }
      S.dockBusy = false;
      try { ui.done(); } catch (e) {}
    }

    var user = "[명식]\n" + JSON.stringify(ctx, null, 1) +
               "\n\n[질문] " + text +
               "\n[분류] " + key +
               "\n\n이 질문 하나에만 3~5문장으로 답해라.";
    call(SYS_DOCK, user).then(function (txt) {
      finish(toHtml(txt) + '<div class="koai-dock-n">AI 해석 · 생년월일시가 AI로 전송됩니다</div>');
    }).catch(function () {
      /* AI가 막히면 방문자를 기다리게 두지 않고 솔직하게 말한다 */
      finish('<div class="koai-err">지금은 해석을 못 불러왔어. 잠시 뒤 다시 물어봐 — ' +
             '아래 리딩들은 네 명식으로 계산된 그대로 있으니 그쪽부터 봐도 된다.</div>');
    });
    return true;
  }

  /* ---- 9. 사이트에 붙는 창구 ------------------------------------------ */
  window.FPKO = {
    config: CFG,
    context: buildContext,
    sections: function () { return S.sections; },
    state: function () { return { key: S.key, inflight: Object.keys(S.inflight || {}), dead: S.dead, err: S.err }; },
    attach: function () {
      var k = chartKey();
      if (k !== S.key) { S.key = k; S.sections = {}; S.dead = {}; S.stale = {}; S.inflight = {}; }
      fillSlots();
    },
    fill: fillSlots,
    retry: retry,
    dockTurn: dockTurn,
    ask: function (system, user) { return call(system || SYS_DOCK, user || ""); }
  };

  /* ---- 10. 화면이 새로 그려질 때마다 슬롯을 채운다 -------------------- */
  function boot() {
    S.key = chartKey();
    if (!window.MutationObserver) { fillSlots(); return; }
    var t = 0;
    var mo = new MutationObserver(function () {
      if (t) return;
      t = setTimeout(function () {
        t = 0;
        if (document.querySelector("[data-koai]")) {
          var k = chartKey();
          if (k !== S.key) { S.key = k; S.sections = {}; S.dead = {}; S.stale = {}; S.inflight = {}; }
          fillSlots();
        }
      }, 220);
    });
    try { mo.observe(document.body, { childList: true, subtree: true }); } catch (e) {}
    fillSlots();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
