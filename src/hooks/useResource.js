// Bir servis fonksiyonunu çalıştırır; yükleniyor, veri ve hata durumunu tutar.
// reload() çağrılınca aynı istek yeniden yapılır (ör. kayıttan sonra listeyi tazelemek için).
import { useCallback, useEffect, useState } from 'react';

export default function useResource(load) {
  const [state, setState] = useState({ loading: true, data: null, error: null });
  const [version, setVersion] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    load({ signal: controller.signal })
      .then((data) => setState({ loading: false, data, error: null }))
      .catch((error) => {
        if (!controller.signal.aborted) setState({ loading: false, data: null, error });
      });
    return () => controller.abort(); // sayfadan çıkınca yarım kalan isteği iptal et
  }, [load, version]);

  const reload = useCallback(() => setVersion((value) => value + 1), []);
  return { ...state, reload };
}
