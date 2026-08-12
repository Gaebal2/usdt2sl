# SL ↔ Ethereum USDT Swap

수수료와 운영자 수탁 없이 교환 제안을 만들고 공유하는 모바일 중심 PWA의 첫 번째 안전 경계 MVP입니다.

배포 주소: https://gaebal2.github.io/usdt2sl/

## 현재 동작

- Ethereum EIP-1193 지갑 연결(Mainnet/Sepolia)
- SL·USDT 수량, 양 체인 주소, 만료시간을 포함한 교환 제안 생성
- 서버에 개인정보를 저장하지 않는 URL fragment 기반 공유
- 오프라인 설치가 가능한 PWA
- 제안 코덱 단위 테스트

현재 제안은 **서명된 주문이나 에스크로가 아닙니다.** 실제 자산 잠금은 양 체인 HTLC 구현, 독립 보안감사, 법률 검토 뒤에만 활성화해야 합니다. `contracts/ethereum`의 Solidity 코드는 설계 검토용이며 감사받지 않았습니다.

## 실행

```bash
npm install
npm run dev
npm test
npm run build
```

## 실거래 전 필수 작업

1. SASEUL SL의 `Deposit`, `Approve`, `Cancel` 의미와 커스텀 HTLC 배포 가능성을 SASEUL 팀과 확인
2. Ethereum HTLC와 SASEUL HTLC가 동일한 SHA-256 secret/hashlock을 사용하는지 통합 테스트
3. 짧은 쪽/긴 쪽 환불시간 순서와 체인 확정성 모델링
4. USDT의 특수 동작 및 토큰 반환값을 처리하는 검증된 SafeERC20 사용
5. 계약 보안감사, 프론트엔드 위협 모델, 피싱 방지 및 주소 확인 UX
6. 대상 국가별 VASP/AML, 개인정보, 제재 규정에 관한 전문 법률 검토

## 개인정보·보안 원칙

- 개인키/시드문구 입력 UI 금지
- 서버 운영 전까지 주문은 URL fragment에만 존재(브라우저가 서버로 fragment를 전송하지 않음)
- 분석 SDK, 광고 SDK, 제3자 주문 데이터 수집 금지
- 메인넷 계약 주소는 감사 및 검증 전 코드에 넣지 않음
