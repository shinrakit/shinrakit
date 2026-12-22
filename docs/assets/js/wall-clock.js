// The office wall clock in the right column: Bangkok time, moved once a second.
import { bangkokTime, officeState, OFFICE_TEXT } from "./office-hours.js";
const clock = document.querySelector("[data-clock]");
if (clock) {
	const hand = (k) => clock.querySelector(`[data-hand="${k}"]`);
	const [hh, mm, ss] = [
		hand("h"),
		hand("m"),
		hand("s")
	];
	const time = document.querySelector("[data-clock-time]");
	const state = document.querySelector("[data-clock-state]");
	const tick = () => {
		const now = new Date();
		const { h, m, s } = bangkokTime(now);
		hh?.setAttribute("transform", `rotate(${h % 12 * 30 + m * .5} 60 60)`);
		mm?.setAttribute("transform", `rotate(${m * 6 + s * .1} 60 60)`);
		ss?.setAttribute("transform", `rotate(${s * 6} 60 60)`);
		if (time) time.textContent = `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
		if (state) {
			const st = officeState(now);
			state.textContent = OFFICE_TEXT[st].short;
			state.dataset.state = st;
		}
	};
	tick();
	setInterval(tick, 1e3);
}
