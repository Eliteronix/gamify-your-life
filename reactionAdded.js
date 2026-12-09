const { DBTasks } = require('./dbObjects');
const { markTaskAsDone, updateGuildDisplay } = require('./utils');

module.exports = async function (reaction, user) {
	if (reaction.partial) {
		try {
			await reaction.fetch();
		} catch (error) {
			if (error.message !== 'Unknown Message') {
				console.error('reactionAdded.js | Fetching message failed: ', error);
			}
			return;
		}
	}

	if (reaction.message.partial) {
		try {
			await reaction.message.fetch();
		} catch (error) {
			console.error('reactionAdded.js | Fetching message failed: ', error);
			return;
		}
	}

	if (user.bot) return;

	if (reaction.message.author.id !== reaction.message.client.user.id) return;

	if (reaction.emoji.name === '✅') {
		let taskName = reaction.message.content.replace('**', '').replace(/\*\*.+/gm, '');

		let task = await DBTasks.findOne({
			where: {
				name: taskName,
				guildId: reaction.message.guild.id,
			},
		});

		if (!task) {
			console.error('reactionAdded.js | Task not found');
			return;
		}

		await markTaskAsDone(task, reaction.message.guild.id);

		updateGuildDisplay(reaction.message.guild);
	}

	if (reaction.emoji.name === '🔄') {
		let taskName = reaction.message.content.replace('**', '').replace(/\*\*.+/gm, '');

		let task = await DBTasks.findOne({
			attributes: ['id', 'streakEndDate', 'dateLastDone'],
			where: {
				name: taskName,
				guildId: reaction.message.guild.id,
			},
		});

		if (!task) {
			console.error('reactionAdded.js | Task not found');
			return;
		}

		task.done = false;

		let streakEndDate = new Date();
		let dateDiff = streakEndDate - task.dateLastDone;
		streakEndDate.setTime(streakEndDate.getTime() + dateDiff);

		streakEndDate.setDate(streakEndDate.getDate() + 1);

		task.streakEndDate = streakEndDate;

		await task.save();

		updateGuildDisplay(reaction.message.guild);
	}
};