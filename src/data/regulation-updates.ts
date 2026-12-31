import { PENALTY_DECREE_URL } from '@/constants/links';

export type RegulationUpdate = {
  id: string;
  title: string;
  /** Ngày có hiệu lực dạng `YYYY-MM-DD`, dùng cho cả hiển thị lẫn lịch nhắc. */
  effectiveDate: string;
  summary: string;
  sourceUrl: string;
};

/** Chỉ thêm mục đã đối chiếu văn bản gốc trên cổng `.gov.vn`; không đoán mức phạt hay ngày hiệu lực. */
export const REGULATION_UPDATES: readonly RegulationUpdate[] = [
  {
    id: 'nd-238-2026',
    title: 'Nghị định 238/2026/NĐ-CP',
    effectiveDate: '2026-08-15',
    summary:
      'Sửa đổi, bổ sung quy định xử phạt vi phạm giao thông đường bộ; không thay đổi mức phạt và trừ điểm trong bảng tham khảo.',
    sourceUrl: 'https://vanban.chinhphu.vn/?pageid=27160&docid=218613',
  },
  {
    id: 'nd-168-2024',
    title: 'Nghị định 168/2024/NĐ-CP',
    effectiveDate: '2025-01-01',
    summary: 'Quy định xử phạt vi phạm hành chính về trật tự, an toàn giao thông đường bộ.',
    sourceUrl: PENALTY_DECREE_URL,
  },
];
