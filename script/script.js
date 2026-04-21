let dataMahasiswa = [];

// Load data dari localStorage saat halaman dibuka
function loadData() {
    const saved = localStorage.getItem('dataMahasiswa');
    if (saved) {
        dataMahasiswa = JSON.parse(saved);
    }
}

// Simpan data ke localStorage
function saveData() {
    localStorage.setItem('dataMahasiswa', JSON.stringify(dataMahasiswa));
}

// Format label prodi dari value
function formatProdi(value) {
    const prodiMap = {
        'teknik-informatika': 'Teknik Informatika',
        'sistem-informasi': 'Sistem Informasi',
        'teknik-elektro': 'Teknik Elektro',
        'teknik-mesin': 'Teknik Mesin',
        'teknik-sipil': 'Teknik Sipil',
        'manajemen': 'Manajemen',
        'akuntansi': 'Akuntansi',
        'ilmu-komunikasi': 'Ilmu Komunikasi',
        'desain-komunikasi-visual': 'DKV',
        'psikologi': 'Psikologi',
        'hukum': 'Ilmu Hukum',
        'farmasi': 'Farmasi'
    };
    return prodiMap[value] || value || '-';
}

// Format label jalur masuk
function formatJalur(value) {
    const jalurMap = {
        'reguler': 'Reguler',
        'prestasi': 'Prestasi',
        'beasiswa': 'Beasiswa',
        'kip': 'KIP-Kuliah',
        'transfer': 'Transfer'
    };
    return jalurMap[value] || value || '-';
}

// ============================================
// DOM Ready
// ============================================
document.addEventListener('DOMContentLoaded', function () {

    // Load data dari localStorage
    loadData();

    // --- FORM SUBMISSION (daftar.html) ---
    const form = document.getElementById('formPendaftaran');
    if (form) {
        form.addEventListener('submit', function (e) {
            e.preventDefault();

            // Ambil semua data dari form
            const formData = new FormData(form);

            // Kumpulkan checkbox minat jadi array
            const minatList = [];
            document.querySelectorAll('input[name="minat"]:checked').forEach(cb => {
                minatList.push(cb.value);
            });

            // Buat object mahasiswa baru
            const mahasiswaBaru = {
                id: Date.now(), // ID unik berdasarkan timestamp
                nama_lengkap: formData.get('nama_lengkap') || '',
                email: formData.get('email') || '',
                no_hp: formData.get('no_hp') || '',
                tempat_lahir: formData.get('tempat_lahir') || '',
                tanggal_lahir: formData.get('tanggal_lahir') || '',
                jenis_kelamin: formData.get('jenis_kelamin') || '',
                alamat: formData.get('alamat') || '',
                asal_sekolah: formData.get('asal_sekolah') || '',
                tahun_lulus: formData.get('tahun_lulus') || '',
                prodi_1: formData.get('prodi_1') || '',
                prodi_2: formData.get('prodi_2') || '',
                jalur_masuk: formData.get('jalur_masuk') || '',
                sumber_info: formData.get('sumber_info') || '',
                minat: minatList,
                motivasi: formData.get('motivasi') || '',
                tanggal_daftar: new Date().toLocaleDateString('id-ID', {
                    day: 'numeric', month: 'long', year: 'numeric'
                }),
                status: 'Menunggu'
            };

            // Push ke array list
            dataMahasiswa.push(mahasiswaBaru);

            // Simpan ke localStorage
            saveData();

            // Log array ke console
            console.log('=== DATA MAHASISWA (Array List) ===');
            console.log('Total data:', dataMahasiswa.length);
            console.table(dataMahasiswa.map(m => ({
                Nama: m.nama_lengkap,
                Email: m.email,
                Prodi: formatProdi(m.prodi_1),
                Jalur: formatJalur(m.jalur_masuk),
                Tanggal: m.tanggal_daftar,
                Status: m.status
            })));

            // Toast sukses
            showToast('Pendaftaran berhasil! Data tersimpan. Total pendaftar: ' + dataMahasiswa.length);

            // Reset form
            setTimeout(() => {
                form.reset();
                document.querySelectorAll('.radio-card input[type="radio"]').forEach(r => {
                    r.checked = false;
                });
            }, 1000);
        });
    }

    // --- RENDER TABEL (index.html) ---
    const tableBody = document.getElementById('tabelPendaftar');
    const emptyState = document.getElementById('emptyState');
    const totalCounter = document.getElementById('totalPendaftar');
    const btnHapusSemua = document.getElementById('btnHapusSemua');

    if (tableBody) {
        renderTable();
    }

    function renderTable() {
        if (!tableBody) return;

        // Update counter
        if (totalCounter) {
            totalCounter.textContent = dataMahasiswa.length;
        }

        // Jika kosong, tampilkan empty state
        if (dataMahasiswa.length === 0) {
            tableBody.innerHTML = '';
            if (emptyState) emptyState.style.display = 'block';
            if (btnHapusSemua) btnHapusSemua.style.display = 'none';
            return;
        }

        if (emptyState) emptyState.style.display = 'none';
        if (btnHapusSemua) btnHapusSemua.style.display = 'inline-flex';

        // Render rows dari array
        tableBody.innerHTML = dataMahasiswa.map((mhs, index) => {
            const jk = mhs.jenis_kelamin === 'laki-laki' ? 'L' : 'P';
            const statusClass = mhs.status === 'Menunggu' ? 'status-waiting' : 'status-accepted';

            return `
                <tr>
                    <td class="text-center">${index + 1}</td>
                    <td>
                        <div class="nama-cell">${escapeHtml(mhs.nama_lengkap)}</div>
                        <div class="sub-cell">${escapeHtml(mhs.email)}</div>
                    </td>
                    <td>${escapeHtml(mhs.asal_sekolah)}</td>
                    <td>${formatProdi(mhs.prodi_1)}</td>
                    <td class="text-center">${formatJalur(mhs.jalur_masuk)}</td>
                    <td class="text-center">${jk}</td>
                    <td class="text-center"><span class="status-badge ${statusClass}">${mhs.status}</span></td>
                    <td class="text-center">
                        <button class="btn-detail" onclick="lihatDetail(${mhs.id})" title="Lihat Detail">
                            <i class="bi bi-eye"></i>
                        </button>
                        <button class="btn-hapus" onclick="hapusData(${mhs.id})" title="Hapus">
                            <i class="bi bi-trash3"></i>
                        </button>
                    </td>
                </tr>
            `;
        }).join('');
    }

    // --- HAPUS SEMUA DATA ---
    if (btnHapusSemua) {
        btnHapusSemua.addEventListener('click', function () {
            if (confirm('Yakin ingin menghapus semua data pendaftar?')) {
                dataMahasiswa = [];
                saveData();
                renderTable();
                showToast('Semua data berhasil dihapus.');
            }
        });
    }

    // --- HAPUS SATU DATA (global function) ---
    window.hapusData = function (id) {
        if (confirm('Yakin ingin menghapus data ini?')) {
            dataMahasiswa = dataMahasiswa.filter(m => m.id !== id);
            saveData();
            renderTable();
            showToast('Data berhasil dihapus.');
        }
    };

    // --- LIHAT DETAIL (global function) ---
    window.lihatDetail = function (id) {
        const mhs = dataMahasiswa.find(m => m.id === id);
        if (!mhs) return;

        const minatStr = Array.isArray(mhs.minat) && mhs.minat.length > 0
            ? mhs.minat.join(', ')
            : '-';

        const detailHTML = `
            <div class="detail-modal-overlay" id="detailOverlay" onclick="tutupDetail(event)">
                <div class="detail-modal">
                    <div class="detail-header">
                        <h5><i class="bi bi-person-badge me-2"></i>Detail Pendaftar</h5>
                        <button class="btn-close-detail" onclick="document.getElementById('detailOverlay').remove()">
                            <i class="bi bi-x-lg"></i>
                        </button>
                    </div>
                    <div class="detail-body">
                        <div class="detail-section-title"><i class="bi bi-person me-2"></i>Data Diri</div>
                        <div class="detail-row"><span>Nama Lengkap</span><strong>${escapeHtml(mhs.nama_lengkap)}</strong></div>
                        <div class="detail-row"><span>Email</span><strong>${escapeHtml(mhs.email)}</strong></div>
                        <div class="detail-row"><span>No. HP</span><strong>${escapeHtml(mhs.no_hp)}</strong></div>
                        <div class="detail-row"><span>TTL</span><strong>${escapeHtml(mhs.tempat_lahir)}, ${mhs.tanggal_lahir}</strong></div>
                        <div class="detail-row"><span>Jenis Kelamin</span><strong>${mhs.jenis_kelamin === 'laki-laki' ? 'Laki-laki' : 'Perempuan'}</strong></div>
                        <div class="detail-row"><span>Alamat</span><strong>${escapeHtml(mhs.alamat)}</strong></div>

                        <div class="detail-section-title mt-3"><i class="bi bi-mortarboard me-2"></i>Data Akademik</div>
                        <div class="detail-row"><span>Asal Sekolah</span><strong>${escapeHtml(mhs.asal_sekolah)}</strong></div>
                        <div class="detail-row"><span>Tahun Lulus</span><strong>${mhs.tahun_lulus}</strong></div>
                        <div class="detail-row"><span>Prodi Pilihan 1</span><strong>${formatProdi(mhs.prodi_1)}</strong></div>
                        <div class="detail-row"><span>Prodi Pilihan 2</span><strong>${formatProdi(mhs.prodi_2)}</strong></div>
                        <div class="detail-row"><span>Jalur Masuk</span><strong>${formatJalur(mhs.jalur_masuk)}</strong></div>

                        <div class="detail-section-title mt-3"><i class="bi bi-info-circle me-2"></i>Informasi Tambahan</div>
                        <div class="detail-row"><span>Sumber Info</span><strong>${mhs.sumber_info || '-'}</strong></div>
                        <div class="detail-row"><span>Minat Kegiatan</span><strong>${minatStr}</strong></div>
                        <div class="detail-row"><span>Motivasi</span><strong>${escapeHtml(mhs.motivasi) || '-'}</strong></div>
                        <div class="detail-row"><span>Tanggal Daftar</span><strong>${mhs.tanggal_daftar}</strong></div>
                        <div class="detail-row"><span>Status</span><strong><span class="status-badge ${mhs.status === 'Menunggu' ? 'status-waiting' : 'status-accepted'}">${mhs.status}</span></strong></div>
                    </div>
                </div>
            </div>
        `;

        // Hapus modal lama jika ada
        const oldModal = document.getElementById('detailOverlay');
        if (oldModal) oldModal.remove();

        document.body.insertAdjacentHTML('beforeend', detailHTML);
    };

    // Tutup detail modal
    window.tutupDetail = function (e) {
        if (e.target.id === 'detailOverlay') {
            e.target.remove();
        }
    };

    // --- TOAST ---
    function showToast(message) {
        const old = document.querySelector('.toast-custom');
        if (old) old.remove();

        const toast = document.createElement('div');
        toast.className = 'toast-custom';
        toast.innerHTML = '<i class="bi bi-check-circle-fill toast-icon"></i>' + message;
        document.body.appendChild(toast);

        requestAnimationFrame(() => toast.classList.add('show'));

        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 400);
        }, 4000);
    }

    // --- ESCAPE HTML ---
    function escapeHtml(text) {
        if (!text) return '';
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // --- FADE ANIMATION ---
    const fadeObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.animationPlayState = 'running';
                fadeObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

    document.querySelectorAll('.fade-up').forEach(el => {
        el.style.animationPlayState = 'paused';
        fadeObserver.observe(el);
    });

});