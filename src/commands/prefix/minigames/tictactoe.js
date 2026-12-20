const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, ComponentType } = require('discord.js');

module.exports = {
    name: 'tictactoe',
    description: 'Play Tic Tac Toe with another user',
    category: 'Minigames',
    async run(client, message, args) {
        const opponent = message.mentions.users.first();
        if (!opponent) return message.reply('Please mention a user to play against!');
        if (opponent.bot) return message.reply('You cannot play against a bot!');
        if (opponent.id === message.author.id) return message.reply('You cannot play against yourself!');

        let board = Array(9).fill(null);
        let turn = message.author.id;
        
        const getRow = (start) => {
            const row = new ActionRowBuilder();
            for (let i = start; i < start + 3; i++) {
                row.addComponents(
                    new ButtonBuilder()
                        .setCustomId(`ttt_${i}`)
                        .setLabel(board[i] || ' ')
                        .setStyle(board[i] === 'X' ? ButtonStyle.Danger : board[i] === 'O' ? ButtonStyle.Primary : ButtonStyle.Secondary)
                        .setDisabled(board[i] !== null)
                );
            }
            return row;
        };

        const checkWin = () => {
            const lines = [
                [0, 1, 2], [3, 4, 5], [6, 7, 8],
                [0, 3, 6], [1, 4, 7], [2, 5, 8],
                [0, 4, 8], [2, 4, 6]
            ];
            for (let i = 0; i < lines.length; i++) {
                const [a, b, c] = lines[i];
                if (board[a] && board[a] === board[b] && board[a] === board[c]) {
                    return board[a];
                }
            }
            return null;
        };

        const embed = new EmbedBuilder()
            .setTitle('Tic Tac Toe')
            .setDescription(`It is <@${turn}>'s turn! (X)`)
            .setColor('Random');

        const msg = await message.reply({
            content: `<@${opponent.id}>`,
            embeds: [embed],
            components: [getRow(0), getRow(3), getRow(6)]
        });

        const collector = msg.createMessageComponentCollector({ componentType: ComponentType.Button, time: 60000 });

        collector.on('collect', async i => {
            if (i.user.id !== turn) {
                return i.reply({ content: 'It is not your turn!', ephemeral: true });
            }

            const index = parseInt(i.customId.split('_')[1]);
            const isPlayer1 = turn === message.author.id;
            
            board[index] = isPlayer1 ? 'X' : 'O';
            
            const winner = checkWin();
            const isDraw = !board.includes(null);

            if (winner || isDraw) {
                embed.setDescription(winner ? `<@${turn}> won the game!` : 'It is a draw!');
                await i.update({
                    embeds: [embed],
                    components: [getRow(0), getRow(3), getRow(6)].map(row => {
                        row.components.forEach(btn => btn.setDisabled(true));
                        return row;
                    })
                });
                collector.stop();
            } else {
                turn = isPlayer1 ? opponent.id : message.author.id;
                embed.setDescription(`It is <@${turn}>'s turn! (${!isPlayer1 ? 'X' : 'O'})`);
                await i.update({
                    embeds: [embed],
                    components: [getRow(0), getRow(3), getRow(6)]
                });
            }
        });

        collector.on('end', (collected, reason) => {
            if (reason === 'time') {
                embed.setDescription('Game timed out!');
                msg.edit({ embeds: [embed], components: [] }).catch(() => {});
            }
        });
    }
};
