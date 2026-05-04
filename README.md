# Google Ads Dashboard App

Electron + React tabanli bir masaustu uygulamasi. Google Ads hesaplarini, kampanyalari, reklamlari ve arama terimlerini tek ekranda gostermek icin hazirlandi.

## Ozellikler

- Coklu Google Ads hesabini tek dashboard uzerinden izleme
- Kampanya, reklam ve arama terimi tablolari
- Gunluk maliyet trendi ve ozet KPI kartlari
- Google Ads API ayarlarini uygulama icinden kaydetme
- Canli API senkronizasyonu
- JSON snapshot ice/disa aktarma
- API bilgileri yoksa demo veri ile acilis

## Kurulum

```bash
npm install
npm run dev
```

Uretim paketi icin:

```bash
npm run build
```

Olusan Windows kurulum dosyasi:

`release/Google Ads Dashboard Setup 1.0.0.exe`

## Gerekli Google Ads API alanlari

- `developerToken`
- `clientId`
- `clientSecret`
- `refreshToken`
- `loginCustomerId` (opsiyonel, MCC kullaniyorsan)
- `defaultCustomerId` (opsiyonel, tek hesap zorlamak istersen)

## Notlar

- Ayarlar Electron `userData` klasorunde yerel JSON dosyasi olarak tutulur.
- Canli API baglantisi kurulamazsa uygulama son kaydedilen snapshot veya demo veri ile acilir.
