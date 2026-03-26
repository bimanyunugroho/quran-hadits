require("dotenv").config();
const pool = require("../config/database");

// ─── CONFIG ───────────────────────────────────────────────────────────────────
const QURAN_API   = "https://equran.id/api/v2";
const HADITH_API  = "https://api.hadith.gading.dev";

const HADITH_COLLECTIONS = [
  { slug: "bukhari",    name: "Shahih Bukhari",    name_arabic: "صحيح البخاري", author: "Imam Al-Bukhari",  range: 7563 },
  { slug: "muslim",     name: "Shahih Muslim",     name_arabic: "صحيح مسلم",   author: "Imam Muslim",      range: 5362 },
  { slug: "tirmidzi",   name: "Sunan At-Tirmidzi", name_arabic: "سنن الترمذي", author: "Imam At-Tirmidzi", range: 3956 },
];

// ─── HELPERS ─────────────────────────────────────────────────────────────────
async function fetchJSON(url, retries = 3) {
  for (let i = 0; i < retries; i++) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(15000) });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } catch (err) {
      if (i === retries - 1) throw err;
      console.log(`  ⚠ Retry ${i+1}/${retries} for: ${url}`);
      await new Promise(r => setTimeout(r, 2000 * (i + 1)));
    }
  }
}

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

function progress(current, total, label) {
  const pct = Math.round((current / total) * 100);
  const bar = "█".repeat(Math.floor(pct / 5)) + "░".repeat(20 - Math.floor(pct / 5));
  process.stdout.write(`\r  [${bar}] ${pct}% | ${label.padEnd(30)}`);
}

// ─── SEED QURAN ──────────────────────────────────────────────────────────────
async function seedQuran(client) {
  console.log("\n📖 Mulai mengambil data Al-Quran...");

  const listData = await fetchJSON(`${QURAN_API}/surat`);
  const surahList = listData.data;

  for (const s of surahList) {
    await client.query(`
      INSERT INTO surahs (id, name_arabic, name_latin, name_indonesian, revelation_type, verses_count, description)
      VALUES ($1,$2,$3,$4,$5,$6,$7)
      ON CONFLICT (id) DO UPDATE SET
        name_arabic=$2, name_latin=$3, name_indonesian=$4,
        revelation_type=$5, verses_count=$6, description=$7
    `, [
      s.nomor,
      s.nama,
      s.namaLatin,
      s.arti,
      s.tempatTurun === "Mekah" ? "Makkiyah" : "Madaniyyah",
      s.jumlahAyat,
      s.deskripsi ? s.deskripsi.replace(/<[^>]*>/g, "") : null,
    ]);
  }

  let totalAyahs = 0;

  for (let i = 0; i < surahList.length; i++) {
    const s = surahList[i];
    progress(i + 1, surahList.length, `Surah ${s.nomor}`);

    try {
      const detail = await fetchJSON(`${QURAN_API}/surat/${s.nomor}`);
      const ayahs = detail.data?.ayat || [];

      for (const ayah of ayahs) {
        let tafsirShort = null;
        if (detail.data?.tafsir) {
          const t = detail.data.tafsir.find(tf => tf.ayat == ayah.nomorAyat);
          if (t) tafsirShort = t.teks ? t.teks.replace(/<[^>]*>/g, "").substring(0, 500) : null;
        }

        await client.query(`
          INSERT INTO ayahs (surah_id, ayah_number, text_arabic, text_latin, translation_id, tafsir_short)
          VALUES ($1,$2,$3,$4,$5,$6)
          ON CONFLICT (surah_id, ayah_number) DO UPDATE SET
            text_arabic=$3, text_latin=$4, translation_id=$5, tafsir_short=$6
        `, [
          s.nomor,
          ayah.nomorAyat,
          ayah.teksArab || null,
          ayah.teksLatin || null,
          ayah.teksIndonesia || null,
          tafsirShort,
        ]);

        totalAyahs++;
      }

      await sleep(100);
    } catch (err) {
      await sleep(500);
    }
  }

  console.log(`\n  ✓ ${totalAyahs} ayat tersimpan`);
}

// ─── SEED HADITH (FINAL FIX) ─────────────────────────────────────────────────
async function seedHadith(client) {
  console.log("\n📚 Mulai mengambil data Hadits...");

  const slugMap = {
    "bukhari": "bukhari",
    "muslim": "muslim",
    "tirmidzi": "tirmidzi",
  };

  for (const col of HADITH_COLLECTIONS) {
    console.log(`\n  📕 ${col.name}`);

    const colRes = await client.query(`
      INSERT INTO hadith_collections (name, name_arabic, author, slug, total_hadiths, description)
      VALUES ($1,$2,$3,$4,$5,$6)
      ON CONFLICT (slug) DO UPDATE SET name=$1, total_hadiths=$5
      RETURNING id
    `, [
      col.name,
      col.name_arabic,
      col.author,
      col.slug,
      col.range,
      `Kumpulan hadits dari ${col.author}`
    ]);

    const colId = colRes.rows[0].id;

    const perPage = 20;
    const total = col.range;
    const totalPages = Math.ceil(total / perPage);

    let totalInserted = 0;

    for (let p = 1; p <= totalPages; p++) {
      progress(p, totalPages, `Halaman ${p}`);

      try {
        const start = (p - 1) * perPage + 1;
        const end = Math.min(p * perPage, total);

        const resp = await fetchJSON(`${HADITH_API}/books/${slugMap[col.slug]}?range=${start}-${end}`);
        const items = resp.data?.hadiths?.data || resp.data?.hadiths || [];

        for (const h of items) {
          const text = h.id || h.indo || null;
          if (!text) continue;

          await client.query(`
            INSERT INTO hadiths (collection_id, hadith_number, arabic_text, text_indonesian, source)
            VALUES ($1,$2,$3,$4,$5)
            ON CONFLICT DO NOTHING
          `, [
            colId,
            h.number || h.no || totalInserted + 1,
            h.arab || null,
            text,
            `${col.name} No. ${h.number || h.no}`,
          ]);

          totalInserted++;
        }

        await sleep(150);
      } catch (err) {
        await sleep(500);
      }
    }

    await client.query(
        "UPDATE hadith_collections SET total_hadiths=$1 WHERE id=$2",
        [totalInserted, colId]
    );

    console.log(`\n     ✓ ${totalInserted} hadits tersimpan`);
  }
}

// ─── SEED USERS ──────────────────────────────────────────────────────────────
async function seedUsers(client) {
  const bcrypt = require("bcryptjs");
  const hash = await bcrypt.hash("Admin@1234", 10);

  await client.query(`
    INSERT INTO users (username, email, password, full_name, role)
    VALUES ('admin', 'admin@quranhadits.id', $1, 'Administrator', 'admin')
    ON CONFLICT (username) DO NOTHING
  `, [hash]);
}

// ─── MAIN ────────────────────────────────────────────────────────────────────
async function main() {
  const client = await pool.connect();

  try {
    console.log("🚀 START SEED");

    await seedUsers(client);
    await seedQuran(client);
    await seedHadith(client);

    console.log("\n✅ DONE");
  } catch (err) {
    console.error("❌ ERROR:", err.message);
  } finally {
    client.release();
    process.exit(0);
  }
}

main();