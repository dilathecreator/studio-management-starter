// Yükleniyor ve hata durumları için ortak parçalar.
export function Skeleton({ lines = 3 }) {
  return (
    <div className="skeleton" role="status" aria-label="Yükleniyor">
      {Array.from({ length: lines }, (_, i) => <span key={i} />)}
    </div>
  );
}

export function ErrorNote({ error, onRetry }) {
  return (
    <div className="error-note" role="alert">
      <p>{error.message}</p>
      {onRetry && <button type="button" className="pill-button small" onClick={onRetry}>Tekrar dene</button>}
    </div>
  );
}

// Bir isteğin üç durumunu (yükleniyor / hata / veri) tek yerde ele alır.
export function Load({ resource, lines = 3, children }) {
  if (resource.loading && !resource.data) return <Skeleton lines={lines} />;
  if (resource.error) return <ErrorNote error={resource.error} onRetry={resource.reload} />;
  return children(resource.data);
}
