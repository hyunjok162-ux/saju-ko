# 고양이 도사 — 한국어 전용 사주 사이트

`saju_work/gh_pages/`(현재 `fourpillarsbazi.com`, 영어)를 바탕으로 만든 **한국어 전용 · 전체 무료** 사주 사이트입니다.

**라이브**: https://ko.fourpillarsbazi.com/ — GitHub Pages(`hyunjok162-ux/saju-ko`, `main` 브랜치 루트), `CNAME` = `ko.fourpillarsbazi.com`, HTTPS 강제 켜짐.

```
saju_ko_work/
  index.html            화면 뼈대 (모든 문구 한국어, <html lang="ko">)
  assets/
    style.css           디자인 (짙은 밤하늘 · 금빛 · 보라 후드 고양이)
    data.js             콘텐츠 사전 — 십간·십이지·십신·일간 열 사람·일지·꿈 다섯 축·상징
    app.js              만세력 계산 · 여섯 장 · 도구 패널 · 꿈해몽 · 채팅
    lunar.js            lunar-javascript 1.7.7 (영어 사이트와 같은 계산 엔진, 원본 그대로)
    img_01.webp         보라 후드 고양이 오라클 (원본 사이트에서 복사)
    icon_spirit_cat.webp
    intro_ko.mp3        한국어 인트로 음성 (edge-tts ko-KR-InJoonNeural)
  screenshots/          검증 스크린샷
  test_ko.py            Playwright 검증 (63개 항목)
```

## 무엇이 들어 있나

- **계산**: `lunar-javascript`로 사주팔자·십신·지장간·십이운성·납음·대운을 계산. 영어 사이트와 같은 엔진입니다.
  - 진태양시 보정(한국 표준자오선 135°E, 서울 −32분) 기본 켜짐, 끌 수 있음.
  - 양력/음력(윤달) 입력, 태어난 시각 모름(세 기둥) 지원.
  - 출생 도시 17곳(서울 기본)으로 경도 보정.
- **여섯 장**: 타고난 기질 / 일과 재능 / 재물 / 연애와 관계 / 건강 / 앞으로의 흐름(대운·2027).
- **도구(전부 무료)**: 연애운 · 재물운 · 건강운 · 2027 운세(달마다) · 궁합 · 꿈해몽.
- **꿈해몽**: 장소 8 / 인물 8 / 행동 12 / 결말 3 / 감정 6 칩 + 자유 입력(수달·뱀·이빨·돈·물·불·조상·아기 등 18종 상징) → 여섯 섹션.
- **고양이 채팅 도크**: 질문 칩 8개, 한국어 문장 매칭, 답변마다 해당 문으로 가는 바로가기 버튼, `오늘의 한마디`는 그날 일진으로 계산.
- 결제·잠금·Gumroad·GA4·FPRV API·영어 TTS는 **하나도 없습니다.**

## 검증

```bash
cd /workspace
LD_LIBRARY_PATH=/workspace/localbrowser/lib python3 saju_ko_work/test_ko.py
```

서버는 테스트 스크립트가 직접 띄웁니다(`127.0.0.1:8899`).
데스크톱 1440 / 모바일 390 / 360 / 768에서 홈 → 사주 → 도구 4종 → 궁합 → 꿈해몽 → 채팅 → 저장·이어보기까지 확인하고
콘솔 에러 0, 한글 깨짐 0, 가로 오버플로 0을 검사합니다. 현재 63/63 통과.

## 배포할 때

1. `main` 브랜치에 푸시하면 GitHub Pages가 그대로 배포합니다(빌드 과정 없음).
2. `CNAME` = `ko.fourpillarsbazi.com` (Netlify DNS에 `ko` → `hyunjok162-ux.github.io` CNAME).
3. GA4를 붙일 거면 `index.html`의 `</body>` 앞에 태그를 넣고, 영어 사이트 속성(`G-7TG8FK14WP`)과 섞지 마세요.
