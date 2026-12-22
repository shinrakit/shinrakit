// Bangkok time and office hours, shared by site.js and wall-clock.js.
/** Hours, minutes, seconds and weekday in Bangkok, whatever the visitor's own time zone. */
function bangkokTime(date = new Date()) {
	const parts = new Intl.DateTimeFormat("en-GB", {
		timeZone: "Asia/Bangkok",
		weekday: "short",
		hour: "2-digit",
		minute: "2-digit",
		second: "2-digit",
		hourCycle: "h23"
	}).formatToParts(date);
	const get = (type) => parts.find((p) => p.type === type)?.value ?? "";
	return {
		h: Number(get("hour")),
		m: Number(get("minute")),
		s: Number(get("second")),
		weekday: get("weekday")
	};
}
/** Monday to Friday, 08.30–16.30. */
function officeState(date = new Date()) {
	const { h, m, weekday } = bangkokTime(date);
	if (weekday === "Sat" || weekday === "Sun") return "weekend";
	const mins = h * 60 + m;
	if (mins < 510 || mins >= 990) return "closed";
	return "open";
}
const OFFICE_TEXT = {
	open: {
		title: "ยินดีให้บริการ",
		sub: "เจ้าหน้าที่ประจำโต๊ะ ส่งอีเมลมาได้เลย",
		short: "ในเวลาราชการ"
	},
	closed: {
		title: "นอกเวลาราชการ",
		sub: "ฝากอีเมลไว้ได้ตลอด 24 ชั่วโมง",
		short: "นอกเวลาราชการ"
	},
	weekend: {
		title: "วันหยุดราชการ",
		sub: "ฝากอีเมลไว้ได้ตลอด 24 ชั่วโมง",
		short: "วันหยุดราชการ"
	}
};
export { bangkokTime, officeState, OFFICE_TEXT };
