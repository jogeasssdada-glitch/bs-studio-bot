const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('userinfo')
        .setDescription('Muestra información detallada sobre un usuario del servidor')
        .addUserOption(option =>
            option.setName('usuario')
                .setDescription('Usuario del que deseas ver la información')
                .setRequired(false)
        ),

    async execute(interaction) {
        const targetUser = interaction.options.getUser('usuario') || interaction.user;
        const member = await interaction.guild.members.fetch(targetUser.id).catch(() => null);

        const roles = member 
            ? member.roles.cache
                .filter(r => r.id !== interaction.guild.id)
                .sort((a, b) => b.position - a.position)
                .map(r => r.toString())
            : [];

        const rolesString = roles.length > 0 
            ? (roles.length > 8 ? `${roles.slice(0, 8).join(', ')}... (+${roles.length - 8} más)` : roles.join(', '))
            : 'Sin roles';

        const userEmbed = new EmbedBuilder()
            .setColor(member?.displayHexColor || '#5865F2')
            .setTitle(`👤 Información de ${targetUser.username}`)
            .setThumbnail(targetUser.displayAvatarURL({ dynamic: true, size: 512 }))
            .addFields(
                { name: '🏷️ Tag de Discord', value: `${targetUser.tag}`, inline: true },
                { name: '🆔 ID', value: `\`${targetUser.id}\``, inline: true },
                { name: '🤖 ¿Es Bot?', value: targetUser.bot ? 'Sí' : 'No', inline: true },
                { name: '📅 Cuenta creada', value: `<t:${Math.floor(targetUser.createdTimestamp / 1000)}:D> (<t:${Math.floor(targetUser.createdTimestamp / 1000)}:R>)`, inline: false }
            );

        if (member) {
            userEmbed.addFields(
                { name: '📥 Se unió al servidor', value: `<t:${Math.floor(member.joinedTimestamp / 1000)}:D> (<t:${Math.floor(member.joinedTimestamp / 1000)}:R>)`, inline: false },
                { name: `🛡️ Roles (${roles.length})`, value: rolesString, inline: false },
                { name: '🌟 Rol más alto', value: `${member.roles.highest}`, inline: true }
            );
        }

        userEmbed.setFooter({ text: 'BS STUDIO' }).setTimestamp();

        return interaction.reply({ embeds: [userEmbed] });
    }
};
