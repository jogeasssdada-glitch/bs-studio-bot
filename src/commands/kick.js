const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('kick')
        .setDescription('Expulsa a un miembro del servidor')
        .addUserOption(option =>
            option.setName('usuario')
                .setDescription('El miembro que deseas expulsar')
                .setRequired(true)
        )
        .addStringOption(option =>
            option.setName('razon')
                .setDescription('Razón de la expulsión')
                .setRequired(false)
        ),

    async execute(interaction) {
        if (!interaction.member.permissions.has(PermissionFlagsBits.KickMembers) && !interaction.member.permissions.has(PermissionFlagsBits.Administrator)) {
            const noPermEmbed = new EmbedBuilder()
                .setColor('#FF4B4B')
                .setTitle('❌ Permiso denegado')
                .setDescription('Necesitas el permiso de **Expulsar Miembros** o **Administrador** para usar este comando.')
                .setFooter({ text: 'BS STUDIO Seguridad' });
            return interaction.reply({ embeds: [noPermEmbed], ephemeral: true });
        }

        const targetUser = interaction.options.getUser('usuario');
        const reason = interaction.options.getString('razon') || 'Sin razón especificada';
        const member = await interaction.guild.members.fetch(targetUser.id).catch(() => null);

        if (!member) {
            return interaction.reply({ content: '❌ Este usuario no se encuentra en el servidor.', ephemeral: true });
        }

        if (member.id === interaction.user.id) {
            return interaction.reply({ content: '❌ No puedes expulsarte a ti mismo.', ephemeral: true });
        }

        if (!member.kickable) {
            return interaction.reply({ content: '❌ No puedo expulsar a este usuario porque su rol es superior o igual al del bot.', ephemeral: true });
        }

        try {
            await member.kick(reason);

            const kickEmbed = new EmbedBuilder()
                .setColor('#E74C3C')
                .setTitle('👢 Miembro Expulsado')
                .setDescription(`**${targetUser.tag}** ha sido expulsado del servidor.`)
                .addFields(
                    { name: '📄 Razón', value: reason, inline: true },
                    { name: '👮 Moderador', value: interaction.user.tag, inline: true }
                )
                .setFooter({ text: 'BS STUDIO • Administración' })
                .setTimestamp();

            return interaction.reply({ embeds: [kickEmbed] });
        } catch (error) {
            console.error('Error en /kick:', error);
            return interaction.reply({ content: '❌ Hubo un error al intentar expulsar al usuario.', ephemeral: true });
        }
    }
};
