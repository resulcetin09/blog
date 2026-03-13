<p align="center">
  <img src="public/img/logo.png" alt="BarsLab Logo" width="300">
</p>

<h1 align="center">BarsLab Blog</h1>

<p align="center">
  <strong>Node.js & Express.js ile geliştirilmiş, SQLite veritabanı destekli modern bir blog platformu.</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" alt="Node.js">
  <img src="https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white" alt="Express.js">
  <img src="https://img.shields.io/badge/SQLite-003B57?style=for-the-badge&logo=sqlite&logoColor=white" alt="SQLite">
  <img src="https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white" alt="HTML5">
  <img src="https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white" alt="CSS3">
  <img src="https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black" alt="JavaScript">
</p>

---

## 📖 Proje Hakkında

**BarsLab Blog**, yazılım, teknoloji ve daha fazlası hakkında yazılar paylaşmak için geliştirilmiş tam yığın (full-stack) bir blog web uygulamasıdır. Kullanıcılar blog yazılarını okuyabilir, admin paneli üzerinden yeni yazılar ekleyebilir, mevcut yazıları düzenleyebilir ve silebilir.

### ✨ Özellikler

- 🏠 **Ana Sayfa** — Son 3 yazının görüntülendiği şık hero bölümü ve kart yapısı
- 📝 **Blog Sayfası** — Tüm yazıların listelendiği sayfa
- 📄 **Yazı Detay Sayfası** — Her yazının tam içeriğini görüntüleme
- 🔐 **Admin Giriş Sistemi** — Session tabanlı oturum yönetimi
- ⚙️ **Admin Paneli** — Yazı ekleme, düzenleme ve silme (CRUD) işlemleri
- 🎨 **Modern & Responsive Tasarım** — Mobil uyumlu, şık arayüz
- 🗄️ **SQLite Veritabanı** — Hafif, dosya tabanlı veritabanı

---

## 📸 Ekran Görüntüleri

### 🏠 Ana Sayfa
> Hero alanı, BarsLab logosu ve son yazılar kartları ile karşılama sayfası.

![Ana Sayfa](screenshots/anasayfa.png)

### 📝 Blog Sayfası
> Tüm yazıların kart yapısında listelendiği blog sayfası.

![Blog Sayfası](screenshots/blog.png)

### 🔐 Admin Giriş Sayfası
> Yönetim paneline erişim için güvenli giriş formu.

![Admin Giriş](screenshots/giris.png)

### ⚙️ Admin Paneli
> Yazı ekleme formu ve mevcut yazıları yönetme arayüzü.

![Admin Panel](screenshots/adminpanel.png)

---

## 🛠️ Kullanılan Teknolojiler

### Backend (Sunucu Tarafı)

| Teknoloji | Versiyon | Açıklama |
|-----------|----------|----------|
| **Node.js** | — | JavaScript çalışma ortamı |
| **Express.js** | ^5.2.1 | Web uygulama çatısı (framework) |
| **express-session** | ^1.19.0 | Oturum yönetimi (session management) |
| **SQLite3** | ^6.0.1 | Hafif, dosya tabanlı ilişkisel veritabanı |

### Frontend (İstemci Tarafı)

| Teknoloji | Açıklama |
|-----------|----------|
| **HTML5** | Sayfa yapısı ve semantik işaretleme |
| **CSS3** | Modern stil, gradient, grid layout, hover animasyonları |
| **Vanilla JavaScript** | Fetch API ile dinamik veri çekme ve DOM manipülasyonu |

---

## 🗄️ Veritabanı Yapısı

Proje, **SQLite** veritabanı kullanmaktadır. SQLite, sunucu gerektirmeyen, dosya tabanlı hafif bir veritabanıdır. Veritabanı dosyası `database/database.db` konumunda oluşturulur.

### `yazilar` Tablosu

| Sütun | Tür | Açıklama |
|-------|-----|----------|
| `id` | INTEGER (PRIMARY KEY, AUTOINCREMENT) | Yazının benzersiz kimliği |
| `baslik` | TEXT (NOT NULL) | Yazı başlığı |
| `icerik` | TEXT (NOT NULL) | Yazı içeriği |
| `tarih` | TEXT (NOT NULL) | Yazının eklenme tarihi |

### Veritabanı Bağlantısı

Bağlantı `server.js` dosyasında şu şekilde yapılmaktadır:

```javascript
const sqlite3 = require('sqlite3').verbose();

const db = new sqlite3.Database('./database/database.db', (err) => {
    if (err) {
        console.log('Veritabanı hatası:', err);
    } else {
        console.log('Veritabanına bağlandı!');
    }
});
```

> 💡 **Not:** SQLite dosya tabanlı çalıştığı için ayrı bir veritabanı sunucusu kurmanıza gerek yoktur. Uygulama ilk çalıştırıldığında `database/database.db` dosyası ve `yazilar` tablosu otomatik olarak oluşturulur.

---

## 🔌 API Endpointleri

| Method | Endpoint | Açıklama |
|--------|----------|----------|
| `GET` | `/` | Ana sayfa |
| `GET` | `/blog` | Blog sayfası |
| `GET` | `/giris` | Admin giriş sayfası |
| `GET` | `/admin` | Admin paneli (oturum gerektirir) |
| `GET` | `/yazi/:id` | Yazı detay sayfası |
| `GET` | `/cikis` | Oturumu sonlandırma |
| `GET` | `/api/yazilar` | Tüm yazıları JSON olarak getir |
| `GET` | `/api/yazilar/:id` | Belirli bir yazıyı JSON olarak getir |
| `POST` | `/api/yazilar` | Yeni yazı ekle |
| `PUT` | `/api/yazilar/:id` | Yazı güncelle |
| `DELETE` | `/api/yazilar/:id` | Yazı sil |
| `POST` | `/api/giris` | Admin giriş işlemi |

---

## 📂 Proje Yapısı

```
barslab-blog/
├── 📄 server.js              # Ana sunucu dosyası (Express.js)
├── 📄 package.json            # Proje bağımlılıkları ve yapılandırma
├── 📄 README.md               # Proje dokümantasyonu
│
├── 📁 database/
│   └── 📄 database.db         # SQLite veritabanı dosyası
│
├── 📁 public/                 # Statik dosyalar
│   ├── 📁 css/
│   │   └── 📄 style.css       # Ana stil dosyası
│   ├── 📁 img/
│   │   └── 🖼️ logo.png       # BarsLab logosu
│   ├── 📁 js/                 # JavaScript dosyaları
│   └── 📁 sayfalar/
│       ├── 📄 index.html      # Ana sayfa
│       ├── 📄 blog.html       # Blog yazıları sayfası
│       ├── 📄 yazi.html       # Yazı detay sayfası
│       ├── 📄 giris.html      # Admin giriş sayfası
│       └── 📄 adminpanel.html # Yönetim paneli
│
└── 📁 screenshots/            # Ekran görüntüleri (README için)
    ├── 🖼️ anasayfa.png
    ├── 🖼️ blog.png
    ├── 🖼️ giris.png
    └── 🖼️ adminpanel.png
```

---

## 🚀 Kurulum ve Çalıştırma

### Gereksinimler

Projeyi çalıştırmadan önce aşağıdaki yazılımların bilgisayarınızda kurulu olması gerekmektedir:

- **[Node.js](https://nodejs.org/)** (v14 veya üzeri) — JavaScript çalışma ortamı
- **npm** (Node.js ile birlikte gelir) — Paket yöneticisi
- **Git** (opsiyonel) — Depoyu klonlamak için

### Adım Adım Kurulum

#### 1️⃣ Projeyi Klonlayın

```bash
git clone https://github.com/KULLANICI_ADI/barslab-blog.git
cd barslab-blog
```

#### 2️⃣ Bağımlılıkları Yükleyin

```bash
npm install
```

Bu komut `package.json` dosyasındaki aşağıdaki bağımlılıkları otomatik olarak yükleyecektir:
- `express` — Web sunucu çatısı
- `express-session` — Oturum yönetimi
- `sqlite3` — SQLite veritabanı sürücüsü

#### 3️⃣ Sunucuyu Başlatın

```bash
npm start
```

veya doğrudan:

```bash
node server.js
```

#### 4️⃣ Tarayıcıda Açın

Sunucu başarıyla çalıştıktan sonra terminalde şu mesajı göreceksiniz:

```
Sunucu çalışıyor: http://localhost:3000
Veritabanına bağlandı!
```

Tarayıcınızda **[http://localhost:3000](http://localhost:3000)** adresine gidin.

---

## 🔐 Admin Paneli Kullanımı

Admin paneline erişmek için:

1. Tarayıcıda `http://localhost:3000/admin` adresine gidin
2. Otomatik olarak giriş sayfasına yönlendirileceksiniz
3. Aşağıdaki varsayılan bilgileri girin:

| Alan | Değer |
|------|-------|
| **Kullanıcı Adı** | `admin` |
| **Şifre** | `barslab123` |

> ⚠️ **Güvenlik Uyarısı:** Projeyi canlı ortamda (production) kullanacaksanız, `server.js` dosyasındaki `ADMIN_USER` ve `ADMIN_PASS` değişkenlerini mutlaka değiştirin ve `session secret` anahtarını güncelleyin.

### Admin Panelinde Yapabilecekleriniz:
- ✅ **Yeni yazı ekleme** — Başlık ve içerik girerek blog yazısı yayınlama
- ✏️ **Yazı düzenleme** — Mevcut yazıların başlık ve içeriğini güncelleme (modal pencere ile)
- 🗑️ **Yazı silme** — İstenmeyen yazıları kaldırma

---

## 🔧 Yapılandırma

`server.js` dosyasında değiştirebileceğiniz ayarlar:

```javascript
// Port numarasını değiştirme
const PORT = 3000;

// Admin kullanıcı bilgilerini değiştirme
const ADMIN_USER = 'admin';
const ADMIN_PASS = 'barslab123';

// Session gizli anahtarını değiştirme
app.use(session({
    secret: 'barslab-gizli-anahtar',
    resave: false,
    saveUninitialized: false
}));
```

---

## 📋 Nasıl Çalışır?

```
┌─────────────┐     HTTP İsteği     ┌──────────────┐     SQL Sorgusu     ┌──────────────┐
│             │ ──────────────────▶ │              │ ──────────────────▶ │              │
│  Tarayıcı   │                     │  Express.js  │                     │   SQLite     │
│  (Frontend) │ ◀────────────────── │  (Backend)   │ ◀────────────────── │  (Veritabanı)│
│             │   HTML/JSON Yanıt   │              │    Veri Sonucu      │              │
└─────────────┘                     └──────────────┘                     └──────────────┘
```

1. **Kullanıcı** tarayıcıda bir sayfayı ziyaret eder
2. **Express.js** sunucusu isteği alır ve ilgili HTML sayfasını veya API yanıtını döner
3. **Frontend (JavaScript)** Fetch API ile backend'e istekler gönderir
4. **Backend** SQLite veritabanı ile iletişim kurarak verileri CRUD işlemleriyle yönetir
5. **Yanıt** JSON formatında frontend'e iletilir ve sayfa dinamik olarak güncellenir

---

## 🤝 Katkıda Bulunma

1. Bu depoyu **fork** edin
2. Yeni bir **branch** oluşturun (`git checkout -b ozellik/yeni-ozellik`)
3. Değişikliklerinizi **commit** edin (`git commit -m 'Yeni özellik eklendi'`)
4. Branch'inizi **push** edin (`git push origin ozellik/yeni-ozellik`)
5. Bir **Pull Request** açın

---

## 📜 Lisans

Bu proje [ISC](https://opensource.org/licenses/ISC) lisansı altında dağıtılmaktadır.

---

## 👨‍💻 Geliştirici

<p align="center">
  <strong>BarsLab</strong><br>
  Yazılım, teknoloji ve daha fazlası
</p>

---

<p align="center">
  ⭐ Bu projeyi beğendiyseniz yıldız vermeyi unutmayın! ⭐
</p>
