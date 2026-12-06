# 사주팔자 — 한국어판 (ko.fourpillarsbazi.com)

`fourpillarsbazi.com`(영어)과 **같은 사이트**를 한국어로 서비스하는 미러입니다. 디자인·메뉴 13개·
고양이 오라클 말풍선·채팅 독·4기둥 원국표·6장 풀이·꿈해몽 5단계·궁합·셀럽·2027 운세까지
영어 사이트와 같은 구조·분량이고, 화면의 문구만 한국어입니다.

**라이브**: https://ko.fourpillarsbazi.com/ — GitHub Pages(`hyunjok162-ux/saju-ko`, `main` 루트),
`CNAME` = `ko.fourpillarsbazi.com`.

## 영어판과 다른 점 (한국어판 전용 조정)

1. **결제·잠금 없음** — `$9.99`/`$2.99`/`$1.99` Gumroad 버튼, 하단 스티키 결제바, 유료 블러 잠금,
   라이선스 키 복원 UI를 모두 제거했고 모든 리딩과 6장 전체 풀이를 무료로 열어 두었습니다.
   (방문 기기에서 접근 플래그를 켜고, 남은 결제 문구는 `assets/ko/ko-free.js`가 지웁니다.)
2. **음성** — 영어 TTS(`oracle_*.mp3`)는 재생하지 않습니다(음소거).
3. **추적 분리** — 영어용 GA4(`G-7TG8FK14WP`)와 영어 후기 게시판 백엔드(`FPRV_API`)는 제거해
   영어 사이트 지표와 섞이지 않게 했습니다. 애드센스(`ca-pub-7401489676912206`)는 그대로 둡니다.

## 구조

```
index.html            영어 사이트 index.html을 기반으로 한 한국어판 (결제 UI 제거, meta 한국어)
assets/               영어 사이트와 같은 이미지·오디오·2027 표지
assets/i18n/          한국어 레이어 — i18n-ko.js(한국어 고정) · ko.json(문장 사전) · ko.tpl.json(문장 틀)
assets/ko/            무료 에디션 — ko-free.js(접근 개방·결제 문구 정리) · ko-free.css
```

- 화면에 그려지는 문구는 `assets/i18n/i18n-ko.js`가 `ko.json`(문장 사전)과 `ko.tpl.json`(문장 틀)로
  번역합니다. 사전은 화면에 실제로 뜨는 문장을 기준으로 손으로 다듬은 7,800여 항목입니다.
- 빌드 단계는 없습니다. `main`에 푸시하면 GitHub Pages가 그대로 올립니다.
  사전을 고친 뒤에는 `assets/i18n/i18n-ko.js`의 `var V = "…"` 값을 함께 올려 캐시를 비웁니다.
