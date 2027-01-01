const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('volume')
        .setDescription('Ajusta el volumen de la música (1-100%)')
        .addIntegerOption(option =>
            option.setName('nivel')
                .setDescription('Nivel de volumen entre 1 y 100')
                .setRequired(true)
                .setMinValue(1)
                .setMaxValue(100)
        ),

    async execute(interaction, distube) {
        const voiceChannel = interaction.member.voice.channel;
        if (!voiceChannel) {
            const noVoiceEmbed = new EmbedBuilder()
                .setColor('#FF4B4B')
                .setTitle('🔊 Canal de voz requerido')
                .setDescription('¡Debes estar en un canal de voz para ajustar el volumen!')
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

        const volume = interaction.options.getInteger('nivel');
        queue.setVolume(volume);

        let icon = '🔉';
        if (volume > 70) icon = '🔊';
        else if (volume < 30) icon = '🔈';

        const volumeEmbed = new EmbedBuilder()
            .setColor('#00FF7F')
            .setTitle(`${icon} Volumen Ajustado`)
            .setDescription(`El volumen se ha establecido en **${volume}%**.`)
            .setFooter({ text: 'BS STUDIO Music' });

        return interaction.reply({ embeds: [volumeEmbed] });
    }
};
