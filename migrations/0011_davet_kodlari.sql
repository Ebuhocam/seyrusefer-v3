-- Kur'an Ajandam'da hesabı olmayanlar için katılım (davet) kodları.
-- Uzak veritabanına uygula: npm run db:uzak  (siteyi göndermeden ÖNCE)
ALTER TABLE kullanicilar ADD COLUMN davet_kodu TEXT;   -- kodla kayıt olduysa o kod (e-posta doğrulaması istenmez)

CREATE TABLE davet_kodlari (
  kod            TEXT    PRIMARY KEY,
  olusturan_id   INTEGER NOT NULL,
  danisman_ka_id TEXT,                 -- danışman ürettiyse öğrenciler ona bağlanır
  danisman_ad    TEXT,
  aciklama       TEXT,
  hak            INTEGER NOT NULL,     -- en fazla kaç kişi kullanabilir
  kullanilan     INTEGER NOT NULL DEFAULT 0,
  bitis          INTEGER NOT NULL,
  iptal          INTEGER NOT NULL DEFAULT 0,
  olusturma      INTEGER NOT NULL
);
CREATE INDEX idx_davet_olusturan ON davet_kodlari(olusturan_id);
CREATE INDEX idx_kullanicilar_davet ON kullanicilar(davet_kodu);
