var UserMove = {};
UserMove.from = SQUARES.NO_SQ;
UserMove.to = SQUARES.NO_SQ;
var LastMoveTrail = null;

var MirrorFiles = [ FILES.FILE_H, FILES.FILE_G, FILES.FILE_F, FILES.FILE_E, FILES.FILE_D, FILES.FILE_C, FILES.FILE_B, FILES.FILE_A ];
var MirrorRanks = [ RANKS.RANK_8, RANKS.RANK_7, RANKS.RANK_6, RANKS.RANK_5, RANKS.RANK_4, RANKS.RANK_3, RANKS.RANK_2, RANKS.RANK_1 ];

function SyncCompactHUD() {
	$("#CompactBest").text($("#BestOut").text());
	$("#CompactDepth").text($("#DepthOut").text());
	$("#CompactScore").text($("#ScoreOut").text());
	$("#CompactTime").text($("#TimeOut").text());
	var status = $("#GameStatus").text();
	$("#CompactStatus").text(status).toggleClass("is-warning", status.indexOf("CHECK") != -1 || status.indexOf("GAME OVER") != -1);
}

function SetFocusMode(enabled) {
	enabled = !!enabled;
	$("body").toggleClass("focus-mode", enabled);
	$("#ShowControlsButton").attr("aria-expanded", enabled ? "false" : "true");
	$("#RightColumn").attr("aria-hidden", enabled ? "true" : "false");
	SyncCompactHUD();
}

$("#HideControlsButton").click(function() {
	SetFocusMode(BOOL.TRUE);
});

$("#ShowControlsButton").click(function() {
	SetFocusMode(BOOL.FALSE);
});

function MIRROR120(sq) {
	var file = MirrorFiles[FilesBrd[sq]];
	var rank = MirrorRanks[RanksBrd[sq]];
	return FR2SQ(file,rank);
}

$("#SetFen").click(function () {
	var fenStr = $("#fenIn").val();	
	ParseFen(fenStr);
	UserMove.from = SQUARES.NO_SQ;
	UserMove.to = SQUARES.NO_SQ;
	PrintBoard();		
	SetInitialBoardPieces();	
	GameController.PlayerSide = brd_side;	
	CheckAndSet();	
	EvalPosition();	
	//PerftTest(5);
	newGameAjax();	 
});

function CheckResult() {

    if (brd_fiftyMove > 100) {
     $("#GameStatus").text("GAME DRAWN {fifty move rule}"); 
     return BOOL.TRUE;
    }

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
	
	if(found != 0) return BOOL.FALSE;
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
	var checkState = UpdateCheckIndicators();
	if(gameEnded != BOOL.TRUE) {
		GameController.GameOver = BOOL.FALSE;
		$("#GameStatus").text(checkState.inCheck ? "CHECK — " + (brd_side == COLOURS.WHITE ? "White" : "Black") + " king" : "");
	} else {
		GameController.GameOver = BOOL.TRUE;
		GameController.GameSaved = BOOL.TRUE; // save the game here
	}
	//var fenStr = BoardToFen();
	 $("#currentFenSpan").text(BoardToFen());
	 SyncCompactHUD();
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
		
		if(GameController.GameOver != BOOL.TRUE) {				
			srch_thinking = BOOL.TRUE;
			ClearMoveGuide();
			$(".Square.SqSelected").removeClass("SqSelected");
			UserMove.from = SQUARES.NO_SQ;
			UserMove.to = SQUARES.NO_SQ;
			$("body").addClass("engine-thinking");
			$("#Board").attr("aria-busy", "true");
			$("#EngineState").text("Thinking…");
			setTimeout( function() {StartSearch(); }, 200);
		}
}

function MakeUserMove() {
	if(UserMove.from != SQUARES.NO_SQ && UserMove.to != SQUARES.NO_SQ) {
		console.log("User Move:" + PrSq(UserMove.from) + PrSq(UserMove.to));
		
		var parsed = ParseMove(UserMove.from,UserMove.to);
		
		DeselectSq(UserMove.from);
		DeselectSq(UserMove.to);
		ClearMoveGuide();
		
		console.log("Parsed:" + parsed);
		
		if(parsed != NOMOVE) {
			MakeMove(parsed);
			MoveGUIPiece(parsed);
			CheckAndSet();
			PreSearch();
		}
		
		UserMove.from = SQUARES.NO_SQ;
		UserMove.to = SQUARES.NO_SQ; 	
	}
}

$(document).on('click','.Square', function (e) {	
	console.log("Square Click");
	if(srch_thinking == BOOL.FALSE && GameController.PlayerSide == brd_side) {
		var clicked = ClickedSquare(e.pageX, e.pageY);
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

function AddGUIPiece(sq,pce,animate) {
	var displaySq = DisplaySquare(sq);
	var rank = RanksBrd[displaySq];
	var file = FilesBrd[displaySq];
	var rankName = "rank" + (rank + 1);	
	var fileName = "file" + (file + 1);	
	var pieceFileName = "images/" + SideChar[PieceCol[pce]] + PceChar[pce].toUpperCase() + ".png";
	var image = $("<img>", {
		src: pieceFileName,
		"class": "Piece " + rankName + " " + fileName + (animate ? " Captured" : ""),
		alt: "",
		"data-game-square": sq,
		draggable: false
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

function MoveGUIPiece(move) {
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
}

function DeselectSq(sq) {
	$(".Square[data-game-square='" + DisplaySquare(sq) + "']").removeClass("SqSelected");
}

function SetSqSelected(sq) {
	$(".Square[data-game-square='" + DisplaySquare(sq) + "']").addClass("SqSelected");
}

function StartSearch() {
	srch_depth = MAXDEPTH;
	var t = $.now();
	var tt = $('#ThinkTimeChoice').val();
	console.log("time:" + t + " TimeChoice:" + tt);
	srch_time = parseInt(tt) * 1000;
	SearchPosition(); 	
	
	// TODO MakeMove here on internal board and GUI
	MakeMove(srch_best);
	MoveGUIPiece(srch_best);	
	$("body").removeClass("engine-thinking");
	$("#Board").attr("aria-busy", "false");
	$("#EngineState").text("Ready to play");
	CheckAndSet();
}

$("#TakeButton").click(function () {	
	console.log('TakeBack request... brd_hisPly:' + brd_hisPly);
	if(brd_hisPly > 0) {
		TakeMove();
		brd_ply = 0;
		SetInitialBoardPieces();
		$("#currentFenSpan").text(BoardToFen());
		CheckAndSet();
	}
});

$("#SearchButton").click(function () {	
	GameController.PlayerSide = brd_side^1;
	PreSearch();	
});

$("#FlipButton").click(function () {	
	GameController.BoardFlipped ^= 1;
	console.log("Flipped:" + GameController.BoardFlipped);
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
	$(".Square.SqSelected, .Square.LastMove").removeClass("SqSelected LastMove");
	ClearMoveGuide();
	$(".Piece").each(function() {
		PositionGUIPiece($(this), parseInt($(this).attr("data-game-square"), 10), BOOL.TRUE);
	});
	DrawMoveTrail();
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
	ParseFen(START_FEN);
	UserMove.from = SQUARES.NO_SQ;
	UserMove.to = SQUARES.NO_SQ;
	PrintBoard();		
	SetInitialBoardPieces();
	GameController.PlayerSide = brd_side;
	CheckAndSet();	
	GameController.GameSaved = BOOL.FALSE;
}

$("#NewGameButton").click(function () {	
	NewGame();
	newGameAjax();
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
			divString = "<div class=\"Square clickElement " + rankName + " " + fileName + " " + lightString + "\" data-game-square=\"" + FR2SQ(fileIter, rankIter) + "\" role=\"gridcell\" aria-label=\"" + PrSq(FR2SQ(fileIter, rankIter)) + "\"/>";
			light ^= 1;
			$("#Board").append(divString);
		}
	}	
}

function ClearAllPieces() {
	console.log("Removing pieces");
	$(".Piece").remove();
}

function SetInitialBoardPieces() {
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
	$(".Square.LastMove, .Square.SqSelected").removeClass("LastMove SqSelected");
	ClearMoveGuide();
	LastMoveTrail = null;
	$(".MoveTrail").remove();
	UpdateCheckIndicators();

}