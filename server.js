const express = require('express');
const session = require('express-session');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const app = express();
const PORT = 3000;

// Middleware
app.use(express.json());
// Session ayarları
app.use(session({
    secret: 'barslab-gizli-anahtar',
    resave: false,
    saveUninitialized: false
}));

// Kullanıcı adı ve şifre
const ADMIN_USER = 'admin';
const ADMIN_PASS = 'barslab123';

// Giriş kontrolü middleware
function girisKontrol(req, res, next) {
    if (req.session.girisYapildi) {
        next();
    } else {
        res.redirect('/giris');
    }
}
app.use(express.static(path.join(__dirname, 'public')));

// Veritabanı bağlantısı
const db = new sqlite3.Database('./database/database.db', (err) => {
    if (err) {
        console.log('Veritabanı hatası:', err);
    } else {
        console.log('Veritabanına bağlandı!');
    }
});

// Tablo oluştur
db.run(`CREATE TABLE IF NOT EXISTS yazilar (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    baslik TEXT NOT NULL,
    icerik TEXT NOT NULL,
    tarih TEXT NOT NULL
)`);

// Sayfaları göster
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public/sayfalar/index.html'));
});

app.get('/blog', (req, res) => {
    res.sendFile(path.join(__dirname, 'public/sayfalar/blog.html'));
});

app.get('/admin',girisKontrol, (req, res) => {
    res.sendFile(path.join(__dirname, 'public/sayfalar/adminpanel.html'));
});

// Tüm yazıları getir
app.get('/api/yazilar', (req, res) => {
    db.all('SELECT * FROM yazilar ORDER BY id DESC', (err, rows) => {
        if (err) return res.status(500).json({ hata: err.message });
        res.json(rows);
    });
});

// Yeni yazı ekle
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

// Yazı sil
app.delete('/api/yazilar/:id', (req, res) => {
    db.run('DELETE FROM yazilar WHERE id = ?', [req.params.id], (err) => {
        if (err) return res.status(500).json({ hata: err.message });
        res.json({ mesaj: 'Yazı silindi!' });
    });
});

// Yazı güncelle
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

// Giriş sayfasını göster
app.get('/giris', (req, res) => {
    res.sendFile(path.join(__dirname, 'public/sayfalar/giris.html'));
});

// Giriş işlemi
app.post('/api/giris', (req, res) => {
    const { kullanici, sifre } = req.body;
    if (kullanici === ADMIN_USER && sifre === ADMIN_PASS) {
        req.session.girisYapildi = true;
        res.json({ basarili: true });
    } else {
        res.json({ basarili: false, mesaj: 'Kullanıcı adı veya şifre hatalı!' });
    }
});

// Çıkış işlemi
app.get('/cikis', (req, res) => {
    req.session.destroy();
    res.redirect('/giris');
});
// Tek yazıyı getir
app.get('/api/yazilar/:id', (req, res) => {
    db.get('SELECT * FROM yazilar WHERE id = ?', [req.params.id], (err, row) => {
        if (err) return res.status(500).json({ hata: err.message });
        if (!row) return res.status(404).json({ hata: 'Yazı bulunamadı' });
        res.json(row);
    });
});
// Detay sayfasını göster
app.get('/yazi/:id', (req, res) => {
    res.sendFile(path.join(__dirname, 'public/sayfalar/yazi.html'));
});
app.listen(PORT, () => {
    console.log(`Sunucu çalışıyor: http://localhost:${PORT}`);
});