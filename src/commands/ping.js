const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('ping')
        .setDescription('Muestra la latencia y tiempo de respuesta del bot'),

    async execute(interaction) {
        const sent = await interaction.deferReply({ fetchReply: true });
        const latency = sent.createdTimestamp - interaction.createdTimestamp;
        const apiLatency = Math.round(interaction.client.ws.ping);

        let color = '#2ECC71';
        if (latency > 250 || apiLatency > 250) color = '#F1C40F';
        if (latency > 500 || apiLatency > 500) color = '#E74C3C';

        const pingEmbed = new EmbedBuilder()
            .setColor(color)
            .setTitle('🏓 Pong!')
            .addFields(
                { name: '📶 Latencia del Bot', value: `\`${latency} ms\``, inline: true },
                { name: '🌐 Latencia de la API', value: `\`${apiLatency} ms\``, inline: true },
                { name: '🟢 Estado', value: 'Excelente', inline: true }
            )
            .setFooter({ text: 'BS STUDIO' })
            .setTimestamp();

        return interaction.editReply({ embeds: [pingEmbed] });
    }
};
