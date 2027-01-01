const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('skip')
        .setDescription('Salta a la siguiente canción en la cola de reproducción'),

    async execute(interaction, distube) {
        const voiceChannel = interaction.member.voice.channel;
        if (!voiceChannel) {
            const noVoiceEmbed = new EmbedBuilder()
                .setColor('#FF4B4B')
                .setTitle('🔊 Canal de voz requerido')
                .setDescription('¡Debes estar en un canal de voz para usar este comando!')
                .setFooter({ text: 'BS STUDIO Music' });
            return interaction.reply({ embeds: [noVoiceEmbed], ephemeral: true });
        }

        const queue = distube.getQueue(interaction.guildId);
        if (!queue || !queue.songs.length) {
            const noQueueEmbed = new EmbedBuilder()
                .setColor('#FF4B4B')
                .setTitle('❌ No hay música')
                .setDescription('No hay ninguna canción reproduciéndose en este momento.')
                .setFooter({ text: 'BS STUDIO Music' });
            return interaction.reply({ embeds: [noQueueEmbed], ephemeral: true });
        }

        try {
            const currentSong = queue.songs[0];
            await queue.skip();

            const skipEmbed = new EmbedBuilder()
                .setColor('#00FF7F')
                .setTitle('⏭️ Canción Saltada')
                .setDescription(`Se ha saltado: **${currentSong.name}**`)
                .setFooter({ text: 'BS STUDIO Music' });

            return interaction.reply({ embeds: [skipEmbed] });
        } catch (error) {
            // Si no hay más canciones en la cola tras saltar
            if (error.errorCode === 'NO_UP_NEXT') {
                await queue.stop();
                const endEmbed = new EmbedBuilder()
                    .setColor('#FFA500')
                    .setTitle('⏭️ Fin de la cola')
                    .setDescription('No había más canciones en la cola. La música se ha detenido.')
                    .setFooter({ text: 'BS STUDIO Music' });
                return interaction.reply({ embeds: [endEmbed] });
            }

            console.error('Error en /skip:', error);
            const errEmbed = new EmbedBuilder()
                .setColor('#FF4B4B')
                .setTitle('❌ Error al saltar')
                .setDescription('No se pudo saltar la canción.')
                .setFooter({ text: 'BS STUDIO Music' });
            return interaction.reply({ embeds: [errEmbed], ephemeral: true });
        }
    }
};
