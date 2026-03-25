// ============================================================
//  NetFix — Decision‑Tree Troubleshooter
//  Semua data decision tree didefinisikan di sini.
// ============================================================

(() => {
  "use strict";

  // ---- DOM refs ----
  const $home = document.getElementById("home");
  const $troubleshoot = document.getElementById("troubleshoot");
  const $result = document.getElementById("result");

  const $stepIcon = document.getElementById("stepIcon");
  const $stepTitle = document.getElementById("stepTitle");
  const $stepDesc = document.getElementById("stepDesc");
  const $stepTip = document.getElementById("stepTip");
  const $stepActions = document.getElementById("stepActions");
  const $progressFill = document.getElementById("progressFill");
  const $progressText = document.getElementById("progressText");

  const $resultIcon = document.getElementById("resultIcon");
  const $resultTitle = document.getElementById("resultTitle");
  const $resultDesc = document.getElementById("resultDesc");

  const $btnBack = document.getElementById("btnBack");
  const $btnHome = document.getElementById("btnHome");

  // ---- State ----
  let currentTree = null;
  let history = [];
  let currentNodeId = null;
  let treeDepth = 0;

  // ================================================================
  //  DECISION TREES
  //  Setiap node:
  //    icon, title, desc, tip? (opsional)
  //    yes  → nodeId | "__SOLVED__" | "__FAIL__"
  //    no   → nodeId | "__SOLVED__" | "__FAIL__"
  //    (atau "actions" array untuk custom buttons)
  // ================================================================

  const trees = {
    // ========================
    //  1. Internet Tidak Terhubung
    // ========================
    noInternet: {
      _label: "Internet Tidak Terhubung",
      _depth: 7,
      start: {
        icon: "🔌",
        title: "Cek Kabel & Koneksi Fisik",
        desc: "Pastikan kabel LAN terpasang dengan benar di PC/laptop dan router.\nJika menggunakan WiFi, pastikan WiFi sudah dinyalakan.",
        tip: "💡 Coba cabut dan pasang ulang kabel LAN, perhatikan bunyi \"klik\".",
        yes: "checkRouter",
        no: "fixCable"
      },
      fixCable: {
        icon: "🔧",
        title: "Perbaiki Koneksi Fisik",
        desc: "1. Cabut kabel LAN, periksa apakah ada kerusakan.\n2. Coba gunakan kabel LAN lain.\n3. Jika WiFi, pastikan tombol WiFi di laptop menyala.\n4. Coba hubungkan ulang.",
        tip: "💡 Pada laptop, cek juga tombol fisik / Fn+F2 untuk WiFi.",
        yes: "checkRouter",
        no: "__FAIL__"
      },
      checkRouter: {
        icon: "📡",
        title: "Apakah Lampu Router Menyala Normal?",
        desc: "Periksa router/modem Anda. Pastikan lampu Power, Internet/WAN, dan LAN/WiFi menyala hijau atau berkedip normal.",
        yes: "checkOtherDevice",
        no: "restartRouter"
      },
      restartRouter: {
        icon: "🔄",
        title: "Restart Router / Modem",
        desc: "1. Matikan router (cabut kabel power).\n2. Tunggu 30 detik.\n3. Nyalakan kembali.\n4. Tunggu 1-2 menit sampai lampu stabil.",
        tip: "💡 Jangan tekan tombol Reset kecil — itu akan mengembalikan ke pengaturan pabrik!",
        yes: "__SOLVED__",
        no: "checkISP"
      },
      checkOtherDevice: {
        icon: "📱",
        title: "Coba Perangkat Lain",
        desc: "Apakah perangkat lain (HP, tablet, laptop lain) bisa terhubung ke internet melalui jaringan yang sama?",
        yes: "flushDNS",
        no: "checkISP"
      },
      flushDNS: {
        icon: "🧹",
        title: "Flush DNS & Reset Network",
        desc: "Buka Command Prompt (CMD) sebagai Administrator, lalu jalankan:\n\nipconfig /flushdns\nipconfig /release\nipconfig /renew\nnetsh winsock reset",
        tip: "💡 Setelah selesai, restart komputer Anda.",
        yes: "__SOLVED__",
        no: "disableFirewall"
      },
      disableFirewall: {
        icon: "🛡️",
        title: "Cek Firewall / Antivirus",
        desc: "Coba nonaktifkan sementara firewall atau antivirus pihak ketiga.\nApakah internet kembali berfungsi setelah dinonaktifkan?",
        tip: "💡 Jangan lupa aktifkan kembali setelah tes.",
        yes: "__SOLVED__",
        no: "__FAIL__"
      },
      checkISP: {
        icon: "☎️",
        title: "Hubungi Provider Internet (ISP)",
        desc: "Kemungkinan ada gangguan dari pihak ISP.\n\n1. Hubungi customer service ISP Anda.\n2. Informasikan bahwa lampu router tidak normal atau tidak ada perangkat yang bisa konek.\n3. Minta mereka cek status jaringan di area Anda.",
        yes: "__SOLVED__",
        no: "__FAIL__"
      }
    },

    // ========================
    //  2. WiFi Lemot
    // ========================
    slowWifi: {
      _label: "WiFi Lemot",
      _depth: 7,
      start: {
        icon: "📏",
        title: "Seberapa Jauh Anda dari Router?",
        desc: "Apakah Anda berada dalam jarak dekat (< 5 meter) dari router WiFi tanpa halangan tembok tebal?",
        yes: "checkDevices",
        no: "moveCloser"
      },
      moveCloser: {
        icon: "🚶",
        title: "Dekatkan ke Router",
        desc: "1. Pindah ke lokasi yang lebih dekat dengan router.\n2. Hindari halangan seperti tembok tebal, cermin, atau perangkat elektronik besar.\n3. Cek apakah kecepatan membaik.",
        tip: "💡 Pertimbangkan menggunakan WiFi Extender atau Mesh WiFi jika rumah besar.",
        yes: "__SOLVED__",
        no: "checkDevices"
      },
      checkDevices: {
        icon: "📱",
        title: "Berapa Banyak Perangkat Terhubung?",
        desc: "Apakah ada banyak perangkat (> 5) yang terhubung ke WiFi yang sama secara bersamaan?",
        yes: "reduceDevices",
        no: "speedTest"
      },
      reduceDevices: {
        icon: "✂️",
        title: "Kurangi Perangkat yang Terhubung",
        desc: "1. Putuskan koneksi perangkat yang tidak digunakan.\n2. Matikan auto-update atau download besar di perangkat lain.\n3. Cek apakah kecepatan membaik.",
        tip: "💡 Ganti password WiFi secara berkala untuk mencegah pemakaian tidak sah.",
        yes: "__SOLVED__",
        no: "speedTest"
      },
      speedTest: {
        icon: "⚡",
        title: "Jalankan Speed Test",
        desc: "Buka browser dan kunjungi speedtest.net atau fast.com.\nApakah kecepatan sesuai dengan paket internet yang Anda bayar?",
        tip: "💡 Jika kecepatan di bawah 50% dari paket, ada masalah.",
        yes: "changeDNS",
        no: "restartRouterSlow"
      },
      restartRouterSlow: {
        icon: "🔄",
        title: "Restart Router",
        desc: "1. Matikan router (cabut kabel power).\n2. Tunggu 30 detik.\n3. Nyalakan kembali.\n4. Tunggu 1-2 menit, lalu tes kecepatan lagi.",
        yes: "__SOLVED__",
        no: "changeChannel"
      },
      changeChannel: {
        icon: "📻",
        title: "Ganti Channel WiFi",
        desc: "1. Login ke admin router (biasanya 192.168.1.1 atau 192.168.0.1).\n2. Buka pengaturan Wireless.\n3. Ganti channel (coba channel 1, 6, atau 11 untuk 2.4GHz).\n4. Simpan dan tes ulang.",
        tip: "💡 Gunakan aplikasi 'WiFi Analyzer' untuk melihat channel mana yang paling kosong.",
        yes: "__SOLVED__",
        no: "__FAIL__"
      },
      changeDNS: {
        icon: "🔍",
        title: "Ganti DNS Server",
        desc: "Coba ganti DNS ke Google DNS atau Cloudflare:\n\nGoogle: 8.8.8.8 dan 8.8.4.4\nCloudflare: 1.1.1.1 dan 1.0.0.1\n\nCaranya: Buka Network Settings → Properties → IPv4 → Isi DNS manual.",
        tip: "💡 DNS yang lambat bisa membuat browsing terasa lemot meskipun bandwidth cukup.",
        yes: "__SOLVED__",
        no: "__FAIL__"
      }
    },

    // ========================
    //  3. Tidak Bisa Akses Website
    // ========================
    cantAccess: {
      _label: "Tidak Bisa Akses Website",
      _depth: 6,
      start: {
        icon: "🌐",
        title: "Apakah Semua Website Tidak Bisa Diakses?",
        desc: "Coba buka beberapa website berbeda (google.com, youtube.com).\nApakah SEMUA website tidak bisa dibuka?",
        yes: "allDown",
        no: "specificSite"
      },
      allDown: {
        icon: "🔌",
        title: "Cek Koneksi Internet",
        desc: "Sepertinya masalah ada di koneksi internet Anda.\nCoba lakukan troubleshoot 'Internet Tidak Terhubung' terlebih dahulu.",
        tip: "💡 Kembali ke beranda dan pilih \"Internet Tidak Terhubung\".",
        yes: "__SOLVED__",
        no: "clearCache"
      },
      specificSite: {
        icon: "🔒",
        title: "Apakah Muncul Error SSL / Security?",
        desc: "Apakah browser menampilkan pesan seperti:\n\"Your connection is not private\"\n\"NET::ERR_CERT_DATE_INVALID\"\natau error keamanan serupa?",
        yes: "fixSSL",
        no: "checkDNSSite"
      },
      fixSSL: {
        icon: "🕐",
        title: "Periksa Tanggal & Waktu Komputer",
        desc: "1. Pastikan tanggal dan waktu di komputer sudah benar.\n2. Buka Settings → Time & Language → Aktifkan 'Set time automatically'.\n3. Coba akses ulang website tersebut.",
        tip: "💡 Sertifikat SSL bergantung pada waktu komputer yang akurat.",
        yes: "__SOLVED__",
        no: "clearCache"
      },
      checkDNSSite: {
        icon: "🔍",
        title: "Apakah Error DNS / 'Site Can't Be Reached'?",
        desc: "Apakah browser menampilkan:\n\"DNS_PROBE_FINISHED_NXDOMAIN\"\n\"ERR_NAME_NOT_RESOLVED\"\natau \"This site can't be reached\"?",
        yes: "flushDNSSite",
        no: "clearCache"
      },
      flushDNSSite: {
        icon: "🧹",
        title: "Flush DNS",
        desc: "Buka Command Prompt sebagai Administrator:\n\nipconfig /flushdns\n\nKemudian coba akses website lagi.",
        tip: "💡 Coba juga ganti DNS ke 8.8.8.8 (Google DNS).",
        yes: "__SOLVED__",
        no: "clearCache"
      },
      clearCache: {
        icon: "🗑️",
        title: "Bersihkan Cache Browser",
        desc: "1. Buka browser → Tekan Ctrl + Shift + Delete.\n2. Pilih 'All time' untuk rentang waktu.\n3. Centang Cached images, Cookies, dan Browsing history.\n4. Klik 'Clear data'.\n5. Coba akses ulang website.",
        yes: "__SOLVED__",
        no: "tryIncognito"
      },
      tryIncognito: {
        icon: "🕵️",
        title: "Coba Mode Incognito / Private",
        desc: "Buka browser dalam mode Incognito:\n• Chrome: Ctrl + Shift + N\n• Firefox: Ctrl + Shift + P\n\nCoba akses website tersebut.\nApakah bisa diakses?",
        tip: "💡 Jika berhasil di Incognito, kemungkinan ekstensi atau cache yang bermasalah.",
        yes: "__SOLVED__",
        no: "__FAIL__"
      }
    },

    // ========================
    //  4. IP Address Conflict
    // ========================
    ipConflict: {
      _label: "IP Address Conflict",
      _depth: 5,
      start: {
        icon: "⚠️",
        title: "Apakah Muncul Pesan IP Conflict?",
        desc: "Apakah Anda melihat pesan:\n\"Windows has detected an IP address conflict\"\natau perangkat tidak mendapat IP otomatis?",
        yes: "renewIP",
        no: "checkIPManual"
      },
      renewIP: {
        icon: "🔄",
        title: "Release & Renew IP Address",
        desc: "Buka Command Prompt (CMD) sebagai Administrator:\n\nipconfig /release\nipconfig /renew\n\nApakah masalah teratasi?",
        yes: "__SOLVED__",
        no: "setDHCP"
      },
      checkIPManual: {
        icon: "🔢",
        title: "Cek IP Address Anda",
        desc: 'Buka CMD dan ketik:\n\nipconfig\n\nPerhatikan bagian "IPv4 Address".\nApakah IP dimulai dengan 169.254.x.x (APIPA)?',
        tip: "💡 IP 169.254.x.x berarti perangkat gagal mendapat IP dari router (DHCP gagal).",
        yes: "setDHCP",
        no: "restartRouterIP"
      },
      setDHCP: {
        icon: "⚙️",
        title: "Set ke DHCP (IP Otomatis)",
        desc: "1. Buka Settings → Network & Internet → Change adapter options.\n2. Klik kanan adapter yang digunakan → Properties.\n3. Klik 2x pada 'Internet Protocol Version 4 (TCP/IPv4)'.\n4. Pilih 'Obtain an IP address automatically'.\n5. Pilih 'Obtain DNS server address automatically'.\n6. Klik OK.",
        yes: "__SOLVED__",
        no: "restartRouterIP"
      },
      restartRouterIP: {
        icon: "📡",
        title: "Restart Router",
        desc: "1. Matikan router dan komputer.\n2. Tunggu 1 menit.\n3. Nyalakan router terlebih dahulu.\n4. Tunggu sampai lampu stabil, baru nyalakan komputer.",
        tip: "💡 Urutan menyalakan penting agar router memberi IP baru ke komputer.",
        yes: "__SOLVED__",
        no: "__FAIL__"
      }
    },

    // ========================
    //  5. DNS Problem
    // ========================
    dns: {
      _label: "DNS Problem",
      _depth: 5,
      start: {
        icon: "🔍",
        title: "Apakah Bisa Ping IP Langsung?",
        desc: "Buka CMD dan ketik:\n\nping 8.8.8.8\n\nApakah mendapat reply (berhasil)?",
        tip: "💡 Jika ping berhasil tapi browsing gagal, berarti masalah DNS.",
        yes: "flushDNSProblem",
        no: "notDNS"
      },
      notDNS: {
        icon: "🔌",
        title: "Masalah Bukan DNS",
        desc: "Jika ping ke 8.8.8.8 gagal, masalah ada di koneksi internet, bukan DNS.\nSilakan kembali ke beranda dan pilih \"Internet Tidak Terhubung\".",
        yes: "__SOLVED__",
        no: "__FAIL__"
      },
      flushDNSProblem: {
        icon: "🧹",
        title: "Flush DNS Cache",
        desc: "Buka CMD sebagai Administrator:\n\nipconfig /flushdns\n\nApakah browsing sudah normal?",
        yes: "__SOLVED__",
        no: "changeDNSProblem"
      },
      changeDNSProblem: {
        icon: "⚙️",
        title: "Ganti DNS Server",
        desc: "1. Buka Settings → Network → Change adapter options.\n2. Klik kanan adapter → Properties → IPv4.\n3. Gunakan DNS berikut:\n\n   Preferred: 1.1.1.1\n   Alternate: 8.8.8.8\n\n4. Klik OK, lalu coba browsing lagi.",
        yes: "__SOLVED__",
        no: "resetNetwork"
      },
      resetNetwork: {
        icon: "🔄",
        title: "Reset Seluruh Network Stack",
        desc: "Buka CMD sebagai Administrator, jalankan satu per satu:\n\nnetsh winsock reset\nnetsh int ip reset\nipconfig /flushdns\nipconfig /release\nipconfig /renew\n\nKemudian RESTART komputer.",
        yes: "__SOLVED__",
        no: "__FAIL__"
      }
    },

    // ========================
    //  6. Tidak Bisa Connect WiFi
    // ========================
    wifiCantConnect: {
      _label: "Tidak Bisa Connect WiFi",
      _depth: 7,
      start: {
        icon: "📶",
        title: "Apakah Jaringan WiFi Terlihat?",
        desc: "Buka daftar WiFi di perangkat Anda.\nApakah nama WiFi yang ingin Anda sambungkan muncul di daftar?",
        yes: "wrongPassword",
        no: "wifiNotVisible"
      },
      wifiNotVisible: {
        icon: "👻",
        title: "WiFi Tidak Terlihat",
        desc: "1. Pastikan router menyala dan WiFi broadcast aktif.\n2. Cek apakah SSID di-hidden di router.\n3. Restart adapter WiFi di laptop: matikan lalu nyalakan WiFi.\n4. Apakah sekarang terlihat?",
        tip: "💡 Jika SSID hidden, Anda harus connect manual dengan mengetik nama WiFi.",
        yes: "wrongPassword",
        no: "updateDriver"
      },
      wrongPassword: {
        icon: "🔑",
        title: "Apakah Password WiFi Sudah Benar?",
        desc: 'Pastikan Anda memasukkan password WiFi yang benar.\nPerhatikan huruf besar/kecil.\n\nCoba "Forget Network" lalu sambungkan ulang.',
        yes: "checkMAC",
        no: "forgetReconnect"
      },
      forgetReconnect: {
        icon: "🔄",
        title: "Forget & Reconnect",
        desc: "1. Buka Settings → Network → WiFi.\n2. Klik jaringan WiFi → Forget.\n3. Cari ulang WiFi tersebut.\n4. Masukkan password yang benar.\n5. Apakah berhasil?",
        yes: "__SOLVED__",
        no: "updateDriver"
      },
      checkMAC: {
        icon: "🛡️",
        title: "Apakah Ada MAC Filtering di Router?",
        desc: "Beberapa router mengaktifkan MAC filtering.\n\n1. Login ke admin router.\n2. Cek menu Wireless → MAC Filter.\n3. Jika aktif, tambahkan MAC address perangkat Anda.",
        tip: "💡 Cek MAC address: buka CMD → ketik: getmac",
        yes: "__SOLVED__",
        no: "updateDriver"
      },
      updateDriver: {
        icon: "💾",
        title: "Update / Reinstall Driver WiFi",
        desc: "1. Buka Device Manager.\n2. Expand 'Network adapters'.\n3. Klik kanan adapter WiFi → Update driver.\n4. Pilih 'Search automatically'.\n5. Jika gagal, coba Uninstall device lalu restart komputer.",
        yes: "__SOLVED__",
        no: "networkTroubleshooter"
      },
      networkTroubleshooter: {
        icon: "🔧",
        title: "Jalankan Network Troubleshooter",
        desc: "1. Buka Settings → Update & Security → Troubleshoot.\n2. Pilih 'Internet Connections' atau 'Network Adapter'.\n3. Jalankan troubleshooter dan ikuti langkah-langkahnya.\n\nApakah masalah teratasi?",
        yes: "__SOLVED__",
        no: "__FAIL__"
      }
    }
  };

  // ================================================================
  //  HELPER FUNCTIONS
  // ================================================================

  function show(section) {
    [$home, $troubleshoot, $result].forEach((s) => {
      s.style.display = "none";
      s.classList.remove("fade-in");
    });
    section.style.display = "block";
    // Trigger reflow so animation re-plays
    void section.offsetWidth;
    section.classList.add("fade-in");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function getDepthOf(tree, nodeId, visited = new Set()) {
    if (!nodeId || nodeId.startsWith("__") || visited.has(nodeId)) return 0;
    visited.add(nodeId);
    const node = tree[nodeId];
    if (!node) return 0;
    const yesDepth = node.yes ? getDepthOf(tree, node.yes, new Set(visited)) : 0;
    const noDepth = node.no ? getDepthOf(tree, node.no, new Set(visited)) : 0;
    return 1 + Math.max(yesDepth, noDepth);
  }

  function updateProgress() {
    const step = history.length;
    const pct = Math.min((step / treeDepth) * 100, 100);
    $progressFill.style.width = pct + "%";
    $progressText.textContent = `Langkah ${step} dari ~${treeDepth}`;
  }

  // ================================================================
  //  RENDER NODE
  // ================================================================

  function renderNode(nodeId) {
    currentNodeId = nodeId;
    const node = currentTree[nodeId];

    $stepIcon.textContent = node.icon || "📋";
    $stepTitle.textContent = node.title;
    $stepDesc.textContent = node.desc;

    if (node.tip) {
      $stepTip.textContent = node.tip;
      $stepTip.style.display = "block";
    } else {
      $stepTip.style.display = "none";
    }

    // Build action buttons
    $stepActions.innerHTML = "";

    if (node.yes || node.no) {
      if (node.yes) {
        const btnYes = document.createElement("button");
        btnYes.className = "btn btn-yes";
        btnYes.innerHTML = "✅ Ya, Sudah / Berhasil";
        btnYes.addEventListener("click", () => navigate(node.yes));
        $stepActions.appendChild(btnYes);
      }
      if (node.no) {
        const btnNo = document.createElement("button");
        btnNo.className = "btn btn-no";
        btnNo.innerHTML = "❌ Tidak / Belum Berhasil";
        btnNo.addEventListener("click", () => navigate(node.no));
        $stepActions.appendChild(btnNo);
      }
    }

    updateProgress();
  }

  // ================================================================
  //  NAVIGATE
  // ================================================================

  function navigate(target) {
    if (target === "__SOLVED__") {
      showResult(true);
      return;
    }
    if (target === "__FAIL__") {
      showResult(false);
      return;
    }
    history.push(currentNodeId);
    renderNode(target);
  }

  function goBack() {
    if (history.length === 0) {
      goHome();
      return;
    }
    const prev = history.pop();
    renderNode(prev);
  }

  function goHome() {
    currentTree = null;
    history = [];
    currentNodeId = null;
    show($home);
  }

  // ================================================================
  //  RESULT SCREEN
  // ================================================================

  function showResult(solved) {
    if (solved) {
      $resultIcon.textContent = "🎉";
      $resultTitle.textContent = "Masalah Teratasi!";
      $resultDesc.textContent =
        "Selamat, masalah jaringan Anda berhasil diselesaikan.\nJika masalah muncul kembali, jangan ragu untuk troubleshoot ulang.";
    } else {
      $resultIcon.textContent = "😔";
      $resultTitle.textContent = "Masalah Belum Teratasi";
      $resultDesc.textContent =
        "Langkah-langkah dasar belum berhasil menyelesaikan masalah Anda.\n\nSaran selanjutnya:\n• Hubungi teknisi jaringan profesional.\n• Hubungi ISP (provider internet) Anda.\n• Bawa perangkat ke service center jika diduga masalah hardware.";
    }
    show($result);
  }

  // ================================================================
  //  EVENT LISTENERS
  // ================================================================

  // Problem cards
  document.querySelectorAll(".problem-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.dataset.problem;
      if (!trees[key]) return;
      currentTree = trees[key];
      treeDepth = currentTree._depth || getDepthOf(currentTree, "start");
      history = [];
      show($troubleshoot);
      renderNode("start");
    });
  });

  // Back button
  $btnBack.addEventListener("click", goBack);

  // Home button on result
  $btnHome.addEventListener("click", goHome);
})();
