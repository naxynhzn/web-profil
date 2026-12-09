const root = document.documentElement, body = document.body;
root.classList.add("js");
const kurang = matchMedia("(prefers-reduced-motion: reduce)").matches;
const mouse = matchMedia("(hover: hover) and (pointer: fine)").matches;
if (kurang) root.classList.add("reduce");

// Loader lalu animasi pembuka
setTimeout(() => body.classList.add("ready"), kurang ? 0 : 1300);

// Menu mobile
const menuBtn = document.getElementById("menuBtn"), menu = document.getElementById("menu");
const tutupMenu = () => {
  menu.classList.remove("open"); body.classList.remove("menu-open");
  menuBtn.setAttribute("aria-expanded", "false"); menuBtn.textContent = "Menu";
};
menuBtn.addEventListener("click", () => {
  const o = menu.classList.toggle("open");
  body.classList.toggle("menu-open", o);
  menuBtn.setAttribute("aria-expanded", String(o));
  menuBtn.textContent = o ? "Tutup" : "Menu";
});
menu.querySelectorAll("a").forEach((a) => a.addEventListener("click", tutupMenu));
addEventListener("resize", () => { if (innerWidth > 760) tutupMenu(); });


// Kursor kustom, preview proyek, tombol magnet
const cursor = document.getElementById("cursor"), cText = document.getElementById("cursorText");
const prev = document.getElementById("preview"), pText = document.getElementById("previewText");
let mx = innerWidth / 2, my = innerHeight / 2, cx = mx, cy = my, px = mx, py = my;
if (mouse && !kurang) {
  body.classList.add("has-cursor");
  addEventListener("pointermove", (e) => { mx = e.clientX; my = e.clientY; });
  document.querySelectorAll("[data-cursor]").forEach((el) => {
    el.addEventListener("pointerenter", () => { cText.textContent = el.dataset.cursor; cursor.classList.add("big"); });
    el.addEventListener("pointerleave", () => cursor.classList.remove("big"));
  });
  document.querySelectorAll("#rows a").forEach((a) => {
    a.addEventListener("pointerenter", () => {
      prev.style.backgroundColor = a.dataset.c;
      prev.style.backgroundImage = a.dataset.img ? "url(" + a.dataset.img + ")" : "none";
      pText.textContent = a.dataset.img ? "" : a.dataset.t;
      prev.classList.add("on");
    });
    a.addEventListener("pointerleave", () => prev.classList.remove("on"));
  });
  document.querySelectorAll(".mag").forEach((el) => {
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      el.style.transform = "translate(" + (e.clientX - r.left - r.width / 2) * 0.3 + "px," + (e.clientY - r.top - r.height / 2) * 0.3 + "px)";
    });
    el.addEventListener("pointerleave", () => { el.style.transform = ""; });
  });
}

// Teks yang menyala kata demi kata saat di-scroll
const words = document.getElementById("words");
const teks = words.textContent.trim().split(/\s+/);
words.innerHTML = teks.map((t) => '<span class="w">' + t + "</span>").join(" ");
const ws = words.querySelectorAll(".w");
const nyalakan = () => {
  const r = words.getBoundingClientRect();
  const p = Math.min(1, Math.max(0, (innerHeight * 0.85 - r.top) / (r.height + innerHeight * 0.3)));
  ws.forEach((w, i) => { w.style.opacity = 0.16 + 0.84 * Math.min(1, Math.max(0, p * ws.length * 1.15 - i)); });
};

// Pita berjalan: kecepatan mengikuti scroll
const track = document.getElementById("track");
track.innerHTML += track.innerHTML + track.innerHTML + track.innerHTML;
let tx = 0, lastY = scrollY, vel = 0;

// Satu loop animasi untuk semua efek
function loop() {
  const dy = scrollY - lastY; lastY = scrollY;
  vel += (dy - vel) * 0.1;
  if (!kurang) {
    tx -= 0.6 + Math.abs(vel) * 0.5;
    const half = track.scrollWidth / 2;
    if (-tx >= half) tx += half;
    track.style.transform = "translateX(" + tx + "px)";
    if (mouse) {
      cx += (mx - cx) * 0.22; cy += (my - cy) * 0.22;
      px += (mx - px) * 0.12; py += (my - py) * 0.12;
      cursor.style.transform = "translate(" + cx + "px," + cy + "px)";
      prev.style.transform = "translate(" + (px + 28) + "px," + (py - 140) + "px)";
    }
  }
  if (!kurang) nyalakan();
  requestAnimationFrame(loop);
}
if (kurang) ws.forEach((w) => (w.style.opacity = 1));
requestAnimationFrame(loop);

// Muncul saat scroll
const io = "IntersectionObserver" in window ? new IntersectionObserver((es) => es.forEach((e) => {
  if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
}), { threshold: 0.08 }) : null;
document.querySelectorAll(".work, .skills, .services").forEach((el) => (io ? io.observe(el) : el.classList.add("in")));

// Pop up (kursor kustom dimatikan selama pop up terbuka, lalu dikembalikan)
const kursorAktif = body.classList.contains("has-cursor");
function bukaDialog(d) {
  d.classList.remove("tutup");
  cursor.classList.remove("big");
  prev.classList.remove("on");
  body.classList.remove("has-cursor");
  d.showModal();
}
function tutupHalus(d) {
  if (!d.open || d.classList.contains("tutup")) return;
  if (kurang) { d.close(); return; }
  let selesai = false;
  const akhir = () => {
    if (selesai) return;
    selesai = true;
    d.removeEventListener("animationend", saatSelesai);
    d.classList.remove("tutup");
    d.close();
  };
  const saatSelesai = (e) => { if (e.target === d && !e.pseudoElement) akhir(); };
  d.addEventListener("animationend", saatSelesai);
  d.classList.add("tutup");
  setTimeout(akhir, 450);
}
function aturDialog(d, tombolTutup) {
  document.getElementById(tombolTutup).addEventListener("click", () => tutupHalus(d));
  d.addEventListener("click", (e) => {
    const r = d.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) tutupHalus(d);
  });
  d.addEventListener("cancel", (e) => { e.preventDefault(); tutupHalus(d); });
  d.addEventListener("close", () => { if (kursorAktif) body.classList.add("has-cursor"); });
}

// Pop up kontak
const dlg = document.getElementById("contactDialog");
document.getElementById("openContact").addEventListener("click", () => bukaDialog(dlg));
aturDialog(dlg, "closeContact");

// Pop up proyek
const pj = document.getElementById("projectDialog");
const baris = [...document.querySelectorAll("#rows a")];
let aktif = 0;
const el = (id) => document.getElementById(id);
function isiProyek(i) {
  aktif = (i + baris.length) % baris.length;
  const a = baris[aktif], d = a.dataset;
  const media = el("pjMedia");
  media.style.backgroundColor = d.c;
  media.style.backgroundImage = d.img ? "url(" + d.img + ")" : "none";
  el("pjMediaText").textContent = d.img ? "" : d.t;
  const sel = a.querySelectorAll("span");
  el("pjMeta").textContent = sel[1].textContent + " \u00b7 " + sel[2].textContent;
  el("pjTitle").textContent = d.t;
  el("pjDesc").textContent = d.desc || "";
  el("pjTags").innerHTML = (d.tech || "").split(",").filter(Boolean).map((t) => "<li>" + t.trim() + "</li>").join("");
  [["pjDemo", d.demo], ["pjCode", d.code]].forEach(([id, url]) => {
    const link = el(id), ada = url && url !== "#";
    link.hidden = !ada;
    if (ada) link.href = url;
  });
  el("pjCount").textContent = (aktif + 1) + " / " + baris.length;
}
baris.forEach((a, i) => a.addEventListener("click", (e) => {
  e.preventDefault();
  isiProyek(i);
  bukaDialog(pj);
}));
el("pjPrev").addEventListener("click", () => isiProyek(aktif - 1));
el("pjNext").addEventListener("click", () => isiProyek(aktif + 1));
aturDialog(pj, "closeProject");

// Layanan: buka dan tutup dengan animasi halus
document.querySelectorAll(".services details").forEach((d) => {
  const sum = d.querySelector("summary"), isi = d.querySelector("p");
  let target = d.open, anim = null, animIsi = null;
  d.classList.toggle("is-open", target);
  const tinggi = (buka) => { const s = d.open; d.open = buka; const h = d.offsetHeight; d.open = s; return h; };
  sum.addEventListener("click", (e) => {
    e.preventDefault();
    target = !target;
    d.classList.toggle("is-open", target);
    if (kurang) { d.open = target; return; }
    const buka = target;
    const awal = d.offsetHeight;
    if (anim) { anim.onfinish = null; anim.cancel(); animIsi.cancel(); }
    const akhir = tinggi(buka);
    d.open = true;
    d.style.overflow = "hidden";
    const opsi = { duration: 480, easing: "cubic-bezier(.2,.8,.2,1)", fill: "forwards" };
    anim = d.animate({ height: [awal + "px", akhir + "px"] }, opsi);
    animIsi = isi.animate(
      buka ? { opacity: [0, 1], transform: ["translateY(-10px)", "none"] } : { opacity: [1, 0] },
      { duration: 360, easing: "ease", fill: "forwards" }
    );
    anim.onfinish = () => {
      d.open = buka;
      d.style.overflow = "";
      anim.cancel(); animIsi.cancel();
      anim = animIsi = null;
    };
  });
});

// Jam lokal (WIB) dan tahun
const clock = document.getElementById("clock");
const tick = () => { clock.textContent = "WIB " + new Date().toLocaleTimeString("id-ID", { timeZone: "Asia/Jakarta", hour: "2-digit", minute: "2-digit" }).replace(".", ":"); };
tick(); setInterval(tick, 30000);
document.getElementById("year").textContent = new Date().getFullYear();