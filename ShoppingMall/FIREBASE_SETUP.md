# Firebase 연결 가이드

이 프로젝트는 Firebase 설정이 없으면 브라우저 `localStorage`로 동작합니다. 실제 주문을 여러 기기에서 공유하려면 Firestore를 연결하세요.

## 1. Firebase 웹 앱 설정

Firebase 콘솔에서 웹 앱을 만들고 `js/firebase-config.js`의 값을 교체합니다.

```js
export const firebaseConfig = {
  apiKey: "실제_API_KEY",
  authDomain: "프로젝트_ID.firebaseapp.com",
  projectId: "프로젝트_ID",
  storageBucket: "프로젝트_ID.appspot.com",
  messagingSenderId: "SENDER_ID",
  appId: "APP_ID"
};
```

## 2. Firestore 컬렉션

앱은 다음 컬렉션을 사용합니다.

| 컬렉션 | 용도 |
| --- | --- |
| `products` | 상품 데이터 |
| `orders` | 비회원 주문 데이터 |

## 3. 보안 규칙

현재 `firestore.rules`는 MVP 실습용입니다. 정적 관리자 페이지에서 Firebase Auth 없이 상품과 주문을 관리할 수 있게 열려 있습니다.

공개 운영 전에는 반드시 다음 중 하나를 적용하세요.

- Firebase Authentication으로 관리자 로그인 구현
- 관리자 전용 서버/API를 만들고 Firestore 쓰기 권한을 서버로 제한
- 주문 개인정보 보관 기간과 접근 권한 정책 수립

## 4. 확인 절차

1. 관리자 페이지에서 상품을 등록합니다.
2. 메인 페이지에서 Firestore 상품이 노출되는지 확인합니다.
3. 장바구니에 담고 주문서를 작성합니다.
4. Firestore `orders` 컬렉션에 주문 문서가 생성되는지 확인합니다.
5. 관리자 페이지에서 주문 목록과 주문 상태 변경이 반영되는지 확인합니다.
