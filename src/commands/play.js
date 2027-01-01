const { SlashCommandBuilder, EmbedBuilder, PermissionsBitField } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('play')
        .setDescription('Reproduce una canción o búsqueda en tu canal de voz')
        .addStringOption(option =>
            option.setName('cancion')
                .setDescription('Nombre de la canción, artista o enlace (YouTube, SoundCloud, Spotify, etc.)')
                .setRequired(true)
        ),

    async execute(interaction, distube) {
        const query = interaction.options.getString('cancion');
        const voiceChannel = interaction.member.voice.channel;

        if (!voiceChannel) {
            const noVoiceEmbed = new EmbedBuilder()
                .setColor('#FF4B4B')
                .setTitle('🔊 Canal de voz requerido')
                .setDescription('¡Debes conectarte a un canal de voz antes de usar este comando!')
                .setFooter({ text: 'BS STUDIO Music' });
            return interaction.reply({ embeds: [noVoiceEmbed], ephemeral: true });
        }

        const permissions = voiceChannel.permissionsFor(interaction.client.user);
        if (!permissions.has(PermissionsBitField.Flags.Connect) || !permissions.has(PermissionsBitField.Flags.Speak)) {
            const noPermEmbed = new EmbedBuilder()
                .setColor('#FF4B4B')
                .setTitle('❌ Permisos insuficientes')
                .setDescription('El bot necesita permisos para **Conectarse** y **Hablar** en este canal de voz.')
                .setFooter({ text: 'BS STUDIO Music' });
            return interaction.reply({ embeds: [noPermEmbed], ephemeral: true });
        }

        await interaction.deferReply();

        try {
            const searchingEmbed = new EmbedBuilder()
                .setColor('#FFA500')
                .setDescription(`🔍 Conectando y buscando: **${query}**...`)
                .setFooter({ text: 'BS STUDIO Music' });

            await interaction.editReply({ embeds: [searchingEmbed] });

            await distube.play(voiceChannel, query, {
                member: interaction.member,
                textChannel: interaction.channel,
                interaction
            });

            // Enviar paquete Gateway Opcode 4 para garantizar que el icono de auriculares tachados / mute desaparezca
            try {
                interaction.guild.shard.send({
                    op: 4,
                    d: {
                        guild_id: interaction.guild.id,
                        channel_id: voiceChannel.id,
                        self_mute: false,
                        self_deaf: false
                    }
                });
            } catch (e) {}

        } catch (error) {
            console.error('Error al reproducir audio con /play:', error);
            const errorEmbed = new EmbedBuilder()
                .setColor('#FF4B4B')
                .setTitle('❌ Error de reproducción')
                .setDescription(`No se pudo procesar la canción.\n\`${error.message || 'Error desconocido'}\``)
                .setFooter({ text: 'BS STUDIO Music' });

            if (interaction.deferred || interaction.replied) {
                await interaction.editReply({ embeds: [errorEmbed] });
            } else {
                await interaction.reply({ embeds: [errorEmbed], ephemeral: true });
            }
        }
    }
};
