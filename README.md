# 사주팔자 — 한국어판 (ko.fourpillarsbazi.com)

`fourpillarsbazi.com`(영어)과 **같은 사이트**를 한국어로 서비스하는 미러입니다. 디자인·메뉴·
6장 풀이·고양이 오라클 말풍선·채팅 독은 영어 사이트와 동일하고, 화면의 문구만 한국어입니다.

**라이브**: https://ko.fourpillarsbazi.com/ — GitHub Pages(`hyunjok162-ux/saju-ko`, `main` 루트),
`CNAME` = `ko.fourpillarsbazi.com`.

## 구조

```
index.html            영어 사이트의 index.html을 그대로 가져와 (1) 한국어 <head>·<html lang="ko">
                      (2) 정적 문구를 빌드 시점에 한국어로 구워 넣은 파일
assets/               영어 사이트와 같은 이미지·오디오·2027 표지
assets/i18n/          한국어 레이어 (i18n.js · ko.json · ko.tpl.json)
```

- 동적 문구(명식 결과·6장 풀이·꿈 해석·독자 한마디 등)는 `assets/i18n/i18n.js`가 화면을 그릴 때
  `ko.json`(문장 사전)과 `ko.tpl.json`(문장 틀)로 번역합니다. `i18n.js`는 이 도메인에서
  **한국어만** 쓰도록 고정되어 있고 언어 전환 버튼은 없습니다.
- GA4(`G-7TG8FK14WP`)와 방문자 카운터는 영어 사이트와 숫자가 섞이지 않도록 이 저장소에서
  제거했습니다.

## 배포

`main`에 푸시하면 GitHub Pages가 그대로 올립니다(빌드 단계 없음). 사전을 고친 뒤에는
`index.html`의 `assets/i18n/i18n.js?v=` 값도 함께 올려 캐시를 비웁니다.
