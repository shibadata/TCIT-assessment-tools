import { Link } from 'react-router-dom';

export function NotFound() {
  return <section className="empty-state"><h1>Không tìm thấy trang</h1><p>Đường dẫn này không thuộc demo assessment.</p><Link className="button primary" to="/">Về trang chính</Link></section>;
}
