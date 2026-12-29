$(document).ajaxComplete(function() {
  	
  	
});

$(function() {
	init();
	$('#fenIn').val(START_FEN);
	var savedThinkTime = localStorage.getItem("chaturanga-think-time");
	if(savedThinkTime) $("#ThinkTimeChoice").val(savedThinkTime);
	var savedGuide = localStorage.getItem("chaturanga-show-guide");
	if(savedGuide !== null) $("#ShowMoveGuide").prop("checked", savedGuide != "false");
	var savedMode = localStorage.getItem("chaturanga-game-mode");
	if(savedMode) $("#GameModeChoice").val(savedMode);
	var savedSide = localStorage.getItem("chaturanga-player-side");
	if(savedSide == "white" || savedSide == "black") $("#PlayerSideChoice").val(savedSide);
	var savedClockPreset = localStorage.getItem("chaturanga-clock-choice-v2");
	$("#ClockPreset").val(savedClockPreset || (savedMode && savedMode != "human-engine" ? "blitz" : "off"));
	var savedDifficulty = localStorage.getItem("chaturanga-difficulty");
	if(savedDifficulty) {
		$("#DifficultyChoice").val(savedDifficulty);
		ApplyDifficulty(savedDifficulty);
	}
	InitializeAppearance();
	InitializeHighContrastBoard();
	InitializeMotionPreference();
	InitializeRecentGames();
	NewGame();
	newGameAjax();
	var muted = localStorage.getItem("chaturanga-muted") == "true";
	$("#SoundMuted").prop("checked", muted);
	$("#SoundPreferenceLabel").text(muted ? "Sound effects muted" : "Sound effects enabled");
	SetFocusMode(localStorage.getItem("chaturanga-focus") != "false");
	$(document).on("keydown", HandleFocusShortcut);
	$("#CopyFenButton").on("click", CopyCurrentFen);
	$("#PrintNotationButton").on("click", PrintGameNotation);
	
	$("#ThinkTimeChoice").on("change", function() {
		localStorage.setItem("chaturanga-think-time", $(this).val());
	});

	$("#ShowMoveGuide").on("change", function() {
		localStorage.setItem("chaturanga-show-guide", $(this).prop("checked") ? "true" : "false");
	});
	$("#ClockPreset").on("change", function() {
		ConfigureClock($(this).val());
		StartClock();
	});
	$("#GameModeChoice").on("change", function() {
		ApplyGameMode($(this).val());
		ContinueModeAfterMove();
	});
	$("#PlayerSideChoice").on("change", function() {
		localStorage.setItem("chaturanga-player-side", $(this).val());
	});
	$("#DifficultyChoice").on("change", function() {
		ApplyDifficulty($(this).val());
	});
	$("#BoardThemeChoice").on("change", function() {
		var theme = $(this).val();
		if(ApplyBoardTheme(theme)) localStorage.setItem("chaturanga-board-theme", theme);
	});
	$("#PieceSetChoice").on("change", function() {
		var pieceSet = $(this).val();
		if(ApplyPieceSet(pieceSet)) localStorage.setItem("chaturanga-piece-set", pieceSet);
	});
	$("#SoundMuted").on("change", function() {
		var isMuted = $(this).prop("checked");
		localStorage.setItem("chaturanga-muted", isMuted ? "true" : "false");
		$("#SoundPreferenceLabel").text(isMuted ? "Sound effects muted" : "Sound effects enabled");
	});
	
	$.ajax({
		url : "bookXml.xml",
		cache : false,
		dataType: "xml",
		success: function (xml) {				
			console.log("Read success");
			$(xml).find('line').each(function() {	
				var trimmed = $(this).text();
				trimmed = $.trim(trimmed);						
				brd_bookLines.push(trimmed);
			});
			GameController.BookLoaded = BOOL.TRUE;
			$('#LoadingBook').remove();
			console.log("Book length: " + brd_bookLines.length + " entries");
	
			for(var i = 0; i <brd_bookLines.length; ++i) {
			//	console.log('Array: ' + brd_bookLines[i]);
			}
		}
	});
	
	
});

function PrintGameNotation() {
	$("#PrintNotationStatus").text("");
	try {
		window.print();
	} catch(error) {
		console.error("Unable to print game notation", error);
		$("#PrintNotationStatus").text("Unable to print notation. Download the PGN to save the game instead.");
	}
}

async function CopyCurrentFen() {
	$("#FenCopyStatus").text("");
	var fen = $("#currentFenSpan").text().trim();
	try {
		if(!fen) throw new Error("The current position is empty");
		if(!navigator.clipboard || typeof navigator.clipboard.writeText != "function") {
			throw new Error("Clipboard access is unavailable");
		}
		await navigator.clipboard.writeText(fen);
	} catch(error) {
		console.error("Unable to copy FEN", error);
		$("#FenCopyStatus").text("Unable to copy FEN. Select and copy the current position manually.");
		return;
	}
	$("#FenCopyStatus").text("FEN copied.");
}

function HandleFocusShortcut(event) {
	if(event.defaultPrevented || event.repeat || event.isComposing ||
		(event.originalEvent && (event.originalEvent.repeat || event.originalEvent.isComposing || event.originalEvent.defaultPrevented)) ||
		!event.altKey || !event.shiftKey || event.ctrlKey || event.metaKey ||
		(event.key != "o" && event.key != "O")) return;
	if(event.target.isContentEditable ||
		event.target.closest("input, textarea, select, [role='textbox']") ||
		document.querySelector("dialog[open]")) return;
	event.preventDefault();
	$("#ShowControlsButton").trigger("click").focus();
}

function InitializeHighContrastBoard() {
	var enabled = localStorage.getItem("chaturanga-high-contrast") == "true";
	$("body").attr("data-high-contrast", enabled ? "true" : "false");
	$("#HighContrastBoard").prop("checked", enabled).on("change", function() {
		var checked = $(this).prop("checked");
		$("body").attr("data-high-contrast", checked ? "true" : "false");
		localStorage.setItem("chaturanga-high-contrast", checked ? "true" : "false");
	});
}

function InitializeMotionPreference() {
	var preference = localStorage.getItem("chaturanga-motion") || "system";
	if(["system", "reduced", "full"].indexOf(preference) == -1) {
		console.error("Invalid saved motion preference:", preference);
		preference = "system";
	}
	$("body").attr("data-motion", preference);
	$("#MotionChoice").val(preference).on("change", function() {
		var choice = $(this).val();
		if(["system", "reduced", "full"].indexOf(choice) == -1) {
			console.error("Invalid motion preference:", choice);
			return;
		}
		$("body").attr("data-motion", choice);
		localStorage.setItem("chaturanga-motion", choice);
	});
}

function InitBoardVars() {

	var index = 0;
	for(index = 0; index < MAXGAMEMOVES; index++) {
		brd_history.push({
			move : NOMOVE,
			castlePerm : 0,
			enPas : 0,
			fiftyMove : 0,
			posKey : 0
		}); 
	}
	
	for(index = 0; index < PVENTRIES; index++) {
		brd_PvTable.push({
			move : NOMOVE,
			posKey : 0
		}); 
	}

}

function EvalInit() {
	var index = 0;
	
	for(index = 0; index < 10; ++index) {				
		PawnRanksWhite[index] = 0;			
		PawnRanksBlack[index] = 0;
	}
}

function InitHashKeys() {
    var index = 0;
	
	for(index = 0; index < 13 * 120; ++index) {				
		PieceKeys[index] = RAND_32();
	}
	
	SideKey = RAND_32();
	
	for(index = 0; index < 16; ++index) {
		CastleKeys[index] = RAND_32();
	}
}

function InitSq120To64() {

	var index = 0;
	var file = FILES.FILE_A;
	var rank = RANKS.RANK_1;
	var sq = SQUARES.A1;
	var sq64 = 0;
	for(index = 0; index < BRD_SQ_NUM; ++index) {
		Sq120ToSq64[index] = 65;
	}
	
	for(index = 0; index < 64; ++index) {
		Sq64ToSq120[index] = 120;
	}
	
	for(rank = RANKS.RANK_1; rank <= RANKS.RANK_8; ++rank) {
		for(file = FILES.FILE_A; file <= FILES.FILE_H; ++file) {
			sq = FR2SQ(file,rank);
			Sq64ToSq120[sq64] = sq;
			Sq120ToSq64[sq] = sq64;
			sq64++;
		}
	}
}

function InitFilesRanksBrd() {
	
	var index = 0;
	var file = FILES.FILE_A;
	var rank = RANKS.RANK_1;
	var sq = SQUARES.A1;
	var sq64 = 0;
	
	for(index = 0; index < BRD_SQ_NUM; ++index) {
		FilesBrd[index] = SQUARES.OFFBOARD;
		RanksBrd[index] = SQUARES.OFFBOARD;
	}
	
	for(rank = RANKS.RANK_1; rank <= RANKS.RANK_8; ++rank) {
		for(file = FILES.FILE_A; file <= FILES.FILE_H; ++file) {
			sq = FR2SQ(file,rank);
			FilesBrd[sq] = file;
			RanksBrd[sq] = rank;
		}
	}
}

function init() {	
	InitFilesRanksBrd();
	InitSq120To64();
	InitHashKeys();
	InitBoardVars();
	InitMvvLva();
	initBoardSquares();
	EvalInit();
	srch_thinking = BOOL.FALSE;
}