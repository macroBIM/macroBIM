# 3dwork

블로그 글에 넣는 3D 보기 화면을 둔다. 주제마다 폴더 하나.
GitHub Pages 주소: `https://macrobim.github.io/macroBIM/3dwork/<주제>/`

| 폴더 | 내용 |
|---|---|
| `p51-mustang/` | P-51D 머스탱 전체 기체. `index.html` · `viewer.js`(three.js 묶음) · `exterior.bin` · `interior.bin`. 주소 뒤에 `?lang=ko` 또는 `en`, `&paint=rokaf18` |
| `p51-mustang/wing/` | P-51D 머스탱 주익. 가벼운 보기 화면(시험). `index.html` · `app.js`(three.js 0.160 묶음) · `wing.glb`(meshopt 압축) |
| `p51-mustang/img/` | 글에 쓰는 그림. NACA TN 3080(1954) 그림 1 은 미국 정부 간행물 |
| `merlin/` | 멀린 V-1650-7 엔진. 시동 · 회전수 · 고도를 직접 조종하는 보기 화면. `index.html` · `viewer.js`(three.js 묶음, 형상도 여기서 만든다) · `env.bin`(환경 반사). 주소 뒤에 `?lang=ko` 또는 `en` |
| `merlin/img/` | 글에 쓰는 그림. 고도별 출력 그래프와 대표 이미지는 직접 만든 것 |
| `spitfire/` | 스핏파이어 Mk IX 전체 기체. `index.html` · `viewer.js` · `part-*.js`(three.js 묶음, 형상도 여기서 만든다). 판을 바꿀 때는 `part-*` 이름이 달라지므로 통째로 갈아 넣는다. 주소 뒤에 `?lang=ko` 또는 `en`, `&paint=je_j_en398` |
| `spitfire/wing/` | 날개 모양 다섯 가지 비교 화면(유도항력 · 두께). `index.html` 하나 |
| `spitfire/img/` | 글에 쓰는 그림. 모두 이 모델을 찍은 것 |

여기에는 완성된 보기 화면과 모델 파일만 둔다. 원본 도면, 교범, 치수 데이터는 두지 않는다.
글 주소에 들어가므로 폴더 이름은 바꾸지 않는다.

`app.js` 와 `viewer.js` 에는 three.js (MIT) 가 묶여 있다.
