# 피치핏 (PitchFit) — 버튼 없는 자동 실시간 동기화 배포 패키지

이 패키지를 Vercel(무료 플랜)에 올리면 소비자가 `동기화` 버튼을 누르지 않아도 **고캠핑 실제 사이트 사진(`firstImageUrl`·`/imageList`), 공식 예약 URL(`resveUrl`), 전화번호(`tel`), 기상청 단기예보**가 백그라운드에서 자동 연결됩니다.

## 3분 배포 순서
1. 이 폴더를 GitHub 새 저장소(Private 권장)에 업로드합니다.
2. [Vercel](https://vercel.com)에서 해당 저장소를 Import합니다.
3. **Settings → Environment Variables**에 아래 2개 키를 등록한 뒤 **Deploy**합니다.
   - `GOCAMPING_KEY`: 공공데이터포털 고캠핑 일반 인증키
   - `KMA_KEY`: 공공데이터포털 기상청 단기예보 일반 인증키

## 자동 동작 구조
- `GET /api/campsites`: 고캠핑 `/basedList`·`/searchList`를 서버에서 호출해 24시간 CDN 캐싱 → CORS 차단 없이 0.1초 만에 실제 사진·공식 URL 자동 매칭
- `GET /api/camp-photos?contentId=...`: 상세 화면 진입 시 해당 야영장 실제 현장 사진 갤러리 자동 로드
- `GET /api/weather?nx=98&ny=76`: 기상청 단기예보 1시간 자동 캐싱 → 홈 기온·강풍·우천 무료 환불 가드 자동 갱신
- `vercel.json` Cron: 매일 새벽 03:00(KST) 자동 워밍업
