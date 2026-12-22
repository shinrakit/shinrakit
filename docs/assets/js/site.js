// Main site, every page: date, font size, visitor counter, office-hours sign, poll, stamps, menu highlight.
import { officeState, OFFICE_TEXT } from "./office-hours.js";
const store = {
	get(k) {
		try {
			return localStorage.getItem(k);
		} catch {
			return null;
		}
	},
	set(k, v) {
		try {
			localStorage.setItem(k, v);
		} catch {}
	}
};
const today = document.querySelector("[data-today]");
if (today) today.textContent = new Intl.DateTimeFormat("th-TH", {
	dateStyle: "full",
	timeZone: "Asia/Bangkok"
}).format(new Date());
const SIZES = [
	87.5,
	100,
	112.5,
	125,
	137.5
];
let fsIndex = SIZES.indexOf(Number(store.get("office-fs") ?? 100));
if (fsIndex < 0) fsIndex = 1;
document.querySelectorAll("[data-fs]").forEach((btn) => btn.addEventListener("click", () => {
	const step = Number(btn.dataset.fs);
	fsIndex = step === 0 ? 1 : Math.min(SIZES.length - 1, Math.max(0, fsIndex + step));
	document.documentElement.style.fontSize = `${SIZES[fsIndex]}%`;
	store.set("office-fs", String(SIZES[fsIndex]));
}));
const visits = Number(store.get("office-visits") ?? 0) + 1;
store.set("office-visits", String(visits));
const counter = document.querySelector("[data-counter]");
if (counter) counter.innerHTML = String(visits).padStart(7, "0").split("").map((d) => `<span class="digit">${d}</span>`).join("");
const counterText = document.querySelector("[data-counter-text]");
if (counterText) counterText.textContent = `ท่านคือผู้เข้าชมลำดับที่ ${visits.toLocaleString("en-US")} (นับจากเครื่องของท่านเอง)`;
const board = document.querySelector("[data-office]");
if (board) {
	const state = officeState();
	board.dataset.state = state;
	board.querySelector("[data-office-title]").textContent = OFFICE_TEXT[state].title;
	board.querySelector("[data-office-sub]").textContent = OFFICE_TEXT[state].sub;
}
const poll = document.querySelector("[data-poll]");
poll?.addEventListener("submit", (e) => {
	e.preventDefault();
	poll.querySelector("[data-poll-result]").hidden = false;
	poll.querySelector("button").disabled = true;
});
const autoTargets = document.querySelectorAll(".paper, [data-autostamp]");
if ("IntersectionObserver" in window) {
	const io = new IntersectionObserver((entries) => entries.forEach((en) => {
		if (!en.isIntersecting) return;
		en.target.classList.add("is-stamped");
		io.unobserve(en.target);
	}), { threshold: .2 });
	autoTargets.forEach((p) => io.observe(p));
} else autoTargets.forEach((p) => p.classList.add("is-stamped"));
const spyLinks = [...document.querySelectorAll("[data-spy]")];
const menu = document.querySelector("[data-menu]");
const keepInStrip = (a) => {
	if (menu && menu.scrollWidth > menu.clientWidth) menu.scrollTo({
		left: a.offsetLeft - (menu.clientWidth - a.offsetWidth) / 2,
		behavior: "smooth"
	});
};
let current = "";
const setCurrent = (id) => {
	if (id === current) return;
	current = id;
	spyLinks.forEach((a) => {
		if (a.dataset.spy === id) {
			a.setAttribute("aria-current", "location");
			keepInStrip(a);
		} else a.removeAttribute("aria-current");
	});
};
if (spyLinks.length && "IntersectionObserver" in window) {
	const inBand = new Set();
	const order = spyLinks.map((a) => a.dataset.spy);
	const spy = new IntersectionObserver((entries) => {
		entries.forEach((en) => {
			const id = en.target.id;
			if (en.isIntersecting) inBand.add(id);
			else inBand.delete(id);
		});
		const first = order.find((id) => inBand.has(id));
		if (first) setCurrent(first);
	}, { rootMargin: "-35% 0px -60% 0px" });
	spyLinks.forEach((a) => {
		const sec = document.getElementById(a.dataset.spy);
		if (sec) spy.observe(sec);
	});
}
const here = document.querySelector(".menu [aria-current=\"page\"], .menu .is-parent");
if (here && !spyLinks.length) keepInStrip(here);
const INK = 12;
let ink = INK;
let holding = false;
const WORDS = [
	["ทราบ", "blue"],
	["เห็นควรอนุมัติ", "red"],
	["ดำเนินการ", "blue"],
	["แจ้งผู้เกี่ยวข้อง", "blue"],
	["สำเนาถูกต้อง", "red"],
	["อนุมัติ", "red"],
	["รับทราบ", "blue"],
	["ด่วน", "red"],
	["เวียนแจ้ง", "blue"],
	["ผ่าน", "red"]
];
const stampDate = new Intl.DateTimeFormat("th-TH", {
	day: "numeric",
	month: "short",
	year: "2-digit",
	timeZone: "Asia/Bangkok"
}).format(new Date());
const meters = document.querySelectorAll("[data-ink]");
const drawInk = () => {
	const bars = Array.from({ length: INK }, (_, i) => `<i class="${i < ink ? "" : "used"}"></i>`).join("");
	meters.forEach((m) => {
		m.innerHTML = `หมึกคงเหลือ ${ink}/${INK} <span class="bars" aria-hidden="true">${bars}</span>`;
	});
};
drawInk();
const toggles = document.querySelectorAll("[data-stamp-toggle]");
const setHolding = (on) => {
	holding = on;
	document.body.classList.toggle("stamp-mode", on);
	toggles.forEach((btn) => {
		btn.setAttribute("aria-pressed", String(on));
		const label = btn.querySelector("[data-stamp-label]");
		if (label) label.textContent = on ? "วางตรายาง" : "หยิบตรายาง";
	});
};
toggles.forEach((btn) => btn.addEventListener("click", () => setHolding(!holding)));
document.querySelectorAll("[data-stamp-clear]").forEach((btn) => btn.addEventListener("click", () => document.querySelectorAll(".stamp--new").forEach((el) => el.remove())));
const dialog = document.querySelector("#ink-dialog");
document.addEventListener("keydown", (e) => {
	if (e.key === "Escape" && holding && !dialog?.open) setHolding(false);
});
const inkMsg = dialog?.querySelector("[data-ink-msg]");
const inkMsgOriginal = inkMsg?.innerHTML ?? "";
const refill = dialog?.querySelector("[data-refill]");
const closeBtn = dialog?.querySelector("[data-ink-close]");
refill?.addEventListener("click", () => {
	ink = INK;
	drawInk();
	if (inkMsg) inkMsg.innerHTML = "<p><b>ได้รับอนุมัติเป็นกรณีพิเศษ</b></p><p>เติมหมึกเรียบร้อยแล้ว (ใช้เวลาพิจารณา 0.8 วินาที ซึ่งเร็วผิดปกติ)</p>";
	refill.hidden = true;
	if (closeBtn) {
		closeBtn.textContent = "ตกลง";
		closeBtn.focus();
	}
});
dialog?.addEventListener("close", () => {
	if (inkMsg) inkMsg.innerHTML = inkMsgOriginal;
	if (refill) refill.hidden = false;
	if (closeBtn) closeBtn.textContent = "ยกเลิก";
});
document.querySelectorAll("[data-stampable]").forEach((paper) => paper.addEventListener("click", (e) => {
	if (!holding) return;
	if (e.target.closest("a, button, summary, details, input, label")) return;
	if (String(window.getSelection() ?? "").length > 0) return;
	if (ink <= 0) {
		dialog?.showModal();
		return;
	}
	ink -= 1;
	drawInk();
	const box = paper.getBoundingClientRect();
	const [word, color] = WORDS[Math.floor(Math.random() * WORDS.length)];
	const s = document.createElement("span");
	s.className = `stamp stamp--${color} stamp--box stamp--new`;
	s.setAttribute("aria-hidden", "true");
	s.style.setProperty("--rot", `${(Math.random() * 30 - 15).toFixed(1)}deg`);
	s.style.left = `${e.clientX - box.left}px`;
	s.style.top = `${e.clientY - box.top}px`;
	const main = document.createElement("span");
	main.className = "stamp-main";
	main.textContent = word;
	const sub = document.createElement("span");
	sub.className = "stamp-sub";
	sub.textContent = stampDate;
	s.append(main, sub);
	paper.append(s);
	paper.classList.remove("thud");
	paper.offsetWidth;
	paper.classList.add("thud");
}));

// The news ticker under the banner: the same reading speed however long the news is, and a pause button.
const ticker = document.querySelector("[data-ticker]");
if (ticker) {
	const run = ticker.querySelector(".ticker-run");
	const setSpeed = () => ticker.style.setProperty("--ticker-time", `${Math.max(20, Math.round(run.offsetWidth / 70))}s`);
	setSpeed();
	new ResizeObserver(setSpeed).observe(run);
	const toggle = ticker.querySelector("[data-ticker-toggle]");
	toggle?.addEventListener("click", () => {
		toggle.textContent = ticker.classList.toggle("is-paused") ? "เล่นต่อ" : "หยุด";
	});
}

// The slideshow in the banner: a new picture every 5 seconds, numbered buttons to jump to one,
// still while the pointer or the keyboard is on it. Pictures after the first load once the page has.
const slideshow = document.querySelector("[data-slides]");
if (slideshow) {
	const slides = [...slideshow.querySelectorAll(".slide")];
	const buttons = [...slideshow.querySelectorAll("[data-slide]")];
	const loadAll = () => slideshow.querySelectorAll("img[data-src]").forEach((img) => {
		img.src = img.dataset.src;
		img.removeAttribute("data-src");
	});
	let current = 0;
	let timer = 0;
	const show = (i) => {
		current = (i + slides.length) % slides.length;
		slides.forEach((slide, n) => slide.classList.toggle("is-on", n === current));
		buttons.forEach((b, n) => b.setAttribute("aria-current", String(n === current)));
	};
	const still = matchMedia("(prefers-reduced-motion: reduce)");
	const stop = () => clearInterval(timer);
	const play = () => {
		stop();
		if (!still.matches) timer = setInterval(() => show(current + 1), 5000);
	};
	buttons.forEach((b, n) => b.addEventListener("click", (e) => {
		loadAll();
		show(n);
		// a tap focuses the button, which would hold the slideshow: keep it going for fingers and pens
		if (e.pointerType === "touch" || e.pointerType === "pen") play();
	}));
	slideshow.addEventListener("pointerenter", (e) => e.pointerType === "mouse" && stop());
	slideshow.addEventListener("pointerleave", (e) => e.pointerType === "mouse" && play());
	slideshow.addEventListener("focusin", stop);
	slideshow.addEventListener("focusout", play);
	if (document.readyState === "complete") loadAll();
	else addEventListener("load", loadAll);
	show(0);
	play();
}
