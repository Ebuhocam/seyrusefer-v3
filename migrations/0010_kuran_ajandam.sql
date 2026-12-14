-- Kur'an Ajandam ile kayıt: hesap bağlantısı, okul, sınıf ve danışman bilgisi.
-- Uzak veritabanına uygula: npm run db:uzak  (siteyi göndermeden ÖNCE)
ALTER TABLE kullanicilar ADD COLUMN ka_id TEXT;            -- Kur'an Ajandam kullanıcı kimliği (NULL = bağlı değil)
ALTER TABLE kullanicilar ADD COLUMN okul TEXT;             -- NULL = bilgiler henüz doldurulmadı
ALTER TABLE kullanicilar ADD COLUMN sinif TEXT;
ALTER TABLE kullanicilar ADD COLUMN danisman_ka_id TEXT;   -- danışman öğretmenin Kur'an Ajandam kimliği
ALTER TABLE kullanicilar ADD COLUMN danisman_ad TEXT;
CREATE UNIQUE INDEX idx_kullanicilar_ka ON kullanicilar(ka_id) WHERE ka_id IS NOT NULL;
CREATE INDEX idx_kullanicilar_danisman ON kullanicilar(danisman_ka_id);

-- Kur'an Ajandam izninden dönen ve kayıt/şifre formunu bekleyen kısa ömürlü kayıtlar
CREATE TABLE ka_bekleyen (
  token_hash TEXT    PRIMARY KEY,
  veri       TEXT    NOT NULL,   -- JSON: Kur'an Ajandam'dan gelen bilgiler + mevcut hesap
  bitis      INTEGER NOT NULL,
  olusturma  INTEGER NOT NULL
);
