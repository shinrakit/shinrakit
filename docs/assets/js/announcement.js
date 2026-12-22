// The entry popup (ประชาสัมพันธ์): opens once per visit unless "ไม่ต้องแสดงหน้านี้อีก" was ticked.
const SEEN = "pr-seen";
const OFF = "pr-off";
const read = (s, k) => {
	try {
		return s().getItem(k);
	} catch {
		return null;
	}
};
const write = (s, k, v) => {
	try {
		if (v === null) s().removeItem(k);
		else s().setItem(k, v);
	} catch {}
};
const local = () => localStorage;
const session = () => sessionStorage;
const dlg = document.querySelector("#pr-dialog");
if (dlg && typeof dlg.showModal === "function") {
	const off = dlg.querySelector("[data-pr-off]");
	off.checked = read(local, OFF) === "1";
	off.addEventListener("change", () => write(local, OFF, off.checked ? "1" : null));
	const open = () => {
		if (!dlg.open) dlg.showModal();
	};
	if (read(local, OFF) !== "1" && read(session, SEEN) !== "1") {
		open();
		write(session, SEEN, "1");
	}
	dlg.addEventListener("click", (e) => {
		if (e.target === dlg) dlg.close();
	});
	document.querySelectorAll("[data-pr-open]").forEach((a) => a.addEventListener("click", (e) => {
		e.preventDefault();
		open();
	}));
}
