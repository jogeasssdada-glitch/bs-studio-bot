const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });
require('dotenv').config();

const {
    Client,
    GatewayIntentBits,
    Collection,
    ActivityType,
    REST,
    Routes,
    EmbedBuilder
} = require('discord.js');
const voice = require('@discordjs/voice');
const { DisTube } = require('distube');
const { YouTubePlugin } = require('@distube/youtube');
const { SoundCloudPlugin } = require('@distube/soundcloud');
const { YtDlpPlugin } = require('@distube/yt-dlp');
const ffmpegStatic = require('ffmpeg-static');
const http = require('http');

let hasConnectedOnce = false;
let disconnectedSince = 0;

// 1. Hook para joinVoiceChannel: selfDeaf: false y selfMute: false
const originalJoinVoiceChannel = voice.joinVoiceChannel;
voice.joinVoiceChannel = function (options) {
    return originalJoinVoiceChannel({
        ...options,
        selfDeaf: false,
        selfMute: false
    });
};

// 2. Inicialización del Cliente de Discord con intents y reconexión automática
const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildVoiceStates,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent
    ]
});

// Servidor HTTP 0.0.0.0 para Railway / Cloud Health Checks (24/7)
const PORT = Number(process.env.PORT) || 8000;
const httpServer = http.createServer((req, res) => {
    if (req.url === '/health' || req.url === '/healthz') {
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
        res.end(JSON.stringify({
            ok: true,
            bot: client.user?.tag || 'connecting',
            ready: client.isReady(),
            wsStatus: client.ws?.status ?? -1,
            ping: client.ws?.ping ?? -1,
            guilds: client.guilds?.cache?.size ?? 0,
            uptimeSec: Math.floor(process.uptime())
        }));
        return;
    }
    res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('🚀 BS STUDIO BOT ONLINE 24/7');
});

httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`🌐 Servidor de salud HTTP 24/7 escuchando en 0.0.0.0:${PORT}`);
});

// Función para forzar a Discord Gateway que el bot esté 100% desmuteado y sin ensordecer
function asegurarDesmuteado(guild, channelId) {
    if (!guild || !channelId) return;
    try {
        guild.shard?.send({
            op: 4,
            d: {
                guild_id: guild.id,
                channel_id: channelId,
                self_mute: false,
                self_deaf: false
            }
        });
    } catch (e) {}
}

// 3. Colección de comandos Slash
client.commands = new Collection();
const commands = [];
const commandsPath = path.join(__dirname, 'commands');
const commandFiles = fs.readdirSync(commandsPath).filter(file => file.endsWith('.js'));

for (const file of commandFiles) {
    const filePath = path.join(commandsPath, file);
    const command = require(filePath);
    if ('data' in command && 'execute' in command) {
        client.commands.set(command.data.name, command);
        commands.push(command.data.toJSON());
        console.log(`[COMANDO] Cargado: /${command.data.name}`);
    }
}

// 4. Inicialización del Reproductor de Música (DisTube)
// Preferir ffmpeg nativo de Linux (/usr/bin/ffmpeg) en contenedores cloud para máxima estabilidad
const resolvedFfmpegPath = fs.existsSync('/usr/bin/ffmpeg') ? '/usr/bin/ffmpeg' : ffmpegStatic;
const distube = new DisTube(client, {
    ffmpeg: {
        path: resolvedFfmpegPath,
    },
    plugins: [
        new YouTubePlugin(),
        new SoundCloudPlugin(),
        new YtDlpPlugin({ update: false })
    ],
    emitNewSongOnly: true,
    emitAddSongWhenCreatingQueue: false,
    emitAddListWhenCreatingQueue: false
});

distube.on('initQueue', (queue) => {
    asegurarDesmuteado(queue.textChannel?.guild, queue.voice?.channelId);
});

distube.on('playSong', (queue, song) => {
    asegurarDesmuteado(queue.textChannel?.guild, queue.voice?.channelId);
    console.log(`[AUDIO ACTIVO] Reproduciendo canción completa: "${song.name}" (${song.formattedDuration})`);

    const embed = new EmbedBuilder()
        .setColor('#00FF7F')
        .setTitle('🎶 Reproduciendo Ahora')
        .setDescription(`**[${song.name}](${song.url})**`)
        .addFields(
            { name: '⏱️ Duración Completa', value: `${song.formattedDuration}`, inline: true },
            { name: '👤 Pedido por', value: `${song.user}`, inline: true }
        )
        .setThumbnail(song.thumbnail)
        .setFooter({ text: 'BS STUDIO • Audio Completo (Sin cortes)' })
        .setTimestamp();

    queue.textChannel?.send({ embeds: [embed] }).catch(console.error);
});

distube.on('addSong', (queue, song) => {
    console.log(`[AUDIO COLA] Añadido: "${song.name}" (${song.formattedDuration})`);
    const embed = new EmbedBuilder()
        .setColor('#1E90FF')
        .setTitle('➕ Canción en Cola')
        .setDescription(`**[${song.name}](${song.url})**`)
        .addFields(
            { name: '⏱️ Duración', value: `${song.formattedDuration}`, inline: true },
            { name: '📍 Posición en cola', value: `#${queue.songs.length}`, inline: true }
        )
        .setThumbnail(song.thumbnail)
        .setFooter({ text: 'BS STUDIO • Música' });

    queue.textChannel?.send({ embeds: [embed] }).catch(console.error);
});

distube.on('finish', (queue) => {
    console.log('[AUDIO] Fin de la canción. El bot permanece en el canal de voz.');
    const embed = new EmbedBuilder()
        .setColor('#A0A0A0')
        .setDescription('🎵 La canción ha terminado de reproducirse por completo. **BS STUDIO** permanecerá en el canal de voz hasta que lo desconectes manualmente.')
        .setFooter({ text: 'BS STUDIO • En línea permanente' });

    queue.textChannel?.send({ embeds: [embed] }).catch(console.error);
});

distube.on('disconnect', (queue) => {
    console.log(`[BS STUDIO] Desconectado manualmente del servidor: ${queue.id}`);
});

distube.on('error', (channel, error) => {
    console.error('[DISTUBE ERROR]:', error);
    if (channel && typeof channel.send === 'function') {
        const embed = new EmbedBuilder()
            .setColor('#FF4B4B')
            .setTitle('⚠️ Error de Reproducción')
            .setDescription(`Hubo un error al procesar el audio:\n\`${error.message || 'Error desconocido'}\``)
            .setFooter({ text: 'BS STUDIO • Música' });

        channel.send({ embeds: [embed] }).catch(console.error);
    }
});

// 5. Auto-registro de comandos Slash al iniciar
async function deployCommands() {
    const token = (process.env.DISCORD_TOKEN || '').trim();
    const clientId = (process.env.CLIENT_ID || client.user?.id || '').trim();
    const guildId = (process.env.GUILD_ID || '').trim();

    if (!token || !clientId) return;

    try {
        const rest = new REST().setToken(token);
        if (guildId) {
            await rest.put(Routes.applicationGuildCommands(clientId, guildId), { body: commands });
            console.log(`✅ Comandos registrados en servidor: ${guildId}`);
        } else {
            await rest.put(Routes.applicationCommands(clientId), { body: commands });
            console.log('✅ Comandos registrados globalmente en Discord.');
        }
    } catch (err) {
        console.error('⚠️ Error al auto-registrar comandos:', err.message);
    }
}

function applyPresence() {
    if (!client.user) return;
    try {
        client.user.setPresence({
            activities: [{
                name: '/play | BS STUDIO 24/7',
                type: ActivityType.Listening
            }],
            status: 'online'
        });
    } catch (e) {}
}

// 6. Eventos Ready y Resiliencia de Gateway 24/7
client.once('clientReady', async () => {
    hasConnectedOnce = true;
    disconnectedSince = 0;
    console.log('==================================================');
    console.log('🚀 [BS STUDIO] ¡Bot ONLINE profesionalmente 24/7!');
    console.log(`👤 Conectado como: ${client.user.tag}`);
    console.log(`🆔 Bot ID: ${client.user.id}`);
    console.log(`🌐 Servidores conectados: ${client.guilds.cache.size}`);
    console.log(`🎬 FFmpeg activo: ${resolvedFfmpegPath}`);
    console.log('==================================================');

    applyPresence();
    await deployCommands();
});

client.on('shardResume', () => {
    disconnectedSince = 0;
    applyPresence();
    console.log('🔄 [GATEWAY] Conexión con Discord reanudada.');
});

client.on('shardReconnecting', () => {
    console.warn('⏳ [GATEWAY] Reconectando con Discord...');
});

client.on('shardDisconnect', (event, id) => {
    if (!disconnectedSince) disconnectedSince = Date.now();
    console.warn(`⚠️ [GATEWAY] Shard ${id} desconectado (código ${event?.code || 'N/A'}).`);
});

client.on('shardError', (error) => {
    console.error('⚠️ [GATEWAY SHARD ERROR]:', error.message || error);
});

client.on('error', (error) => {
    console.error('⚠️ [DISCORD CLIENT ERROR]:', error.message || error);
});

// Watchdog de auto-curación 24/7: refresca presencia y fuerza reinicio limpio si el Gateway queda colgado > 3 min
const watchdogTimer = setInterval(() => {
    if (client.isReady()) {
        disconnectedSince = 0;
        applyPresence();
        return;
    }
    if (hasConnectedOnce) {
        if (!disconnectedSince) disconnectedSince = Date.now();
        const downMs = Date.now() - disconnectedSince;
        if (downMs > 180000) {
            console.error('❌ [WATCHDOG] Gateway desconectado por más de 3 minutos. Forzando reinicio limpio del contenedor...');
            process.exit(1);
        }
    }
}, 60000);
watchdogTimer.unref();

// 7. Manejo de Interacciones (Comandos Slash)
client.on('interactionCreate', async (interaction) => {
    if (!interaction.isChatInputCommand()) return;

    const command = client.commands.get(interaction.commandName);
    if (!command) {
        console.warn(`Comando no encontrado: ${interaction.commandName}`);
        return;
    }

    try {
        await command.execute(interaction, distube);
    } catch (error) {
        console.error(`Error al ejecutar el comando /${interaction.commandName}:`, error);
        const errorEmbed = new EmbedBuilder()
            .setColor('#FF4B4B')
            .setTitle('❌ Error Inesperado')
            .setDescription('Ocurrió un error al ejecutar este comando.')
            .setFooter({ text: 'BS STUDIO' });

        if (interaction.deferred || interaction.replied) {
            await interaction.followUp({ embeds: [errorEmbed], ephemeral: true }).catch(console.error);
        } else {
            await interaction.reply({ embeds: [errorEmbed], ephemeral: true }).catch(console.error);
        }
    }
});

// 8. Manejo de Errores Globales y Apagado Limpio (SIGTERM en Railway)
process.on('unhandledRejection', (reason) => {
    console.error('⚠️ [BS STUDIO] Rechazo no manejado:', reason);
});

process.on('uncaughtException', (error) => {
    console.error('💥 [BS STUDIO] Excepción no capturada:', error);
});

function gracefulShutdown(signal) {
    console.log(`🛑 [${signal}] Cerrando conexión limpia para actualización sin fantasmas...`);
    try { client.destroy(); } catch (e) {}
    httpServer.close(() => process.exit(0));
    setTimeout(() => process.exit(0), 3000).unref();
}
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

// 9. Iniciar sesión
const token = (process.env.DISCORD_TOKEN || '').trim();
if (!token) {
    console.error('❌ ERROR CRÍTICO: Falta la variable de entorno DISCORD_TOKEN.');
    process.exit(1);
}
client.login(token).catch(err => {
    console.error('❌ Error fatal al iniciar sesión en Discord:', err.message);
    process.exit(1);
});
