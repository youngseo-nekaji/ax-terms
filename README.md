# AX 용어집

AI 용어를 데이터구축, 챗봇, AI 에이전트, 자동화 순서로 익히는 설치형 웹앱입니다.

앱 주소: https://youngseo-nekaji.github.io/ax-terms/

설치 파일: https://youngseo-nekaji.github.io/ax-terms/install.html

## 용어 고치기

1. GitHub에서 `data/terms.json`을 열고 연필 버튼을 누릅니다.
2. 내용을 고치고 맨 위 `updated` 날짜를 바꿉니다.
3. **Commit changes**를 누르면 몇 분 뒤 앱에 반영됩니다.
4. **Actions** 탭에 빨간 표시가 뜨면 눌러서 잘못된 항목을 확인합니다. 점검에 실패해도 배포는 막지 않으므로 바로 고쳐 주세요.

| 항목 | 뜻 |
|---|---|
| `id` | 영문 소문자·숫자. 링크와 학습 기록에 쓰이므로 만든 뒤 바꾸지 않음 |
| `stage` | `stages`에 있는 단계 id |
| `core` | `true`면 처음 볼 용어 |
| `definition`, `analogy`, `detail` | 한 줄 정의, 비유, 풀이 |
| `related` | 함께 볼 용어의 id 목록 |

## 설치 파일 다시 만들기

용어만 고칠 때는 다시 만들지 않아도 됩니다. 아이콘이나 앱 껍데기를 바꿀 때만 `installers/build.sh`를 실행합니다. Android는 `AndroidManifest.xml`의 `versionCode`를 올리고 **처음과 같은 서명 키**로 만들어야 기존 앱 위에 업데이트됩니다. 서명 키는 저장소에 올리지 마세요.

## 주의

**이 저장소와 앱은 누구나 볼 수 있습니다.** 사내 계획, 원가, 고객 정보, 도면은 넣지 마세요. 학습 기록은 사용자 기기에만 저장됩니다.

## 내 PC에서 확인

```
python -m http.server 8000
```

실행 후 http://localhost:8000 을 엽니다. `index.html`을 더블클릭해서는 열리지 않습니다.
