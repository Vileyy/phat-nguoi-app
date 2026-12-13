import { ScrollViewStyleReset, useServerDocumentContext } from 'expo-router/html';
import type { PropsWithChildren } from 'react';

/**
 * Khung HTML cho bản web: khai báo tiếng Việt để trình duyệt đọc/đọc màn hình
 * đúng ngôn ngữ, kèm tiêu đề và mô tả tiếng Việt khi chia sẻ liên kết.
 *
 * `headNodes`/`bodyNodes` do Expo Router cấp qua context — chứa các thẻ
 * `<script>` nạp bundle. Không render chúng thì bản dev chỉ trả HTML tĩnh,
 * app không bao giờ hydrate (mọi thao tác bấm/gõ đều không phản hồi).
 */
export default function Root({ children }: PropsWithChildren) {
  const { bodyAttributes, bodyNodes, htmlAttributes, headNodes } = useServerDocumentContext();

  return (
    <html lang="vi" {...htmlAttributes}>
      <head>
        <meta charSet="utf-8" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta name="viewport" content="width=device-width, initial-scale=1, shrink-to-fit=no" />
        <meta name="theme-color" content="#083C9E" />
        <title>Phạt Nguội 24/7 — Tra cứu phạt nguội theo biển số xe</title>
        <meta
          name="description"
          content="Tra cứu phạt nguội ô tô, xe máy, xe máy điện theo biển số. Miễn phí, nhanh, dễ dùng trên điện thoại."
        />
        <ScrollViewStyleReset />
        <style dangerouslySetInnerHTML={{ __html: responsiveBackground }} />
        {headNodes}
      </head>
      <body {...bodyAttributes}>
        {children}
        {bodyNodes}
      </body>
    </html>
  );
}

const responsiveBackground = `
html, body { background-color: #083C9E; }
`;
