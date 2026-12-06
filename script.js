// Konfigurasi Supabase
const URL_SUPABASE = 'https://lyozantctnxhkypwdifi.supabase.co';
const KEY_SUPABASE = 'sb_publishable_81opZ6D4NadcvycWI0B-qA_sBmg2ilM';

const dbAuth = window.supabase.createClient(URL_SUPABASE, KEY_SUPABASE);
let adalahUserPro = false;
let userAktifGlobal = null;
let paketAktifGlobal = 'Gratis';
let berlakuSampaiProGlobal = null;
let dataHitungTerakhir = {
    hppPerUnit: 0,
    hargaJual: 0,
    profitPerUnit: 0,
    totalBiayaProduksi: 0,
    totalLabaBersih: 0
};

const DAFTAR_FITUR_PRO = [
    {
        id: 'pro1.html',
        judul: 'Simpan & Muat Ulang Resep / Produk',
        deskripsi: 'Simpan komposisi bahan, tenaga kerja, overhead, dan margin per produk.'
    },
    {
        id: 'pro2.html',
        judul: 'Simulasi Diskon & Promo Aman',
        deskripsi: 'Cek harga jual setelah diskon dan pastikan sisa laba per unit tetap aman.'
    },
    {
        id: 'pro3.html',
        judul: 'Riwayat / Catatan Batch Produksi',
        deskripsi: 'Catat histori produksi batch untuk memantau perubahan HPP dan laba.'
    },
    {
        id: 'pro4.html',
        judul: 'Unduh & Bagikan Laporan PDF',
        deskripsi: 'Ekspor ringkasan HPP, harga jual, dan laba ke PDF bersih siap bagikan.'
    }
];

function hitungSisaHariPro(berlakuSampai) {
    if (!berlakuSampai) return null;
    const selisihMs = new Date(berlakuSampai).getTime() - Date.now();
    if (selisihMs <= 0) return 0;
    return Math.ceil(selisihMs / (1000 * 60 * 60 * 24));
}

function pastikanModalProAda() {
    if (document.getElementById('modalInfoPro')) return;
    const wrapper = document.createElement('div');
    wrapper.id = 'modalInfoPro';
    wrapper.onclick = (e) => {
        if (e.target === wrapper) tutupModalPro();
    };
    wrapper.style.cssText = 'display:none; position:fixed; inset:0; background:rgba(15,23,42,0.48); z-index:2500; align-items:center; justify-content:center; padding:16px;';
    wrapper.innerHTML = `
        <div style="width:100%; max-width:390px; background:#ffffff; border:1px solid #bae6fd; border-radius:14px; padding:18px; box-shadow:0 14px 34px rgba(15,23,42,0.22); color:#0f172a;">
            <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; margin-bottom:8px;">
                <span style="font-size:11px; font-weight:800; padding:3px 9px; border-radius:999px; background:#0284c7; color:#ffffff;">★ PAKET PRO AKTIF</span>
                <button type="button" onclick="tutupModalPro()" style="border:none; background:transparent; color:#0369a1; font-size:20px; font-weight:700; cursor:pointer; line-height:1;">×</button>
            </div>
            <h3 id="judulModalPro" style="margin:0 0 6px; font-size:17px; color:#0f172a;">Sisa Masa Aktif PRO</h3>
            <p id="teksSisaPro" style="margin:0 0 8px; font-size:14px; font-weight:700; color:#0284c7; line-height:1.45;"></p>
            <p id="saranTambahPro" style="margin:0 0 14px; font-size:13px; color:#475569; line-height:1.5;">
                Saran: <strong>tambah durasi PRO</strong> sebelum masa aktif habis agar fitur PRO Anda tetap aktif tanpa terputus.
            </p>
            <div style="display:flex; justify-content:flex-end; gap:8px; flex-wrap:wrap;">
                <button type="button" onclick="tutupModalPro()" style="padding:8px 13px; border:1px solid #cbd5e1; border-radius:8px; background:#ffffff; color:#334155; font-size:12px; font-weight:700; cursor:pointer;">Tutup</button>
                <a href="paket.html" style="display:inline-block; text-decoration:none; padding:8px 13px; border-radius:8px; background:#0284c7; color:#ffffff; font-size:12px; font-weight:700;">Tambah Durasi PRO</a>
            </div>
        </div>
    `;
    document.body.appendChild(wrapper);
}

function bukaModalPro() {
    pastikanModalProAda();
    const modal = document.getElementById('modalInfoPro');
    const teksSisa = document.getElementById('teksSisaPro');
    const saranPro = document.getElementById('saranTambahPro');
    const sisaHari = hitungSisaHariPro(berlakuSampaiProGlobal);

    if (teksSisa) {
        if (sisaHari === null) {
            teksSisa.textContent = 'Masa aktif PRO Anda sedang berjalan (tanpa batas tanggal akhir tercatat).';
        } else if (sisaHari <= 0) {
            teksSisa.textContent = 'Masa aktif PRO Anda telah berakhir (0 hari tersisa).';
        } else {
            const tglFormatted = new Date(berlakuSampaiProGlobal).toLocaleDateString('id-ID', {
                day: 'numeric',
                month: 'long',
                year: 'numeric'
            });
            teksSisa.textContent = `Sisa masa aktif PRO: ${sisaHari} hari (berlaku sampai ${tglFormatted}).`;
        }
    }

    if (saranPro) {
        saranPro.innerHTML = 'Saran: <strong>tambah durasi PRO</strong> sekarang agar masa aktif paket PRO Anda bertambah dan fitur tetap terbuka.';
    }

    if (modal) modal.style.display = 'flex';
}

function tutupModalPro() {
    const modal = document.getElementById('modalInfoPro');
    if (modal) modal.style.display = 'none';
}

function bukaModalGratis() {
    if (adalahUserPro) {
        bukaModalPro();
        return;
    }
    window.location.href = 'paket.html';
}

function tutupModalGratis() {
    const modal = document.getElementById('modalInfoGratis');
    if (modal) {
        modal.style.display = 'none';
    }
}

function terapkanTemaRumahSakit() {
    if (!document.getElementById('temaSkyHospitalStyle')) {
        const style = document.createElement('style');
        style.id = 'temaSkyHospitalStyle';
        style.textContent = `
            body {
                background: #f0f7ff !important;
                color: #0f172a !important;
            }
            .btn-tambah,
            [class*="tambah"],
            [id*="tambah"] {
                background: #e0f2fe !important;
                border-color: #38bdf8 !important;
                color: #0369a1 !important;
            }
            .hasil-card {
                background: #f8fbff !important;
                border: 1px solid #dbeafe !important;
            }
            .rincian-biaya {
                background: #ffffff !important;
                border: 1px solid #e2e8f0 !important;
                border-radius: 14px !important;
                padding: 16px !important;
                margin-bottom: 14px !important;
                box-shadow: 0 2px 8px rgba(15, 23, 42, 0.03) !important;
            }
            .item-rincian {
                display: flex !important;
                align-items: center !important;
                justify-content: space-between !important;
                gap: 12px !important;
                padding: 8px 0 !important;
                font-size: 14px !important;
                color: #475569 !important;
                background: transparent !important;
                border: none !important;
            }
            .item-rincian strong {
                font-size: 15px !important;
                font-weight: 700 !important;
                color: #0f172a !important;
            }
            .item-rincian.total-highlight {
                margin-top: 8px !important;
                padding-top: 12px !important;
                border-top: 1px solid #e2e8f0 !important;
                color: #0f172a !important;
                font-weight: 700 !important;
            }
            .item-rincian.total-highlight strong {
                font-size: 16px !important;
                font-weight: 800 !important;
                color: #0284c7 !important;
            }
            .hasil-utama {
                display: flex !important;
                flex-direction: column !important;
                gap: 14px !important;
            }
            .kotak-hasil {
                display: flex !important;
                flex-direction: column !important;
                align-items: center !important;
                justify-content: center !important;
                text-align: center !important;
                gap: 6px !important;
                padding: 20px 16px !important;
                border-radius: 14px !important;
            }
            .kotak-hasil.hpp-box {
                background: #eef2ff !important;
                border: 1px solid #c7d2fe !important;
            }
            .kotak-hasil.hpp-box > span {
                font-size: 11px !important;
                font-weight: 700 !important;
                letter-spacing: 0.6px !important;
                color: #475569 !important;
            }
            .kotak-hasil.hpp-box > strong {
                font-size: 26px !important;
                font-weight: 800 !important;
                color: #1e293b !important;
            }
            .kotak-hasil.jual-box {
                background: #ecfdf5 !important;
                border: 1px solid #a7f3d0 !important;
            }
            .kotak-hasil.jual-box > span {
                font-size: 11px !important;
                font-weight: 700 !important;
                letter-spacing: 0.6px !important;
                color: #047857 !important;
            }
            .kotak-hasil.jual-box > strong {
                font-size: 26px !important;
                font-weight: 800 !important;
                color: #059669 !important;
            }
            .kotak-hasil.profit-box {
                background: #e0f2fe !important;
                border: 1px solid #bae6fd !important;
                align-items: stretch !important;
            }
            .kotak-hasil.profit-box > span {
                font-size: 11px !important;
                font-weight: 700 !important;
                letter-spacing: 0.6px !important;
                color: #0369a1 !important;
            }
            .kotak-hasil.profit-box > strong {
                font-size: 26px !important;
                font-weight: 800 !important;
                color: #0284c7 !important;
            }
            .sub-pill {
                display: inline-block !important;
                margin: 2px auto 6px !important;
                padding: 5px 12px !important;
                border-radius: 999px !important;
                background: #ffffff !important;
                border: 1px solid #cbd5e1 !important;
                font-size: 12px !important;
                font-weight: 600 !important;
                color: #334155 !important;
            }
        `;
        document.head.appendChild(style);
    }
}

function bukaHalamanLogin() {
    window.location.href = 'login.html';
}

async function keluarAkun() {
    tutupMenuGarisTiga();
    await dbAuth.auth.signOut();
}

async function ambilStatusLangganan(user) {
    berlakuSampaiProGlobal = null;
    if (!user) return 'Gratis';

    const { data, error } = await dbAuth
        .from('langganan')
        .select('status, berlaku_sampai')
        .eq('user_id', user.id)
        .maybeSingle();

    if (error) {
        console.error('Gagal baca langganan:', error);
        return 'Gratis';
    }

    if (!data) return 'Gratis';

    const statusBersih = String(data.status || '').trim().toLowerCase();
    const masihAktif = !data.berlaku_sampai || new Date(data.berlaku_sampai) > new Date();

    if (statusBersih === 'pro' && masihAktif) {
        berlakuSampaiProGlobal = data.berlaku_sampai || null;
        return 'Pro';
    }
    return 'Gratis';
}

function bukaMenuGarisTiga() {
    renderMenuGarisTiga();
    const overlay = document.getElementById('overlayMenuGarisTiga');
    const drawer = document.getElementById('drawerMenuGarisTiga');
    if (overlay) overlay.style.display = 'block';
    if (drawer) drawer.style.transform = 'translateX(0)';
}

function tutupMenuGarisTiga() {
    const overlay = document.getElementById('overlayMenuGarisTiga');
    const drawer = document.getElementById('drawerMenuGarisTiga');
    if (drawer) drawer.style.transform = 'translateX(-100%)';
    if (overlay) overlay.style.display = 'none';
}

function klikBadgeGratis() {
    if (adalahUserPro) {
        bukaModalPro();
        return;
    }
    window.location.href = 'paket.html';
}

function navigasiHitungHPP() {
    tutupMenuGarisTiga();
    const target = document.getElementById('namaProduk') || document.querySelector('main') || document.body;
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function klikFiturProDiMenu(idFitur, judulFitur) {
    if (!adalahUserPro) {
        const infoBox = document.getElementById('infoKunciProMenu');
        if (infoBox) {
            infoBox.style.display = 'block';
            infoBox.innerHTML = `
                <div style="font-weight:700; color:#0369a1; margin-bottom:4px;">Fitur "${judulFitur}" Khusus Paket PRO</div>
                <div style="font-size:12px; color:#334155; margin-bottom:8px;">
                    ${userAktifGlobal ? `Akun Anda saat ini berstatus <strong>${paketAktifGlobal.toUpperCase()}</strong>. Pilih paket <strong>PRO</strong> untuk membuka fitur ini.` : 'Silakan <strong>Masuk / Daftar</strong> terlebih dahulu dan aktifkan paket <strong>PRO</strong>.'}
                </div>
                <div style="display:flex; gap:8px; flex-wrap:wrap;">
                    <a href="paket.html" style="display:inline-block; text-decoration:none; padding:6px 12px; border-radius:7px; background:#0284c7; color:#ffffff; font-size:12px; font-weight:700;">Pilih Paket PRO</a>
                    ${!userAktifGlobal ? `<button type="button" onclick="bukaHalamanLogin()" style="padding:6px 12px; border:1px solid #0284c7; border-radius:7px; background:#ffffff; color:#0369a1; font-size:12px; font-weight:700; cursor:pointer;">Masuk / Daftar</button>` : ''}
                </div>
            `;
        }
        return;
    }

    tutupMenuGarisTiga();
    window.location.href = idFitur;
}

function renderMenuGarisTiga() {
    if (!document.getElementById('overlayMenuGarisTiga')) {
        const overlay = document.createElement('div');
        overlay.id = 'overlayMenuGarisTiga';
        overlay.onclick = tutupMenuGarisTiga;
        overlay.style.cssText = 'display:none; position:fixed; inset:0; background:rgba(15,23,42,0.38); z-index:1998;';
        document.body.appendChild(overlay);
    }

    let drawer = document.getElementById('drawerMenuGarisTiga');
    if (!drawer) {
        drawer = document.createElement('aside');
        drawer.id = 'drawerMenuGarisTiga';
        drawer.style.cssText = `
            position:fixed;
            top:0;
            left:0;
            width:min(88vw, 340px);
            height:100vh;
            background:#ffffff;
            color:#0f172a;
            z-index:1999;
            transform:translateX(-100%);
            transition:transform 0.22s ease;
            box-shadow:6px 0 24px rgba(2,132,199,0.16);
            border-right:1px solid #bae6fd;
            overflow-y:auto;
            padding:16px;
            box-sizing:border-box;
        `;
        document.body.appendChild(drawer);
    }

    const namaTampil = userAktifGlobal
        ? ((userAktifGlobal.user_metadata?.nama || '').trim() || (userAktifGlobal.email || '').split('@')[0] || 'Pengguna')
        : 'Mode Tamu';

    const badgeStyle = adalahUserPro
        ? 'background:#0284c7; color:#ffffff; border:none; cursor:pointer;'
        : 'background:#e0f2fe; color:#0369a1; border:1px solid #7dd3fc; cursor:pointer;';

    const badgeDrawerHtml = adalahUserPro
        ? `<button type="button" onclick="bukaModalPro()" style="font-size:11px; font-weight:800; letter-spacing:0.4px; padding:3px 9px; border-radius:999px; ${badgeStyle}">★ PRO</button>`
        : `<button type="button" onclick="klikBadgeGratis()" style="font-size:11px; font-weight:800; letter-spacing:0.4px; padding:3px 9px; border-radius:999px; ${badgeStyle}">GRATIS</button>`;

    const blokAkunLebar = userAktifGlobal
        ? `
            <div style="padding:14px; border-radius:12px; background:linear-gradient(135deg,#e0f2fe 0%,#f0f9ff 65%,#ffffff 100%); border:1px solid #bae6fd; margin-bottom:14px;">
                <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; margin-bottom:8px;">
                    ${badgeDrawerHtml}
                    <button type="button" onclick="tutupMenuGarisTiga()" style="border:none; background:transparent; color:#0369a1; font-size:18px; font-weight:700; cursor:pointer; line-height:1;">×</button>
                </div>
                <div style="font-size:16px; font-weight:800; color:#0f172a; margin-bottom:10px; word-break:break-word;">
                    ${namaTampil}
                </div>
                <div style="display:flex; gap:8px;">
                    <button type="button" onclick="keluarAkun()" style="flex:1; padding:8px 10px; border:1px solid #7dd3fc; border-radius:8px; background:#ffffff; color:#0369a1; font-size:12px; font-weight:700; cursor:pointer;">
                        Keluar
                    </button>
                    <button type="button" onclick="bukaHalamanLogin()" style="flex:1; padding:8px 10px; border:none; border-radius:8px; background:#0284c7; color:#ffffff; font-size:12px; font-weight:700; cursor:pointer;">
                        Ganti Akun
                    </button>
                </div>
            </div>
        `
        : `
            <div style="padding:14px; border-radius:12px; background:linear-gradient(135deg,#e0f2fe 0%,#f0f9ff 65%,#ffffff 100%); border:1px solid #bae6fd; margin-bottom:14px;">
                <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; margin-bottom:6px;">
                    <button type="button" onclick="klikBadgeGratis()" style="font-size:11px; font-weight:800; letter-spacing:0.4px; padding:3px 9px; border-radius:999px; ${badgeStyle}">
                        GRATIS
                    </button>
                    <button type="button" onclick="tutupMenuGarisTiga()" style="border:none; background:transparent; color:#0369a1; font-size:18px; font-weight:700; cursor:pointer; line-height:1;">×</button>
                </div>
                <div style="font-size:15px; font-weight:800; color:#0f172a; margin-bottom:2px;">Masuk / Daftar</div>
                <div style="font-size:12px; color:#475569; margin-bottom:10px;">Paket saat ini: Gratis</div>
                <button type="button" onclick="bukaHalamanLogin()" style="width:100%; padding:9px 12px; border:none; border-radius:8px; background:#0284c7; color:#ffffff; font-size:13px; font-weight:800; cursor:pointer;">
                    Masuk / Daftar Akun
                </button>
            </div>
        `;

    const listFiturProHtml = DAFTAR_FITUR_PRO.map((fitur, idx) => `
        <button type="button" onclick="klikFiturProDiMenu('${fitur.id}', '${fitur.judul.replace(/'/g, "\\'")}')"
            style="width:100%; text-align:left; padding:10px 12px; border-radius:10px; border:1px solid #e0f2fe; background:#f8fafc; margin-bottom:8px; cursor:pointer;">
            <div style="display:flex; align-items:center; justify-content:space-between; gap:6px; margin-bottom:3px;">
                <span style="font-size:13px; font-weight:700; color:#0f172a;">
                    ${idx + 1}. ${fitur.judul}
                </span>
                <span style="flex-shrink:0; font-size:10px; font-weight:800; padding:2px 7px; border-radius:999px; background:#e0f2fe; color:#0284c7; border:1px solid #7dd3fc;">
                    ${adalahUserPro ? 'PRO' : '🔒 PRO'}
                </span>
            </div>
            <div style="font-size:11px; color:#64748b; line-height:1.35;">
                ${fitur.deskripsi}
            </div>
        </button>
    `).join('');

    drawer.innerHTML = `
        ${blokAkunLebar}

        <div style="margin-bottom:14px;">
            <div style="font-size:11px; font-weight:800; color:#64748b; letter-spacing:0.5px; margin-bottom:6px; padding-left:4px;">MENU UTAMA</div>
            <button type="button" onclick="navigasiHitungHPP()"
                style="width:100%; text-align:left; padding:11px 12px; border-radius:10px; border:1px solid #bae6fd; background:#f0f9ff; color:#0369a1; font-size:13px; font-weight:800; cursor:pointer; display:flex; align-items:center; justify-content:space-between;">
                <span>🧮 Hitung HPP</span>
                <span style="font-size:12px;">›</span>
            </button>
        </div>

        <div>
            <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:8px; padding-left:4px;">
                <span style="font-size:11px; font-weight:800; color:#0369a1; letter-spacing:0.5px;">FITUR PAKET PRO</span>
                <span style="font-size:10px; font-weight:800; color:#0284c7; background:#e0f2fe; padding:2px 7px; border-radius:999px;">PRO</span>
            </div>
            ${listFiturProHtml}
            <div id="infoKunciProMenu" style="display:none; padding:10px 12px; border-radius:10px; background:#f0f9ff; border:1px solid #7dd3fc; margin-top:4px;"></div>
        </div>
    `;
}

function hitungSimulasiPro() {
    if (!adalahUserPro) return;

    const targetLaba = parseFloat(document.getElementById('proTargetLaba')?.value) || 0;
    const diskonPersen = Math.min(100, Math.max(0, parseFloat(document.getElementById('proDiskonPersen')?.value) || 0));

    const elUnitButuh = document.getElementById('proHasilUnit');
    const elHargaDiskon = document.getElementById('proHargaDiskon');
    const elLabaDiskon = document.getElementById('proLabaDiskon');

    if (elUnitButuh) {
        if (targetLaba <= 0) {
            elUnitButuh.textContent = '0 unit';
        } else if (dataHitungTerakhir.profitPerUnit <= 0) {
            elUnitButuh.textContent = 'Margin 0% (naikkan margin dulu)';
        } else {
            const unit = Math.ceil(targetLaba / dataHitungTerakhir.profitPerUnit);
            elUnitButuh.textContent = `${unit.toLocaleString('id-ID')} unit`;
        }
    }

    const hargaSetelahDiskon = dataHitungTerakhir.hargaJual * (1 - diskonPersen / 100);
    const profitSetelahDiskon = hargaSetelahDiskon - dataHitungTerakhir.hppPerUnit;

    if (elHargaDiskon) {
        elHargaDiskon.textContent = formatRupiah(hargaSetelahDiskon);
    }
    if (elLabaDiskon) {
        elLabaDiskon.textContent = formatRupiah(profitSetelahDiskon);
        elLabaDiskon.style.color = profitSetelahDiskon < 0 ? '#dc2626' : '#0369a1';
    }
}

function renderPanelPro(fokusFitur = '') {
    const kotakLaba = document.getElementById('totalLabaBersih')?.closest('.kotak-hasil');
    if (!kotakLaba) return;

    let panel = document.getElementById('panelFiturPro');
    if (!panel) {
        panel = document.createElement('div');
        panel.id = 'panelFiturPro';
        kotakLaba.appendChild(panel);
    }

    panel.style.cssText = 'margin-top:8px; padding:14px; border-radius:12px; border:1px solid #bae6fd; background:#ffffff; text-align:left;';

    if (adalahUserPro) {
        const nilaiTarget = document.getElementById('proTargetLaba')?.value ?? '1000000';
        const nilaiDiskon = document.getElementById('proDiskonPersen')?.value ?? '10';
        const catatanFokus = fokusFitur
            ? `<div style="font-size:11px; color:#0369a1; background:#f0f9ff; border:1px solid #bae6fd; padding:6px 10px; border-radius:8px; margin-bottom:10px;">
                Mengakses fitur PRO: <strong>${DAFTAR_FITUR_PRO.find(f => f.id === fokusFitur)?.judul || 'Ringkasan Bisnis'}</strong>
               </div>`
            : '';

        panel.innerHTML = `
            <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; margin-bottom:10px;">
                <span style="font-weight:800; color:#0284c7; font-size:12px; letter-spacing:0.3px;">★ FITUR PRO AKTIF</span>
                <span style="font-size:10px; color:#0369a1; background:#e0f2fe; padding:2px 8px; border-radius:999px; font-weight:700;">PAKET PRO</span>
            </div>
            ${catatanFokus}
            <div style="text-align:center; margin-bottom:10px;">
                <label for="proTargetLaba" style="display:block; font-size:12px; font-weight:700; color:#1e293b; margin-bottom:6px;">
                    Target Laba Bersih (Rp)
                </label>
                <input type="number" id="proTargetLaba" value="${nilaiTarget}" min="0" step="10000" oninput="hitungSimulasiPro()"
                    style="width:100%; box-sizing:border-box; padding:8px 10px; border:1px solid #cbd5e1; border-radius:8px; background:#ffffff; color:#0f172a; font-size:13px; margin-bottom:6px;">
                <div style="font-size:12px; color:#475569;">
                    Harus terjual minimal: <strong id="proHasilUnit" style="color:#0284c7;">0 unit</strong>
                </div>
            </div>

            <div style="padding-top:10px; border-top:1px solid #e2e8f0; text-align:center;">
                <label for="proDiskonPersen" style="display:block; font-size:12px; font-weight:700; color:#1e293b; margin-bottom:6px;">
                    Simulasi Diskon Jual (%)
                </label>
                <input type="number" id="proDiskonPersen" value="${nilaiDiskon}" min="0" max="100" oninput="hitungSimulasiPro()"
                    style="width:100%; box-sizing:border-box; padding:8px 10px; border:1px solid #cbd5e1; border-radius:8px; background:#ffffff; color:#0f172a; font-size:13px; margin-bottom:6px;">
                <div style="display:flex; justify-content:space-between; gap:8px; font-size:12px; color:#334155;">
                    <span>Harga Diskon: <strong id="proHargaDiskon" style="color:#0284c7;">Rp 0</strong></span>
                    <span>Laba / Unit: <strong id="proLabaDiskon" style="color:#0284c7;">Rp 0</strong></span>
                </div>
            </div>
        `;
        hitungSimulasiPro();
    } else {
        panel.innerHTML = `
            <div style="font-weight:700; color:#0369a1; margin-bottom:4px; font-size:12px;">FITUR PRO TERKUNCI</div>
            <div style="font-size:12px; color:#475569;">Buka menu garis tiga (<strong>≡</strong>) di kiri atas untuk melihat daftar fitur <strong>PRO</strong> atau <a href="paket.html" style="color:#0284c7;font-weight:700;">pilih paket PRO</a>.</div>
        `;
    }

    terapkanTemaRumahSakit();
}

function ambilKunciResepPro() {
    return (userAktifGlobal && userAktifGlobal.id)
        ? `hpp_pro_${userAktifGlobal.id}`
        : 'hpp_pro_guest';
}

function ambilDataResepLokal() {
    const kunci = ambilKunciResepPro();
    try {
        const parsed = JSON.parse(localStorage.getItem(kunci) || '{}');
        return {
            resep: Array.isArray(parsed.resep) ? parsed.resep : [],
            batch: Array.isArray(parsed.batch) ? parsed.batch : []
        };
    } catch {
        return { resep: [], batch: [] };
    }
}

function simpanDataResepLokal(data) {
    localStorage.setItem(ambilKunciResepPro(), JSON.stringify(data));
}

function ambilDaftarBahanForm() {
    const rows = Array.from(document.querySelectorAll('#daftarBahan .bahan-row'));
    return rows.map(row => ({
        nama: (row.querySelector('.nama-bahan')?.value || '').trim(),
        harga: parseFloat(row.querySelector('.biaya-bahan')?.value) || 0
    }));
}

function ambilDaftarOverheadForm() {
    const rows = Array.from(document.querySelectorAll('#daftarOverhead .bahan-row'));
    return rows.map(row => ({
        jenis: (row.querySelector('.nama-bahan')?.value || '').trim(),
        biaya: parseFloat(row.querySelector('.biaya-bahan')?.value) || 0
    }));
}

function ambilDaftarPenyusutanForm() {
    const rows = Array.from(document.querySelectorAll('#daftarPenyusutan .bahan-row'));
    return rows.map(row => {
        const namaAlat = (row.querySelector('.nama-alat')?.value || '').trim();
        const hargaAlat = Math.max(0, parseFloat(row.querySelector('.harga-alat')?.value) || 0);
        const kaliPakai = Math.max(1, parseFloat(row.querySelector('.umur-pakai-alat')?.value) || 1);
        const biayaPerProduksi = hargaAlat > 0 ? (hargaAlat / kaliPakai) : 0;
        return {
            namaAlat,
            hargaAlat,
            kaliPakai,
            biayaPerProduksi
        };
    });
}

function pastikanTombolSimpanResepAda() {
    if (document.getElementById('btnSimpanResepHpp')) return;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'btnSimpanResepHpp';
    btn.textContent = '💾 Simpan Resep';
    btn.style.cssText = 'margin-top:10px; padding:9px 14px; border:none; border-radius:8px; background:#0284c7; color:#ffffff; font-size:13px; font-weight:700; cursor:pointer;';
    btn.onclick = simpanResepDariHitungHpp;

    const status = document.createElement('div');
    status.id = 'statusSimpanResepHpp';
    status.style.cssText = 'margin-top:6px; font-size:12px; color:#0369a1; min-height:16px;';

    const targetArea = document.getElementById('totalLabaBersih')?.closest('.hasil-utama') || document.body;
    targetArea.insertAdjacentElement('afterend', btn);
    btn.insertAdjacentElement('afterend', status);
}

function simpanResepDariHitungHpp() {
    hitungHPP();
    const statusEl = document.getElementById('statusSimpanResepHpp');

    if (!adalahUserPro) {
        if (statusEl) {
            statusEl.style.color = '#dc2626';
            statusEl.innerHTML = 'Fitur <strong>Simpan Resep</strong> khusus untuk akun berpaket <strong>PRO</strong>.';
        }
        return;
    }

    const nama = (document.getElementById('namaProduk')?.value || '').trim() || 'Produk Tanpa Nama';
    const unit = Math.max(1, parseFloat(document.getElementById('jumlahProduksi')?.value) || 1);
    const margin = Math.max(0, parseFloat(document.getElementById('marginProfit')?.value) || 0);
    const jumlahKaryawan = parseFloat(document.getElementById('jumlahKaryawan')?.value) || 0;
    const gajiPerKaryawan = parseFloat(document.getElementById('gajiPerKaryawan')?.value) || 0;
    const bahanList = ambilDaftarBahanForm();
    const overheadList = ambilDaftarOverheadForm();
    const penyusutanList = ambilDaftarPenyusutanForm();

    const totalBahan = bahanList.reduce((acc, item) => acc + (parseFloat(item.harga) || 0), 0);
    const totalTenagaKerja = jumlahKaryawan * gajiPerKaryawan;
    const totalOverhead = overheadList.reduce((acc, item) => acc + (parseFloat(item.biaya) || 0), 0);
    const totalPenyusutan = penyusutanList.reduce((acc, item) => acc + item.biayaPerProduksi, 0);
    const biaya = totalBahan + totalTenagaKerja + totalOverhead + totalPenyusutan;
    const hppUnit = biaya / unit;
    const hargaJual = hppUnit * (1 + margin / 100);
    const labaBersih = (hargaJual * unit) - biaya;

    const data = ambilDataResepLokal();
    data.resep.unshift({
        id: Date.now(),
        nama,
        unit,
        biaya,
        margin,
        hppUnit,
        hargaJual,
        labaBersih,
        jumlahKaryawan,
        gajiPerKaryawan,
        bahanList,
        overheadList,
        penyusutanList
    });
    simpanDataResepLokal(data);

    if (statusEl) {
        statusEl.style.color = '#0369a1';
        statusEl.innerHTML = `Resep "<strong>${nama}</strong>" (${bahanList.length} bahan, ${penyusutanList.length} alat) tersimpan! <a href="pro1.html" style="color:#0284c7;font-weight:700;">Lihat di Daftar Resep</a>`;
    }
}

function cekDanMuatUlangResep() {
    const raw = localStorage.getItem('hpp_resep_muat_ulang');
    if (!raw) return;

    try {
        const item = JSON.parse(raw);
        if (item) {
            const namaEl = document.getElementById('namaProduk');
            if (namaEl) {
                namaEl.value = item.nama || '';
                namaEl.dispatchEvent(new Event('input', { bubbles: true }));
            }

            if (Array.isArray(item.bahanList) && item.bahanList.length > 0) {
                const daftarBahan = document.getElementById('daftarBahan');
                if (daftarBahan) {
                    daftarBahan.innerHTML = item.bahanList.map(b => `
                        <div class="bahan-row">
                            <input type="text" value="${(b.nama || '').replace(/"/g, '&quot;')}" placeholder="Nama Bahan" class="nama-bahan">
                            <input type="number" value="${b.harga || 0}" placeholder="Harga (Rp)" class="biaya-bahan" min="0" oninput="hitungHPP()">
                            <button type="button" class="btn-hapus" onclick="hapusBaris(this, 'bahan')" title="Hapus">×</button>
                        </div>
                    `).join('');
                }
            }

            const jmlKarEl = document.getElementById('jumlahKaryawan');
            const gajiKarEl = document.getElementById('gajiPerKaryawan');
            if (jmlKarEl) jmlKarEl.value = item.jumlahKaryawan ?? '';
            if (gajiKarEl) gajiKarEl.value = item.gajiPerKaryawan ?? '';

            if (Array.isArray(item.overheadList) && item.overheadList.length > 0) {
                const daftarOverhead = document.getElementById('daftarOverhead');
                if (daftarOverhead) {
                    daftarOverhead.innerHTML = item.overheadList.map(o => `
                        <div class="bahan-row">
                            <input type="text" value="${(o.jenis || '').replace(/"/g, '&quot;')}" placeholder="Jenis Overhead" class="nama-bahan nama-overhead">
                            <input type="number" value="${o.biaya || 0}" placeholder="Biaya (Rp)" class="biaya-bahan biaya-overhead" min="0" oninput="hitungHPP()">
                            <button type="button" class="btn-hapus" onclick="hapusBaris(this, 'overhead')" title="Hapus">×</button>
                        </div>
                    `).join('');
                }
            }

            if (Array.isArray(item.penyusutanList) && item.penyusutanList.length > 0) {
                const daftarPenyusutan = document.getElementById('daftarPenyusutan');
                if (daftarPenyusutan) {
                    daftarPenyusutan.innerHTML = item.penyusutanList.map(p => `
                        <div class="bahan-row" style="grid-template-columns: 1.3fr 1fr 0.9fr 42px;">
                            <input type="text" value="${(p.namaAlat || '').replace(/"/g, '&quot;')}" placeholder="Nama alat (misal: Mixer)" class="nama-bahan nama-alat">
                            <input type="number" value="${p.hargaAlat || ''}" placeholder="Harga alat (Rp)" class="harga-alat" min="0" oninput="hitungHPP()">
                            <input type="number" value="${p.kaliPakai || ''}" placeholder="Kali pakai" class="umur-pakai-alat" min="1" oninput="hitungHPP()">
                            <button type="button" class="btn-hapus" onclick="hapusBaris(this, 'penyusutan')" title="Hapus">×</button>
                        </div>
                    `).join('');
                }
            }

            const unitEl = document.getElementById('jumlahProduksi');
            const marginEl = document.getElementById('marginProfit');
            if (unitEl) unitEl.value = item.unit || 1;
            if (marginEl) marginEl.value = item.margin ?? 30;

            hitungHPP();
            terapkanTemaRumahSakit();

            const statusEl = document.getElementById('statusSimpanResepHpp');
            if (statusEl) {
                statusEl.style.color = '#0369a1';
                statusEl.innerHTML = `Resep lengkap "<strong>${item.nama || 'Produk'}</strong>" berhasil dimuat ulang.`;
            }
        }
    } catch (e) {
        console.error('Gagal memuat ulang resep:', e);
    }

    localStorage.removeItem('hpp_resep_muat_ulang');
}

async function perbaruiStatusLogin(user) {
    userAktifGlobal = user || null;

    const teksStatus = document.getElementById('teksStatusLogin');
    const areaTombol = document.getElementById('tombolAreaLogin');
    const kotakBar = teksStatus?.parentElement;

    document.body.style.margin = '0';
    document.body.style.padding = '0';

    if (kotakBar) {
        if (kotakBar.parentElement !== document.body) {
            document.body.prepend(kotakBar);
        }
        kotakBar.style.position = 'sticky';
        kotakBar.style.top = '0';
        kotakBar.style.left = '0';
        kotakBar.style.right = '0';
        kotakBar.style.zIndex = '999';
        kotakBar.style.boxSizing = 'border-box';
        kotakBar.style.display = 'flex';
        kotakBar.style.alignItems = 'center';
        kotakBar.style.justifyContent = 'space-between';
        kotakBar.style.gap = '10px';
        kotakBar.style.width = '100%';
        kotakBar.style.padding = '12px 16px';
        kotakBar.style.margin = '0';
        kotakBar.style.background = 'linear-gradient(135deg, #38bdf8 0%, #e0f2fe 55%, #ffffff 100%)';
        kotakBar.style.color = '#0f172a';
        kotakBar.style.borderRadius = '0';
        kotakBar.style.borderBottom = '2px solid #bae6fd';
        kotakBar.style.boxShadow = '0 4px 14px rgba(14, 165, 233, 0.14)';

        let btnGarisTiga = document.getElementById('btnMenuGarisTiga');
        if (!btnGarisTiga) {
            btnGarisTiga = document.createElement('button');
            btnGarisTiga.id = 'btnMenuGarisTiga';
            btnGarisTiga.type = 'button';
            btnGarisTiga.title = 'Buka Menu';
            btnGarisTiga.setAttribute('aria-label', 'Buka Menu');
            btnGarisTiga.onclick = bukaMenuGarisTiga;
            kotakBar.prepend(btnGarisTiga);
        }
        btnGarisTiga.style.cssText = `
            flex-shrink:0;
            width:36px;
            height:36px;
            border-radius:9px;
            border:1px solid #7dd3fc;
            background:#ffffff;
            color:#0369a1;
            font-size:18px;
            font-weight:800;
            display:flex;
            align-items:center;
            justify-content:center;
            cursor:pointer;
            box-shadow:0 1px 4px rgba(2,132,199,0.12);
        `;
        btnGarisTiga.textContent = '≡';
    }

    if (teksStatus) {
        teksStatus.style.minWidth = '0';
        teksStatus.style.flex = '1';
    }

    if (areaTombol) {
        areaTombol.style.flexShrink = '0';
    }

    if (user) {
        const paket = await ambilStatusLangganan(user);
        paketAktifGlobal = paket;
        adalahUserPro = (paket === 'Pro');
        const namaTampil = (user.user_metadata?.nama || '').trim() || (user.email || '').split('@')[0] || 'Pengguna';

        const badgePaketHtml = adalahUserPro
            ? `<button type="button" id="btnBadgeProTop" onclick="bukaModalPro()" style="flex-shrink:0; font-size:11px; font-weight:800; letter-spacing:0.4px; padding:2px 8px; border-radius:999px; background:#0284c7; color:#ffffff; border:none; cursor:pointer; position:relative; z-index:1001;">
                ★ PRO
               </button>`
            : `<button type="button" id="btnBadgeGratisTop" onclick="klikBadgeGratis()" style="flex-shrink:0; font-size:11px; font-weight:800; letter-spacing:0.4px; padding:2px 8px; border-radius:999px; background:#e0f2fe; color:#0369a1; border:1px solid #7dd3fc; cursor:pointer; position:relative; z-index:1001;">
                GRATIS
               </button>`;

        teksStatus.innerHTML = `
            <div style="display:flex; align-items:center; gap:8px;">
                <span style="font-size:15px; font-weight:700; color:#0f172a; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">
                    ${namaTampil}
                </span>
                ${badgePaketHtml}
            </div>
        `;

        areaTombol.innerHTML = `
            <button type="button" onclick="keluarAkun()" style="padding:7px 13px; border:1px solid #0284c7; border-radius:8px; background:#ffffff; color:#0369a1; font-size:12px; font-weight:700; cursor:pointer;">
                Keluar
            </button>
        `;
    } else {
        paketAktifGlobal = 'Gratis';
        adalahUserPro = false;
        teksStatus.innerHTML = `
            <div style="display:flex; align-items:center; gap:8px;">
                <span style="font-size:14px; font-weight:700; color:#0f172a;">Mode Tamu</span>
                <button type="button" id="btnBadgeGratisTop" onclick="klikBadgeGratis()" style="flex-shrink:0; font-size:11px; font-weight:800; letter-spacing:0.4px; padding:2px 8px; border-radius:999px; background:#e0f2fe; color:#0369a1; border:1px solid #7dd3fc; cursor:pointer; position:relative; z-index:1001;">
                    GRATIS
                </button>
            </div>
            <div style="font-size:12px; color:#334155;">Masuk untuk akses paket Pro</div>
        `;
        areaTombol.innerHTML = `
            <button type="button" onclick="bukaHalamanLogin()" style="padding:8px 14px; border:none; border-radius:8px; background:#0284c7; color:#ffffff; font-size:12px; font-weight:800; cursor:pointer;">
                Masuk / Daftar
            </button>
        `;
    }

    renderMenuGarisTiga();
    renderPanelPro();
    pastikanTombolSimpanResepAda();
    cekDanMuatUlangResep();
}

dbAuth.auth.onAuthStateChange((_event, session) => {
    perbaruiStatusLogin(session?.user || null);
});

(async function cekSesiAwal() {
    pastikanModalProAda();
    terapkanTemaRumahSakit();
    renderMenuGarisTiga();
    pastikanTombolSimpanResepAda();
    hitungHPP();
    const { data } = await dbAuth.auth.getSession();
    await perbaruiStatusLogin(data?.session?.user || null);
})();

function formatRupiah(angka) {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
    }).format(angka);
}

document.getElementById('namaProduk').addEventListener('input', function() {
    const nama = this.value.trim();
    document.getElementById('tampilNamaProduk').textContent = nama ? nama : 'Produk Anda';
});

function tambahBahan() {
    const daftarBahan = document.getElementById('daftarBahan');
    const row = document.createElement('div');
    row.className = 'bahan-row';
    row.innerHTML = `
        <input type="text" placeholder="Nama Bahan" class="nama-bahan">
        <input type="number" placeholder="Harga (Rp)" class="biaya-bahan" min="0" oninput="hitungHPP()">
        <button type="button" class="btn-hapus" onclick="hapusBaris(this, 'bahan')" title="Hapus">×</button>
    `;
    daftarBahan.appendChild(row);
    terapkanTemaRumahSakit();
}

function tambahOverhead() {
    const daftarOverhead = document.getElementById('daftarOverhead');
    const row = document.createElement('div');
    row.className = 'bahan-row';
    row.innerHTML = `
        <input type="text" placeholder="Jenis Overhead" class="nama-bahan nama-overhead">
        <input type="number" placeholder="Biaya (Rp)" class="biaya-bahan biaya-overhead" min="0" oninput="hitungHPP()">
        <button type="button" class="btn-hapus" onclick="hapusBaris(this, 'overhead')" title="Hapus">×</button>
    `;
    daftarOverhead.appendChild(row);
    terapkanTemaRumahSakit();
}

function tambahPenyusutan() {
    const daftarPenyusutan = document.getElementById('daftarPenyusutan');
    const row = document.createElement('div');
    row.className = 'bahan-row';
    row.style.gridTemplateColumns = '1.3fr 1fr 0.9fr 42px';
    row.innerHTML = `
        <input type="text" placeholder="Nama alat (misal: Mixer)" class="nama-bahan nama-alat">
        <input type="number" placeholder="Harga alat (Rp)" class="harga-alat" min="0" oninput="hitungHPP()">
        <input type="number" placeholder="Kali pakai" class="umur-pakai-alat" min="1" oninput="hitungHPP()">
        <button type="button" class="btn-hapus" onclick="hapusBaris(this, 'penyusutan')" title="Hapus">×</button>
    `;
    daftarPenyusutan.appendChild(row);
    terapkanTemaRumahSakit();
}

function hapusBaris(button, tipe) {
    const containerMap = {
        bahan: document.getElementById('daftarBahan'),
        overhead: document.getElementById('daftarOverhead'),
        penyusutan: document.getElementById('daftarPenyusutan')
    };
    const container = containerMap[tipe];
    if (!container) return;

    if (container.children.length > 1) {
        button.parentElement.remove();
        hitungHPP();
    } else {
        button.parentElement.querySelectorAll('input').forEach(input => input.value = '');
        hitungHPP();
    }
}

function hitungHPP() {
    const inputBahan = document.querySelectorAll('#daftarBahan .biaya-bahan');
    let totalBahan = 0;
    inputBahan.forEach(input => {
        const nilai = parseFloat(input.value) || 0;
        totalBahan += nilai;
    });

    const jumlahKaryawan = parseFloat(document.getElementById('jumlahKaryawan').value) || 0;
    const gajiPerKaryawan = parseFloat(document.getElementById('gajiPerKaryawan').value) || 0;
    const tenagaKerja = jumlahKaryawan * gajiPerKaryawan;

    const inputOverhead = document.querySelectorAll('.biaya-overhead');
    let totalOverhead = 0;
    inputOverhead.forEach(input => {
        const nilai = parseFloat(input.value) || 0;
        totalOverhead += nilai;
    });

    const daftarPenyusutan = ambilDaftarPenyusutanForm();
    const totalPenyusutan = daftarPenyusutan.reduce((acc, item) => acc + item.biayaPerProduksi, 0);

    const totalBiayaProduksi = totalBahan + tenagaKerja + totalOverhead + totalPenyusutan;

    let jumlahProduksi = parseFloat(document.getElementById('jumlahProduksi').value) || 1;
    if (jumlahProduksi <= 0) jumlahProduksi = 1;

    const hppPerUnit = totalBiayaProduksi / jumlahProduksi;

    const marginPersen = parseFloat(document.getElementById('marginProfit').value) || 0;
    const manualRaw = document.getElementById('hargaJualManual')?.value ?? '';
    const pakaiManual = manualRaw !== '' && !isNaN(parseFloat(manualRaw));

    let hargaJual = 0;
    let profitPerUnit = 0;
    let persenTampil = marginPersen;

    if (pakaiManual) {
        hargaJual = Math.max(0, parseFloat(manualRaw));
        profitPerUnit = hargaJual - hppPerUnit;
        persenTampil = hppPerUnit > 0 ? ((profitPerUnit / hppPerUnit) * 100) : 0;
    } else {
        profitPerUnit = hppPerUnit * (marginPersen / 100);
        hargaJual = hppPerUnit + profitPerUnit;
        persenTampil = marginPersen;
    }

    const totalLabaKotor = hargaJual * jumlahProduksi;
    const totalLabaBersih = totalLabaKotor - totalBiayaProduksi;

    dataHitungTerakhir = {
        hppPerUnit,
        hargaJual,
        profitPerUnit,
        totalBiayaProduksi,
        totalLabaBersih
    };

    const labelHargaEl = document.getElementById('labelHargaJualBox');
    if (labelHargaEl) {
        labelHargaEl.textContent = pakaiManual ? 'HARGA JUAL DITETAPKAN' : 'REKOMENDASI HARGA JUAL';
    }

    const persenEl = document.getElementById('persenProfitAktual');
    if (persenEl) {
        const bulat = Number(persenTampil.toFixed(1));
        persenEl.textContent = `${Number.isInteger(bulat) ? bulat : bulat}%`;
    }

    document.getElementById('totalBahan').textContent = formatRupiah(totalBahan);
    document.getElementById('tampilTenagaKerja').textContent = formatRupiah(tenagaKerja);
    document.getElementById('totalOverhead').textContent = formatRupiah(totalOverhead);
    const elPenyusutan = document.getElementById('totalPenyusutan');
    if (elPenyusutan) elPenyusutan.textContent = formatRupiah(totalPenyusutan);
    document.getElementById('totalBiaya').textContent = formatRupiah(totalBiayaProduksi);
    document.getElementById('hppPerUnit').textContent = formatRupiah(hppPerUnit);
    document.getElementById('hargaJual').textContent = formatRupiah(hargaJual);
    document.getElementById('profitPerUnit').textContent = formatRupiah(profitPerUnit);
    document.getElementById('totalLabaBersih').textContent = formatRupiah(totalLabaBersih);
    document.getElementById('totalLabaKotor').textContent = formatRupiah(totalLabaKotor);

    renderPanelPro();
}

function resetForm() {
    document.getElementById('namaProduk').value = '';
    document.getElementById('tampilNamaProduk').textContent = 'Produk Anda';

    document.getElementById('daftarBahan').innerHTML = `
        <div class="bahan-row">
            <input type="text" placeholder="Nama Bahan" class="nama-bahan">
            <input type="number" placeholder="Harga (Rp)" class="biaya-bahan" min="0" oninput="hitungHPP()">
            <button type="button" class="btn-hapus" onclick="hapusBaris(this, 'bahan')" title="Hapus">×</button>
        </div>
    `;

    document.getElementById('jumlahKaryawan').value = '';
    document.getElementById('gajiPerKaryawan').value = '';

    document.getElementById('daftarOverhead').innerHTML = `
        <div class="bahan-row">
            <input type="text" value="Gas" placeholder="Jenis Overhead" class="nama-bahan nama-overhead">
            <input type="number" placeholder="Biaya (Rp)" class="biaya-bahan biaya-overhead" min="0" oninput="hitungHPP()">
            <button type="button" class="btn-hapus" onclick="hapusBaris(this, 'overhead')" title="Hapus">×</button>
        </div>
        <div class="bahan-row">
            <input type="text" value="Listrik" placeholder="Jenis Overhead" class="nama-bahan nama-overhead">
            <input type="number" placeholder="Biaya (Rp)" class="biaya-bahan biaya-overhead" min="0" oninput="hitungHPP()">
            <button type="button" class="btn-hapus" onclick="hapusBaris(this, 'overhead')" title="Hapus">×</button>
        </div>
        <div class="bahan-row">
            <input type="text" value="Air" placeholder="Jenis Overhead" class="nama-bahan nama-overhead">
            <input type="number" placeholder="Biaya (Rp)" class="biaya-bahan biaya-overhead" min="0" oninput="hitungHPP()">
            <button type="button" class="btn-hapus" onclick="hapusBaris(this, 'overhead')" title="Hapus">×</button>
        </div>
    `;

    document.getElementById('daftarPenyusutan').innerHTML = `
        <div class="bahan-row" style="grid-template-columns: 1.3fr 1fr 0.9fr 42px;">
            <input type="text" placeholder="Nama alat (misal: Mixer)" class="nama-bahan nama-alat">
            <input type="number" placeholder="Harga alat (Rp)" class="harga-alat" min="0" oninput="hitungHPP()">
            <input type="number" placeholder="Kali pakai" class="umur-pakai-alat" min="1" oninput="hitungHPP()">
            <button type="button" class="btn-hapus" onclick="hapusBaris(this, 'penyusutan')" title="Hapus">×</button>
        </div>
    `;

    document.getElementById('jumlahProduksi').value = '1';
    document.getElementById('marginProfit').value = '30';
    const manualEl = document.getElementById('hargaJualManual');
    if (manualEl) manualEl.value = '';

    hitungHPP();
}
