const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('clear')
        .setDescription('Elimina una cantidad de mensajes del canal (1-100)')
        .addIntegerOption(option =>
            option.setName('cantidad')
                .setDescription('Número de mensajes a eliminar (entre 1 y 100)')
                .setRequired(true)
                .setMinValue(1)
                .setMaxValue(100)
        ),

    async execute(interaction) {
        // Verificar que el bot tenga permisos de gestionar mensajes
        if (!interaction.guild.members.me.permissions.has(PermissionFlagsBits.ManageMessages)) {
            const botNoPermEmbed = new EmbedBuilder()
                .setColor('#FF4B4B')
                .setTitle('❌ Permisos del bot insuficientes')
                .setDescription('El bot necesita el permiso **Gestionar Mensajes** en su rol para poder limpiar el chat.')
                .setFooter({ text: 'BS STUDIO' });
            return interaction.reply({ embeds: [botNoPermEmbed], ephemeral: true });
        }

        const amount = interaction.options.getInteger('cantidad');

        try {
            const deleted = await interaction.channel.bulkDelete(amount, true);

            const successEmbed = new EmbedBuilder()
                .setColor('#2ECC71')
                .setTitle('🧹 Limpieza completada')
                .setDescription(`Se han eliminado con éxito **${deleted.size}** mensajes en este canal.`)
                .setFooter({ text: `Ejecutado por ${interaction.user.tag} • BS STUDIO` })
                .setTimestamp();

            await interaction.reply({ embeds: [successEmbed], ephemeral: true });
        } catch (error) {
            console.error('Error al ejecutar /clear:', error);
            const errorEmbed = new EmbedBuilder()
                .setColor('#FF4B4B')
                .setTitle('❌ Error al eliminar mensajes')
                .setDescription('No se pudieron eliminar los mensajes. Recuerda que Discord no permite borrar mensajes con más de 14 días de antigüedad.')
                .setFooter({ text: 'BS STUDIO' });

            if (interaction.deferred || interaction.replied) {
                await interaction.followUp({ embeds: [errorEmbed], ephemeral: true });
            } else {
                await interaction.reply({ embeds: [errorEmbed], ephemeral: true });
            }
        }
    }
};
