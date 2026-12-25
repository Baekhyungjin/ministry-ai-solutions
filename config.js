/* 문의 서버 설정. endpoint가 있으면 /api/inquiry 를 거쳐 목회AI연구소 서버로 접수됩니다.
   supabaseUrl/supabaseKey 는 연구소 서버가 실패할 때만 쓰는 예비 저장소(church1)입니다. 공개용 키만 넣으세요. */
window.MAI_CONFIG = {
  endpoint: '/api/inquiry',
  supabaseUrl: 'https://qudmqnchqotcairtgsce.supabase.co',
  supabaseKey: 'sb_publishable_JohZlaHGp95WK8YTztBv9w_yZpoA2VP',
  table: 'mai_inquiries'
};