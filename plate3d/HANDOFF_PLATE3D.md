# 인계 — PLATE3D 엔진 담당 창

2026-10-05 ~ 11-15 에 한 창이 맡았던 일을 다른 창이 이어받도록 적는다.
같이 볼 것: 엔진 전반은 [`README.md`](README.md), 시트 문법은 [`DATA_SCHEMA.md`](DATA_SCHEMA.md),
테스트 → 운영 옮기기는 `design/SYNC.md`, 지금 어디까지 갔나 · 기록은 `../STATUS.md`.

여기 적은 것은 **대화에만 있고 저장소에는 없던 것**이다 — 잰 숫자와, 그 숫자로 내린 결정.
이미 다른 문서에 있는 것(테스트 브랜치 · 곡선 sweep · `RHO`)은 「아직 안 한 것」 표에 있으니 여기 다시 적지 않는다.

---

## 1. 이 창의 역할

**`plate_builder.js` 그 자체 — 시트를 읽어 형상 · 도면 · 수량을 내놓는 엔진.**

- 문법(`SECT` · `PLATE` · `BAR` · `TAPER` · `CUT` · `NOTCH` · `BOLT` · `MODULE` · `ASSY` · `VIEW` · `PLOT` …)
- 기하 · 간섭 · 무게 · BOQ · DXF · STL · IFC · 가이드 · 뷰어
- 예제 워크북과 `tools/check_*.js` 검사
- PLATE3D 가 **들어가는 자리**(`design/layout_body.js` 의 iframe 틀)까지만 — 사이트 화면 전체는 다른 창이다(`design/HANDOFF_SITE.md`)

---

## 2. 한 일 (시간 순)

| 무엇 | 어디까지 |
|---|---|
| **TAPER** — 8칸(`TAPER <id> <시작단면> <끝단면> <시작pt> <끝pt> <taper pt> <Length>`), 형상 불일치 거절 8종, 중공 단면 보존, BOQ 두 줄(`kg/m` 평균 × 길이) | 운영 |
| `tools/check_taper.js` — 34개 검사 (핀으로 박은 숫자가 아니라 「참이어야 하는 문장」으로) | — |
| TAPER 를 예제 워크북에 — `PLATE3D_BASIC`(90→96 부재) · `PLATE3D_TEMPLATE`(TAPER · NOTCH · PLOT 블록) | 운영 |
| 예제 `PLATE3D_EIFFEL` · `PLATE3D_INCHEON` 추가 | 운영 |
| **여러 창 조율 체계** — `STATUS.md` · `macroBIM/CLAUDE.md` · `design/CLAUDE.md` | — |
| Lifting lug 단순화 네 가지 — 용접 전부 · `bodyExt`→`baseH` 통합 · `bpMode` 제거 · 기호 `off`→`ecc` (524 → 431줄) | 테스트 |
| **매뉴얼 인쇄가 멈추던 것** — `?v=96` | 운영 |
| **뷰가 창 아래까지 꽉 차게 — 16:9 잠금 해제** — `?v=97` | 운영 |

---

## 3. 잰 숫자 — 다시 재지 말 것

**모델 하나를 만드는 데 드는 시간** (이 컨테이너, 소프트웨어 렌더)

| 워크북 | 불러오기+모델생성 | DXF 내보내기 |
|---|---:|---:|
| BASIC | 948 ms | 27 ms |
| PORTAL | 1,349 ms | 433 ms |
| EIFFEL | 1,472 ms | **8,324 ms** |
| INCHEON | 1,433 ms | **56,587 ms** |

**엔진 규모** — `plate_builder.js` 13,051줄. THREE.js(행렬 · 지오메트리)와 PolyBool(불리언)에 모두 기댄다.
견주면 `bim_pier_test.js` 는 1,294줄이고 **THREE · PolyBool 참조가 0 이다.**

**매뉴얼 인쇄** — 가이드 93 KB · 노드 3,326 · 표 46개. 숨긴 iframe 을 `width:0` 으로 두면 문서가
**391 × 157,643 px** 로 조판된다(A4 폭 794 px 에서는 19,298 px — 8.2배). `PRINT_CSS` 가 표에
`break-inside:avoid` 를 걸어 두어, 그 상태에서는 쪽나눔이 성립 못 하는 덩어리가 46개 생긴다.
→ iframe 에 A4 폭(794 × 1123 px)을 준다. **PDF 쪽수는 23 장으로 폭과 무관했고**(즉 `print()` 는
종이 폭으로 다시 조판한다), 프레임 시간도 iframe 유무와 무관하게 ~790 ms 였다 — 두 가설 다 틀렸다.

---

## 4. 사용자가 정한 것 — 바꾸기 전에 묻는다

- **앱 UI 는 영어만.** 한국어는 `.md` 문서와 코드 주석에만.
- **모든 변경은 테스트본 먼저**(`plate_builder_test.js` · `embed_test.html` · `layout_body_test.js`).
  운영은 **지시가 있을 때만**.
- **엔진은 상세를 정하지 않는다. 무엇이 참인지 말하고, 정하는 것은 시트다.** (`README.md`)
  → 겹친 부재를 **엔진이 알아서 깎지 않는다.** `clashPairs` · `byMark` 가 이미 있어 코드로는 가깝지만,
  이 원칙 때문에 막아 둔 것이다. 하려면 「`NOTCH … BY` 줄을 **제안**한다」 같은 중간 길로.
- **출력 포맷은 고객과의 약속**(`video/README.md`) — 승격 전 검사를 다 돌린다.
- **렌더링은 엔진이 하지 않는다.** 사진 같은 그림 · 애니메이션은 **IFC 로 블렌더에 넘긴다**(STL 아님 —
  IFC 는 부재마다 `IFCPLATE`/`IFCMEMBER` 에 부재번호가 붙고 원은 원으로, 구멍은 보이드로 간다).
  **한 방향이다** — 블렌더에서 고친 것은 시트로 안 돌아온다. 치수가 틀리면 셀을 고쳐 다시 내보낸다.
- **「코드를 숨기려고」 저장소를 비공개로 하는 것은 효과가 없다.** `plate_builder.js` 는 브라우저가
  받아야 돌아간다. PHP 가 숨는 까닭은 비공개 저장소라서가 아니라 **브라우저로 안 나가기 때문**이다.
- **PLATE3D 엔진을 PHP 로 옮기지 않는다** — 위 숫자(인천대교 DXF 56.6초 vs 공유호스팅 제한 30초)와,
  THREE 행렬 · PolyBool 을 다시 포팅해야 하는 비용 때문. **macroPIER 는 반대로 옮기는 것이 맞다**(1,294줄 · 의존 0).

---

## 5. 이어받는 법

### 승격 (테스트 → 운영)

```bash
git diff --stat origin/main -- plate3d/plate_builder_test.js   # 비어 있어야 한다
cp plate3d/plate_builder_test.js plate3d/plate_builder.js
# ?v= 는 두 군데 — 같이 올린다
#   macroBIM/plate3d/embed.html   plate_builder.js?v=
#   design/layout_body.js         embed.html?v=
```

시작 전 `STATUS.md` 「지금 누가 무엇을 잡고 있나」에 적고, 끝나면 지운다.
`quick_simpleconn.js?v=` 는 저 쌍에 딸린 것이 **아니다**.

### 검사 (승격 때는 전부)

```bash
cd plate3d/tools
npm install --no-save three@0.147.0 polybooljs exceljs playwright-core   # 스크래치가 비면
node lock_format.js        # 포맷 잠금 — 2 books · 15 dimstyle · 25 키워드 표
node check_tutorial.js     # 62
node check_taper.js        # 34
node check_notch.js        # 34
node check_samples_draw.js # 17권 전부 그려지나 — 12분쯤 걸린다 (GPU 없이 소프트 렌더)
cd ../../../design && node tools/check_sync_scope.js && node tools/check_menu_reset.js --prod
```

`check_samples_draw` 가 느린 것은 코드가 아니라 검사 방식 때문이다(위 DXF 시간 표). **줄이지 말 것** —
운영에 나가기 직전이 그 검사가 값을 하는 자리다.

### 함정 — 실제로 밟은 것

- **얕은 복제(shallow clone)에서는 「원격이 앞서 있다」가 거짓일 수 있다.** 세션 컨테이너가 52 커밋만
  받아 와서, 조상인 커밋이 절단면 밖에 있다는 이유로 push 가 거절됐다. `git fetch --unshallow` 로
  1,114 커밋을 받으니 fast-forward 였다. **그때 `--force` 를 집었으면 역사를 지웠다.**
- **`PolyBool.difference` 는 링을 다시 깐다.** 테이퍼의 두 링이 서로 다른 생성기에서 나오면 로프트가
  엉뚱한 모서리를 잇는다(605 kg 이 272 kg 으로 읽혔다). 두 링 모두 `ringsOf` 에서 낸다.
- **`layout_body_test.js` 를 `layout_body.js` 위에 덮지 않는다** — 바뀐 함수 하나만 옮긴다.

---

## 6. 남은 일

| | 크기 |
|---|---|
| **매뉴얼 인쇄가 실제로 나았는지 확인** — `?v=96` 에서 고쳤지만 **사용자 환경에서 재현 못 했다**(headless 에는 인쇄 미리보기가 없다). 안 나았으면 다음 수는 표의 `break-inside:avoid` 를 **머리만** 남기고 푸는 것. 물어볼 것: 브라우저 / macrobim.com 에서 누르는지 `embed_test.html` 직접인지 / 「뻗는다」가 미리보기가 안 뜨는 건지·빈 장인지·탭이 죽는지 | 작음 |
| **예제 목록에 없는 워크북 3권** — `COLNODE`(PARAM 시트를 가진 **유일한 매개변수 워크북** · `input` 의 모든 값이 PARAM 수식 · `CUT` 행 0, BOLT 가 판까지 뚫는다) · `SHOE`(실제 샵도면 · PART SCHEDULE 은 전사, **조립 위치는 추정**이라고 메이커 주석에 적혀 있다) · `XWING`(생성 스크립트 없음 — 손으로 만든 것). 파일은 있고 셋 다 오류 없이 그려지는데 `SAMPLES` 목록에 없어 **고객이 받을 수 없다.** 블러브 행 수 규칙이 둘이다 — 생성기 제작은 `rowCount` 그대로(82 · 69), 손 제작은 `rowCount − 3`(37). **사용자 확인 필요** | 작음 |
| **`PolyBool.union` 을 안 쓴다** — `difference`(빼기)와 `intersect` 뿐이라 **사각형과 원을 한 장으로 합칠 수가 없다.** 끝이 둥근 윤곽을 만들려면 큰 사각형에서 원으로 깎아내야 하고 시트가 읽히지 않게 된다. **lifting lug 의 어깨 아크를 macroPLATE 로 옮기는 것이 여기서 막혀 있다.** 라이브러리는 `union` 을 지원하므로 엔진에 넣는 것 자체는 작다 — 진짜 물음은 **문법을 어떻게 줄 것인가** | 중간 |
| **단면 카탈로그** — 속도로 차별화하려면 가장 값이 큰 수. KS D 3502 같은 출처가 필요하고, **숫자가 시트에 보이는 채로** 남아야 한다(「적힌 것을 그대로 보여준다」) | 중간 |
| **IFC 에 재질이 없다** — `IFCMATERIAL` 을 안 쓴다. 블렌더에서 입히면 되지만 「강종별 자동 색」 같은 건 안 된다 | 작음 |
| **Lifting lug → macroPLATE 이전** — 용접 · `bodyExt` · `bpMode` 를 뺀 데까지 왔다(테스트). 막힌 곳은 위 `union` | 중간 |

---

## 7. 다른 창에 전할 말 — macroPIER 를 PHP 로 옮기는 창에게

경계(공개=입력·위저드·그리기 / 비공개=형상 계산·도면 조립·좌표)는 **맞다.** 넷만 못 박고 가면 된다.

1. **지금 교각 화면은 `change` 6 · `input` 2 로 다시 그린다.** 글자마다 뜨는 건 그 둘뿐이니
   디바운스(300 ms)를 걸거나 `change` 로 바꾸면 된다. `REGEN` 버튼과 디바운스 패턴은 이미 있다.
2. **늦게 온 응답을 버려라.** 요청 A(3500) → B(4000) 인데 A 가 늦게 도착하면 화면이 3500 으로 덮인다.
   빠른 회선에서는 거의 안 나서 **고객 책상에서 터진다.** 요청에 번호를 붙여 마지막 것만 그리거나
   `AbortController` 로 끊는다. 「나중에 고치자」로 미루면 증상이 "가끔 치수가 이상하다" 라 원인을 못 찾는다.
3. **대조는 바이트로.** DXF 는 텍스트라 그냥 diff 가 된다. STL 은 삼각형 좌표를 허용오차로 비교한다.
   파라미터 조합을 정해 놓고 기계로 맞춘다 — "비슷해 보인다" 로 넘기면 고객 도면에서 터진다.
4. **대조가 끝나면 JS 엔진을 지운다.** 이 저장소는 이미 테스트/운영으로 한 번 갈려 있다.
   거기에 JS/PHP 라는 세 번째 축이 생기면 복사본이 조용히 갈라진다.

배포 길은 **이미 있다** — `design/SYNC.md` 「서버 자동 배포」. GitHub Actions 가 서버의 `_deploy.php` 를
부르면 서버가 저장소를 끌어간다. 새로 만들 것 없다.
