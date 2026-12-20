const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, ComponentType } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('tictactoe')
        .setDescription('Play Tic Tac Toe with another user')
        .addUserOption(option => 
            option.setName('opponent')
                .setDescription('The user you want to play against')
                .setRequired(true)),
    async execute(interaction) {
        const opponent = interaction.options.getUser('opponent');
        if (opponent.bot) return interaction.reply({ content: 'You cannot play against a bot!', ephemeral: true });
        if (opponent.id === interaction.user.id) return interaction.reply({ content: 'You cannot play against yourself!', ephemeral: true });

        await interaction.deferReply();

        let board = Array(9).fill(null);
        let turn = interaction.user.id;
        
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

        const message = await interaction.editReply({
            content: `<@${opponent.id}>`,
            embeds: [embed],
            components: [getRow(0), getRow(3), getRow(6)]
        });

        const collector = message.createMessageComponentCollector({ componentType: ComponentType.Button, time: 60000 });

        collector.on('collect', async i => {
            if (i.user.id !== turn) {
                return i.reply({ content: 'It is not your turn!', ephemeral: true });
            }

            const index = parseInt(i.customId.split('_')[1]);
            const isPlayer1 = turn === interaction.user.id;
            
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
                turn = isPlayer1 ? opponent.id : interaction.user.id;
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
                interaction.editReply({ embeds: [embed], components: [] }).catch(() => {});
            }
        });
    }
};
