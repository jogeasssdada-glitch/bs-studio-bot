const { SlashCommandBuilder, EmbedBuilder, ChannelType } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('serverinfo')
        .setDescription('Muestra estadísticas y detalles de este servidor de Discord'),

    async execute(interaction) {
        const guild = interaction.guild;
        const owner = await guild.fetchOwner();

        const totalMembers = guild.memberCount;
        const rolesCount = guild.roles.cache.size - 1; // Excluye @everyone
        const channels = guild.channels.cache;
        const textChannels = channels.filter(c => c.type === ChannelType.GuildText).size;
        const voiceChannels = channels.filter(c => c.type === ChannelType.GuildVoice).size;
        const categories = channels.filter(c => c.type === ChannelType.GuildCategory).size;

        const serverEmbed = new EmbedBuilder()
            .setColor('#5865F2')
            .setTitle(`📊 Información de ${guild.name}`)
            .setThumbnail(guild.iconURL({ dynamic: true, size: 1024 }))
            .addFields(
                { name: '👑 Dueño/a', value: `${owner.user.tag} (\`${owner.id}\`)`, inline: true },
                { name: '🆔 ID del Servidor', value: `\`${guild.id}\``, inline: true },
                { name: '📅 Creado el', value: `<t:${Math.floor(guild.createdTimestamp / 1000)}:D> (<t:${Math.floor(guild.createdTimestamp / 1000)}:R>)`, inline: false },
                { name: '👥 Miembros', value: `**${totalMembers}** usuarios`, inline: true },
                { name: '🏷️ Roles', value: `**${rolesCount}** roles`, inline: true },
                { name: '💬 Canales', value: `💬 Texto: **${textChannels}**\n🔊 Voz: **${voiceChannels}**\n📁 Categorías: **${categories}**`, inline: true },
                { name: '🚀 Nivel de Boost', value: `Nivel **${guild.premiumTier}** (${guild.premiumSubscriptionCount || 0} boosts)`, inline: true }
            )
            .setFooter({ text: 'BS STUDIO' })
            .setTimestamp();

        if (guild.bannerURL()) {
            serverEmbed.setImage(guild.bannerURL({ size: 1024 }));
        }

        return interaction.reply({ embeds: [serverEmbed] });
    }
};
