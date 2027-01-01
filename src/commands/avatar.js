const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('avatar')
        .setDescription('Muestra la foto de perfil en alta resolución de un usuario o la tuya')
        .addUserOption(option =>
            option.setName('usuario')
                .setDescription('Usuario del cual deseas ver el avatar')
                .setRequired(false)
        ),

    async execute(interaction) {
        const targetUser = interaction.options.getUser('usuario') || interaction.user;

        const avatarPng = targetUser.displayAvatarURL({ extension: 'png', size: 1024 });
        const avatarJpg = targetUser.displayAvatarURL({ extension: 'jpg', size: 1024 });
        const avatarWebp = targetUser.displayAvatarURL({ extension: 'webp', size: 1024 });
        const avatarGif = targetUser.avatar && targetUser.avatar.startsWith('a_') 
            ? targetUser.displayAvatarURL({ extension: 'gif', size: 1024 })
            : null;

        let linksText = `[PNG](${avatarPng}) • [JPG](${avatarJpg}) • [WEBP](${avatarWebp})`;
        if (avatarGif) {
            linksText += ` • [GIF](${avatarGif})`;
        }

        const avatarEmbed = new EmbedBuilder()
            .setColor('#5865F2')
            .setTitle(`🖼️ Avatar de ${targetUser.username}`)
            .setDescription(`Descargar: ${linksText}`)
            .setImage(targetUser.displayAvatarURL({ size: 1024, forceStatic: false }))
            .setFooter({ text: 'BS STUDIO' })
            .setTimestamp();

        await interaction.reply({ embeds: [avatarEmbed] });
    }
};
