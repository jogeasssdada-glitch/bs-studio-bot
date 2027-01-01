const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('ban')
        .setDescription('Banea a un miembro del servidor')
        .addUserOption(option =>
            option.setName('usuario')
                .setDescription('El usuario que deseas banear')
                .setRequired(true)
        )
        .addStringOption(option =>
            option.setName('razon')
                .setDescription('Razón del baneo')
                .setRequired(false)
        ),

    async execute(interaction) {
        if (!interaction.member.permissions.has(PermissionFlagsBits.BanMembers) && !interaction.member.permissions.has(PermissionFlagsBits.Administrator)) {
            const noPermEmbed = new EmbedBuilder()
                .setColor('#FF4B4B')
                .setTitle('❌ Permiso denegado')
                .setDescription('Necesitas el permiso de **Banear Miembros** o **Administrador** para usar este comando.')
                .setFooter({ text: 'BS STUDIO Seguridad' });
            return interaction.reply({ embeds: [noPermEmbed], ephemeral: true });
        }

        const targetUser = interaction.options.getUser('usuario');
        const reason = interaction.options.getString('razon') || 'Sin razón especificada';
        const member = await interaction.guild.members.fetch(targetUser.id).catch(() => null);

        if (targetUser.id === interaction.user.id) {
            return interaction.reply({ content: '❌ No puedes banearte a ti mismo.', ephemeral: true });
        }

        if (member && !member.bannable) {
            return interaction.reply({ content: '❌ No puedo banear a este usuario porque su rol es superior o igual al del bot.', ephemeral: true });
        }

        try {
            await interaction.guild.members.ban(targetUser.id, { reason });

            const banEmbed = new EmbedBuilder()
                .setColor('#C0392B')
                .setTitle('🔨 Miembro Baneado')
                .setDescription(`**${targetUser.tag}** ha sido expulsado permanentemente del servidor.`)
                .addFields(
                    { name: '📄 Razón', value: reason, inline: true },
                    { name: '👮 Moderador', value: interaction.user.tag, inline: true }
                )
                .setFooter({ text: 'BS STUDIO • Administración' })
                .setTimestamp();

            return interaction.reply({ embeds: [banEmbed] });
        } catch (error) {
            console.error('Error en /ban:', error);
            return interaction.reply({ content: '❌ Hubo un error al intentar banear al usuario.', ephemeral: true });
        }
    }
};
