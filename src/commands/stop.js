const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('stop')
        .setDescription('Detiene la música y limpia la cola de reproducción'),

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
        if (!queue) {
            const noQueueEmbed = new EmbedBuilder()
                .setColor('#FF4B4B')
                .setTitle('❌ No hay música')
                .setDescription('No hay ninguna canción reproduciéndose.')
                .setFooter({ text: 'BS STUDIO Music' });
            return interaction.reply({ embeds: [noQueueEmbed], ephemeral: true });
        }

        try {
            await queue.stop();

            const stopEmbed = new EmbedBuilder()
                .setColor('#E74C3C')
                .setTitle('⏹️ Música Detenida')
                .setDescription('Se ha detenido la reproducción y se ha limpiado la cola.\nEl bot permanecerá en el canal de voz.')
                .setFooter({ text: 'BS STUDIO Music' });

            return interaction.reply({ embeds: [stopEmbed] });
        } catch (error) {
            console.error('Error en /stop:', error);
            const errEmbed = new EmbedBuilder()
                .setColor('#FF4B4B')
                .setTitle('❌ Error')
                .setDescription('Ocurrió un error al intentar detener la música.')
                .setFooter({ text: 'BS STUDIO Music' });
            return interaction.reply({ embeds: [errEmbed], ephemeral: true });
        }
    }
};
