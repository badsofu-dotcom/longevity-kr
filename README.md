# 역노화연구소 | longevity.kr

## 배포 전 보호 설정

HTML, CSS, JavaScript 변경 후 저장소 루트에서 `node .github/protect.cjs` 실행 후 `node .github/protect.cjs --check`로 검증하세요. 갱신된 HTML과 자산을 함께 커밋해야 합니다. 별도의 런타임 빌드는 없습니다. 저장소의 줄바꿈은 LF로 유지하세요.

- CSP와 SHA-384 무결성 검사는 페이지별로 생성됩니다. 새 외부 서비스는 필요한 페이지의 통신 허용 목록만 수정하세요. 관리자 화면은 15분간 사용하지 않으면 잠깁니다.
- 관리자 키와 비공개 자격 증명은 공개 저장소에 저장하지 않습니다. 보안 정책 참고: https://github.com/OWASP/CheatSheetSeries/blob/master/cheatsheets/Content_Security_Policy_Cheat_Sheet.md

현재 운영 버전은 DNA in Motion입니다. GitHub Pages에서 main 브랜치의 루트를 사용하며 CNAME과 .nojekyll을 유지해 주세요.

- index.html, css/dna.css, js/dna.js와 assets/dna* 파일이 3D 사이트를 구성합니다. 별도 빌드 없이 정적 서버에서 실행합니다.
- 커뮤니티 주소와 이메일은 data/links.json에서 읽습니다. 연구 자료는 배포 시점의 data/news.json이 js/dna.js에 포함돼 있어 변경 시 다시 번들링해야 합니다.
- 첫 화면에서 음악 자동재생을 시도하며, 차단 시 첫 상호작용에서 다시 시도합니다. 음파 버튼으로 소리를 전환합니다. 위아래 스크롤은 장면 전환, 좌우 드래그는 회전, 구체 터치는 분산과 재결합입니다.
- 'Meanwhile' by Scott Buckley · https://www.scottbuckley.com.au/library/meanwhile/ · CC BY 4.0 https://creativecommons.org/licenses/by/4.0/ (도입부 2.23초 제거, MP3 재압축, 페이드인 및 반복 재생).
- /admin/은 집계 전용입니다. 관리자 키는 저장소나 URL에 넣지 마세요. 분실·유출 시 Supabase SQL Editor에서 update ll_metrics.owner_key set access_key = default; 로 교체합니다. 통계는 운영 도메인에서만 전송합니다.
- 공개 코드: https://github.com/lusionltd/WebGL-Scroll-Sync 및 https://github.com/canxerian/lusion-reverse-engineered . 라이선스는 assets/dna-licenses.txt에 있습니다.

<details><summary>이전 버전 운영 문서 (현재 버전에는 적용되지 않음)</summary>

## 새 첫 화면 사용법

- 휴대폰에서 7일 기록·입문·뉴스 상세 창의 상단 손잡이나 제목을 아래로 끌어요. 짧게 끌다 놓으면 돌아가고 빠르게 쓸거나 충분히 내리면 닫혀요. 닫기 버튼도 그대로 사용할 수 있어요.
- 화면이 다음 섹션으로 이동하는 중에도 손을 대거나 휠을 돌리면 직접 움직일 수 있어요. 기기의 동작 줄이기를 켜면 자동 정렬과 탄성 효과가 꺼져요.

- 오늘의 루틴: 햇빛, 식물성 단백질, 걷기, 잠들기 전 화면 줄이기 중 실천한 카드를 눌러요. 카드 전체가 버튼이라 오른쪽 위 ‘+’만 정확히 누를 필요가 없어요. 다시 누르면 체크가 풀려요.
- 새싹 토끼: 토끼를 누르면 남은 루틴 중 하나를 제안해요. 네 개를 다 채우면 웃는 표정과 축하 효과, ‘당근카페에 오늘 루틴 인증하기’ 버튼이 나와요. 인증은 직접 글을 올리는 방식이에요.
- 날짜와 7일 기록: 상단 날짜나 ‘7일 기록’을 눌러 오늘을 포함한 일주일을 봐요. 날짜 양옆 화살표로 하루씩 옮길 수도 있어요. 지난날은 읽기 전용이고, ‘오늘로 돌아가기’나 하단 ‘홈’ 또는 ‘루틴’을 누르면 다시 오늘을 기록할 수 있어요.
- 화면 이동: 휴대폰 하단의 홈·루틴·입문·뉴스·채널로 이동해요. 위쪽 메뉴에서는 연구소 소개도 열 수 있어요. 넓은 화면에서는 왼쪽에 토끼와 소개, 오른쪽에 기록판이 놓여요.
- 입문과 뉴스: 입문 카드는 좌우로 넘기고 눌러서 읽어요. 모바일은 아래에서 읽기 창이 열리고, 데스크톱은 카드 안에 내용이 펼쳐져요. 뉴스 상세에는 연구의 한계와 원문 주소가 있어요.

이 ZIP의 배포본은 같은 브라우저에서 새로고침해도 루틴 기록이 남아요. 별도 비공개 미리보기는 화면을 새로고침하면 초기화돼요. 저장 기능을 확인할 때는 ZIP을 풀고 아래의 로컬 서버나 실제 배포 주소를 이용해 주세요.

## 공개 전 빠른 확인

1. ZIP을 풀고 `index.html`, `CNAME`, `.nojekyll`, `assets`, `css`, `data`, `js`가 같은 위치에 있는지 확인해요. ZIP 파일 자체나 그 바깥 폴더를 올리지 말고, 압축 해제한 내용 전체를 저장소 최상위에 넣어요.
2. `data/links.json`의 `email`은 `bunniesfarm@naver.com`이에요. 주소를 바꾸려면 이 값만 수정하고 푸터의 메일 링크를 확인해요.
3. 로컬 확인은 아래의 HTTP 서버를 사용해요. 파일 탐색기에서 HTML을 더블 클릭하면 브라우저가 JSON 파일 요청을 막을 수 있어요.
4. 이미 같은 저장소와 도메인을 사용 중이면 파일만 갱신해요. 도메인을 새로 연결할 때만 아래 DNS 절차를 진행해요. 기존 사이트를 먼저 백업하고, 메일·소유권 인증 레코드는 유지해요.

## Windows에서 미리 보기

Python 3가 설치돼 있다면 압축을 푼 폴더에서 PowerShell을 열고 아래 명령을 실행해요. 설치된 실행기가 `python`이라면 맨 앞의 `py` 대신 `python`을 입력해요.

```powershell
py -m http.server 8000 --bind 127.0.0.1
```

브라우저 주소창에 `http://127.0.0.1:8000/index.html`을 입력해요. 종료는 PowerShell에서 Ctrl+C를 눌러요. 이 과정은 로컬 확인용일 뿐 GitHub Pages 운영에는 Python이 필요 없어요.

## 운영할 때 주로 바꿀 파일

| 해야 할 일 | 파일 | 수정 내용 |
| --- | --- | --- |
| 논문 뉴스 발행 | `data/news.json` | 배열 안에 논문 1편당 객체 1개 추가 |
| 채널과 문의 주소 변경 | `data/links.json` | `email`, 각 채널의 `url`, `name`, `description` |
| 토끼 교체 | `assets/mascot.svg` | 같은 이름의 투명 SVG로 덮어쓰기 |
| 루틴과 입문 그림 교체 | `assets/habit-*.webp`, `assets/guide-*.webp` | 루틴 정사각형 4장, 입문 가로세로 5:4 그림 4장. 투명 배경과 파일명을 유지 |
| 공유 썸네일 교체 | `assets/og.png` | 1200×630px PNG |
| 탭·헤더·홈 화면 로고 변경 | `favicon.svg`, `apple-touch-icon.png` | 정사각형 SVG, 180×180px PNG |
| 디자인 조정 | `css/base.css`, `css/style.css` | 색·폰트·간격·모션 변수, 헤더·입문·뉴스·채널·읽기 창 |
| 첫 화면 조정 | `css/today.css` | 날짜, 토끼, 루틴 카드, 주간 기록, 하단 탭과 404 화면 |
| 검색·공유 정보 변경 | `index.html` | 메타 태그, 공유 문구, Organization 구조화 데이터 |

텍스트는 UTF-8로 저장해요. JSON에서는 키와 문자열 양쪽에 큰따옴표를 사용하고, 마지막 항목 끝에는 쉼표를 붙이지 않아요. 문장 안에서 큰따옴표를 쓸 때는 `\"`처럼 앞에 역슬래시 하나를 붙여요.

### 뉴스 한 편 추가하기

1. 논문 원문이나 PubMed에서 제목·연구 설계·연구 대상·결과·발표일·DOI가 일치하는지 확인해요.
2. `data/news.json`에서 기존 객체 하나를 여는 중괄호부터 닫는 중괄호까지 복사해요. 마지막 객체 뒤에 쉼표를 넣고, 배열의 마지막 `]` 바로 앞에 붙여 넣어요.
3. 아래 표에 맞게 값을 모두 바꿔요. 저장 후 새로고침하면 `date` 최신순으로 정렬되고, 첫 세 편 다음부터는 ‘더 보기’로 세 편씩 열려요. HTML이나 JS는 편집하지 않아도 돼요.
4. 카드의 ‘자세히 읽기’에서 요약·연구의 한계·오늘 해볼 일·학술지·태그를 확인하고, ‘원문 보기’가 해당 연구로 연결되는지 확인해요. 파일을 커밋하면 다음 배포에 반영돼요. 자동으로 논문을 수집하거나 매주 예약 발행하지는 않아요.

| 필드 | 작성 기준 |
| --- | --- |
| `id` | 중복되지 않는 짧은 식별자. 예: `everyday-walking-cadence` |
| `date` | 논문이 온라인에 공개된 날짜, `YYYY-MM-DD` |
| `title` | 쉬운 한국어 제목. 확인 전 자료는 반드시 `[샘플]`로 시작 |
| `summary` | 세 문장을 한 문자열로 작성. 첫 문장은 목록 미리보기이므로 대상·결과의 의미가 과장되지 않게 써요. |
| `evidence` | `인간 RCT`, `메타분석·리뷰`, `관찰연구`, `동물·세포실험` 중 하나를 그대로 사용 |
| `limitations` | 참가자 특성, 추적 기간, 측정법과 같은 해석의 한계 |
| `takeaway` | 일상에서 시도할 작은 행동. 직접 연구한 결과와 생활 제안을 구분해요. |
| `journal`, `year` | 학술지명과 연도. 연도는 숫자로 작성 |
| `sourceUrl` | 검증한 DOI 또는 PubMed의 전체 HTTPS 주소. 검증 전 샘플은 빈 문자열 `""`로 두면 원문 버튼이 생기지 않아요. |
| `tags` | 문자열 배열. 예: `["걷기", "신체 활동"]`. 첫 태그가 `걷기`, `수면`, `영양`이면 해당 사진이, 그 외에는 독서 사진이 나와요. |

관찰연구라면 ‘관련이 있었어요’처럼 표현하고, 동물·세포에서 본 결과를 사람에게 그대로 적용하지 않아요. 무작위 비교 연구도 유의한 차이가 없었던 주요 결과를 빼지 않아요. 검증되지 않은 내용을 채워 넣지 말고 공개용 파일에는 검증을 마친 자료를 사용하는 편이 좋아요.

자료가 깨졌다면 먼저 아래 두 명령으로 JSON 문법을 확인해요. 배열이 비면 준비 안내가 나오고, 일부 잘못된 항목이나 중복 ID는 제외되며, 전체 파일을 읽지 못하면 ‘다시 시도’ 버튼이 나와요.

```powershell
Get-Content -Raw -Encoding UTF8 .\data\news.json | ConvertFrom-Json
Get-Content -Raw -Encoding UTF8 .\data\links.json | ConvertFrom-Json
```

초기 세 편은 실제 논문이에요. 발표일은 학술지의 온라인 공개일을 기준으로 표시했어요.

| 대상 | 학술지 | 논문 확인 |
| --- | --- | --- |
| 일상 보행과 사망 위험의 관련성 | JAMA Network Open | [원문 DOI](https://doi.org/10.1001/jamanetworkopen.2026.40122) · [PubMed 42912394](https://pubmed.ncbi.nlm.nih.gov/42912394/) |
| 당뇨병 전단계 성인의 수면 상담 | Nursing Research | [원문 DOI](https://doi.org/10.1097/NNR.0000000000000957) · [PubMed 42910621](https://pubmed.ncbi.nlm.nih.gov/42910621/) |
| 한국 중년층의 영양 문제 | Korean Journal of Community Nutrition | [원문 DOI](https://doi.org/10.5720/kjcn.2026.00206) · [PubMed 42425749](https://pubmed.ncbi.nlm.nih.gov/42425749/) |

### 채널과 문의 이메일

모든 카페 버튼은 `data/links.json`의 `daangn` 주소를 함께 사용해요. 나머지 ID `youtube`, `instagram`, `threads`, `tiktok`, `x`도 바꾸지 않고 유지해요. 이메일은 `mailto:` 없이 주소만 입력하고, 채널에는 `https://`로 시작하는 전체 주소를 넣어요.

주소가 바뀌면 검색 로봇도 처음부터 같은 정보를 보도록 `index.html`의 `#organization` 안 `sameAs` 배열과 `<noscript>` 안 카페 주소도 맞춰 주세요. 실행 중에는 JSON으로 주소와 구조화 데이터를 갱신해요. ‘인증하기’는 카페로 이동하는 링크예요. 글을 자동으로 쓰거나 루틴 기록을 전송하지 않아요.

### 마스코트·공유 이미지

새싹 토끼는 투명 배경의 3D 렌더링 이미지 두 장을 SVG 안에 담았어요. 새 마스코트는 가급적 기존과 같은 360:400 비율과 여백의 투명 SVG로 준비해요. `assets/mascot.svg` 하나만 바꾸면 첫 화면, 카페 카드와 오류 화면의 캐릭터가 함께 바뀌어요. 새 그림에 맞게 `index.html`과 `404.html`의 대체 문구도 확인해요.

기본 표정은 `mascot.svg`, 네 가지를 마친 표정은 같은 파일의 `mascot.svg#joy`로 불러와요. 기존 파일에서 두 표정을 편집하려면 `id="joy"`, `.rabbit`, `.rest`, `.laugh`와 상단의 `:target` 규칙을 유지해요. 한 가지 표정의 일반 SVG로 교체해도 작동하지만 완료할 때 표정은 바뀌지 않아요. 떠오르기, 축하 효과와 말풍선은 별도로 동작해요.

공유 이미지와 로고는 자동으로 다시 만들어지지 않아요. 새 캐릭터와 슬로건을 넣은 1200×630px PNG를 `assets/og.png`로 저장해요. 다른 이름을 쓰면 `index.html`의 `og:image`와 `twitter:image`를 모두 수정하고, 실제 내용에 맞게 두 이미지 설명도 바꿔요. 캐시 때문에 이전 이미지가 계속 보이면 파일명을 바꾸고 두 메타 태그를 함께 갱신해요.

## GitHub Pages와 도메인 연결

### 배포 파일 올리기

1. 사이트를 올릴 저장소를 정하고, 기존 사이트라면 먼저 현재 버전을 백업해요. 공개되는 파일에 비공개 자료나 키가 없는지 확인해요.
2. 저장소의 `main` 브랜치 최상위에 압축을 푼 내용 전체를 올려요. 이전 버전에서 교체하는 경우 `index.html`만 바꾸면 안 돼요. 새 `css/today.css`, `assets/sky.svg`, 루틴 그림 4장과 수정한 JS·CSS도 한 번에 올려요. 이미 설정한 문의 이메일과 직접 추가한 뉴스는 두 JSON 파일에 먼저 병합해요. GitHub 웹 업로드를 사용했다면 빈 파일인 `.nojekyll`도 보이는지 확인해요. 누락됐다면 저장소 루트에 같은 이름으로 빈 파일을 추가해요.
3. 저장소의 Settings → Pages → Build and deployment에서 Source를 Deploy from a branch로 선택하고, 브랜치 `main`과 폴더 `/(root)`를 고른 뒤 Save를 눌러요. 진행 상태는 Actions에서 확인해요. [GitHub 공식 배포 경로 안내](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

### 도메인 소유권 확인과 DNS

1. 먼저 소유 계정 또는 조직의 Settings → Pages에서 도메인 추가를 선택하고 `longevity.kr`을 입력해요. GitHub가 표시하는 TXT 레코드의 이름과 값을 그대로 DNS 관리 화면에 추가하고 Verify를 눌러요. 인증 뒤에도 TXT 레코드를 유지해요. 기존에 다른 사이트가 쓰던 도메인이라면 연결이 바뀔 수 있으니 담당자와 전환 시점을 먼저 확인해요. [도메인 소유권 확인 안내](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/verifying-your-custom-domain-for-github-pages)
2. 웹 트래픽을 바꾸기 전에 저장소의 Settings → Pages → Custom domain에 `longevity.kr`을 입력하고 Save를 눌러요. 루트의 `CNAME` 한 줄은 `longevity.kr`이에요. 이 파일만 올린다고 저장소의 도메인 설정까지 완료되지는 않아요. [GitHub 도메인 설정 안내](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site)
3. DNS 관리 화면에서 아래와 같이 루트 도메인용 A 레코드 네 개를 설정해요. 기존 웹 연결을 교체할 때는 충돌하는 A·AAAA·ALIAS·ANAME만 검토해요. 이메일용 MX, SPF·DKIM·DMARC, 소유권 인증용 TXT는 그대로 둬요. [GitHub Pages 공식 DNS 값](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site)

| 종류 | 호스트 | 값 |
| --- | --- | --- |
| A | `@` | `185.199.108.153` |
| A | `@` | `185.199.109.153` |
| A | `@` | `185.199.110.153` |
| A | `@` | `185.199.111.153` |
| CNAME, 선택 | `www` | `<저장소 소유자>.github.io` |

`@`는 루트 도메인을 뜻해요. DNS 업체에 따라 이 칸을 비우거나 도메인 전체를 입력해요. `www`의 값에는 실제 GitHub 사용자명 또는 조직명을 넣고 저장소명, 경로, `https://`는 넣지 않아요. 임의의 모든 하위 도메인을 가리키는 와일드카드 레코드는 만들지 않아요. [GitHub Pages의 도메인 관리와 리디렉션](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site)

### 접속 확인과 HTTPS

Windows PowerShell에서 첫 명령으로 A 레코드 네 개를 확인해요. 두 번째 명령은 `www`도 설정한 경우에만 사용해요.

```powershell
Resolve-DnsName longevity.kr -Type A
Resolve-DnsName www.longevity.kr -Type CNAME
```

저장소의 Settings → Pages에서 DNS 확인과 인증서 발급이 끝나면 Enforce HTTPS를 켜요. 옵션이 바로 활성화되지 않을 수 있어요. [GitHub HTTPS 설정 안내](https://docs.github.com/en/pages/getting-started-with-github-pages/securing-your-github-pages-site-with-https)

이 배포본의 기준 주소는 [longevity.kr](https://longevity.kr/)이에요. 실제 연결 후 첫 화면, `/data/news.json`, `/data/links.json`, `/assets/og.png`, 존재하지 않는 경로의 오류 페이지를 확인해요. 검색 등록용 `robots.txt`와 `sitemap.xml`은 루트에 있어요. 네이버와 구글의 인증 메타 태그는 `index.html`의 주석을 해제하고 각 서비스가 발급한 값으로 바꿔요.

## 저장 방식과 유지 관리

- `js/storage.js`는 루틴을 현재 브라우저의 localStorage에 저장해요. 키는 `longevity.kr:v1:habits`예요. 로그인, 서버 전송, 분석 스크립트는 없어요.
- `js/routine.js`는 한국시간 기준 오늘을 포함한 7일만 남겨요. 자정과 화면 복귀 때 날짜를 다시 확인해요. 기록은 다른 기기, 앱 내 브라우저, 다른 도메인과 공유되지 않으며 사이트 데이터 삭제 시 사라져요. 저장이 차단되면 안내 문구와 함께 현재 화면에서만 동작해요.
- `js/guide.js`는 기본 가로 스크롤·스냅과 마우스 드래그, 키보드 조작을 처리해요. 720px 미만에서는 아래에서 열리는 읽기 창을, 그 이상에서는 카드 안 펼침을 사용해요.
- `js/app.js`는 헤더, 채널, 대화상자, 하단 메뉴와 카페 바로가기를 담당해요. 첫 카페 버튼을 지나 아래로 스크롤하면 하단 탭 위에 카페 바로가기가 나오고, 카페 카드가 보이면 중복되지 않게 사라져요.
- `js/news.js`의 `loadNews()`만 같은 형식의 배열을 반환하도록 바꾸면 뉴스 제공처를 교체할 수 있어요. 현재는 정적 파일만 읽어요.
- 첫 화면 글자는 Pretendard를 경량화하고 이름을 변경한 `Sprout Text`로 표시해요. 새 글자는 CDN의 Pretendard Variable과 기기 글꼴을 순서대로 사용해요. 서체와 SVG 아이콘의 라이선스는 `assets/licenses/`에 함께 넣었어요.

다른 도메인으로 이전할 때는 `CNAME`, 저장소 설정, DNS뿐 아니라 canonical, JSON-LD, 공유 이미지 URL, `robots.txt`, `sitemap.xml`도 함께 수정해요. `404.html`은 사용자 도메인의 루트 경로를 기준으로 하므로 프로젝트 하위 경로에서만 운영할 때는 이 파일의 경로도 맞춰 주세요.

</details>
