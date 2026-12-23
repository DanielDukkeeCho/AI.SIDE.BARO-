# 바로 매입 웹 (시험판)

중고 기기의 매입가를 조회하고 여러 대를 한 번에 판매 신청하는 고객용 웹입니다. 지금은 시험판이라 **신청 내용이 어디로도 전송되지 않습니다.** 신청서는 사용한 브라우저 안에만 남습니다.

## 실행

Node.js 22.18 이상이 필요합니다.

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # 견적 계산, 검색, 신청서 검증
npm run typecheck
npm run build
```

## 배포

Vercel에서 이 저장소를 Import하면 됩니다. Next.js로 자동 인식되며 환경변수는 없습니다. 이후 `main`에 올라온 변경은 자동으로 배포됩니다.

## 구조

| 위치 | 역할 |
| --- | --- |
| `data/catalog.json` | 제품, 매입가, 상태 질문과 차감액. 2026-12-23에 공개 화면에서 옮긴 사본 |
| `lib/catalog.ts` | 제품 조회와 검색. 가격 API를 연결할 때 바꿀 곳 |
| `lib/quote.ts` | 견적 계산 |
| `lib/application.ts` | 신청서 검증, 보내는 방법, 진행 상태 |
| `lib/gateway.ts` | 신청을 보내고 조회하는 통로. 실제 접수를 연결할 때 바꿀 곳 |
| `app/`, `components/` | 화면 |

## 정식 전환 전에 할 일

- `lib/catalog.ts`를 실시간 가격에 연결
- `lib/gateway.ts`를 실제 접수 API에 연결하고, 서버에서 금액을 다시 계산
- `next.config.ts`와 `app/layout.tsx`의 검색 차단 설정 제거
- 시험판 안내 띠와 예시 정보 제거
- 약관과 개인정보처리방침 개정
