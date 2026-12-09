const crypto = require('crypto');

const DAILY_QUEST_COUNT = 3;
const DAILY_QUEST_XP_MULTIPLIER = 1.5;

// Picks the same random tasks for the whole day without having to store them
function getDailyQuests(tasks, guildId, resetHour) {
	const now = new Date();
	const dayStart = new Date(now);
	dayStart.setUTCHours(resetHour, 0, 0, 0);

	if (dayStart > now) {
		dayStart.setUTCDate(dayStart.getUTCDate() - 1);
	}

	// Tasks completed today stay in the selection, tasks reopening during the day don't join it
	const eligible = tasks.filter(t => t.dateLastDone >= dayStart
		|| (!t.done && (!t.dateReopen || t.dateReopen <= dayStart || t.dateReopen > now)));

	const rank = t => crypto.createHash('sha256').update(`${guildId}-${dayStart.toISOString()}-${t.id}`).digest('hex');

	return eligible.sort((a, b) => rank(a).localeCompare(rank(b))).slice(0, DAILY_QUEST_COUNT);
}

module.exports = {
	getDailyQuests,
	DAILY_QUEST_XP_MULTIPLIER,
};
