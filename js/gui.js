var UserMove = {};
UserMove.from = SQUARES.NO_SQ;
UserMove.to = SQUARES.NO_SQ;
var LastMoveTrail = null;
var MoveRecords = [];
var CurrentGameFen = START_FEN;
var CurrentGameResult = "*";
var PgnLoading = false;
var RecentGames = [];
var RecentGamesReady = false;
var RecentGameId = null;
var ResultDialogShown = false;
var PromotionPending = null;
var ClockInterval = null;
var ClockRunning = BOOL.FALSE;
var ClockTimes = { 0: 180000, 1: 180000 };
var ClockSide = COLOURS.BOTH;
var ClockLastTick = 0;
var SearchTimer = null;
var GameMode = "human-engine";
var Premove = null;
var HintMove = NOMOVE;
var HintTimer = null;
var HintThinking = false;
var HintLimit = 3;
var HintsRemaining = HintLimit;
var BoardThemes = ["forest", "walnut", "ocean", "slate"];
var PieceSets = ["original", "modern", "classic", "geometric"];
var PieceSet = "original";
var ModernPieceShapes = {
	P: '<circle cx="24" cy="12" r="5"/><path d="M18 18 Q24 21 30 18 L28 25 Q29 30 33 33 L15 33 Q19 30 20 25 Z"/>',
	R: '<path d="M12 9 V17 L16 20 L17 30 L14 33 H34 L31 30 L32 20 L36 17 V9 H31 V13 H27 V9 H21 V13 H17 V9 Z"/>',
	N: '<path d="M14 33 L17 28 Q15 24 16 19 L12 21 L10 17 L17 10 L18 6 L22 9 Q34 8 34 22 L31 29 L34 33 Z"/><circle cx="22" cy="14" r="1.2" fill="STROKE" stroke="none"/>',
	B: '<circle cx="24" cy="8" r="2.5"/><path d="M24 11 Q34 18 29 24 L28 28 L33 33 H15 L20 28 L19 24 Q14 18 24 11 Z"/><path d="M22 20 L27 15" fill="none"/>',
	Q: '<circle cx="10" cy="12" r="2.5"/><circle cx="19" cy="8" r="2.5"/><circle cx="29" cy="8" r="2.5"/><circle cx="38" cy="12" r="2.5"/><path d="M11 15 L16 30 H32 L37 15 L29 23 L24 11 L19 23 Z M15 33 H33"/>',
	K: '<path d="M24 5 V14 M20 9 H28" fill="none"/><path d="M24 14 Q32 8 34 17 Q35 22 30 28 L33 33 H15 L18 28 Q13 22 14 17 Q16 8 24 14 Z"/>'
};
var ClassicPieceShapes = {
	P: '<circle cx="24" cy="12" r="4.5"/><path d="M20 17 H28 L29 19 L27 21 Q28 27 32 30 H16 Q20 27 21 21 L19 19 Z"/>',
	R: '<path d="M13 8 H18 V12 H21 V8 H27 V12 H30 V8 H35 V16 L31 19 L30 27 L33 30 H15 L18 27 L17 19 L13 16 Z"/><path d="M17 18 H31" fill="none"/>',
	N: '<path d="M14 30 Q18 26 18 21 L13 23 L10 19 L15 13 L19 12 L20 7 L24 10 Q33 10 34 19 Q35 24 31 30 Z"/><circle cx="22" cy="15" r="1" fill="STROKE" stroke="none"/><path d="M17 25 Q22 27 28 26" fill="none"/>',
	B: '<circle cx="24" cy="8" r="2"/><path d="M24 10 Q32 15 31 20 Q31 23 28 24 L28 27 L32 30 H16 L20 27 L20 24 Q17 23 17 20 Q16 15 24 10 Z"/><path d="M21 19 L27 14 M20 25 H28" fill="none"/>',
	Q: '<circle cx="12" cy="13" r="2"/><circle cx="19" cy="9" r="2"/><circle cx="29" cy="9" r="2"/><circle cx="36" cy="13" r="2"/><path d="M12 15 L16 27 H32 L36 15 L29 21 L24 12 L19 21 Z M16 30 H32"/><path d="M16 27 H32" fill="none"/>',
	K: '<path d="M24 5 V13 M20 9 H28" fill="none"/><path d="M24 13 Q29 10 32 14 Q35 18 31 24 L29 27 L32 30 H16 L19 27 L17 24 Q13 18 16 14 Q19 10 24 13 Z"/><path d="M19 26 H29" fill="none"/>'
};
var GeometricPieceShapes = {
	P: '<path d="M24 7 L30 13 L24 19 L18 13 Z M21 20 H27 L31 31 H17 Z"/>',
	R: '<path d="M13 8 H19 V13 H22 V8 H26 V13 H29 V8 H35 V18 L31 21 V31 H17 V21 L13 18 Z"/><path d="M18 22 H30" fill="none"/>',
	N: '<path d="M14 31 L18 23 L12 23 L10 19 L18 10 L20 6 L25 10 L32 13 L35 22 L32 31 Z"/><path d="M21 15 H23 M22 26 H31" fill="none"/>',
	B: '<path d="M24 6 L32 18 L28 24 L30 31 H18 L20 24 L16 18 Z"/><path d="M20 19 L27 12 M20 25 H28" fill="none"/>',
	Q: '<path d="M10 12 L18 20 L24 8 L30 20 L38 12 L33 31 H15 Z"/><circle cx="10" cy="10" r="1.5"/><circle cx="24" cy="6" r="1.5"/><circle cx="38" cy="10" r="1.5"/>',
	K: '<path d="M24 4 V13 M20 8 H28" fill="none"/><path d="M16 14 H32 L35 20 L29 26 L31 31 H17 L19 26 L13 20 Z"/><path d="M19 23 H29" fill="none"/>'
};
var PieceArtwork = {
	modern: { shapes: ModernPieceShapes, white: "#f6ead1", black: "#26343b", whiteStroke: "#303b3c", blackStroke: "#e4d8bd", base: '<path d="M13 34 H35 L37 39 H11 Z"/>' },
	classic: { shapes: ClassicPieceShapes, white: "#f3dfb2", black: "#51331f", whiteStroke: "#543c2a", blackStroke: "#f3dfb2", base: '<path d="M12 32 H36 L37 35 H11 Z M10 36 H38 L39 40 H9 Z"/>' },
	geometric: { shapes: GeometricPieceShapes, white: "#f1f0fa", black: "#393653", whiteStroke: "#393653", blackStroke: "#efebfa", base: '<path d="M12 34 H36 L39 40 H9 Z"/>' }
};

var MirrorFiles = [ FILES.FILE_H, FILES.FILE_G, FILES.FILE_F, FILES.FILE_E, FILES.FILE_D, FILES.FILE_C, FILES.FILE_B, FILES.FILE_A ];
var MirrorRanks = [ RANKS.RANK_8, RANKS.RANK_7, RANKS.RANK_6, RANKS.RANK_5, RANKS.RANK_4, RANKS.RANK_3, RANKS.RANK_2, RANKS.RANK_1 ];

function FormatClock(milliseconds) {
	milliseconds = Math.max(0, milliseconds);
	var totalSeconds = Math.ceil(milliseconds / 1000);
	var minutes = Math.floor(totalSeconds / 60);
	var seconds = totalSeconds % 60;
	return (minutes < 10 ? "0" : "") + minutes + ":" + (seconds < 10 ? "0" : "") + seconds;
}

function UpdateClockDisplay() {
	var enabled = $("#ClockPreset").val() != "off";
	$("#WhiteClock").text(enabled ? FormatClock(ClockTimes[COLOURS.WHITE]) : "—");
	$("#BlackClock").text(enabled ? FormatClock(ClockTimes[COLOURS.BLACK]) : "—");
	$("#WhiteClockBox, #BlackClockBox").prop("hidden", !enabled);
	$("#WhiteClockBox").toggleClass("active", ClockRunning && ClockSide == COLOURS.WHITE);
	$("#BlackClockBox").toggleClass("active", ClockRunning && ClockSide == COLOURS.BLACK);
}

function ConfigureClock(preset) {
	var settings = {
		off: 0,
		blitz: 180000,
		rapid: 600000,
		classical: 1800000
	};
	if(!Object.prototype.hasOwnProperty.call(settings, preset)) {
		console.error("Unknown clock preset:", preset);
		return;
	}
	ClockTimes[COLOURS.WHITE] = settings[preset];
	ClockTimes[COLOURS.BLACK] = settings[preset];
	ClockRunning = BOOL.FALSE;
	ClockSide = COLOURS.BOTH;
	clearInterval(ClockInterval);
	ClockInterval = null;
	localStorage.setItem("chaturanga-clock-choice-v2", preset);
	UpdateClockDisplay();
}

function UpdateClock() {
	if(ClockRunning != BOOL.TRUE) return BOOL.TRUE;
	var now = $.now();
	ClockTimes[ClockSide] = Math.max(0, ClockTimes[ClockSide] - (now - ClockLastTick));
	ClockLastTick = now;
	if(ClockTimes[ClockSide] == 0) {
		var loser = ClockSide;
		ClockRunning = BOOL.FALSE;
		clearInterval(ClockInterval);
		ClockInterval = null;
		clearTimeout(SearchTimer);
		SearchTimer = null;
		ClearHint();
		srch_thinking = BOOL.FALSE;
		$("body").removeClass("engine-thinking");
		$("#Board").attr("aria-busy", "false");
		GameController.GameOver = BOOL.TRUE;
		CurrentGameResult = loser == COLOURS.WHITE ? "0-1" : "1-0";
		$("#GameStatus").text("GAME OVER {timeout - " + (loser == COLOURS.WHITE ? "Black" : "White") + " wins}");
		UpdateClockDisplay();
		UpdateTurnDisplay();
		UpdateHintButton();
		if(RecentGamesReady) SaveRecentGame(false);
		ShowGameResult("Time expired.");
		return BOOL.FALSE;
	}
	UpdateClockDisplay();
	return BOOL.TRUE;
}

function StartClock() {
	if($("#ClockPreset").val() == "off" || GameController.GameOver == BOOL.TRUE || ClockRunning == BOOL.TRUE) return;
	ClockRunning = BOOL.TRUE;
	ClockSide = brd_side;
	ClockLastTick = $.now();
	clearInterval(ClockInterval);
	ClockInterval = setInterval(UpdateClock, 250);
	UpdateClockDisplay();
}

function FinishClockTurn() {
	if(UpdateClock() == BOOL.FALSE) return BOOL.FALSE;
	ClockRunning = BOOL.FALSE;
	clearInterval(ClockInterval);
	ClockInterval = null;
	UpdateClockDisplay();
	return BOOL.TRUE;
}

function UpdateTurnDisplay() {
	var whiteName = GameMode == "local" ? "Player 1" : GameMode == "engine-engine" ? "Engine" : GameController.PlayerSide == COLOURS.WHITE ? "You" : "Chaturanga Engine";
	var blackName = GameMode == "local" ? "Player 2" : GameMode == "engine-engine" ? "Engine" : GameController.PlayerSide == COLOURS.BLACK ? "You" : "Chaturanga Engine";
	$("#WhitePlayerName").text(whiteName);
	$("#BlackPlayerName").text(blackName);
	$("#WhitePlayerState").text(!GameController.GameOver && brd_side == COLOURS.WHITE ? "White to move" : "White");
	$("#BlackPlayerState").text(!GameController.GameOver && brd_side == COLOURS.BLACK ? "Black to move" : "Black");
	$("#TurnHeading").text(GameController.GameOver ? "Game over" : (brd_side == COLOURS.WHITE ? "White" : "Black") + " to move");
}

function ApplyGameMode(mode) {
	ClearHint();
	GameMode = mode || "human-engine";
	localStorage.setItem("chaturanga-game-mode", GameMode);
	if(GameMode == "local") {
		GameController.PlayerSide = COLOURS.BOTH;
		GameController.EngineSide = COLOURS.BOTH ^ 1;
	} else if(GameMode == "engine-engine") {
		GameController.PlayerSide = COLOURS.BOTH;
		GameController.EngineSide = COLOURS.BOTH;
	} else {
		GameController.PlayerSide = $("#PlayerSideChoice").val() == "black" ? COLOURS.BLACK : COLOURS.WHITE;
		GameController.EngineSide = GameController.PlayerSide ^ 1;
	}
	$("#PlayerSideChoice").prop("disabled", GameMode != "human-engine");
	UpdateTurnDisplay();
	UpdateHintButton();
}

function ApplyDifficulty(preset) {
	var times = {
		beginner: "1",
		casual: "2",
		club: "4",
		advanced: "6",
		expert: "10"
	};
	var time = times[preset] || "1";
	$("#ThinkTimeChoice").val(time).trigger("change");
	localStorage.setItem("chaturanga-difficulty", preset);
}

function ClearPremove() {
	Premove = null;
	$(".PremoveFrom, .PremoveTo").removeClass("PremoveFrom PremoveTo");
	$("#PremovePanel").prop("hidden", true);
	$("#PremoveText").text("—");
}

function ShowPremove(from, to) {
	Premove = { from: from, to: to };
	$(".PremoveFrom, .PremoveTo").removeClass("PremoveFrom PremoveTo");
	$(".Square[data-game-square='" + DisplaySquare(from) + "']").addClass("PremoveFrom");
	$(".Square[data-game-square='" + DisplaySquare(to) + "']").addClass("PremoveTo");
	$("#PremoveText").text(PrSq(from) + " to " + PrSq(to));
	$("#PremovePanel").prop("hidden", false);
}

function ExecutePremove() {
	if(!Premove || brd_side != GameController.PlayerSide) {
		ClearPremove();
		return;
	}
	var desiredPromotion = PIECES.EMPTY;
	if(RanksBrd[Premove.to] == RANKS.RANK_8 || RanksBrd[Premove.to] == RANKS.RANK_1) {
		desiredPromotion = brd_side == COLOURS.WHITE ? PIECES.wQ : PIECES.bQ;
	}
	var move = desiredPromotion == PIECES.EMPTY
		? ParseMove(Premove.from, Premove.to)
		: ParseMoveWithPromotion(Premove.from, Premove.to, desiredPromotion);
	ClearPremove();
	if(move != NOMOVE) {
		var san = MoveToSan(move);
		if(FinishClockTurn() == BOOL.FALSE) return;
		MakeMove(move);
		MoveGUIPiece(move, san);
		CheckAndSet();
		PlayMoveSound(move);
		StartClock();
	}
}

function ContinueModeAfterMove() {
	if(GameController.GameOver == BOOL.TRUE) return;
	if(GameMode == "local") {
		GameController.PlayerSide = COLOURS.BOTH;
		return;
	}
	if(GameMode == "engine-engine") {
		GameController.PlayerSide = COLOURS.BOTH;
		PreSearch();
		return;
	}
	if(brd_side != GameController.PlayerSide) PreSearch();
}

function SetFocusMode(enabled) {
	enabled = !!enabled;
	$("body").toggleClass("focus-mode", enabled);
	$("#ShowControlsButton").attr("aria-expanded", enabled ? "false" : "true");
	$("#RightColumn").attr("aria-hidden", enabled ? "true" : "false");
}

$("#HideControlsButton").click(function() {
	$("#ShowControlsButton").focus();
	SetFocusMode(BOOL.TRUE);
	localStorage.setItem("chaturanga-focus", "true");
});

$("#ShowControlsButton").click(function() {
	var enabled = !$("body").hasClass("focus-mode");
	SetFocusMode(enabled);
	localStorage.setItem("chaturanga-focus", enabled ? "true" : "false");
});

function MIRROR120(sq) {
	var file = MirrorFiles[FilesBrd[sq]];
	var rank = MirrorRanks[RanksBrd[sq]];
	return FR2SQ(file,rank);
}

function PieceSymbol(piece) {
	var names = {
		1: "♙", 2: "♘", 3: "♗", 4: "♖", 5: "♕",
		7: "♟", 8: "♞", 9: "♝", 10: "♜", 11: "♛"
	};
	return names[piece] || "";
}

function UpdateCapturedAndMaterial() {
	var whiteMissing = 3900 - brd_material[COLOURS.WHITE];
	var blackMissing = 3900 - brd_material[COLOURS.BLACK];
	var whiteCaptured = [];
	var blackCaptured = [];
	var pieces = [
		[PIECES.bP, 8, 100], [PIECES.bN, 2, 325], [PIECES.bB, 2, 325],
		[PIECES.bR, 2, 550], [PIECES.bQ, 1, 1000]
	];
	pieces.forEach(function(entry) {
		for(var i = brd_pceNum[entry[0]]; i < entry[1]; i++) blackCaptured.push(PieceSymbol(entry[0]));
	});
	pieces = [
		[PIECES.wP, 8, 100], [PIECES.wN, 2, 325], [PIECES.wB, 2, 325],
		[PIECES.wR, 2, 550], [PIECES.wQ, 1, 1000]
	];
	pieces.forEach(function(entry) {
		for(var i = brd_pceNum[entry[0]]; i < entry[1]; i++) whiteCaptured.push(PieceSymbol(entry[0]));
	});
	$("#WhiteCaptured").text(whiteCaptured.length ? whiteCaptured.join("") : "—");
	$("#BlackCaptured").text(blackCaptured.length ? blackCaptured.join("") : "—");
	var difference = brd_material[COLOURS.WHITE] - brd_material[COLOURS.BLACK];
	$("#MaterialScore").text(difference == 0 ? "Even" : (difference > 0 ? "White +" + (difference / 100) : "Black +" + (-difference / 100)));
}

function MoveToSan(move) {
	if(move & MFLAGCA) return TOSQ(move) == SQUARES.G1 || TOSQ(move) == SQUARES.G8 ? "O-O" : "O-O-O";
	var piece = brd_pieces[FROMSQ(move)];
	var capture = CAPTURED(move) || (move & MFLAGEP);
	var san = "";
	if(PiecePawn[piece] != BOOL.TRUE) san += PceChar[piece].toUpperCase();
	else if(capture) san += String.fromCharCode("a".charCodeAt() + FilesBrd[FROMSQ(move)]);
	if(capture) san += "x";
	san += PrSq(TOSQ(move)).replace(/-/, "");
	var promoted = PROMOTED(move);
	if(promoted != PIECES.EMPTY) {
		san += "=" + PceChar[promoted].toUpperCase();
	}
	return san;
}

function BuildSan(move) {
	if(move & MFLAGCA) return TOSQ(move) == SQUARES.G1 || TOSQ(move) == SQUARES.G8 ? "O-O" : "O-O-O";
	var piece = brd_pieces[FROMSQ(move)];
	var capture = CAPTURED(move) || (move & MFLAGEP);
	var san = "";
	if(PiecePawn[piece] != BOOL.TRUE) {
		san += PceChar[piece].toUpperCase();
		if(PieceKing[piece] != BOOL.TRUE) {
			var alternatives = [];
			GenerateMoves();
			for(var i = brd_moveListStart[brd_ply]; i < brd_moveListStart[brd_ply + 1]; ++i) {
				var candidate = brd_moveList[i];
				if(candidate == move || FROMSQ(candidate) == FROMSQ(move) || TOSQ(candidate) != TOSQ(move)) continue;
				if(brd_pieces[FROMSQ(candidate)] == piece && MakeMove(candidate) == BOOL.TRUE) {
					alternatives.push(FROMSQ(candidate));
					TakeMove();
				}
			}
			var fromFile = FilesBrd[FROMSQ(move)];
			var fromRank = RanksBrd[FROMSQ(move)];
			if(alternatives.length) {
				var sameFile = false;
				var sameRank = false;
				for(var a = 0; a < alternatives.length; ++a) {
					if(FilesBrd[alternatives[a]] == fromFile) sameFile = true;
					if(RanksBrd[alternatives[a]] == fromRank) sameRank = true;
				}
				if(!sameFile) san += String.fromCharCode("a".charCodeAt() + fromFile);
				else if(!sameRank) san += String.fromCharCode("1".charCodeAt() + fromRank);
				else san += PrSq(FROMSQ(move));
			}
		}
	} else if(capture) {
		san += String.fromCharCode("a".charCodeAt() + FilesBrd[FROMSQ(move)]);
	}
	if(capture) san += "x";
	san += PrSq(TOSQ(move));
	var promoted = PROMOTED(move);
	if(promoted != PIECES.EMPTY) san += "=" + PceChar[promoted].toUpperCase();
	if(MakeMove(move) == BOOL.TRUE) {
		GenerateMoves();
		var hasReply = false;
		for(var m = brd_moveListStart[brd_ply]; m < brd_moveListStart[brd_ply + 1]; ++m) {
			if(MakeMove(brd_moveList[m]) == BOOL.TRUE) {
				hasReply = true;
				TakeMove();
				break;
			}
		}
		var inCheck = SqAttacked(brd_pList[PCEINDEX(Kings[brd_side], 0)], brd_side ^ 1);
		if(inCheck) san += hasReply ? "+" : "#";
		TakeMove();
	}
	return san;
}

function RecordMove(move, san) {
	CurrentGameResult = "*";
	ResultDialogShown = false;
	GameController.GameSaved = BOOL.FALSE;
	if(brd_hisPly <= MoveRecords.length) MoveRecords.length = brd_hisPly - 1;
	MoveRecords.push({
		move: move,
		san: san,
		from: FROMSQ(move),
		to: TOSQ(move)
	});
	UpdateMoveHistory();
	UpdateCapturedAndMaterial();
}

var OpeningBook = [
	{ moves: "e2e4", name: "King's Pawn Opening", variation: "Open Game" },
	{ moves: "e2e4 e7e5", name: "Open Game", variation: "King's Pawn" },
	{ moves: "e2e4 e7e5 g1f3 b8c6 f1b5", name: "Ruy Lopez", variation: "Main line" },
	{ moves: "e2e4 e7e5 g1f3 b8c6 f1b5 a7a6", name: "Ruy Lopez", variation: "Morphy Defense" },
	{ moves: "e2e4 e7e5 g1f3 b8c6 f1b5 g8f6", name: "Ruy Lopez", variation: "Berlin Defense" },
	{ moves: "e2e4 e7e5 g1f3 b8c6 f1c4", name: "Italian Game", variation: "Two Knights setup" },
	{ moves: "e2e4 e7e5 g1f3 b8c6 f1c4 f8c5", name: "Italian Game", variation: "Giuoco Piano" },
	{ moves: "e2e4 e7e5 g1f3 b8c6 f1c4 g8f6", name: "Italian Game", variation: "Two Knights Defense" },
	{ moves: "e2e4 c7c5", name: "Sicilian Defense", variation: "Open Sicilian" },
	{ moves: "e2e4 c7c5 g1f3 d7d6 d2d4 c5d4 f3d4 g8f6", name: "Sicilian Defense", variation: "Najdorf / Scheveningen family" },
	{ moves: "e2e4 c7c5 g1f3 d7d6 d2d4 c5d4 f3d4 g8f6 b1c3 g7g6", name: "Sicilian Defense", variation: "Dragon Defense" },
	{ moves: "e2e4 e7e6", name: "French Defense", variation: "Main line" },
	{ moves: "e2e4 e7e6 d2d4 d7d5", name: "French Defense", variation: "Advance / Exchange family" },
	{ moves: "e2e4 c7c6", name: "Caro-Kann Defense", variation: "Main line" },
	{ moves: "e2e4 c7c6 d2d4 d7d5", name: "Caro-Kann Defense", variation: "Classical setup" },
	{ moves: "e2e4 d7d5", name: "Scandinavian Defense", variation: "Main line" },
	{ moves: "d2d4", name: "Queen's Pawn Game", variation: "Closed Opening" },
	{ moves: "d2d4 d7d5", name: "Queen's Pawn Game", variation: "Closed Game" },
	{ moves: "d2d4 d7d5 c2c4", name: "Queen's Gambit", variation: "Main line" },
	{ moves: "d2d4 d7d5 c2c4 e7e6", name: "Queen's Gambit", variation: "Queen's Gambit Declined" },
	{ moves: "d2d4 d7d5 c2c4 d5c4", name: "Queen's Gambit", variation: "Queen's Gambit Accepted" },
	{ moves: "d2d4 g8f6 c2c4 g7g6", name: "King's Indian Defense", variation: "Main setup" },
	{ moves: "d2d4 g8f6 c2c4 e7e6 g2g3", name: "Catalan Opening", variation: "Main line" },
	{ moves: "d2d4 d7d5 g1f3 g8f6 c1f4", name: "London System", variation: "Main setup" },
	{ moves: "c2c4", name: "English Opening", variation: "Main line" },
	{ moves: "g1f3", name: "Réti Opening", variation: "Flank Opening" },
	{ moves: "f2f4", name: "Bird's Opening", variation: "Main line" }
];

function MoveRecordLine() {
	var line = [];
	for(var i = 0; i < brd_hisPly && i < MoveRecords.length; ++i) {
		line.push(PrSq(MoveRecords[i].from) + PrSq(MoveRecords[i].to) +
			(MoveRecords[i].move & MFLAGPROM ? PceChar[PROMOTED(MoveRecords[i].move)].toLowerCase() : ""));
	}
	return line.join(" ");
}

function UpdateOpening() {
	var line = MoveRecordLine();
	var detected = null;
	if(line) {
		for(var i = 0; i < OpeningBook.length; ++i) {
			var opening = OpeningBook[i];
			if(line.indexOf(opening.moves) === 0 && (!detected || opening.moves.length > detected.moves.length)) {
				detected = opening;
			}
		}
	}
	if(!detected) {
		$("#OpeningName").text(line ? "Uncatalogued opening" : "Starting position");
		$("#OpeningVariation").text(line ? "Custom or rare opening line" : "No opening identified");
		$("#OpeningStatus").text(line ? "CUSTOM" : "START");
		return;
	}
	$("#OpeningName").text(detected.name);
	var exact = line == detected.moves;
	$("#OpeningVariation").text(exact ? detected.variation : detected.variation + " · extended line");
	$("#OpeningStatus").text(exact ? "BOOK" : "MATCH");
}

function UpdateMoveHistory() {
	var html = "";
	var fields = CurrentGameFen.split(/\s+/);
	var offset = fields[1] == "b" ? 1 : 0;
	for(var i = 0; i < MoveRecords.length + offset; i += 2) {
		var whitePly = i - offset + 1;
		var blackPly = i - offset + 2;
		var white = MoveRecords[whitePly - 1];
		var black = MoveRecords[blackPly - 1];
		var currentWhite = brd_hisPly == whitePly ? " current" : "";
		var currentBlack = brd_hisPly == blackPly ? " current" : "";
		html += '<div class="move-row">';
		html += "<span>" + (Number(fields[5]) + i / 2) + ".</span>";
		html += '<button type="button" class="' + currentWhite + '" data-ply="' + whitePly + '"' + (white ? "" : " disabled") + '>' + (white ? white.san : "") + '</button>';
		html += '<button type="button" class="' + currentBlack + '" data-ply="' + blackPly + '"' + (black ? "" : " disabled") + '>' + (black ? black.san : "") + '</button>';
		html += "</div>";
	}
	$("#MoveHistory").html(html);
	$("#MoveCounter").text(MoveRecords.length + (MoveRecords.length == 1 ? " MOVE" : " MOVES"));
	UpdateCapturedAndMaterial();
	UpdateOpening();
	var active = $("#MoveHistory .current").last();
	if(active.length) {
		var history = $("#MoveHistory").get(0);
		var row = active.get(0);
		var rowBounds = row.getBoundingClientRect();
		var historyBounds = history.getBoundingClientRect();
		if(rowBounds.top < historyBounds.top) history.scrollTop -= historyBounds.top - rowBounds.top;
		else if(rowBounds.bottom > historyBounds.bottom) history.scrollTop += rowBounds.bottom - historyBounds.bottom;
	}
}

function InitializeRecentGames() {
	try {
		var stored = localStorage.getItem("chaturanga-recent-games-v1");
		var data = stored ? JSON.parse(stored) : { version: 1, games: [] };
		if(data.version !== 1 || !Array.isArray(data.games) || data.games.length > 20 ||
			data.games.some(function(game) {
				return !game || typeof game.id != "string" || !game.id ||
					typeof game.pgn != "string" || !game.pgn.trim() ||
					typeof game.savedAt != "string" || !Number.isFinite(Date.parse(game.savedAt)) ||
					!Number.isSafeInteger(game.plyCount) || game.plyCount < 1 ||
					["human-engine", "local", "engine-engine"].indexOf(game.mode) == -1 ||
					["*", "1-0", "0-1", "1/2-1/2"].indexOf(game.result) == -1;
			}) || new Set(data.games.map(function(game) { return game.id; })).size != data.games.length) {
			throw new Error("Invalid recent-games history");
		}
		RecentGames = data.games;
		RecentGamesReady = true;
	} catch(error) {
		console.error("Unable to read recent games", error);
		RecentGamesReady = false;
		$("#RecentGamesStatus").text("Saved history could not be read. Download PGN to keep your game.");
		$("#SaveRecentGameButton, #OpenRecentGameButton").prop("disabled", true);
		return;
	}
	RenderRecentGames();
}

function RenderRecentGames() {
	var select = document.getElementById("RecentGameChoice");
	select.textContent = "";
	RecentGames.forEach(function(game) {
		var option = document.createElement("option");
		option.value = game.id;
		option.textContent = new Date(game.savedAt).toLocaleString() + " · " +
			game.plyCount + (game.plyCount == 1 ? " move · " : " moves · ") + (game.result == "*" ? "Unfinished" : game.result);
		select.appendChild(option);
	});
	select.disabled = RecentGames.length == 0;
	$("#OpenRecentGameButton").prop("disabled", RecentGames.length == 0);
	$("#RecentGamesCount").text(RecentGames.length + " / 20");
}

function SaveRecentGame(manual) {
	if(!RecentGamesReady) {
		$("#RecentGamesStatus").text("Saved history is unavailable. Download PGN to keep your game.");
		return false;
	}
	if(!MoveRecords.length) {
		if(manual) $("#RecentGamesStatus").text("Play at least one move before saving.");
		return !manual;
	}
	var pgn = ExportPgn();
	var previous = RecentGames.find(function(game) { return game.id == RecentGameId; });
	if(previous && previous.pgn == pgn && previous.mode == GameMode) {
		GameController.GameSaved = BOOL.TRUE;
		if(manual) $("#RecentGamesStatus").text("Game is already saved.");
		return true;
	}
	var game = {
		id: RecentGameId || Date.now().toString(36) + "-" + Math.random().toString(36).slice(2),
		savedAt: new Date().toISOString(),
		pgn: pgn,
		plyCount: MoveRecords.length,
		mode: GameMode,
		result: CurrentGameResult
	};
	var next = [game].concat(RecentGames.filter(function(entry) { return entry.id != game.id; })).slice(0, 20);
	try {
		localStorage.setItem("chaturanga-recent-games-v1", JSON.stringify({ version: 1, games: next }));
	} catch(error) {
		console.error("Unable to save recent game", error);
		$("#RecentGamesStatus").text("Game could not be saved. Download PGN before starting another game.");
		return false;
	}
	RecentGames = next;
	RecentGameId = game.id;
	GameController.GameSaved = BOOL.TRUE;
	RenderRecentGames();
	$("#RecentGamesStatus").text("Game saved.");
	return true;
}

function OpenRecentGame() {
	var id = $("#RecentGameChoice").val();
	var game = RecentGames.find(function(entry) { return entry.id == id; });
	if(!game) {
		console.error("Saved game was not found:", id);
		$("#RecentGamesStatus").text("Select a saved game to open.");
		return;
	}
	if(!SaveRecentGame(false)) return;
	var updated = RecentGames.find(function(entry) { return entry.id == id; });
	if(updated) game = updated;
	$("#GameModeChoice").val("local");
	$("#ClockPreset").val("off");
	GameMode = "local";
	try {
		if(LoadPgn(game.pgn, game.id) != BOOL.TRUE) {
			$("#RecentGamesStatus").text("Saved game could not be opened. See the game status for details.");
			return;
		}
	} catch(error) {
		console.error("Unable to open saved game", error);
		$("#RecentGamesStatus").text("Saved game could not be opened. Your previous game remains saved.");
		return;
	}
	$("#RecentGamesStatus").text("Saved game opened for untimed local play.");
}

function ExportPgn() {
	var today = new Date();
	var date = today.getFullYear() + "." +
		String(today.getMonth() + 1).padStart(2, "0") + "." +
		String(today.getDate()).padStart(2, "0");
	var whiteName = GameMode == "local" ? "Player 1" : GameMode == "engine-engine" || GameController.PlayerSide == COLOURS.BLACK ? "Chaturanga Engine" : "Player";
	var blackName = GameMode == "local" ? "Player 2" : GameMode == "engine-engine" || GameController.PlayerSide != COLOURS.BLACK ? "Chaturanga Engine" : "Player";
	var headers =
		'[Event "Casual Game"]\n' +
		'[Site "Chaturanga"]\n' +
		'[Date "' + date + '"]\n' +
		'[Round "1"]\n' +
		'[White "' + whiteName + '"]\n' +
		'[Black "' + blackName + '"]\n' +
		'[Result "' + CurrentGameResult + '"]\n';
	if(CurrentGameFen != START_FEN) headers += '[SetUp "1"]\n[FEN "' + CurrentGameFen + '"]\n';
	var fields = CurrentGameFen.split(/\s+/);
	var side = fields[1];
	var number = Number(fields[5]);
	var movetext = "";
	for(var i = 0; i < MoveRecords.length; i++) {
		if(side == "w") movetext += number + ". ";
		else if(i == 0) movetext += number + "... ";
		movetext += MoveRecords[i].san + " ";
		if(side == "b") number++;
		side = side == "w" ? "b" : "w";
	}
	movetext += CurrentGameResult;
	return headers + '\n' + $.trim(movetext);
}

function ExtractPgnMovetext(pgn) {
	pgn = pgn.replace(/\[[^\]]*\][\r\n]*/g, "");
	pgn = pgn.replace(/\{[^}]*\}/g, " ").replace(/\([^)]*\)/g, " ");
	pgn = pgn.replace(/(\d+\.(\.\.)?)/g, " ");
	pgn = pgn.replace(/\s+(1-0|0-1|1\/2-1\/2|\*)\s*$/g, " ");
	return $.trim(pgn).split(/\s+/).filter(function(token) { return token.length > 0; });
}

function ParsePgnHeader(pgn, name) {
	var match = pgn.match(new RegExp('\\[' + name + '\\s+"([^"]*)"', "i"));
	return match ? match[1] : null;
}

function ParsePgnMove(token) {
	token = token.replace(/[!?]+$/g, "").replace(/[+#]+$/g, "");
	if(token == "0-0" || token == "O-O") token = "O-O";
	if(token == "0-0-0" || token == "O-O-O") token = "O-O-O";
	if(/^[a-h][1-8][a-h][1-8][qrbn]?$/i.test(token)) {
		var from = SqFromAlg(token.substr(0, 2));
		var to = SqFromAlg(token.substr(2, 2));
		if(token.length == 5) {
			var promotedChar = token.charAt(4).toLowerCase();
			var promotion = promotedChar == "n" ? (brd_side == COLOURS.WHITE ? PIECES.wN : PIECES.bN)
				: promotedChar == "r" ? (brd_side == COLOURS.WHITE ? PIECES.wR : PIECES.bR)
				: promotedChar == "b" ? (brd_side == COLOURS.WHITE ? PIECES.wB : PIECES.bB)
				: (brd_side == COLOURS.WHITE ? PIECES.wQ : PIECES.bQ);
			return ParseMoveWithPromotion(from, to, promotion);
		}
		return ParseMove(from, to);
	}
	GenerateMoves();
	for(var i = brd_moveListStart[brd_ply]; i < brd_moveListStart[brd_ply + 1]; ++i) {
		var move = brd_moveList[i];
		var san = BuildSan(move);
		if(san.replace(/[+#]+$/g, "") == token) {
			if(MakeMove(move) == BOOL.TRUE) {
				TakeMove();
				return move;
			}
		}
	}
	return NOMOVE;
}

function LoadPgn(pgn, recentId) {
	if(!pgn || !$.trim(pgn)) {
		$("#GameStatus").text("PGN is empty");
		return BOOL.FALSE;
	}
	if(!recentId && RecentGamesReady && !SaveRecentGame(false)) return BOOL.FALSE;
	var fen = ParsePgnHeader(pgn, "FEN") || START_FEN;
	try {
		ParseFen(fen);
	} catch(error) {
		console.error("Unable to load PGN position", error);
		$("#GameStatus").text("PGN contains an invalid starting position");
		return BOOL.FALSE;
	}
	CurrentGameFen = BoardToFen();
	CurrentGameResult = "*";
	RecentGameId = recentId || null;
	ResultDialogShown = false;
	GameController.GameSaved = BOOL.FALSE;
	clearTimeout(SearchTimer);
	SearchTimer = null;
	ClearHint();
	srch_stop = BOOL.TRUE;
	srch_thinking = BOOL.FALSE;
	ConfigureClock($("#ClockPreset").val());
	HintsRemaining = HintLimit;
	MoveRecords = [];
	ClearPremove();
	UserMove.from = SQUARES.NO_SQ;
	UserMove.to = SQUARES.NO_SQ;
	PrintBoard();
	SetInitialBoardPieces();
	ApplyGameMode(GameMode);
	GameController.GameOver = BOOL.FALSE;
	var tokens = ExtractPgnMovetext(pgn);
	PgnLoading = true;
	try {
		for(var i = 0; i < tokens.length; ++i) {
			var move = ParsePgnMove(tokens[i]);
			if(move == NOMOVE) {
				$("#GameStatus").text("PGN error at move " + (i + 1) + ": " + tokens[i]);
				return BOOL.FALSE;
			}
			var san = BuildSan(move);
			MakeMove(move);
			MoveGUIPiece(move, san);
			CheckAndSet();
		}
	} finally {
		PgnLoading = false;
	}
	var result = ParsePgnHeader(pgn, "Result");
	if(result == "1-0" || result == "0-1" || result == "1/2-1/2") {
		CurrentGameResult = result;
		GameController.GameOver = BOOL.TRUE;
	}
	ResultDialogShown = GameController.GameOver == BOOL.TRUE;
	ConfigureClock($("#ClockPreset").val());
	UpdateMoveHistory();
	$("#PgnText").val(pgn);
	$("#GameStatus").text("PGN loaded — " + tokens.length + " moves" + (CurrentGameResult != "*" ? " (" + CurrentGameResult + ")" : ""));
	UpdateTurnDisplay();
	UpdateHintButton();
	if(RecentGamesReady && GameController.GameOver == BOOL.TRUE) SaveRecentGame(false);
	StartClock();
	ContinueModeAfterMove();
	return BOOL.TRUE;
}

function NavigateToPly(target) {
	if(srch_thinking == BOOL.TRUE) return;
	if(FinishClockTurn() == BOOL.FALSE) return;
	target = Math.max(0, Math.min(MoveRecords.length, target));
	while(brd_hisPly > target) TakeMove();
	while(brd_hisPly < target) MakeMove(MoveRecords[brd_hisPly].move);
	brd_ply = 0;
	SetInitialBoardPieces();
	$("#currentFenSpan").text(BoardToFen());
	CheckAndSet();
	UpdateMoveHistory();
	if(target == MoveRecords.length) StartClock();
}

function PlayMoveSound(move) {
	var status = $("#GameStatus").text();
	if(status.indexOf("mates") != -1) PlaySound("checkmate");
	else if(status.indexOf("CHECK") != -1) PlaySound("check");
	else if(CAPTURED(move) || (move & MFLAGEP)) PlaySound("capture");
	else PlaySound("move");
}

var AudioContext = window.AudioContext || window.webkitAudioContext;
var SoundContext = null;

function PlaySound(kind) {
	if(localStorage.getItem("chaturanga-muted") == "true" || !AudioContext) return;
	SoundContext = SoundContext || new AudioContext();
	var oscillator = SoundContext.createOscillator();
	var gain = SoundContext.createGain();
	var settings = kind == "checkmate" ? [110, 0.18] : kind == "check" ? [440, 0.12] : kind == "capture" ? [160, 0.10] : [280, 0.07];
	oscillator.frequency.value = settings[0];
	oscillator.type = "sine";
	gain.gain.setValueAtTime(0.05, SoundContext.currentTime);
	gain.gain.exponentialRampToValueAtTime(0.001, SoundContext.currentTime + settings[1]);
	oscillator.connect(gain);
	gain.connect(SoundContext.destination);
	oscillator.start();
	oscillator.stop(SoundContext.currentTime + settings[1]);
}

$("#SetFen").click(function () {
	if(RecentGamesReady && !SaveRecentGame(false)) return;
	var fenStr = $("#fenIn").val();	
	ParseFen(fenStr);
	CurrentGameFen = BoardToFen();
	CurrentGameResult = "*";
	RecentGameId = null;
	ResultDialogShown = false;
	GameController.GameSaved = BOOL.FALSE;
	MoveRecords = [];
	ClearPremove();
	UserMove.from = SQUARES.NO_SQ;
	UserMove.to = SQUARES.NO_SQ;
	PrintBoard();		
	SetInitialBoardPieces();	
	GameController.PlayerSide = brd_side;	
	CheckAndSet();	
	EvalPosition();	
	//PerftTest(5);
	UpdateMoveHistory();
	ConfigureClock($("#ClockPreset").val());
	ApplyGameMode($("#GameModeChoice").val());
	StartClock();
	ContinueModeAfterMove();
	newGameAjax();	 
});

function CheckResult() {

    if (ThreeFoldRep() >= 2) {
     $("#GameStatus").text("GAME DRAWN {3-fold repetition}"); 
     return BOOL.TRUE;
    }
	
	if (DrawMaterial() == BOOL.TRUE) {
     $("#GameStatus").text("GAME DRAWN {insufficient material to mate}"); 
     return BOOL.TRUE;
    }
	
	console.log('Checking end of game');
	GenerateMoves();
      
    var MoveNum = 0;
	var found = 0;
	for(MoveNum = brd_moveListStart[brd_ply]; MoveNum < brd_moveListStart[brd_ply + 1]; ++MoveNum)  {	
       
        if ( MakeMove(brd_moveList[MoveNum]) == BOOL.FALSE)  {
            continue;
        }
        found++;
		TakeMove();
		break;
    }
    
    $("#currentFenSpan").text(BoardToFen()); 
	
	if(found != 0) {
		if(brd_fiftyMove >= 100) {
			$("#GameStatus").text("GAME DRAWN {fifty move rule}");
			return BOOL.TRUE;
		}
		return BOOL.FALSE;
	}
	var InCheck = SqAttacked(brd_pList[PCEINDEX(Kings[brd_side],0)], brd_side^1);
	console.log('No Move Found, incheck:' + InCheck);
	
	if(InCheck == BOOL.TRUE)	{
	    if(brd_side == COLOURS.WHITE) {
	      $("#GameStatus").text("GAME OVER {black mates}");return BOOL.TRUE;
        } else {
	      $("#GameStatus").text("GAME OVER {white mates}");return BOOL.TRUE;
        }
    } else {
      $("#GameStatus").text("GAME DRAWN {stalemate}");return BOOL.TRUE;
    }	
    console.log('Returning False');
	return BOOL.FALSE;	
}

function ClickedSquare(pageX, pageY) {
	var boardOffset = $("#Board").offset();
	var boardWidth = $("#Board").width();
	var boardHeight = $("#Board").height();
	var relativeX = pageX - boardOffset.left;
	var relativeY = pageY - boardOffset.top;
	
	var file = Math.min(7, Math.max(0, Math.floor(relativeX / boardWidth * 8)));
	var rank = Math.min(7, Math.max(0, 7 - Math.floor(relativeY / boardHeight * 8)));
	
	var sq = FR2SQ(file,rank);
	
	
	if(GameController.BoardFlipped == BOOL.TRUE) {
		sq = MIRROR120(sq);
	}
	
	console.log("Clicked board position File:" + file + " Rank:" + rank);
	console.log("clicked:" + PrSq(sq));	
	
	return sq;

}

function CheckAndSet() {
	var gameEnded = CheckResult();
	if(brd_hisPly == MoveRecords.length && CurrentGameResult != "*" && !PgnLoading) {
		gameEnded = BOOL.TRUE;
		if($("#GameStatus").text().indexOf("GAME") != 0) $("#GameStatus").text("GAME OVER (" + CurrentGameResult + ")");
	}
	var checkState = UpdateCheckIndicators();
	if(gameEnded != BOOL.TRUE) {
		GameController.GameOver = BOOL.FALSE;
		$("#GameStatus").text(checkState.inCheck ? "CHECK — " + (brd_side == COLOURS.WHITE ? "White" : "Black") + " king" : "");
	} else {
		GameController.GameOver = BOOL.TRUE;
		ClockRunning = BOOL.FALSE;
		clearInterval(ClockInterval);
		ClockInterval = null;
	}
	if(MoveRecords.length && brd_hisPly == MoveRecords.length) {
		var lastRecord = MoveRecords[MoveRecords.length - 1];
		var status = $("#GameStatus").text();
		if(status.indexOf("mates") != -1 && lastRecord.san.slice(-1) != "#") lastRecord.san += "#";
		else if(status.indexOf("CHECK") != -1 && lastRecord.san.slice(-1) != "+") lastRecord.san += "+";
		UpdateMoveHistory();
	}
	if(brd_hisPly == MoveRecords.length) {
		if(gameEnded == BOOL.TRUE && CurrentGameResult == "*") {
			CurrentGameResult = $("#GameStatus").text().indexOf("GAME DRAWN") != -1 ? "1/2-1/2" : brd_side == COLOURS.WHITE ? "0-1" : "1-0";
		}
		if(gameEnded == BOOL.TRUE && RecentGamesReady && !PgnLoading) SaveRecentGame(false);
	}
	//var fenStr = BoardToFen();
	 $("#currentFenSpan").text(BoardToFen());
	 UpdateTurnDisplay();
	 UpdateHintButton();
	UpdateSquareCoordinates();
	if(gameEnded == BOOL.TRUE && brd_hisPly == MoveRecords.length && !PgnLoading) {
		ShowGameResult(ResultReason($("#GameStatus").text()));
	}
}

function ResultReason(status) {
	if(status.indexOf("stalemate") != -1) return "Stalemate. There are no legal moves, but the king is not in check.";
	if(status.indexOf("fifty move") != -1) return "Draw by the fifty-move rule.";
	if(status.indexOf("3-fold") != -1) return "Draw by threefold repetition.";
	if(status.indexOf("insufficient material") != -1) return "Draw by insufficient material.";
	if(status.indexOf("mates") != -1) return "Checkmate.";
	return "Game finished.";
}

function ShowGameResult(reason) {
	if(ResultDialogShown) return;
	ResultDialogShown = true;
	$("#GameResultTitle").text(CurrentGameResult == "1/2-1/2" ? "Draw" : CurrentGameResult == "1-0" ? "White wins" : "Black wins");
	$("#GameResultScore").text(CurrentGameResult);
	$("#GameResultReason").text(reason);
	var dialog = document.getElementById("GameResultDialog");
	try {
		dialog.showModal();
	} catch(error) {
		console.error("Unable to show game result", error);
		$("#GameStatus").text($("#GameStatus").text() + " — Result dialog unavailable.");
	}
}

function AddChecker(checkers, sq, piece, side) {
	if(PieceCol[brd_pieces[sq]] == side && brd_pieces[sq] == piece) {
		checkers.push(sq);
	}
}

function FindCheckingPieces(kingSquare, attackingSide) {
	var checkers = [];
	var index;
	var target;
	var piece;
	var direction;

	if(attackingSide == COLOURS.WHITE) {
		AddChecker(checkers, kingSquare - 11, PIECES.wP, attackingSide);
		AddChecker(checkers, kingSquare - 9, PIECES.wP, attackingSide);
	} else {
		AddChecker(checkers, kingSquare + 11, PIECES.bP, attackingSide);
		AddChecker(checkers, kingSquare + 9, PIECES.bP, attackingSide);
	}

	for(index = 0; index < KnDir.length; ++index) {
		target = kingSquare + KnDir[index];
		piece = brd_pieces[target];
		if(PieceKnight[piece] == BOOL.TRUE && PieceCol[piece] == attackingSide) checkers.push(target);
	}

	for(index = 0; index < KiDir.length; ++index) {
		target = kingSquare + KiDir[index];
		piece = brd_pieces[target];
		if(PieceKing[piece] == BOOL.TRUE && PieceCol[piece] == attackingSide) checkers.push(target);
	}

	for(index = 0; index < RkDir.length; ++index) {
		direction = RkDir[index];
		target = kingSquare + direction;
		while(brd_pieces[target] != SQUARES.OFFBOARD) {
			piece = brd_pieces[target];
			if(piece != PIECES.EMPTY) {
				if(PieceRookQueen[piece] == BOOL.TRUE && PieceCol[piece] == attackingSide) checkers.push(target);
				break;
			}
			target += direction;
		}
	}

	for(index = 0; index < BiDir.length; ++index) {
		direction = BiDir[index];
		target = kingSquare + direction;
		while(brd_pieces[target] != SQUARES.OFFBOARD) {
			piece = brd_pieces[target];
			if(piece != PIECES.EMPTY) {
				if(PieceBishopQueen[piece] == BOOL.TRUE && PieceCol[piece] == attackingSide) checkers.push(target);
				break;
			}
			target += direction;
		}
	}

	return checkers.filter(function(square, position) {
		return checkers.indexOf(square) == position;
	});
}

function UpdateCheckIndicators() {
	$(".Square.CheckedKing, .Piece.CheckingPiece, .Piece.CheckedKingPiece").removeClass("CheckedKing CheckingPiece CheckedKingPiece");
	var kingSquare = brd_pList[PCEINDEX(Kings[brd_side], 0)];
	var inCheck = SqAttacked(kingSquare, brd_side ^ 1) == BOOL.TRUE;
	var checkers = inCheck ? FindCheckingPieces(kingSquare, brd_side ^ 1) : [];

	if(inCheck) {
		$(".Square[data-game-square='" + DisplaySquare(kingSquare) + "']").addClass("CheckedKing");
		$(".Piece[data-game-square='" + kingSquare + "']").addClass("CheckedKingPiece");
		checkers.forEach(function(square) {
			$(".Piece[data-game-square='" + square + "']").addClass("CheckingPiece");
		});
	}

	return { inCheck: inCheck, checkers: checkers, kingSquare: kingSquare };
}

function PreSearch() {
		
		if(GameController.GameOver != BOOL.TRUE && srch_thinking != BOOL.TRUE) {
			srch_thinking = BOOL.TRUE;
			ClearMoveGuide();
			$(".Square.SqSelected").removeClass("SqSelected");
			UserMove.from = SQUARES.NO_SQ;
			UserMove.to = SQUARES.NO_SQ;
			$("body").addClass("engine-thinking");
			$("#Board").attr("aria-busy", "true");
			UpdateHintButton();
			SearchTimer = setTimeout(function() {
				SearchTimer = null;
				if(GameController.GameOver != BOOL.TRUE) StartSearch();
			}, 200);
		}
}

function MakeUserMove() {
	if(GameController.GameOver == BOOL.TRUE) return;
	if(UserMove.from != SQUARES.NO_SQ && UserMove.to != SQUARES.NO_SQ) {
		console.log("User Move:" + PrSq(UserMove.from) + PrSq(UserMove.to));

		GenerateMoves();
		var hasPromotion = false;
		for(var index = brd_moveListStart[brd_ply]; index < brd_moveListStart[brd_ply + 1]; ++index) {
			var candidate = brd_moveList[index];
			if(FROMSQ(candidate) == UserMove.from && TOSQ(candidate) == UserMove.to && PROMOTED(candidate) != PIECES.EMPTY) {
				hasPromotion = true;
				break;
			}
		}
		if(hasPromotion) {
			PromotionPending = { from: UserMove.from, to: UserMove.to };
			var dialog = document.getElementById("PromotionDialog");
			if(dialog && typeof dialog.showModal == "function") dialog.showModal();
			else CompleteUserPromotion(PIECES.wQ);
			return;
		}

		var parsed = ParseMoveWithPromotion(UserMove.from,UserMove.to,PIECES.EMPTY);
		
		DeselectSq(UserMove.from);
		DeselectSq(UserMove.to);
		ClearMoveGuide();
		
		console.log("Parsed:" + parsed);
		
		if(parsed != NOMOVE) {
			var san = MoveToSan(parsed);
			if(FinishClockTurn() == BOOL.FALSE) return;
			MakeMove(parsed);
			MoveGUIPiece(parsed, san);
			CheckAndSet();
			PlayMoveSound(parsed);
			if(GameController.GameOver != BOOL.TRUE) StartClock();
			ContinueModeAfterMove();
		}
		
		UserMove.from = SQUARES.NO_SQ;
		UserMove.to = SQUARES.NO_SQ; 	
	}
}

function CompleteUserPromotion(piece) {
	if(!PromotionPending) return;
	var pending = PromotionPending;
	PromotionPending = null;
	var desired = PIECES.wQ;
	if(piece == "r") desired = brd_side == COLOURS.WHITE ? PIECES.wR : PIECES.bR;
	else if(piece == "b") desired = brd_side == COLOURS.WHITE ? PIECES.wB : PIECES.bB;
	else if(piece == "n") desired = brd_side == COLOURS.WHITE ? PIECES.wN : PIECES.bN;
	else desired = brd_side == COLOURS.WHITE ? PIECES.wQ : PIECES.bQ;
	var parsed = ParseMoveWithPromotion(pending.from, pending.to, desired);
	DeselectSq(pending.from);
	DeselectSq(pending.to);
	ClearMoveGuide();
	if(parsed != NOMOVE) {
		var san = MoveToSan(parsed);
		if(FinishClockTurn() == BOOL.FALSE) return;
		MakeMove(parsed);
		MoveGUIPiece(parsed, san);
		CheckAndSet();
		PlayMoveSound(parsed);
		if(GameController.GameOver != BOOL.TRUE) StartClock();
		ContinueModeAfterMove();
	}
	UserMove.from = SQUARES.NO_SQ;
	UserMove.to = SQUARES.NO_SQ;
}

function ActivateBoardSquare(clicked) {
	if(GameController.GameOver == BOOL.TRUE || HintThinking) return;
	if(srch_thinking == BOOL.TRUE && GameMode == "human-engine") {
		var premoveClicked = clicked;
		if(UserMove.from == SQUARES.NO_SQ) {
			if(PieceCol[brd_pieces[premoveClicked]] == GameController.PlayerSide) {
				UserMove.from = premoveClicked;
				SetSqSelected(premoveClicked);
			}
			return;
		}
		if(premoveClicked == UserMove.from) {
			DeselectSq(UserMove.from);
			UserMove.from = SQUARES.NO_SQ;
			ClearPremove();
			return;
		}
		if(PieceCol[brd_pieces[premoveClicked]] == GameController.PlayerSide) {
			DeselectSq(UserMove.from);
			UserMove.from = premoveClicked;
			SetSqSelected(premoveClicked);
			return;
		}
		ShowPremove(UserMove.from, premoveClicked);
		DeselectSq(UserMove.from);
		UserMove.from = SQUARES.NO_SQ;
		return;
	}
	if(srch_thinking == BOOL.FALSE && (GameMode == "local" || GameController.PlayerSide == brd_side)) {
		if(UserMove.from == SQUARES.NO_SQ) {
			if(PieceCol[brd_pieces[clicked]] != brd_side) return;
			UserMove.from = clicked;
			SetSqSelected(clicked);
			ShowLegalMoves(clicked);
			return;
		}
		if(clicked == UserMove.from) {
			DeselectSq(UserMove.from);
			ClearMoveGuide();
			UserMove.from = SQUARES.NO_SQ;
			return;
		}
		if(PieceCol[brd_pieces[clicked]] == brd_side) {
			DeselectSq(UserMove.from);
			UserMove.from = clicked;
			SetSqSelected(clicked);
			ShowLegalMoves(clicked);
			return;
		}
		UserMove.to = clicked;
		MakeUserMove();
	}
}

$(document).on("click", ".Square", function(e) {
	ActivateBoardSquare(ClickedSquare(e.pageX, e.pageY));
});

function HandleBoardKey(event) {
	if(event.altKey || event.ctrlKey || event.metaKey || event.shiftKey ||
		event.isComposing || (event.originalEvent && event.originalEvent.isComposing)) return;
	var displaySquare = parseInt($(this).attr("data-game-square"), 10);
	var file = FilesBrd[displaySquare];
	var rank = RanksBrd[displaySquare];
	switch(event.key) {
		case "ArrowLeft": file = Math.max(0, file - 1); break;
		case "ArrowRight": file = Math.min(7, file + 1); break;
		case "ArrowUp": rank = Math.min(7, rank + 1); break;
		case "ArrowDown": rank = Math.max(0, rank - 1); break;
		case "Enter":
		case " ":
			event.preventDefault();
			if(!event.repeat && !(event.originalEvent && event.originalEvent.repeat)) {
				ActivateBoardSquare(DisplaySquare(displaySquare));
			}
			return;
		case "Escape":
			event.preventDefault();
			if(UserMove.from != SQUARES.NO_SQ) DeselectSq(UserMove.from);
			UserMove.from = SQUARES.NO_SQ;
			UserMove.to = SQUARES.NO_SQ;
			ClearMoveGuide();
			ClearPremove();
			return;
		default: return;
	}
	event.preventDefault();
	$(".Square").attr("tabindex", "-1");
	$(".Square[data-game-square='" + FR2SQ(file, rank) + "']").attr("tabindex", "0").focus();
}

$(document).on("keydown", ".Square", HandleBoardKey);
$(document).on("focusin", ".Square", function() {
	$(".Square").attr("tabindex", "-1");
	$(this).attr("tabindex", "0");
});

$(document).on("click", ".Piece", function(e) {
	e.stopPropagation();
	if(GameController.GameOver == BOOL.TRUE || HintThinking) return;
	if(srch_thinking == BOOL.TRUE && GameMode == "human-engine") {
		var premoveSquare = parseInt($(this).attr("data-game-square"), 10);
		if(PieceCol[brd_pieces[premoveSquare]] == GameController.PlayerSide) {
			if(UserMove.from != SQUARES.NO_SQ) DeselectSq(UserMove.from);
			UserMove.from = premoveSquare;
			SetSqSelected(premoveSquare);
		} else if(UserMove.from != SQUARES.NO_SQ) {
			ShowPremove(UserMove.from, premoveSquare);
			DeselectSq(UserMove.from);
			UserMove.from = SQUARES.NO_SQ;
		}
		return;
	}
	if(srch_thinking == BOOL.TRUE || (GameMode != "local" && GameController.PlayerSide != brd_side)) return;
	var clicked = parseInt($(this).attr("data-game-square"), 10);
	if(UserMove.from == SQUARES.NO_SQ) {
		if(PieceCol[brd_pieces[clicked]] != brd_side) return;
		UserMove.from = clicked;
		SetSqSelected(clicked);
		ShowLegalMoves(clicked);
		return;
	}
	if(clicked == UserMove.from) {
		DeselectSq(UserMove.from);
		ClearMoveGuide();
		UserMove.from = SQUARES.NO_SQ;
		return;
	}
	if(PieceCol[brd_pieces[clicked]] == brd_side) {
		DeselectSq(UserMove.from);
		UserMove.from = clicked;
		SetSqSelected(clicked);
		ShowLegalMoves(clicked);
		return;
	}
	UserMove.to = clicked;
	MakeUserMove();
});

$(document).on("dragstart", ".Piece", function(e) {
	if(GameController.GameOver == BOOL.TRUE || srch_thinking == BOOL.TRUE || (GameMode != "local" && GameController.PlayerSide != brd_side)) {
		e.preventDefault();
		return;
	}
	var square = parseInt($(this).attr("data-game-square"), 10);
	if(PieceCol[brd_pieces[square]] != brd_side) {
		e.preventDefault();
		return;
	}
	e.originalEvent.dataTransfer.setData("text/plain", String(square));
});

$(document).on("dragover", ".Square", function(e) {
	e.preventDefault();
});
$(document).on("dragover", ".Piece", function(e) {
	e.preventDefault();
});

$(document).on("drop", ".Square", function(e) {
	e.preventDefault();
	var from = parseInt(e.originalEvent.dataTransfer.getData("text/plain"), 10);
	var to = parseInt($(this).attr("data-game-square"), 10);
	if(GameController.BoardFlipped == BOOL.TRUE) to = MIRROR120(to);
	UserMove.from = from;
	UserMove.to = to;
	MakeUserMove();
});
$(document).on("drop", ".Piece", function(e) {
	e.preventDefault();
	var from = parseInt(e.originalEvent.dataTransfer.getData("text/plain"), 10);
	var to = parseInt($(this).attr("data-game-square"), 10);
	if(GameController.BoardFlipped == BOOL.TRUE) to = MIRROR120(to);
	UserMove.from = from;
	UserMove.to = to;
	MakeUserMove();
});

var TouchDragFrom = SQUARES.NO_SQ;
$(document).on("pointerdown", ".Piece", function(e) {
	if(e.pointerType == "mouse") return;
	if(srch_thinking == BOOL.TRUE || (GameMode != "local" && GameController.PlayerSide != brd_side)) return;
	var square = parseInt($(this).attr("data-game-square"), 10);
	if(PieceCol[brd_pieces[square]] == brd_side) {
		TouchDragFrom = square;
		$(this).setPointerCapture && $(this)[0].setPointerCapture(e.pointerId);
	}
});
$(document).on("pointerup", ".Piece", function(e) {
	if(TouchDragFrom == SQUARES.NO_SQ || e.pointerType == "mouse") return;
	var element = document.elementFromPoint(e.clientX, e.clientY);
	var $square = $(element).closest(".Square");
	if($square.length) {
		var to = parseInt($square.attr("data-game-square"), 10);
		if(GameController.BoardFlipped == BOOL.TRUE) to = MIRROR120(to);
		UserMove.from = TouchDragFrom;
		UserMove.to = to;
		MakeUserMove();
	}
	TouchDragFrom = SQUARES.NO_SQ;
});

function RemoveGUIPiece(sq) {
	var $piece = $(".Piece[data-game-square='" + sq + "']");
	$piece.addClass("Captured");
	setTimeout(function() {
		$piece.remove();
	}, 200);
}

function DisplaySquare(sq) {
	return GameController.BoardFlipped == BOOL.TRUE ? MIRROR120(sq) : sq;
}

function ClearMoveGuide() {
	$(".Square.LegalMove, .Square.LegalCapture").removeClass("LegalMove LegalCapture");
}

function ShowLegalMoves(from) {
	ClearMoveGuide();
	if(!$("#ShowMoveGuide").prop("checked")) return;

	GenerateMoves();
	for(var moveNum = brd_moveListStart[brd_ply]; moveNum < brd_moveListStart[brd_ply + 1]; ++moveNum) {
		var move = brd_moveList[moveNum];
		if(FROMSQ(move) != from || MakeMove(move) == BOOL.FALSE) continue;
		TakeMove();
		var moveClass = (CAPTURED(move) || (move & MFLAGEP)) ? "LegalCapture" : "LegalMove";
		$(".Square[data-game-square='" + DisplaySquare(TOSQ(move)) + "']").addClass(moveClass);
	}
}

function ApplyBoardTheme(theme) {
	if(BoardThemes.indexOf(theme) == -1) {
		console.error("Unknown board theme:", theme);
		return false;
	}
	$("body").attr("data-board-theme", theme);
	return true;
}

function PieceImageSource(pce) {
	var side = SideChar[PieceCol[pce]];
	var type = PceChar[pce].toUpperCase();
	if(PieceSet == "original") return "images/" + side + type + ".png";
	var artwork = PieceArtwork[PieceSet];
	var fill = side == "w" ? artwork.white : artwork.black;
	var stroke = side == "w" ? artwork.whiteStroke : artwork.blackStroke;
	var shape = artwork.shapes[type].replace(/STROKE/g, stroke);
	var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48">' +
		'<g fill="' + fill + '" stroke="' + stroke + '" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">' +
		shape + artwork.base + '</g></svg>';
	return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}

function ApplyPieceSet(pieceSet) {
	if(PieceSets.indexOf(pieceSet) == -1) {
		console.error("Unknown piece style:", pieceSet);
		return false;
	}
	PieceSet = pieceSet;
	$(".Piece").each(function() {
		var $piece = $(this);
		$piece.attr("src", PieceImageSource(parseInt($piece.attr("data-piece"), 10)));
	});
	return true;
}

function InitializeAppearance() {
	var theme = localStorage.getItem("chaturanga-board-theme") || "forest";
	var pieceSet = localStorage.getItem("chaturanga-piece-set") || "original";
	if(!ApplyBoardTheme(theme)) {
		theme = "forest";
		ApplyBoardTheme(theme);
	}
	if(!ApplyPieceSet(pieceSet)) {
		pieceSet = "original";
		ApplyPieceSet(pieceSet);
	}
	$("#BoardThemeChoice").val(theme);
	$("#PieceSetChoice").val(pieceSet);
}

function AddGUIPiece(sq,pce,animate) {
	var displaySq = DisplaySquare(sq);
	var rank = RanksBrd[displaySq];
	var file = FilesBrd[displaySq];
	var rankName = "rank" + (rank + 1);	
	var fileName = "file" + (file + 1);	
	var image = $("<img>", {
		src: PieceImageSource(pce),
		"class": "Piece " + rankName + " " + fileName + (animate ? " Captured" : ""),
		alt: "",
		"data-game-square": sq,
		"data-piece": pce,
		draggable: true
	});
	$("#Board").append(image);
	if(animate) {
		window.requestAnimationFrame(function() {
			image.removeClass("Captured");
		});
	}
	return image;
}

function PositionGUIPiece($piece, gameSquare, animate) {
	var displaySq = DisplaySquare(gameSquare);
	var rankName = "rank" + (RanksBrd[displaySq] + 1);
	var fileName = "file" + (FilesBrd[displaySq] + 1);
	if(animate) {
		$piece.addClass("Moving");
	}
	$piece.removeClass(function(index, className) {
		return (className.match(/(^|\s)(rank|file)\d+/g) || []).join(" ");
	});
	$piece.addClass(rankName + " " + fileName).attr("data-game-square", gameSquare);
	if(animate) {
		setTimeout(function() {
			$piece.removeClass("Moving");
		}, 290);
	}
	return $piece;
}

function AnimateGUIPiece(from, to) {
	var $piece = $(".Piece[data-game-square='" + from + "']").first();
	PositionGUIPiece($piece, to, BOOL.TRUE);
}

function MarkLastMove(from, to) {
	$(".Square.LastMove").removeClass("LastMove");
	$(".Square[data-game-square='" + DisplaySquare(from) + "'], .Square[data-game-square='" + DisplaySquare(to) + "']")
		.addClass("LastMove");
	LastMoveTrail = { from: from, to: to };
	DrawMoveTrail();
}

function TrailPoint(sq) {
	var displaySq = DisplaySquare(sq);
	return {
		x: FilesBrd[displaySq] * 12.5 + 6.25,
		y: (7 - RanksBrd[displaySq]) * 12.5 + 6.25
	};
}

function CanRequestHint() {
	return HintsRemaining > 0 && !HintThinking && GameController.GameOver != BOOL.TRUE && srch_thinking != BOOL.TRUE &&
		(GameMode == "local" || (GameMode == "human-engine" && brd_side == GameController.PlayerSide));
}

function UpdateHintButton() {
	$("#HintButton").text("Show hint (" + HintsRemaining + " left)").prop("disabled", !CanRequestHint());
}

function ClearHint() {
	clearTimeout(HintTimer);
	HintTimer = null;
	if(HintThinking) {
		HintThinking = false;
		srch_thinking = BOOL.FALSE;
		$("body").removeClass("engine-thinking");
		$("#Board").attr("aria-busy", "false");
	}
	HintMove = NOMOVE;
	$(".HintArrow").remove();
	$("#HintStatus").text("");
}

function DrawHintArrow() {
	$(".HintArrow").remove();
	if(HintMove == NOMOVE) return;
	var from = TrailPoint(FROMSQ(HintMove));
	var to = TrailPoint(TOSQ(HintMove));
	var dx = to.x - from.x;
	var dy = to.y - from.y;
	var length = Math.sqrt(dx * dx + dy * dy);
	var ux = dx / length;
	var uy = dy / length;
	var baseX = to.x - ux * 4;
	var baseY = to.y - uy * 4;
	var namespace = "http://www.w3.org/2000/svg";
	var svg = document.createElementNS(namespace, "svg");
	var line = document.createElementNS(namespace, "line");
	var head = document.createElementNS(namespace, "polygon");
	svg.setAttribute("viewBox", "0 0 100 100");
	svg.setAttribute("class", "HintArrow");
	svg.setAttribute("aria-hidden", "true");
	line.setAttribute("x1", from.x);
	line.setAttribute("y1", from.y);
	line.setAttribute("x2", baseX);
	line.setAttribute("y2", baseY);
	head.setAttribute("points", to.x + "," + to.y + " " +
		(baseX - uy * 2.5) + "," + (baseY + ux * 2.5) + " " +
		(baseX + uy * 2.5) + "," + (baseY - ux * 2.5));
	svg.appendChild(line);
	svg.appendChild(head);
	$("#Board").append(svg);
}

function RequestHint() {
	if(!CanRequestHint()) return;
	ClearHint();
	HintThinking = true;
	srch_thinking = BOOL.TRUE;
	$("#HintStatus").text("Finding a hint…");
	$("#Board").attr("aria-busy", "true");
	UpdateHintButton();
	HintTimer = setTimeout(function() {
		HintTimer = null;
		try {
			srch_depth = MAXDEPTH;
			srch_time = parseInt($("#ThinkTimeChoice").val(), 10) * 1000;
			SearchPosition();
			if(UpdateClock() == BOOL.FALSE) return;
			if(srch_best == NOMOVE || MoveExists(srch_best) != BOOL.TRUE) {
				$("#HintStatus").text("No hint is available for this position.");
				return;
			}
			HintMove = srch_best;
			DrawHintArrow();
			$("#HintStatus").text("Hint: " + PrMove(HintMove));
			HintsRemaining--;
		} catch(error) {
			console.error("Unable to find a hint", error);
			$("#HintStatus").text("Could not find a hint. Please try again.");
		} finally {
			HintThinking = false;
			srch_thinking = BOOL.FALSE;
			$("#Board").attr("aria-busy", "false");
			UpdateHintButton();
		}
	}, 50);
}

function DrawMoveTrail() {
	$(".MoveTrail").remove();
	if(!LastMoveTrail) return;

	var from = TrailPoint(LastMoveTrail.from);
	var to = TrailPoint(LastMoveTrail.to);
	var namespace = "http://www.w3.org/2000/svg";
	var svg = document.createElementNS(namespace, "svg");
	var line = document.createElementNS(namespace, "line");
	svg.setAttribute("viewBox", "0 0 100 100");
	svg.setAttribute("preserveAspectRatio", "none");
	svg.setAttribute("class", "MoveTrail");
	line.setAttribute("x1", from.x);
	line.setAttribute("y1", from.y);
	line.setAttribute("x2", to.x);
	line.setAttribute("y2", to.y);
	svg.appendChild(line);
	$("#Board").append(svg);
}

function MoveGUIPiece(move, san) {
	ClearHint();
	var from = FROMSQ(move);
	var to = TOSQ(move);
	
	if(move & MFLAGEP) {	
		var epRemove;
		if(brd_side == COLOURS.BLACK) {
			epRemove = to - 10;
		} else {
			epRemove = to + 10;
		}
		console.log("en pas removing from " + PrSq(epRemove));
		RemoveGUIPiece(epRemove);
	} else if(CAPTURED(move)) {
		RemoveGUIPiece(to);
	}
	
	AnimateGUIPiece(from, to);
	MarkLastMove(from, to);
    
    if(move & MFLAGCA) {  
		switch (to) {
			case SQUARES.G1: AnimateGUIPiece(SQUARES.H1, SQUARES.F1); break;
			case SQUARES.C1: AnimateGUIPiece(SQUARES.A1, SQUARES.D1); break;
			case SQUARES.G8: AnimateGUIPiece(SQUARES.H8, SQUARES.F8); break;
			case SQUARES.C8: AnimateGUIPiece(SQUARES.A8, SQUARES.D8); break;
		}
    }
    var prom = PROMOTED(move);
    console.log("PromPce:" + prom);
    if(prom != PIECES.EMPTY) {
		console.log("promoting on " + PrSq(to));
		setTimeout(function() {
			$(".Piece[data-game-square='" + to + "']").remove();
			AddGUIPiece(to, prom, BOOL.TRUE);
		}, 300);
    }
    
    printGameLine();
    if(san) RecordMove(move, san);
}

function DeselectSq(sq) {
	$(".Square[data-game-square='" + DisplaySquare(sq) + "']").removeClass("SqSelected").attr("aria-selected", "false");
}

function SetSqSelected(sq) {
	$(".Square[data-game-square='" + DisplaySquare(sq) + "']").addClass("SqSelected").attr("aria-selected", "true");
}

function StartSearch() {
	srch_depth = MAXDEPTH;
	var t = $.now();
	var tt = $('#ThinkTimeChoice').val();
	console.log("time:" + t + " TimeChoice:" + tt);
	srch_time = parseInt(tt) * 1000;
	SearchPosition();
	if(UpdateClock() == BOOL.FALSE) return;

	if(srch_best == NOMOVE) {
		GenerateMoves();
		for(var moveNum = brd_moveListStart[brd_ply]; moveNum < brd_moveListStart[brd_ply + 1]; ++moveNum) {
			var fallbackMove = brd_moveList[moveNum];
			if(MakeMove(fallbackMove) == BOOL.TRUE) {
				TakeMove();
				srch_best = fallbackMove;
				break;
			}
		}
	}

	$("body").removeClass("engine-thinking");
	$("#Board").attr("aria-busy", "false");
	if(srch_best != NOMOVE) {
		var san;
		try {
			san = MoveToSan(srch_best);
		} catch(error) {
			console.error("Unable to format engine move", error);
			san = PrMove(srch_best);
		}
		if(FinishClockTurn() == BOOL.FALSE) return;
		MakeMove(srch_best);
		MoveGUIPiece(srch_best, san);
		CheckAndSet();
		PlayMoveSound(srch_best);
		if(GameController.GameOver != BOOL.TRUE) StartClock();
		if(GameController.GameOver != BOOL.TRUE) ExecutePremove();
		ContinueModeAfterMove();
	} else {
		CheckAndSet();
	}
}

$("#TakeButton").click(function () {	
	console.log('TakeBack request... brd_hisPly:' + brd_hisPly);
	ClearPremove();
	if(brd_hisPly <= 0) {
		$("#GameStatus").text("No move to take back");
		return;
	}
	var dialog = document.getElementById("TakebackDialog");
	if(dialog && typeof dialog.showModal == "function") {
		dialog.showModal();
	} else if(window.confirm("Take back the last move?")) {
		PerformTakeback();
	}
});

$("#CancelTakebackButton").click(function() {
	document.getElementById("TakebackDialog").close();
});

$("#ConfirmTakebackButton").click(function() {
	document.getElementById("TakebackDialog").close();
	PerformTakeback();
});

function PerformTakeback() {
	if(brd_hisPly <= 0) return;
	srch_stop = BOOL.TRUE;
	srch_thinking = BOOL.FALSE;
	$("body").removeClass("engine-thinking");
	$("#Board").attr("aria-busy", "false");
	ClockRunning = BOOL.FALSE;
	clearInterval(ClockInterval);
	ClockInterval = null;
	TakeMove();
	MoveRecords.length = brd_hisPly;
	CurrentGameResult = "*";
	ResultDialogShown = false;
	GameController.GameSaved = BOOL.FALSE;
	brd_ply = 0;
	SetInitialBoardPieces();
	$("#currentFenSpan").text(BoardToFen());
	CheckAndSet();
	UpdateMoveHistory();
	UpdateClockDisplay();
	GameController.GameOver = BOOL.FALSE;
	$("#GameStatus").text("Last move taken back");
	UpdateTurnDisplay();
}

$("#FirstMoveButton").click(function() { NavigateToPly(0); });
$("#PreviousMoveButton").click(function() { NavigateToPly(brd_hisPly - 1); });
$("#NextMoveButton").click(function() { NavigateToPly(brd_hisPly + 1); });
$("#LastMoveButton").click(function() { NavigateToPly(MoveRecords.length); });
$(document).on("click", "#MoveHistory [data-ply]", function() {
	NavigateToPly(parseInt($(this).attr("data-ply"), 10));
});
$("#CancelPremoveButton").click(function() {
	ClearPremove();
	UserMove.from = SQUARES.NO_SQ;
	UserMove.to = SQUARES.NO_SQ;
});

$("#CopyPgnButton").click(function() {
	var pgn = ExportPgn();
	$("#PgnText").val(pgn);
	if(navigator.clipboard && navigator.clipboard.writeText) {
		navigator.clipboard.writeText(pgn).then(function() {
			$("#GameStatus").text("PGN copied");
		});
	} else {
		$("#PgnText").select();
		document.execCommand("copy");
		$("#GameStatus").text("PGN copied");
	}
});

$("#DownloadPgnButton").click(function() {
	var pgn = ExportPgn();
	$("#PgnText").val(pgn);
	var blob = new Blob([pgn], { type: "application/x-chess-pgn;charset=utf-8" });
	var url = URL.createObjectURL(blob);
	var link = document.createElement("a");
	link.href = url;
	link.download = "chaturanga-game.pgn";
	document.body.appendChild(link);
	link.click();
	document.body.removeChild(link);
	URL.revokeObjectURL(url);
});

$("#LoadPgnButton").click(function() {
	LoadPgn($("#PgnText").val());
});

$("#SaveRecentGameButton").click(function() {
	SaveRecentGame(true);
});
$("#OpenRecentGameButton").click(OpenRecentGame);

$("#ReviewGameButton").click(function() {
	document.getElementById("GameResultDialog").close();
});
$("#GameResultDialog").on("close", function() {
	$("#ShowControlsButton").focus();
});
$("#GameResultDialog").on("keydown", function(event) {
	if(event.key == "Escape") {
		event.preventDefault();
		this.close();
	}
});
$("#ResultNewGameButton").click(function() {
	document.getElementById("GameResultDialog").close();
	if(NewGame() == BOOL.TRUE) newGameAjax();
	else $("#GameStatus").text("Game could not be saved. Open Options to download PGN before starting another game.");
});

$("#PromotionDialog [data-promotion]").click(function() {
	var choice = $(this).attr("data-promotion");
	document.getElementById("PromotionDialog").close();
	CompleteUserPromotion(choice);
});

$("#SearchButton").click(function () {	
	PreSearch();	
});

$("#HintButton").click(RequestHint);

$("#FlipButton").click(function () {	
	GameController.BoardFlipped ^= 1;
	console.log("Flipped:" + GameController.BoardFlipped);
	UpdateSquareCoordinates();
	var $boardFrame = $(".board-frame");
	var $engineHeading = $(".board-heading:not(.player-white)");
	var $humanHeading = $(".board-heading.player-white");
	if(GameController.BoardFlipped == BOOL.TRUE) {
		$boardFrame.before($humanHeading);
		$boardFrame.after($engineHeading);
	} else {
		$boardFrame.before($engineHeading);
		$boardFrame.after($humanHeading);
	}
	$(".Square.SqSelected, .Square.LastMove").removeClass("SqSelected LastMove").attr("aria-selected", "false");
	ClearMoveGuide();
	$(".Piece").each(function() {
		PositionGUIPiece($(this), parseInt($(this).attr("data-game-square"), 10), BOOL.TRUE);
	});
	DrawMoveTrail();
	DrawHintArrow();
	UpdateCheckIndicators();
	if(LastMoveTrail) {
		$(".Square[data-game-square='" + DisplaySquare(LastMoveTrail.from) + "'], .Square[data-game-square='" + DisplaySquare(LastMoveTrail.to) + "']")
			.addClass("LastMove");
	}
	if(UserMove.from != SQUARES.NO_SQ) {
		SetSqSelected(UserMove.from);
		ShowLegalMoves(UserMove.from);
	}
});

$("#ShowMoveGuide").change(function() {
	ClearMoveGuide();
	if(UserMove.from != SQUARES.NO_SQ) {
		ShowLegalMoves(UserMove.from);
	}
});

function NewGame() {
	if(RecentGamesReady && !SaveRecentGame(false)) return BOOL.FALSE;
	clearTimeout(SearchTimer);
	SearchTimer = null;
	HintsRemaining = HintLimit;
	srch_thinking = BOOL.FALSE;
	$("body").removeClass("engine-thinking");
	$("#Board").attr("aria-busy", "false");
	ParseFen(START_FEN);
	CurrentGameFen = START_FEN;
	CurrentGameResult = "*";
	RecentGameId = null;
	ResultDialogShown = false;
	MoveRecords = [];
	ClearPremove();
	UserMove.from = SQUARES.NO_SQ;
	UserMove.to = SQUARES.NO_SQ;
	PrintBoard();		
	SetInitialBoardPieces();
	GameController.PlayerSide = brd_side;
	CheckAndSet();	
	GameController.GameSaved = BOOL.FALSE;
	UpdateMoveHistory();
	ConfigureClock($("#ClockPreset").val());
	ApplyGameMode($("#GameModeChoice").val());
	var flip = GameMode == "human-engine" && GameController.PlayerSide == COLOURS.BLACK;
	if((GameController.BoardFlipped == BOOL.TRUE) != flip) $("#FlipButton").click();
	StartClock();
	ContinueModeAfterMove();
	return BOOL.TRUE;
}

$("#NewGameButton").click(function () {	
	if(NewGame() == BOOL.TRUE) newGameAjax();
});

function newGameAjax() {
	console.log('new Game Ajax');
	/*$.ajax({
		url : "insertNewGame.php",
		cache: false
		}).done(function( html ) {
		  console.log('result:' + html);
		});*/
}

function initBoardSquares() {
	var light = 0;
	var rankName;
	var fileName;
	var divString;
	var lightString;
	var lastLight=0;
	$(".Square").remove();
	for(rankIter = RANKS.RANK_8; rankIter >= RANKS.RANK_1; rankIter--) {	
		light = lastLight ^ 1;
		lastLight ^= 1;
		rankName = "rank" + (rankIter + 1);			
		for(fileIter = FILES.FILE_A; fileIter <= FILES.FILE_H; fileIter++) {			
		    fileName = "file" + (fileIter + 1);
		    if(light==0) lightString="Light";
			else lightString="Dark";
			divString = "<div class=\"Square clickElement " + rankName + " " + fileName + " " + lightString + "\" data-game-square=\"" + FR2SQ(fileIter, rankIter) + "\" role=\"gridcell\" aria-selected=\"false\" tabindex=\"" + (fileIter == FILES.FILE_A && rankIter == RANKS.RANK_8 ? "0" : "-1") + "\">";
			if(fileIter == FILES.FILE_A) divString += "<span class=\"board-coordinate rank-coordinate\" aria-hidden=\"true\"></span>";
			if(rankIter == RANKS.RANK_1) divString += "<span class=\"board-coordinate file-coordinate\" aria-hidden=\"true\"></span>";
			divString += "</div>";
			light ^= 1;
			$("#Board").append(divString);
		}
	}
	UpdateSquareCoordinates();
}

function UpdateSquareCoordinates() {
	$(".Square").each(function() {
		var $square = $(this);
		var square = DisplaySquare(parseInt($square.attr("data-game-square"), 10));
		var piece = brd_pieces[square];
		var pieceNames = ["", "pawn", "knight", "bishop", "rook", "queen", "king", "pawn", "knight", "bishop", "rook", "queen", "king"];
		var description = piece ? (PieceCol[piece] == COLOURS.WHITE ? "White " : "Black ") + pieceNames[piece] : "empty";
		$square.attr("aria-label", PrSq(square) + ", " + description);
		$square.find(".rank-coordinate").text(RankChar[RanksBrd[square]]);
		$square.find(".file-coordinate").text(FileChar[FilesBrd[square]]);
	});
}

function ClearAllPieces() {
	console.log("Removing pieces");
	$(".Piece").remove();
}

function SetInitialBoardPieces() {
	ClearHint();
	var sq;
	var sq120;
	var file,rank;	
	var rankName;
	var fileName;
	var imageString;
	var pieceFileName;
	var pce;
	ClearAllPieces();
	for( sq = 0; sq < 64; ++sq) {
		
		sq120 = SQ120(sq);
		
		pce = brd_pieces[sq120]; // crucial here
		
		if(pce>=PIECES.wP && pce<=PIECES.bK) {				
			AddGUIPiece(sq120, pce);
		}
	}
	$(".Square.LastMove, .Square.SqSelected").removeClass("LastMove SqSelected").attr("aria-selected", "false");
	ClearMoveGuide();
	LastMoveTrail = null;
	$(".MoveTrail").remove();
	UpdateCheckIndicators();

}