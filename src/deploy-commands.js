require('dotenv').config();
const { REST, Routes } = require('discord.js');
const fs = require('fs');
const path = require('path');

const commands = [];
const commandsPath = path.join(__dirname, 'commands');
const commandFiles = fs.readdirSync(commandsPath).filter(file => file.endsWith('.js'));

for (const file of commandFiles) {
    const filePath = path.join(commandsPath, file);
    const command = require(filePath);
    if ('data' in command && 'execute' in command) {
        commands.push(command.data.toJSON());
    } else {
        console.warn(`[AVISO] El comando en ${filePath} no tiene las propiedades "data" o "execute" requeridas.`);
    }
}

const token = process.env.DISCORD_TOKEN;
const clientId = process.env.CLIENT_ID;
const guildId = process.env.GUILD_ID;

if (!token || !clientId) {
    console.error('ERROR: Debes definir DISCORD_TOKEN y CLIENT_ID en el archivo .env');
    process.exit(1);
}

const rest = new REST().setToken(token);

(async () => {
    try {
        console.log(`Iniciando registro de ${commands.length} comandos de barra (/) para BS STUDIO...`);

        if (guildId) {
            // Registro instantáneo en el servidor específico (recomendado para desarrollo/pruebas)
            const data = await rest.put(
                Routes.applicationGuildCommands(clientId, guildId),
                { body: commands }
            );
            console.log(`✅ ¡Éxito! Se registraron ${data.length} comandos instantáneos en el servidor (${guildId}).`);
        } else {
            // Registro global (aparecen en todos los servidores donde esté el bot)
            const data = await rest.put(
                Routes.applicationCommands(clientId),
                { body: commands }
            );
            console.log(`✅ ¡Éxito! Se registraron ${data.length} comandos de forma GLOBAL.`);
        }
    } catch (error) {
        console.error('Error al registrar comandos en Discord:', error);
    }
})();
