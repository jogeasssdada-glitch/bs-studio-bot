const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('queue')
        .setDescription('Muestra la lista de canciones en cola'),

    async execute(interaction, distube) {
        const queue = distube.getQueue(interaction.guildId);
        if (!queue || !queue.songs.length) {
            const noQueueEmbed = new EmbedBuilder()
                .setColor('#FF4B4B')
                .setTitle('📜 Cola de Reproducción Vacía')
                .setDescription('No hay ninguna canción en la cola. Añade una con `/play`.')
                .setFooter({ text: 'BS STUDIO Music' });
            return interaction.reply({ embeds: [noQueueEmbed] });
        }

        const currentSong = queue.songs[0];
        const nextSongs = queue.songs.slice(1, 11);

        let description = `**Reproduciendo Ahora:**\n🎶 [${currentSong.name}](${currentSong.url}) | \`${currentSong.formattedDuration}\` (Por: ${currentSong.user})\n\n`;

        if (nextSongs.length > 0) {
            description += '**Próximas en cola:**\n';
            nextSongs.forEach((song, index) => {
                description += `\`${index + 1}.\` [${song.name}](${song.url}) | \`${song.formattedDuration}\` (Por: ${song.user})\n`;
            });

            if (queue.songs.length > 11) {
                description += `\n*...y ${queue.songs.length - 11} canción(es) más.*`;
            }
        } else {
            description += '*No hay más canciones después de esta.*';
        }

        const queueEmbed = new EmbedBuilder()
            .setColor('#5865F2')
            .setTitle(`📜 Cola de Reproducción • ${interaction.guild.name}`)
            .setDescription(description)
            .addFields(
                { name: '🎵 Total Canciones', value: `${queue.songs.length}`, inline: true },
                { name: '⏱️ Duración Total', value: `${queue.formattedDuration}`, inline: true }
            )
            .setThumbnail(currentSong.thumbnail)
            .setFooter({ text: 'BS STUDIO Music' })
            .setTimestamp();

        return interaction.reply({ embeds: [queueEmbed] });
    }
};
