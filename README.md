# Aura Yoga Studio · Yönetim Paneli (Frontend)

**Hazırlayan:** Dila Atak · **Dersler:** BPR215 İnternet Programcılığı I, BPR219 Yazılım Mimarisi · İzmir Tınaztepe Üniversitesi

Bir yoga stüdyosunun yöneticisi için web paneli: üyeler, dersler, salonlar ve cihazlar, eğitmenler, ders programı (takvim), oturum katılımcıları, aidatlar ve finans raporu.
Panel React ile yazıldı. Bütün veriyi kendi çalıştırdığım API üzerinden alıp değiştiriyor. API de verileri Supabase'de (PostgreSQL) saklıyor. **Panel Supabase'e doğrudan bağlanmaz.**

```
Panel (React, bu repo)  →  API (.NET 10)  →  Supabase (PostgreSQL)
  localhost:5173            localhost:5050      studio şeması, 10 tablo
```

- **API reposu:** https://github.com/dilathecreator/studio-management-backend
- **Başlangıç repoları (hocanın):** [Studio Management UI](https://github.com/goncakoprulu/studio-management-starter) · [Studio Management API](https://github.com/goncakoprulu/studio-management-api)

---

## Ekran görüntüleri

| Giriş | Genel Bakış | Takvim (Tokyo Night teması) |
|---|---|---|
| ![Giriş](docs/01-giris.jpg) | ![Genel Bakış](docs/02-genel-bakis.jpg) | ![Takvim](docs/03-takvim.jpg) |
| **Dersler** | **Salonlar ve cihazlar** | **Üye detayı ve aidat geçmişi** |
| ![Dersler](docs/04-dersler.jpg) | ![Salonlar](docs/05-salonlar-cihazlar.jpg) | ![Üye](docs/06-uye-aidat-gecmisi.jpg) |
| **Finans raporu** | **Düzenleme onayı** | **Silme onayı** |
| ![Finans](docs/07-finans-rapor.jpg) | ![Düzenleme](docs/08-duzenleme-onay.jpg) | ![Silme](docs/09-silme-onay.jpg) |

---

## Kurulum ve çalıştırma

**Gerekenler:** Node.js 24 LTS, npm 11 ve çalışan API ([kurulumu API reposunda](https://github.com/dilathecreator/studio-management-backend)).

1. **API'yi başlat** (API klasöründe). Supabase ile:

   ```bash
   Storage__Provider=Postgres dotnet run --launch-profile http
   ```

   Bellek modunda (Supabase'siz, örnek verilerle): `dotnet run --launch-profile http`

2. **Paneli başlat** (bu klasörde):

   ```bash
   npm ci
   ```

   ```bash
   echo 'VITE_API_URL=http://localhost:5050' > .env.local
   ```

   ```bash
   npm run dev
   ```

3. http://localhost:5173 adresini aç → **kullanıcı adı:** `admin`, **şifre:** API'de `dotnet user-secrets set "Auth:Password" "<şifre>"` ile belirlenen şifre.

> API yalnızca `http://localhost:5173` adresine izin verir (CORS). Panel 5174 gibi başka bir kapıda açılırsa 5173'ü kullanan eski süreci kapatın: `lsof -ti :5173 | xargs kill`

**Kontrol komutları:** `npm run lint` (ESLint) · `npm run build` (üretim derlemesi)

---

## Başlangıçta hazır gelenler · değiştirdiklerim · eklediklerim

| | Ne |
|---|---|
| **Hazır gelen** | Hocanın UI başlangıç reposu: Vite + React kurulumu, `package.json`, ESLint ayarı, `main.jsx` → `App.jsx` yapısı, `.env.local` ile API adresi fikri, `DashboardLayout` / `Sidebar` / `StatCard` / `HomePage` adlandırması, Genel Bakış sayaçları ve bugünkü program. |
| **Değiştirdiğim** | `App.jsx` (adres + parametreye göre sayfa seçimi, giriş kontrolü), `DashboardLayout`, `Sidebar`, `StatCard`, `HomePage` (sıradaki ders, aidat kartı), `api.js` (POST/PUT/DELETE, Türkçe hata mesajları, 204), `useResource` (yeniden yükleme), bütün stil (mor temadan Liquid Glass'a). |
| **Eklediğim sayfalar** | Takvim, Randevular, Dersler, Üyeler, Eğitmenler, Salonlar, Finans, Ayarlar, Giriş |
| **Eklediğim özellikler** | Her şeyde ekle / düzenle / sil (CRUD) · onaylı düzenleme (eski → yeni) ve onaylı silme · oturum çakışma kontrolü · oturum katılımcıları (üye–oturum kaydı) · aidat geçmişi (ekle, düzenle, hatalı kaydı sil) · eksik aidatları toplu oluşturma · API'den gelen finans raporu (aylık ve haftalık tahsilat, bekleyen ayrı) · gelir-gider kayıtları · salon cihazları · adres parametreleri ve sayfalar arası bağlantılar · giriş ekranı · 9 tema, 6 arka plan, Liquid Glass tasarım · mobil uyum |

---

## Klasör yapısı

```
src/
├── App.jsx                 Giriş kontrolü + adrese göre sayfa seçimi (#sayfa/parametre)
├── api.js                  API ile konuşan tek yer: istek, JSON, hata mesajı, 204
├── layouts/
│   └── DashboardLayout.jsx Ortak yerleşim: arka plan, Sidebar, Topbar, içerik alanı
├── pages/                  Her ekran bir sayfa
│   ├── HomePage.jsx        Genel Bakış
│   ├── CalendarPage.jsx    Haftalık takvim (#calendar/2026-12-24)
│   ├── AppointmentsPage.jsx Yaklaşan / gelecek / geçmiş oturumlar
│   ├── LessonsPage.jsx     Ders türleri (#lessons/1)
│   ├── MembersPage.jsx     Üyeler (#members/5)
│   ├── TrainersPage.jsx    Eğitmenler (#trainers/2)
│   ├── RoomsPage.jsx       Salonlar ve cihazlar (#rooms/3)
│   ├── FinancePage.jsx     Finans raporu ve aidat tahsilatı
│   ├── SettingsPage.jsx    Tema ve arka planlar
│   └── LoginPage.jsx       Giriş ekranı
├── components/             Tekrar kullanılan parçalar
│   ├── Sidebar.jsx, Topbar.jsx, Backdrop.jsx
│   ├── Modal.jsx, ConfirmDialog.jsx, EditDialog.jsx, NameForm.jsx
│   ├── Feedback.jsx        Yükleniyor (iskelet), hata ve "Tekrar dene"
│   ├── SessionForm.jsx, SessionMembers.jsx, SessionItem.jsx, ScheduleTable.jsx
│   ├── MemberDetail.jsx, DuesHistory.jsx, MemberSessions.jsx
│   ├── DeviceList.jsx, FinanceEntries.jsx, DuesCard.jsx, NextSessionCard.jsx, StatCard.jsx
│   └── Icon.jsx, OmMark.jsx
├── services/               API çağrıları (sayfalar fetch'i doğrudan çağırmaz)
│   ├── member.service.js, session.service.js, trainer.service.js, lookup.service.js
│   ├── device.service.js, finance.service.js, report.service.js
│   ├── dashboard.service.js, auth.service.js
├── hooks/                  useResource (veri + yükleniyor + hata + yeniden yükle), useNow, useGlassPointer, useFocusCard
├── context/                Tema/arka plan ayarları, bildirimler, giriş bilgisi
├── utils/                  Tarih ve para biçimi, form kuralları, adres (route) yardımcıları
├── data/                   Menü, temalar, arka planlar
└── styles/                 themes.css (9 tema), glass.css (cam malzeme), pages.css (sayfa düzenleri)
```

---

## Sayfalar arası geçiş ve parametreler

Adres `#sayfa/parametre` biçimindedir. `App.jsx` adresi okur (`utils/route.js → parseHash`) ve parametreyi sayfaya `param` olarak verir.

| Adres | Ne açılır | Parametre nereden gelir? |
|---|---|---|
| `#members/5` | 5 numaralı üye seçili açılır | Üye listesinde seçmek, Finans'taki üye adı, oturum katılımcısının adı |
| `#calendar/2026-12-24` | O günün haftası açılır, gün vurgulanır | Üyenin kayıtlı oturumları, eğitmen ve salon kartlarındaki "Sıradaki" tarihi |
| `#trainers/2` | 2 numaralı eğitmenin kartı vurgulanır | Dersler kartındaki eğitmen adı, Finans'taki eğitmen gider listesi |
| `#rooms/3` | 3 numaralı salonun kartı vurgulanır | Dersler kartındaki salon, sıradaki ders kartı |
| `#lessons/1` | 1 numaralı dersin kartı vurgulanır | Doğrudan adres |

Üyeler sayfasında seçili üye state'te değil **adreste** tutulur. Böylece başka bir sayfadan doğrudan bağlantı verilebilir ve tarayıcının geri butonu önceki üyeye döner.

---

## API bağlantısı, doğrulama ve durumlar

- **İstek akışı:** Sayfa → servis fonksiyonu (`services/*.service.js`) → `api.js → request()` → API. Örnek: Üyeyi sil → `deleteMember(5)` → `DELETE /api/members/deleteMember/5` → **204** → liste `reload()` ile yeniden çekilir.
- **Yükleniyor / boş / hata:** `useResource` her istek için `loading`, `data`, `error` tutar. `Feedback.jsx → Load` iskelet animasyonu, Türkçe hata mesajı ve **Tekrar dene** butonu gösterir. Boş listelerde açıklama metni çıkar.
- **Doğrulama iki yerde:**
  - Arayüzde `utils/rules.js` kontrol eder: ad 2-100 karakter, tutar sıfırdan büyük, adet 1-1000. Kural sağlanmazsa buton kapanır ve sebep gösterilir.
  - API aynı kuralları tekrar kontrol eder ve **400** + Türkçe sebep döndürür. Panel bu mesajı pencerede gösterir.
- **Onay:** Silmeden önce "Emin misiniz?", düzenlemeden önce "Değişiklikleri onaylıyor musunuz?" penceresi çıkar. İkincisi eski → yeni değerleri listeler.
- **Rapor:** Finans ve Genel Bakış toplamları API'nin `GET /api/reports/getFinanceReport` cevabından gelir. Panel hesap yapmaz, sadece gösterir.

---

## Git akışı

- `developer` dalında geliştirme yapılır, anlamlı commit'lerle kaydedilir.
- Çalıştığı doğrulanınca GitHub'da **developer → main** pull request açılıp birleştirilir.
- Daha önceki özellikler (`liquid-glass`, `silme-ekleme`, `dersler-ve-giris`, `duzenleme`) ayrı dallarda geliştirilip PR ile birleştirildi.

## Yapay zekâ desteği

Bu projede tasarım, kod yazımı ve test için yapay zekâ (Claude) desteği aldım. Hocamızın yönergesindeki gibi önce mevcut yapıyı inceledik, sonra değişiklikleri mevcut mimariyi koruyarak ekledik. Bu yüzden bazı commit'lerin yazarı "Claude" görünüyor. Her özelliği tarayıcıda, Network sekmesinde, Swagger'da ve Supabase'de kendim denedim. Kodun nasıl çalıştığını sunumda açıklayabilirim.

## Teknik bilgiler

Node.js 24 LTS · npm 11 · React 19 · Vite 8 · ESLint 10 · JavaScript (JSX) · CSS (değişkenler, `backdrop-filter`, media query) · Yazı tipi: SF Pro / Inter · Om sembolü: Noto Sans Devanagari Bold (SIL OFL).
