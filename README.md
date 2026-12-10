# 🎨 icebreak-draw · 그림 공유 아이스브레이킹 웹앱

참여자가 휴대폰으로 얼굴을 그리고 한두 줄 소개글을 써서 **위로 쓸어 올리면**, 강의실 프로젝터 화면으로 그림이 날아가 둥둥 떠다니는 아이스브레이킹용 웹앱입니다.
Vite + 순수 JavaScript로 만들었고, Firebase Realtime Database로 실시간 연결하며, Vercel로 배포합니다.

![왼쪽은 참여자 그림판, 오른쪽은 강의실 화면](docs/preview.png)

## 바로 쓰기

| 화면 | 주소 | 누가 |
| --- | --- | --- |
| 🖥️ 강의실 화면 | https://icebreak-draw.vercel.app/screen.html | 강사가 프로젝터에 띄움 |
| 📱 참여자 화면 | https://icebreak-draw.vercel.app/draw.html | 참여자 (강의실 화면의 QR로 들어옴) |

1. 강의실 컴퓨터에서 **강의실 화면**을 열고 `F11`(Mac은 `Ctrl+Cmd+F`)로 전체화면을 켭니다.
2. 참여자는 화면 오른쪽 위의 **QR**을 휴대폰 카메라로 찍습니다. 와이파이가 달라도, LTE여도 됩니다.
3. 닉네임 → 얼굴 그리기 → (선택) 💬 글쓰기 → 주황 손잡이를 **위로 쓸어 올리기**. 그림이 강의실 화면 아래에서 날아 들어옵니다.

main 브랜치에 코드를 올리면 Vercel이 자동으로 다시 배포합니다.

## 새 워크숍을 시작할 때

1. ⚙ → 비밀번호 → **📸 모음 저장**으로 지난 그림을 PDF로 남겨 둡니다.
2. **🧹 전체 초기화**로 그림을 모두 지웁니다. (주제는 남아 있음)
3. **✏️ 주제 바꾸기**로 오늘의 주제를 입력합니다. 참여자 휴대폰에도 바로 바뀝니다.

## 주요 기능

### 📱 참여자 화면 (`draw.html`)
- 처음에 닉네임 입력, 위쪽에 오늘의 주제 표시 (강사가 바꾸면 바로 반영)
- 터치로 그리기: 펜 색상 6가지, 굵기 3단계, 🧽 지우개, 🗑️ 전체 지우기 (실수 방지로 두 번 눌러야 지워짐)
- 💬 **글쓰기**: 지우개 오른쪽 버튼. 그림 아래에 들어갈 소개글을 40자, 두 줄까지 쓰고 그림 위에서 미리 봄
- 아래 주황 손잡이를 **위로 쓸어 올리면** 종이가 날아가며 전송되고 "전송 완료!" 표시 (톡 눌러도 전송)
- 보낸 뒤 새 종이가 올라와서 여러 번 보낼 수 있음. 그림 없이 글만 보내도 됨

### 🖥️ 강의실 화면 (`screen.html`)
- 위쪽 노란 띠: 왼쪽에 **오늘의 주제와 도착한 그림 수**, 맨 오른쪽에 **접속용 QR**
- 새 그림이 화면 아래에서 날아 들어온 뒤 카드로 **둥둥 떠다님**. 카드에는 그림, 소개글, 닉네임
- 그림이 많아질수록 카드가 작아지고 서로 밀어내 덜 겹침. 마우스를 올리면 그 카드는 잠깐 멈춤
- 카드를 클릭하면 크게 보기

![강의실 화면](docs/screen.png)

### ⚙ 강사 메뉴
오른쪽 아래 ⚙ 버튼 → 비밀번호 입력 → 화면 아래에 버튼 줄이 나타납니다.

| 버튼 | 하는 일 |
| --- | --- |
| ✏️ 주제 바꾸기 | 새 주제를 입력하면 강의실 화면과 모든 참여자 휴대폰에 바로 반영 |
| 🔲 격자로 보기 / 🫧 둥둥 띄우기 | 카드를 줄 맞춰 볼지, 둥둥 떠다니게 할지 전환 |
| 🙈 그림 숨기기 | 누른 뒤 카드를 클릭하면 숨김/다시 보이기. 숨긴 그림은 개수와 모음 저장에서 빠짐 |
| 📸 모음 저장 | 숨기지 않은 그림을 닉네임·소개글과 함께 **A4 가로 PDF**로 저장 (한 쪽에 10장, 많으면 여러 쪽) |
| 🧹 전체 초기화 | 받은 그림을 모두 지움 (확인 창이 한 번 더 뜸, 되돌릴 수 없음) |
| 🔒 | 강사 메뉴 닫기 (같은 창에서는 새로고침해도 열린 상태를 기억) |

**📸 모음 저장 예시** (쪽마다 주제·날짜·장수, 오른쪽 아래 쪽 번호. 파일 이름은 `icebreak-album_날짜.pdf`)

![모음 저장 PDF 예시](docs/album.png)

### 🎨 디자인
밝고 경쾌한 노랑·주황 톤, Pretendard 폰트, 강의실 화면은 멀리서도 보이는 큰 글씨

![쓸어 올리면 강의실 화면으로 날아가는 모습 (이전 버전 화면)](docs/swipe-demo.gif)

## 내 컴퓨터에서 실행하기

1. [Node.js](https://nodejs.org) LTS 버전을 설치합니다.
2. 저장소를 내려받고 폴더에서 아래 명령을 실행합니다.

```bash
git clone https://github.com/EduThinking/icebreak-draw.git
cd icebreak-draw
npm install
npm run dev
```

3. 브라우저에서 `http://localhost:5173` 을 엽니다.
   - 강의실 화면: `http://localhost:5173/screen.html`
   - 두 화면을 한 페이지에 나란히 보기 (시연·영상 녹화용): `http://localhost:5173/preview.html`
   - 휴대폰을 같은 와이파이에 두면 강의실 화면의 QR로 바로 접속할 수 있습니다.

## 설정 바꾸기

`src/config.js` 에서 바꿉니다.

```js
export const CONFIG = {
  defaultTopic: '나를 소개합니다', // 처음 주제 (강사 메뉴에서 언제든 바꿀 수 있음)
  adminPassword: '7495',           // 강사 메뉴 비밀번호
  room: 'main',                    // Firebase에 저장되는 방 이름 (반마다 다르게 쓰려면 바꾸기)
};
```

> 비밀번호는 화면 코드에 그대로 들어 있어 공개 저장소에서는 누구나 볼 수 있습니다. 장난을 막는 정도의 간단한 잠금입니다.

## 배포 방법

이 저장소는 Vercel 프로젝트 `icebreak-draw` 와 연결되어 있어 **main에 올리면 자동 배포**됩니다. 다른 곳에 배포하려면:

```bash
npm run build
```

`dist/` 폴더에 정적 파일(`index.html`, `draw.html`, `screen.html`, `preview.html`, `assets/`)이 만들어집니다.

- **Vercel / Netlify**: 저장소를 연결하고 빌드 명령 `npm run build`, 출력 폴더 `dist`
- **GitHub Pages**: `npm run build -- --base ./` 로 빌드한 뒤 `dist/` 를 올리기

배포한 주소로 강의실 화면을 열면 QR에도 그 주소가 들어갑니다.

## Firebase 연결하기 (처음 한 번)

이 저장소에는 이미 Firebase 설정값이 들어 있습니다. 새 Firebase 프로젝트로 옮기거나 저장소를 복사해 쓸 때 아래 순서를 따르세요.

`src/firebase-config.js` 에 Firebase 설정값을 넣으면, 휴대폰에서 보낸 그림이 인터넷을 통해 강의실 화면에 실시간으로 뜹니다. 주제 바꾸기, 숨기기, 전체 초기화도 모든 화면에 바로 반영됩니다. 무료 요금제(Spark)로 충분합니다.

### 1. Firebase 프로젝트 만들기
1. [Firebase 콘솔](https://console.firebase.google.com)에 구글 계정으로 로그인합니다.
2. **프로젝트 만들기** → 이름 입력(예: `icebreak-draw`) → 나머지는 기본값으로 진행합니다.

### 2. Realtime Database 만들기
1. 왼쪽 메뉴 **빌드(Build) → Realtime Database** → **데이터베이스 만들기**
2. 위치는 한국에서 가까운 **싱가포르(asia-southeast1)** 를 고릅니다.
3. 보안 규칙은 **잠금 모드**로 시작합니다.
4. 만들어진 뒤 **규칙(Rules)** 탭을 열고, 이 저장소의 [`database.rules.json`](database.rules.json) 내용을 통째로 붙여 넣은 다음 **게시(Publish)** 를 누릅니다.

### 3. 웹 앱 등록하고 설정값 복사하기
1. 왼쪽 위 ⚙️ **프로젝트 설정** → 아래쪽 **내 앱**에서 웹 아이콘(`</>`)을 누릅니다.
2. 앱 이름을 입력하고 **앱 등록** (Firebase 호스팅 체크는 안 해도 됩니다)
3. 화면에 나오는 `firebaseConfig = { ... }` 의 값들을 [`src/firebase-config.js`](src/firebase-config.js) 에 그대로 옮겨 적습니다.
   - `databaseURL` 이 안 보이면 Realtime Database 화면 위쪽의 주소(`https://...firebasedatabase.app`)를 복사해 넣으세요.

### 4. 실행해서 확인하기
```bash
npm run dev
```
- 컴퓨터에서 `http://localhost:5173/screen.html` 을 엽니다. 왼쪽 아래 ⚠️ "로컬 모드" 표시가 사라졌다면 연결된 것입니다.
- 휴대폰을 **컴퓨터와 같은 와이파이**에 연결하고 강의실 화면의 QR을 찍어 그림을 보내 보세요.
- 다른 와이파이나 LTE에서도 접속하게 하려면 아래 "배포 방법"으로 인터넷에 올리면 됩니다.

> 웹용 Firebase 설정값은 원래 브라우저에 공개되는 값이라 저장소에 올려도 됩니다. 데이터는 보안 규칙이 지킵니다.

### ⚠️ 보안 규칙이 바뀌면 다시 게시하기

`database.rules.json` 이 바뀌면(예: 소개글 기능을 넣을 때 `message` 항목이 추가됨) Firebase 콘솔 → Realtime Database → **규칙** 탭에 새 내용을 붙여 넣고 **게시**해야 합니다. 게시하지 않으면 새 항목이 들어간 그림은 저장에 실패하고, 강의실 화면 왼쪽 아래에 "❌ 저장에 실패했어요" 안내가 뜹니다.

### 데이터 구조와 보안 규칙
```
rooms/
  main/                 ← src/config.js 의 room 이름
    topic: "나를 소개합니다"
    drawings/
      {자동 id}: { nickname, image(JPEG data URL), message(선택), createdAt, hidden }
```
보안 규칙은 정해진 모양의 데이터만 저장되게 막습니다. 닉네임 20자 이하, JPEG 그림 400KB 미만, 소개글 40자 이하, 주제 100자 이하이고, 그 밖의 값과 경로에는 쓸 수 없습니다.
다만 로그인 기능이 없어서, 주소를 아는 사람은 주제를 바꾸거나 그림을 지울 수 있습니다. 강사 비밀번호도 화면에서만 확인하는 간단한 잠금입니다. 아이스브레이킹 용도로는 충분하지만, 더 막으려면 Firebase Authentication을 붙이면 됩니다.

### 동작 모드
| 모드 | 언제 | 그림 전달 범위 |
| --- | --- | --- |
| Firebase | `firebase-config.js` 에 `apiKey` 가 있을 때 | 인터넷으로 모든 기기 |
| 로컬 | 설정값이 비어 있을 때 | 같은 컴퓨터·같은 브라우저의 탭끼리 |
| 미리보기 | `preview.html` 안에서 | 그 페이지 안의 두 화면끼리 (새로고침하면 사라짐) |

### 개발용: Firebase 에뮬레이터로 테스트하기
실제 프로젝트 없이 내 컴퓨터에서 시험해 볼 수 있습니다. (Java 필요)
```bash
npx firebase-tools emulators:start --only database --project demo-icebreak
```
그다음 `.env.local` 파일에 `VITE_FIREBASE_EMULATOR=127.0.0.1:9000` 을 적고, `firebase-config.js` 에 `apiKey: 'demo'`, `projectId: 'demo-icebreak'`, `databaseURL: 'http://127.0.0.1:9000?ns=demo-icebreak-default-rtdb'` 를 넣어 `npm run dev` 로 실행합니다.

## 파일 구성

```
index.html          시작 페이지
draw.html           참여자 화면
screen.html         강의실 화면
preview.html        두 화면 나란히 보기
src/config.js       기본 주제, 비밀번호, 방 이름
src/firebase-config.js  Firebase 설정값 (여기에 붙여 넣기)
src/store.js        데이터 저장소 (Firebase / 로컬 / 미리보기 자동 선택)
src/draw.js         그림판 동작 (그리기, 글쓰기, 쓸어 올려 보내기)
src/screen.js       강의실 화면 동작 (카드, 강사 메뉴)
src/float.js        카드가 둥둥 떠다니는 효과
src/album.js        모음 저장 (A4 가로 PDF 만들기)
src/preview.js      미리보기 페이지 (두 화면 사이 데이터 전달)
src/safe-storage.js 저장소가 막힌 환경에서도 안전하게 쓰는 도우미
src/*.css           디자인
database.rules.json Realtime Database 보안 규칙
firebase.json       Firebase 도구 설정 (규칙 배포, 에뮬레이터)
docs/               README 이미지
```

### 데이터 저장소 함수

화면 코드는 `src/store.js` 의 함수 다섯 개만 씁니다. 다른 서비스로 바꾸고 싶으면 이 파일만 고치면 됩니다.

| 함수 | 하는 일 |
| --- | --- |
| `subscribe(fn)` | 주제·그림 목록이 바뀔 때마다 `fn(state)` 호출 |
| `setTopic(topic)` | 오늘의 주제 바꾸기 |
| `addDrawing({ nickname, image, message })` | 그림 추가 (`image`는 JPEG data URL, `message`는 선택) |
| `setHidden(id, hidden)` | 그림 숨기기 / 다시 보이기 |
| `clearAll()` | 그림 전체 지우기 |
