# 김폼 쇼핑몰 MVP

회원가입 없이 상품을 장바구니에 담고, 이름/연락처/주소로 주문을 저장하는 정적 쇼핑몰 MVP입니다.

## 포함 기능

- 메인 상품 목록
- 상품 상세
- 장바구니
- 주문서 작성
- 결제 전 주문 저장
- 비회원 주문 조회
- 관리자 상품 등록/수정/삭제
- 관리자 주문 목록 확인 및 상태 변경

## 실행

```bash
python -m http.server 8080
```

브라우저에서 접속:

```text
http://localhost:8080
```

관리자 페이지:

```text
http://localhost:8080/admin.html
```

실습용 관리자 비밀번호는 `admin123`입니다.

## 저장 방식

Firebase 설정 전에는 브라우저 `localStorage`에 상품과 주문을 저장합니다.
Firebase를 연결하면 Firestore의 `products`, `orders` 컬렉션을 사용합니다.

## Firestore 데이터 구조

`products`

```json
{
  "name": "상품명",
  "price": 45000,
  "discountPrice": 39000,
  "category": "잡화",
  "description": "상품 설명",
  "imageUrl": "image/MainImage.png",
  "stock": 10,
  "status": "판매중",
  "order": 1,
  "createdAt": "serverTimestamp"
}
```

`orders`

```json
{
  "customerName": "홍길동",
  "phone": "010-0000-0000",
  "address": "서울시 ...",
  "requestMemo": "배송 요청사항",
  "items": [],
  "totalPrice": 39000,
  "paymentStatus": "결제전",
  "orderStatus": "주문접수",
  "createdAt": "serverTimestamp"
}
```

## Firebase 연결

`js/firebase-config.js`의 `YOUR_` 값을 Firebase 웹 앱 설정값으로 교체하세요.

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

`firestore.rules`는 MVP 실습을 위해 관리자 읽기/쓰기를 열어 둔 규칙입니다. 공개 운영 전에는 Firebase Authentication 또는 별도 서버 인증을 붙이고 관리자 권한을 제한해야 합니다.

## 배포

Netlify 또는 Vercel에 정적 사이트로 배포할 수 있습니다. Netlify 사용 시 `netlify.toml`의 리다이렉트 설정이 적용됩니다.
