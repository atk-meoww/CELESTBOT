const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('minesweeper')
        .setDescription('Generate a Minesweeper board'),
    async execute(interaction) {
        await interaction.deferReply();
        const size = 9;
        const minesCount = 10;
        
        let board = Array(size).fill().map(() => Array(size).fill(0));
        let minesPlaced = 0;
        
        while (minesPlaced < minesCount) {
            let x = Math.floor(Math.random() * size);
            let y = Math.floor(Math.random() * size);
            if (board[x][y] !== 'M') {
                board[x][y] = 'M';
                minesPlaced++;
            }
        }
        
        for (let i = 0; i < size; i++) {
            for (let j = 0; j < size; j++) {
                if (board[i][j] === 'M') continue;
                let count = 0;
                for (let dx = -1; dx <= 1; dx++) {
                    for (let dy = -1; dy <= 1; dy++) {
                        let nx = i + dx, ny = j + dy;
                        if (nx >= 0 && nx < size && ny >= 0 && ny < size && board[nx][ny] === 'M') {
                            count++;
                        }
                    }
                }
                board[i][j] = count;
            }
        }
        
        const numberMap = ['0️⃣', '1️⃣', '2️⃣', '3️⃣', '4️⃣', '5️⃣', '6️⃣', '7️⃣', '8️⃣'];
        let result = '';
        
        for (let i = 0; i < size; i++) {
            for (let j = 0; j < size; j++) {
                let cell = board[i][j];
                let emoji = cell === 'M' ? '💣' : numberMap[cell];
                result += `||${emoji}||`;
            }
            result += '\n';
        }

        const embed = new EmbedBuilder()
            .setTitle('Minesweeper (Dò mìn)')
            .setDescription(result)
            .setColor('Random')
            .setFooter({ text: 'Click on the spoilers to play!' });
            
        await interaction.editReply({ embeds: [embed] });
    }
};
