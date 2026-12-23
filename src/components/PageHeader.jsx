// Sayfa başlığı: küçük üst yazı, büyük başlık, açıklama ve sağda isteğe bağlı butonlar.
export default function PageHeader({ eyebrow, title, description, children }) {
  return (
    <header className="page-header">
      <div>
        <span className="eyebrow">{eyebrow}</span>
        <h1>{title}</h1>
        {description && <p className="muted">{description}</p>}
      </div>
      {children && <div className="page-actions">{children}</div>}
    </header>
  );
}
