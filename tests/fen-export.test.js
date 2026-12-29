const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function createBoard(fen) {
    const context = vm.createContext({
        document: {}, console,
        $() { return { ajaxComplete() {} }; }
    });
    for (const file of ['defs.js', 'board.js', 'main.js']) {
        vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js', file), 'utf8'), context);
    }
    context.InitFilesRanksBrd();
    context.InitSq120To64();
    context.InitHashKeys();
    context.PrSq = sq => context.FileChar[context.FilesBrd[sq]] + context.RankChar[context.RanksBrd[sq]];
    context.ParseFen(fen || context.START_FEN);
    return context;
}

test('starting position exports six correctly ordered FEN fields', () => {
    const board = createBoard();
    assert.equal(board.BoardToFen(), board.START_FEN);
});

test('FEN preserves loaded counters, castling rights and en passant square', () => {
    for (const fen of [
        '4k3/8/8/8/8/8/8/4K3 w - - 17 42',
        'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 1'
    ]) {
        const board = createBoard(fen);
        assert.equal(board.BoardToFen(), fen);
    }
});

test('full move number advances after black moves and rewinds with history', () => {
    const board = createBoard('4k3/8/8/8/8/8/8/4K3 b - - 17 42');
    board.brd_hisPly = 1;
    board.brd_side = board.COLOURS.WHITE;
    assert.equal(board.BoardToFen().split(' ')[5], '43');
    board.brd_hisPly = 2;
    board.brd_side = board.COLOURS.BLACK;
    assert.equal(board.BoardToFen().split(' ')[5], '43');
    board.brd_hisPly = 0;
    assert.equal(board.BoardToFen().split(' ')[5], '42');
});

test('invalid counters are rejected before changing the board', () => {
    const board = createBoard();
    for (const counters of ['-1 1', '0 0', 'no 1', '0 1.5']) {
        assert.throws(() => board.ParseFen('4k3/8/8/8/8/8/8/4K3 w - - ' + counters), /Invalid FEN move counters/);
        assert.equal(board.BoardToFen(), board.START_FEN);
    }
});
