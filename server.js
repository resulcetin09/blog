const express = require('express');
const session = require('express-session');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const app = express();
const PORT = 3000;

// ============================================================
// MIDDLEWARE
// Middleware = her isteğin önce geçtiği filtreler
// ============================================================

app.use(express.json());
// express.json() → gelen isteklerin içindeki JSON veriyi okuyabilmek için
// Örnek: admin panelden yazı eklerken gönderilen { baslik, icerik } verisini okur

app.use(session({
    secret: 'barslab-gizli-anahtar', // session'ı şifreleyen gizli anahtar
    resave: false,                    // değişmeyen session'ı tekrar kaydetme
    saveUninitialized: false          // boş session'ı kaydetme
}));
// session → kullanıcının giriş yapıp yapmadığını hatırlamak için
// Tıpkı bir alışveriş sitesindeki "sepet" gibi, sayfalar arası bilgi taşır

app.use(express.static(path.join(__dirname, 'public')));
// public klasöründeki CSS, JS, resim gibi dosyaları otomatik serve eder
// Yani tarayıcı /css/style.css istediğinde direkt gönderir

// ============================================================
// ADMIN BİLGİLERİ
// ============================================================

const ADMIN_USER = 'admin';
const ADMIN_PASS = 'admin';

// ============================================================
// GİRİŞ KONTROLÜ (MIDDLEWARE)
// ============================================================

function girisKontrol(req, res, next) {
    if (req.session.girisYapildi) {
        next(); // giriş yapılmışsa devam et
    } else {
        res.redirect('/giris'); // yapılmamışsa giriş sayfasına yönlendir
    }
}
// girisKontrol → admin sayfalarına koruma kalkanı koyar
// Bu fonksiyon route'lara parametre olarak geçilince o sayfaya
// giriş yapılmadan erişilemez

// ============================================================
// VERİTABANI BAĞLANTISI
// ============================================================

const db = new sqlite3.Database('./database/database.db', (err) => {
    if (err) {
        console.log('Veritabanı hatası:', err);
    } else {
        console.log('Veritabanına bağlandı!');
    }
});
// SQLite veritabanına bağlanır
// database.db dosyası yoksa otomatik oluşturur

// ============================================================
// TABLO OLUŞTURMA
// Tablolar = veritabanındaki Excel sayfaları gibi düşün
// ============================================================

db.run(`CREATE TABLE IF NOT EXISTS yazilar (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    baslik TEXT NOT NULL,
    icerik TEXT NOT NULL,
    tarih TEXT NOT NULL,
    sabitli INTEGER DEFAULT 0,
    likes INTEGER DEFAULT 0,
    dislikes INTEGER DEFAULT 0
)`);
// yazilar tablosu:
// id       → her yazının otomatik numarası (1, 2, 3...)
// baslik   → yazı başlığı
// icerik   → yazı içeriği
// tarih    → eklenme tarihi
// sabitli  → ana sayfada sabitli mi? (0=hayır, 1=evet)
// likes    → beğeni sayısı
// dislikes → beğenmeme sayısı

db.run(`CREATE TABLE IF NOT EXISTS yorumlar (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    yazi_id INTEGER NOT NULL,
    isim TEXT NOT NULL,
    yorum TEXT NOT NULL,
    tarih TEXT NOT NULL,
    onaylandi INTEGER DEFAULT 0
)`);
// yorumlar tablosu:
// id        → her yorumun otomatik numarası
// yazi_id   → hangi yazıya ait olduğu (yazilar tablosundaki id)
// isim      → yorum yapan kişinin adı
// yorum     → yorum içeriği
// tarih     → yorum tarihi
// onaylandi → admin onayladı mı? (0=bekliyor, 1=onaylandı)

// ============================================================
// SAYFA ROUTE'LARI
// Route = hangi URL'ye gidince hangi sayfa açılacak
// ============================================================

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public/sayfalar/index.html'));
});
// localhost:3000 → ana sayfa

app.get('/blog', (req, res) => {
    res.sendFile(path.join(__dirname, 'public/sayfalar/blog.html'));
});
// localhost:3000/blog → blog listesi sayfası

app.get('/admin', girisKontrol, (req, res) => {
    res.sendFile(path.join(__dirname, 'public/sayfalar/adminpanel.html'));
});
// localhost:3000/admin → admin panel (giriş yapılmamışsa /giris'e atar)

app.get('/giris', (req, res) => {
    res.sendFile(path.join(__dirname, 'public/sayfalar/giris.html'));
});
// localhost:3000/giris → giriş sayfası

app.get('/yazi/:id', (req, res) => {
    res.sendFile(path.join(__dirname, 'public/sayfalar/yazi.html'));
});
// localhost:3000/yazi/5 → 5 numaralı yazının detay sayfası
// :id kısmı değişken, her yazı için farklı numara gelir

// ============================================================
// GİRİŞ / ÇIKIŞ API'LERİ
// ============================================================

app.post('/api/giris', (req, res) => {
    const { kullanici, sifre } = req.body;
    if (kullanici === ADMIN_USER && sifre === ADMIN_PASS) {
        req.session.girisYapildi = true;
        res.json({ basarili: true });
    } else {
        res.json({ basarili: false, mesaj: 'Kullanıcı adı veya şifre hatalı!' });
    }
});
// Giriş formundan gelen kullanıcı adı ve şifreyi kontrol eder
// Doğruysa session'a "giriş yapıldı" bilgisini kaydeder

app.get('/cikis', (req, res) => {
    req.session.destroy();
    res.redirect('/giris');
});
// Session'ı tamamen siler ve giriş sayfasına yönlendirir

// ============================================================
// YAZI API'LERİ
// ============================================================

app.get('/api/yazilar', (req, res) => {
    db.all('SELECT * FROM yazilar ORDER BY id DESC', (err, rows) => {
        if (err) return res.status(500).json({ hata: err.message });
        res.json(rows);
    });
});
// Tüm yazıları getirir, en yeni en üstte olacak şekilde sıralar

app.get('/api/yazilar/:id', (req, res) => {
    db.get('SELECT * FROM yazilar WHERE id = ?', [req.params.id], (err, row) => {
        if (err) return res.status(500).json({ hata: err.message });
        if (!row) return res.status(404).json({ hata: 'Yazı bulunamadı' });
        res.json(row);
    });
});
// Tek bir yazıyı id'sine göre getirir
// Örnek: /api/yazilar/5 → 5 numaralı yazıyı getirir

app.post('/api/yazilar', (req, res) => {
    const { baslik, icerik } = req.body;
    const tarih = new Date().toLocaleDateString('tr-TR');
    db.run('INSERT INTO yazilar (baslik, icerik, tarih) VALUES (?, ?, ?)',
        [baslik, icerik, tarih],
        function(err) {
            if (err) return res.status(500).json({ hata: err.message });
            res.json({ mesaj: 'Yazı eklendi!', id: this.lastID });
        }
    );
});
// Yeni yazı ekler
// Admin panelden gelen baslik ve icerik bilgilerini veritabanına kaydeder
// Tarihi otomatik olarak bugünün tarihi yapar

app.put('/api/yazilar/:id', (req, res) => {
    const { baslik, icerik } = req.body;
    db.run('UPDATE yazilar SET baslik = ?, icerik = ? WHERE id = ?',
        [baslik, icerik, req.params.id],
        (err) => {
            if (err) return res.status(500).json({ hata: err.message });
            res.json({ mesaj: 'Yazı güncellendi!' });
        }
    );
});
// Mevcut bir yazıyı günceller
// Örnek: /api/yazilar/5 → 5 numaralı yazının başlık ve içeriğini değiştirir

app.delete('/api/yazilar/:id', (req, res) => {
    db.run('DELETE FROM yazilar WHERE id = ?', [req.params.id], (err) => {
        if (err) return res.status(500).json({ hata: err.message });
        res.json({ mesaj: 'Yazı silindi!' });
    });
});
// Bir yazıyı kalıcı olarak siler

app.put('/api/yazilar/:id/sabitle', girisKontrol, (req, res) => {
    const { sabitli } = req.body;
    db.run('UPDATE yazilar SET sabitli = ? WHERE id = ?',
        [sabitli ? 1 : 0, req.params.id],
        (err) => {
            if (err) return res.status(500).json({ hata: err.message });
            res.json({ mesaj: sabitli ? 'Yazı sabitlendi!' : 'Sabit kaldırıldı!' });
        }
    );
});
// Yazıyı ana sayfada sabitle veya sabitini kaldır
// sabitli=true gelirse 1 yazar, false gelirse 0 yazar

app.get('/api/sabitliler', (req, res) => {
    db.all('SELECT * FROM yazilar WHERE sabitli = 1 ORDER BY id DESC', (err, rows) => {
        if (err) return res.status(500).json({ hata: err.message });
        res.json(rows);
    });
});
// Sadece sabitli=1 olan yazıları getirir
// Ana sayfadaki "Sabitlenmiş Yazılar" bölümü için kullanılır

app.post('/api/yazilar/:id/like', (req, res) => {
    db.run('UPDATE yazilar SET likes = likes + 1 WHERE id = ?', [req.params.id], (err) => {
        if (err) return res.status(500).json({ hata: err.message });
        db.get('SELECT likes, dislikes FROM yazilar WHERE id = ?', [req.params.id], (err, row) => {
            res.json(row);
        });
    });
});
// Like sayısını 1 artırır, güncel like/dislike sayısını geri gönderir

app.post('/api/yazilar/:id/dislike', (req, res) => {
    db.run('UPDATE yazilar SET dislikes = dislikes + 1 WHERE id = ?', [req.params.id], (err) => {
        if (err) return res.status(500).json({ hata: err.message });
        db.get('SELECT likes, dislikes FROM yazilar WHERE id = ?', [req.params.id], (err, row) => {
            res.json(row);
        });
    });
});
// Dislike sayısını 1 artırır, güncel like/dislike sayısını geri gönderir

// ============================================================
// YORUM API'LERİ
// ÖNEMLİ: /api/yorumlar/bekleyen ve /tumu route'ları
// /api/yorumlar/:yazi_id'den ÖNCE tanımlanmalı!
// Aksi halde "bekleyen" ve "tumu" kelimeleri yazi_id olarak algılanır
// ============================================================

app.get('/api/yorumlar/bekleyen', girisKontrol, (req, res) => {
    db.all(`SELECT yorumlar.*, yazilar.baslik as yazi_baslik 
            FROM yorumlar 
            JOIN yazilar ON yorumlar.yazi_id = yazilar.id 
            WHERE yorumlar.onaylandi = 0 
            ORDER BY yorumlar.id DESC`, (err, rows) => {
        if (err) return res.status(500).json({ hata: err.message });
        res.json(rows);
    });
});
// Henüz onaylanmamış yorumları getirir (onaylandi=0)
// JOIN ile yorumun hangi yazıya ait olduğunu da çeker
// Sadece admin görebilir (girisKontrol)

app.get('/api/yorumlar/tumu', girisKontrol, (req, res) => {
    db.all(`SELECT yorumlar.*, yazilar.baslik as yazi_baslik 
            FROM yorumlar 
            JOIN yazilar ON yorumlar.yazi_id = yazilar.id 
            ORDER BY yorumlar.id DESC`, (err, rows) => {
        if (err) return res.status(500).json({ hata: err.message });
        res.json(rows);
    });
});
// Onaylı onaysız tüm yorumları getirir
// Sadece admin görebilir (girisKontrol)

app.get('/api/yorumlar/:yazi_id', (req, res) => {
    const sadaceOnaylandi = req.query.onaylandi === '1';
    const sorgu = sadaceOnaylandi
        ? 'SELECT * FROM yorumlar WHERE yazi_id = ? AND onaylandi = 1 ORDER BY id DESC'
        : 'SELECT * FROM yorumlar WHERE yazi_id = ? ORDER BY id DESC';
    db.all(sorgu, [req.params.yazi_id], (err, rows) => {
        if (err) return res.status(500).json({ hata: err.message });
        res.json(rows);
    });
});
// Belirli bir yazıya ait yorumları getirir
// ?onaylandi=1 parametresi gelirse sadece onaylananları gösterir
// Blog sayfasında sadece onaylı yorumlar görünür

app.post('/api/yorumlar', (req, res) => {
    const { yazi_id, isim, yorum } = req.body;
    const tarih = new Date().toLocaleDateString('tr-TR');
    db.run('INSERT INTO yorumlar (yazi_id, isim, yorum, tarih) VALUES (?, ?, ?, ?)',
        [yazi_id, isim, yorum, tarih],
        function(err) {
            if (err) return res.status(500).json({ hata: err.message });
            res.json({ mesaj: 'Yorum eklendi!', id: this.lastID });
        }
    );
});
// Yeni yorum ekler, onaylandi otomatik 0 (beklemede) olur
// Admin onaylayana kadar blog sayfasında görünmez

app.put('/api/yorumlar/:id/onayla', girisKontrol, (req, res) => {
    db.run('UPDATE yorumlar SET onaylandi = 1 WHERE id = ?', [req.params.id], (err) => {
        if (err) return res.status(500).json({ hata: err.message });
        res.json({ mesaj: 'Yorum onaylandı!' });
    });
});
// Yorumun onaylandi değerini 1 yapar
// Bundan sonra blog sayfasında görünür hale gelir
// Sadece admin yapabilir (girisKontrol)

app.delete('/api/yorumlar/:id', girisKontrol, (req, res) => {
    db.run('DELETE FROM yorumlar WHERE id = ?', [req.params.id], (err) => {
        if (err) return res.status(500).json({ hata: err.message });
        res.json({ mesaj: 'Yorum silindi!' });
    });
});
// Yorumu kalıcı olarak siler
// Sadece admin yapabilir (girisKontrol)

// ============================================================
// SUNUCUYU BAŞLAT
// ============================================================

app.listen(PORT, () => {
    console.log(`Sunucu çalışıyor: http://localhost:${PORT}`);
});
// 3000 numaralı portu dinlemeye başlar
// localhost:3000 adresinden siteye erişilir