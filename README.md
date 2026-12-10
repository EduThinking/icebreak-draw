# 🎨 icebreak-draw · 그림 공유 아이스브레이킹 웹앱

참여자가 휴대폰으로 얼굴을 그려 **위로 쓸어 올리면**, 강의실 프로젝터 화면으로 그림이 날아가 둥둥 떠다니는 아이스브레이킹용 웹앱입니다.
Vite + 순수 JavaScript로 만들었습니다.

![미리보기 화면: 왼쪽은 참여자 그림판, 오른쪽은 강의실 화면](docs/preview.png)

## 화면 구성

| 페이지 | 용도 |
| --- | --- |
| `draw.html` | 참여자용 그림판 (스마트폰 세로 화면) |
| `screen.html` | 강의실 프로젝터 화면 (가로 전체화면) |
| `preview.html` | 두 화면을 한 페이지에 나란히 보는 미리보기 (시연·영상 녹화용) |
| `index.html` | 위 화면들로 가는 시작 페이지 |

## 주요 기능

**참여자 화면 (`draw.html`)**
- 처음에 닉네임 입력, 위쪽에 오늘의 주제 표시 (강사가 바꾸면 바로 반영)
- 터치로 그리기: 펜 색상 6가지, 굵기 3단계, 지우개, 전체 지우기 (두 번 눌러 확인)
- 아래 주황 손잡이를 **위로 쓸어 올리면** 종이가 날아가며 전송, "전송 완료!" 표시
- 보낸 뒤 새 종이가 올라와서 여러 번 보낼 수 있음 (손잡이를 톡 눌러도 전송)

**강의실 화면 (`screen.html`)**
- 위쪽에 오늘의 주제, 접속용 QR 코드와 주소, 도착한 그림 개수
- 새 그림이 화면 아래에서 날아 들어온 뒤 닉네임 카드로 **둥둥 떠다님**
- 그림이 많아질수록 카드가 작아지고, 서로 밀어내 덜 겹침
- 카드를 클릭하면 크게 보기
- 강사 메뉴 (오른쪽 아래 ⚙️ → 비밀번호): 주제 바꾸기, 격자로 보기 ↔ 둥둥 띄우기, 그림 숨기기, 전체 초기화

**디자인**: 밝고 경쾌한 노랑·주황 톤, Pretendard 폰트, 강의실 화면은 멀리서도 보이는 큰 글씨

![쓸어 올리면 강의실 화면으로 날아가는 모습](docs/swipe-demo.gif)

## 실행 방법

1. [Node.js](https://nodejs.org) LTS 버전을 설치합니다.
2. 저장소를 내려받고 폴더에서 아래 명령을 실행합니다.

```bash
git clone https://github.com/EduThinking/icebreak-draw.git
cd icebreak-draw
npm install
npm run dev
```

3. 브라우저에서 `http://localhost:5173` 을 엽니다.
   - 한 화면에서 같이 보려면 `http://localhost:5173/preview.html`
   - 따로 보려면 강의실 화면과 참여자 화면을 **같은 브라우저의 다른 탭**으로 엽니다.

## 설정 바꾸기

`src/config.js` 에서 바꿉니다.

```js
export const CONFIG = {
  defaultTopic: '나를 소개합니다', // 기본 주제
  adminPassword: '1234',           // 강사 메뉴 비밀번호
};
```

> 비밀번호는 브라우저 코드에 그대로 들어 있어서, 장난을 막는 정도의 간단한 잠금입니다.

## 배포 방법

```bash
npm run build
```

`dist/` 폴더에 정적 파일(`index.html`, `draw.html`, `screen.html`, `preview.html`, `assets/`)이 만들어집니다. 이 폴더를 정적 호스팅에 올리면 됩니다.

- **Vercel / Netlify**: 저장소를 연결하고 빌드 명령 `npm run build`, 출력 폴더 `dist` 로 설정
- **GitHub Pages**: 저장소 이름 경로(`/icebreak-draw/`) 아래에서 열리므로 `npm run build -- --base ./` 로 빌드한 뒤 `dist/` 를 올리기

배포한 주소로 강의실 화면을 열면 QR 코드에도 그 주소가 들어갑니다.

## 현재 한계 (Firebase 연결 전)

- 지금은 서버 없이 **같은 컴퓨터·같은 브라우저 안에서만** 그림이 전달됩니다. (탭끼리는 `localStorage` + `BroadcastChannel`, 미리보기 페이지에서는 `postMessage`)
- 그래서 휴대폰으로 QR을 찍어 그림판을 열 수는 있지만(같은 와이파이에서 `npm run dev` 실행 시), **휴대폰에서 보낸 그림은 강의실 화면에 뜨지 않습니다.**
- 그림은 브라우저 저장소에 보관되어 용량이 차면 오래된 그림부터 지워집니다.
- 실제 강의에서 여러 사람이 쓰려면 Firebase 같은 실시간 데이터베이스 연결이 필요합니다.

## 파일 구성

```
index.html          시작 페이지
draw.html           참여자 화면
screen.html         강의실 화면
preview.html        두 화면 나란히 보기
src/config.js       기본 주제, 비밀번호
src/store.js        데이터 저장소 (Firebase로 바꿀 곳)
src/draw.js         그림판 동작 (그리기, 쓸어 올려 보내기)
src/screen.js       강의실 화면 동작 (카드, 강사 메뉴)
src/float.js        카드가 둥둥 떠다니는 효과
src/preview.js      미리보기 페이지 (두 화면 사이 데이터 전달)
src/safe-storage.js 저장소가 막힌 환경에서도 안전하게 쓰는 도우미
src/*.css           디자인
docs/               README 이미지
```

### Firebase로 바꿀 때

`src/store.js` 의 함수 다섯 개만 Firebase 버전으로 바꾸면 화면 코드는 그대로 쓸 수 있습니다.

| 함수 | 하는 일 |
| --- | --- |
| `subscribe(fn)` | 주제·그림 목록이 바뀔 때마다 `fn(state)` 호출 |
| `setTopic(topic)` | 오늘의 주제 바꾸기 |
| `addDrawing({ nickname, image })` | 그림 추가 (`image`는 JPEG data URL) |
| `setHidden(id, hidden)` | 그림 숨기기 / 다시 보이기 |
| `clearAll()` | 그림 전체 지우기 |
