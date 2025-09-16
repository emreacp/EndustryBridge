# IndustryBridge

IndustryBridge, sanayi ve akademi arasında köprü kuran, teknoloji transfer ofisi (TTO) destekli bir platformdur. Bu platform, sanayi çalışanlarının teknik sorunlarını akademisyenlerle eşleştirerek çözüm üretmeyi hedefler.

## 🎯 Proje Amacı

- Sanayi ve akademi arasında etkili işbirliği sağlamak
- Teknik sorunları uzman akademisyenlerle eşleştirmek
- Teknoloji transfer süreçlerini kolaylaştırmak
- Üniversite-sanayi işbirliğini güçlendirmek

## 🚀 Özellikler

### Kullanıcı Rolleri
- **Sektör Çalışanları**: Teknik sorunlarını kaydeder ve çözüm arar
- **Akademisyenler**: Uzmanlık alanlarına göre sorunlara çözüm önerir
- **TTO Uzmanları**: Platform yönetimi ve eşleştirme süreçlerini koordine eder

### Ana Fonksiyonlar
- **Sorun Kaydı**: Sektör çalışanları teknik sorunlarını detaylı şekilde kaydedebilir
- **Akıllı Eşleştirme**: AI destekli sistem, sorunları uygun akademisyenlerle eşleştirir
- **Durum Takibi**: Sorunların çözüm sürecini takip edebilme
- **Profil Yönetimi**: Kullanıcılar kendi profillerini güncelleyebilir
- **Raporlama**: Çözülen sorunların istatistiklerini görüntüleme

## 🛠️ Teknolojiler

- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **Veri Formatı**: JSON
- **Mimari**: Single Page Application (SPA)
- **Responsive Design**: Mobil uyumlu tasarım

## 📁 Proje Yapısı

```
IndustryBridge/
├── assets/                 # Görsel dosyalar
│   ├── avatars/           # Kullanıcı avatarları
│   └── img/               # Diğer görseller
├── components/            # HTML bileşenleri
├── css/                   # Stil dosyaları
├── dashboard/             # Dashboard sayfaları
├── data/                  # Veri dosyaları
│   ├── academic_titles.json
│   ├── departments.json
│   ├── nace_codes.json
│   ├── sectors.json
│   └── universities_departments_full.json
├── issue/                 # Sorun detay sayfaları
├── js/                    # JavaScript dosyaları
│   ├── api.js            # API işlemleri
│   ├── auth.js           # Kimlik doğrulama
│   ├── academic.js       # Akademisyen işlemleri
│   ├── sector.js         # Sektör işlemleri
│   ├── tto.js            # TTO işlemleri
│   └── ...
├── login/                 # Giriş sayfaları
├── register/              # Kayıt sayfaları
└── index.html            # Ana sayfa
```

## 🚀 Kurulum ve Çalıştırma

1. **Projeyi klonlayın:**
   ```bash
   git clone https://github.com/yourusername/IndustryBridge.git
   cd IndustryBridge
   ```

2. **Web sunucusu başlatın:**
   ```bash
   # Python ile
   python -m http.server 8000
   
   # Node.js ile
   npx http-server
   
   # VS Code Live Server eklentisi kullanabilirsiniz
   ```

3. **Tarayıcıda açın:**
   ```
   http://localhost:8000
   ```

## 👥 Kullanıcı Rolleri ve Giriş

### Test Kullanıcıları
- **Akademisyen**: `academic@cu.edu.tr`
- **Sektör Çalışanı**: `sector@deftekstil.com`
- **TTO Uzmanı**: `tto@industrybridge.com`

### Kayıt İşlemleri
- Akademisyen kaydı: `/register/academic_register.html`
- Sektör çalışanı kaydı: `/register/sector_register.html`
- TTO kaydı: `/register/tto_register.html`

## 📊 Veri Yapısı

### Ana Veri Kategorileri
- **Organizasyonlar**: Şirket bilgileri ve sektör kategorileri
- **Sektör Çalışanları**: İşçi profilleri ve uzmanlık alanları
- **Akademisyenler**: Akademik profiller ve uzmanlık alanları
- **TTO Kullanıcıları**: Platform yöneticileri
- **Sorunlar**: Teknik sorunlar ve çözüm süreçleri

### NACE Kodları
Proje, Avrupa NACE (Nomenclature of Economic Activities) kodlarını kullanarak sektör sınıflandırması yapar.

## 🔧 Geliştirme

### Yeni Özellik Ekleme
1. İlgili JavaScript dosyasını düzenleyin
2. Gerekirse yeni HTML bileşeni oluşturun
3. CSS stillerini güncelleyin
4. Veri yapısını `data/` klasöründeki JSON dosyalarında güncelleyin

### Veri Güncelleme
- `data/` klasöründeki JSON dosyalarını düzenleyin
- Veri yapısını koruyarak güncellemeler yapın
- Test verilerini `data/mock.json` dosyasında saklayın

## 📝 Lisans

Bu proje MIT lisansı altında lisanslanmıştır.

## 🤝 Katkıda Bulunma

1. Fork yapın
2. Feature branch oluşturun (`git checkout -b feature/AmazingFeature`)
3. Değişikliklerinizi commit edin (`git commit -m 'Add some AmazingFeature'`)
4. Branch'inizi push edin (`git push origin feature/AmazingFeature`)
5. Pull Request oluşturun

## 📞 İletişim

- **Proje Sahibi**: IndustryBridge Team
- **E-posta**: info@industrybridge.com
- **Website**: https://industrybridge.com

## 🙏 Teşekkürler

- Çukurova Üniversitesi Teknokent
- TTO ekibi
- Geliştirici ekibi

---

**Not**: Bu proje demo amaçlıdır ve gerçek veriler kullanılmamalıdır.