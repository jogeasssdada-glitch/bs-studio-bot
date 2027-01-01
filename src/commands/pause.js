const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('pause')
        .setDescription('Pausa la canción que está sonando actualmente'),

    async execute(interaction, distube) {
        const voiceChannel = interaction.member.voice.channel;
        if (!voiceChannel) {
            const noVoiceEmbed = new EmbedBuilder()
                .setColor('#FF4B4B')
                .setTitle('🔊 Canal de voz requerido')
                .setDescription('¡Debes estar en un canal de voz para pausar la música!')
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

        if (queue.paused) {
            const alreadyPausedEmbed = new EmbedBuilder()
                .setColor('#FFA500')
                .setDescription('⏸️ La música ya se encuentra pausada. Usa `/resume` para continuar.')
                .setFooter({ text: 'BS STUDIO Music' });
            return interaction.reply({ embeds: [alreadyPausedEmbed], ephemeral: true });
        }

        try {
            queue.pause();
            const pauseEmbed = new EmbedBuilder()
                .setColor('#FFA500')
                .setTitle('⏸️ Música Pausada')
                .setDescription(`Se ha pausado: **${queue.songs[0]?.name || 'la canción actual'}**\nUsa \`/resume\` para continuar escuchando.`)
                .setFooter({ text: 'BS STUDIO Music' });

            return interaction.reply({ embeds: [pauseEmbed] });
        } catch (error) {
            console.error('Error en /pause:', error);
            return interaction.reply({ content: '❌ Ocurrió un error al pausar la música.', ephemeral: true });
        }
    }
};
