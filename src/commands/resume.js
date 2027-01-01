const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('resume')
        .setDescription('Reanuda la canción pausada'),

    async execute(interaction, distube) {
        const voiceChannel = interaction.member.voice.channel;
        if (!voiceChannel) {
            const noVoiceEmbed = new EmbedBuilder()
                .setColor('#FF4B4B')
                .setTitle('🔊 Canal de voz requerido')
                .setDescription('¡Debes estar en un canal de voz para reanudar la música!')
                .setFooter({ text: 'BS STUDIO Music' });
            return interaction.reply({ embeds: [noVoiceEmbed], ephemeral: true });
        }

        const queue = distube.getQueue(interaction.guildId);
        if (!queue) {
            const noQueueEmbed = new EmbedBuilder()
                .setColor('#FF4B4B')
                .setTitle('❌ No hay música')
                .setDescription('No hay ninguna canción reproduciéndose.')
                .setFooter({ text: 'BS STUDIO Music' });
            return interaction.reply({ embeds: [noQueueEmbed], ephemeral: true });
        }

        if (!queue.paused) {
            const notPausedEmbed = new EmbedBuilder()
                .setColor('#FFA500')
                .setDescription('▶️ La música ya está sonando normalmente.')
                .setFooter({ text: 'BS STUDIO Music' });
            return interaction.reply({ embeds: [notPausedEmbed], ephemeral: true });
        }

        try {
            queue.resume();
            const resumeEmbed = new EmbedBuilder()
                .setColor('#00FF7F')
                .setTitle('▶️ Música Reanudada')
                .setDescription(`Continuando con: **${queue.songs[0]?.name || 'la canción'}**`)
                .setFooter({ text: 'BS STUDIO Music' });

            return interaction.reply({ embeds: [resumeEmbed] });
        } catch (error) {
            console.error('Error en /resume:', error);
            return interaction.reply({ content: '❌ Ocurrió un error al reanudar la música.', ephemeral: true });
        }
    }
};
