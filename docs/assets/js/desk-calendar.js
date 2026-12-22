// The tear-off desk calendar: today first, then one motto per sheet torn off.
const MOTTOS = [
	"เขียนเทสต์ก่อน แก้บั๊กทีหลัง",
	"ห้าม deploy เย็นวันศุกร์",
	"commit ก่อนกลับบ้าน",
	"รหัสผ่านไม่ใช่ 123456",
	"อ่าน error ให้จบก่อนถาม",
	"“เครื่องผมรันได้” ไม่ใช่หลักฐาน",
	"รีวิวโค้ดด้วยความเมตตา",
	"พักสายตาทุก 1 ชั่วโมง"
];
const cal = document.querySelector("[data-cal]");
const sheet = cal?.querySelector("[data-cal-sheet]");
const top = cal?.querySelector("[data-cal-top]");
const big = cal?.querySelector("[data-cal-big]");
const bottom = cal?.querySelector("[data-cal-bottom]");
const live = document.querySelector("[data-cal-live]");
const today = () => {
	const d = new Date();
	const opt = { timeZone: "Asia/Bangkok" };
	return {
		top: new Intl.DateTimeFormat("th-TH", {
			...opt,
			month: "long",
			year: "numeric"
		}).format(d),
		big: new Intl.DateTimeFormat("th-TH", {
			...opt,
			day: "numeric"
		}).format(d),
		bottom: new Intl.DateTimeFormat("th-TH", {
			...opt,
			weekday: "long"
		}).format(d)
	};
};
let n = 0;
const show = (i) => {
	if (!sheet || !top || !big || !bottom) return;
	let t;
	if (i === 0) t = today();
	else if (i <= MOTTOS.length) t = {
		top: "คำขวัญประจำวัน",
		big: MOTTOS[i - 1],
		bottom: `แผ่นที่ ${i} จาก ${MOTTOS.length}`,
		motto: true
	};
	else t = {
		top: "ปฏิทินหมดเล่ม",
		big: "กรุณาเบิกเล่มใหม่ (แบบ พด.2)",
		bottom: "คลิกเพื่อเริ่มเล่มใหม่",
		motto: true
	};
	top.textContent = t.top;
	big.textContent = t.big;
	bottom.textContent = t.bottom;
	big.classList.toggle("is-motto", Boolean(t.motto));
	if (live && i > 0) live.textContent = `${t.top}: ${t.big}`;
};
show(0);
cal?.addEventListener("click", () => {
	if (!sheet) return;
	const torn = sheet.cloneNode(true);
	torn.classList.add("cal-torn");
	torn.setAttribute("aria-hidden", "true");
	torn.style.setProperty("--r", `${(Math.random() * 30 - 15).toFixed(0)}deg`);
	cal.append(torn);
	torn.addEventListener("animationend", () => torn.remove());
	setTimeout(() => torn.remove(), 900);
	n = n > MOTTOS.length ? 0 : n + 1;
	show(n);
});
