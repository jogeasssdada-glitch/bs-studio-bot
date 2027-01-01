const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

const respuestas = [
    'En mi opinión, sí.',
    'Es cierto.',
    'Es decididamente así.',
    'Probablemente.',
    'Buen pronóstico.',
    'Todo apunta a que sí.',
    'Sin duda.',
    'Sí.',
    'Sí - definitivamente.',
    'Debes confiar en ello.',
    'Respuesta vaga, vuelve a intentar.',
    'Pregunta en otro momento.',
    'Será mejor que no te lo diga ahora.',
    'No puedo predecirlo ahora.',
    'Concéntrate y vuelve a preguntar.',
    'No cuentes con ello.',
    'Mi respuesta es no.',
    'Mis fuentes dicen que no.',
    'Las perspectivas no son muy buenas.',
    'Muy dudoso.'
];

module.exports = {
    data: new SlashCommandBuilder()
        .setName('8ball')
        .setDescription('Hazle una pregunta a la bola mágica 8')
        .addStringOption(option =>
            option.setName('pregunta')
                .setDescription('La pregunta que deseas hacer')
                .setRequired(true)
        ),

    async execute(interaction) {
        const pregunta = interaction.options.getString('pregunta');
        const respuesta = respuestas[Math.floor(Math.random() * respuestas.length)];

        const ballEmbed = new EmbedBuilder()
            .setColor('#9B59B6')
            .setTitle('🎱 La Bola Mágica 8')
            .addFields(
                { name: '❓ Pregunta', value: pregunta },
                { name: '🔮 Respuesta', value: `**${respuesta}**` }
            )
            .setFooter({ text: `Preguntado por ${interaction.user.username} • BS STUDIO` })
            .setTimestamp();

        return interaction.reply({ embeds: [ballEmbed] });
    }
};
