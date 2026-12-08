import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Swords, RotateCcw, ArrowRight, Sparkles, Lightbulb } from "lucide-react";
import { playTactileClick, playTactilePop, playTactileTick, playCelebrationChord } from "@/lib/sound";
import { useChessRapidElo } from "@/lib/chess";

export const OPEN_CHESS_EVENT = "zhayon:open-chess";

export function openChessPuzzleModal(): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(OPEN_CHESS_EVENT));
  }
}

type PieceCode = "wK" | "wQ" | "wR" | "wB" | "wN" | "wP" | "bK" | "bQ" | "bR" | "bB" | "bN" | "bP";

interface Puzzle {
  id: number;
  title: string;
  subtitle: string;
  hint: string;
  notation: string;
  /** Map of "row,col" (row 0 = rank 8, col 0 = file a) -> PieceCode */
  pieces: Record<string, PieceCode>;
  solution: {
    from: [number, number];
    to: [number, number];
  };
}

const PIECE_GLYPHS: Record<PieceCode, string> = {
  wK: "♔",
  wQ: "♕",
  wR: "♖",
  wB: "♗",
  wN: "♘",
  wP: "♙",
  bK: "♚",
  bQ: "♛",
  bR: "♜",
  bB: "♝",
  bN: "♞",
  bP: "♟",
};

const FILES = ["a", "b", "c", "d", "e", "f", "g", "h"];

/**
 * Three classic, mathematically verified Mate-in-1 puzzles (White to move).
 */
const PUZZLES: Puzzle[] = [
  {
    id: 1,
    title: "Back-Rank Mate",
    subtitle: "White to move · Mate in 1",
    hint: "Black's king is trapped behind its own pawns on the 8th rank.",
    notation: "Rd8#",
    pieces: {
      "0,6": "bK", // g8
      "1,5": "bP", // f7
      "1,6": "bP", // g7
      "1,7": "bP", // h7
      "7,3": "wR", // d1
      "7,6": "wK", // g1
      "6,5": "wP", // f2
      "6,6": "wP", // g2
      "6,7": "wP", // h2
    },
    solution: { from: [7, 3], to: [0, 3] }, // Rd1 -> d8#
  },
  {
    id: 2,
    title: "Kiss of Death",
    subtitle: "White to move · Mate in 1",
    hint: "Your bishop on b2 guards the critical square right in front of Black's king.",
    notation: "Qg7#",
    pieces: {
      "0,6": "bK", // g8
      "0,5": "bR", // f8
      "1,5": "bP", // f7
      "1,7": "bP", // h7
      "2,5": "wQ", // f6
      "6,1": "wB", // b2
      "7,6": "wK", // g1
      "6,5": "wP", // f2
      "6,6": "wP", // g2
      "6,7": "wP", // h2
    },
    solution: { from: [2, 5], to: [1, 6] }, // Qf6 -> g7#
  },
  {
    id: 3,
    title: "Arabian Mate",
    subtitle: "White to move · Mate in 1",
    hint: "Your knight on f6 controls both g8 and h7 — bring the rook to deliver the final blow.",
    notation: "Rh7#",
    pieces: {
      "0,7": "bK", // h8
      "2,0": "bP", // a6
      "1,0": "wR", // a7
      "2,5": "wN", // f6
      "7,6": "wK", // g1
      "6,6": "wP", // g2
      "6,7": "wP", // h2
    },
    solution: { from: [1, 0], to: [1, 7] }, // Ra7 -> h7#
  },
];

export function ChessPuzzleModal() {
  const rapidElo = useChessRapidElo();
  const [isOpen, setIsOpen] = useState(false);
  const [puzzleIdx, setPuzzleIdx] = useState(0);
  const [selected, setSelected] = useState<[number, number] | null>(null);
  const [solved, setSolved] = useState(false);
  const [wrongFlash, setWrongFlash] = useState(false);
  const [showHint, setShowHint] = useState(false);

  const puzzle = PUZZLES[puzzleIdx];

  useEffect(() => {
    const onOpen = () => {
      playTactilePop();
      setIsOpen(true);
    };
    window.addEventListener(OPEN_CHESS_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_CHESS_EVENT, onOpen);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setIsOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen]);

  const resetBoard = (nextIdx: number = puzzleIdx) => {
    setPuzzleIdx(nextIdx);
    setSelected(null);
    setSolved(false);
    setWrongFlash(false);
    setShowHint(false);
  };

  // Compute current board pieces (apply winning move when solved)
  const currentPieces: Record<string, PieceCode> = { ...puzzle.pieces };
  if (solved) {
    const fromKey = `${puzzle.solution.from[0]},${puzzle.solution.from[1]}`;
    const toKey = `${puzzle.solution.to[0]},${puzzle.solution.to[1]}`;
    const movedPiece = currentPieces[fromKey];
    delete currentPieces[fromKey];
    if (movedPiece) {
      currentPieces[toKey] = movedPiece;
    }
  }

  const handleSquareClick = (r: number, c: number) => {
    if (solved) return;
    const key = `${r},${c}`;
    const piece = currentPieces[key];

    // Selecting a White piece
    if (piece && piece.startsWith("w")) {
      playTactileTick();
      if (selected && selected[0] === r && selected[1] === c) {
        setSelected(null);
      } else {
        setSelected([r, c]);
      }
      return;
    }

    // Attempting a move with a selected White piece
    if (selected) {
      const [sr, sc] = selected;
      const [solFromR, solFromC] = puzzle.solution.from;
      const [solToR, solToC] = puzzle.solution.to;

      if (sr === solFromR && sc === solFromC && r === solToR && c === solToC) {
        setSolved(true);
        setSelected(null);
        setWrongFlash(false);
        playCelebrationChord();
      } else {
        playTactileClick();
        setSelected(null);
        setWrongFlash(true);
        window.setTimeout(() => setWrongFlash(false), 500);
      }
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-[100] bg-black/65 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setIsOpen(false)}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{
              opacity: 1,
              scale: 1,
              y: 0,
              x: wrongFlash ? [-6, 6, -4, 4, 0] : 0,
            }}
            exit={{ opacity: 0, scale: 0.96, y: 6 }}
            transition={{ duration: wrongFlash ? 0.35 : 0.18 }}
            className="w-full max-w-sm rounded-2xl border border-border bg-background shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="px-4 py-3.5 border-b border-border bg-card/25 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Swords size={15} className="text-muted-foreground" />
                <div>
                  <h3 className="font-serif text-lg leading-none font-medium text-foreground">
                    {puzzle.title}
                  </h3>
                  <p className="font-mono text-[11px] text-muted-foreground mt-1">
                    {puzzle.subtitle} · #{puzzle.id}/{PUZZLES.length}
                    {rapidElo !== null ? ` · Rapid ${rapidElo}` : ""}
                  </p>
                </div>
              </div>
              <button
                onClick={() => {
                  playTactileClick();
                  setIsOpen(false);
                }}
                className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-card transition-colors cursor-pointer"
                aria-label="Close chess puzzle"
              >
                <X size={16} />
              </button>
            </div>

            {/* Chessboard */}
            <div className="p-4">
              <div className="aspect-square w-full rounded-xl overflow-hidden border border-border shadow-inner grid grid-cols-8 grid-rows-8 select-none">
                {Array.from({ length: 8 }, (_, r) =>
                  Array.from({ length: 8 }, (_, c) => {
                    const isLight = (r + c) % 2 === 0;
                    const key = `${r},${c}`;
                    const piece = currentPieces[key];
                    const isSelected = selected && selected[0] === r && selected[1] === c;
                    const isWinningSquare =
                      solved &&
                      ((puzzle.solution.to[0] === r && puzzle.solution.to[1] === c) ||
                        (puzzle.solution.from[0] === r && puzzle.solution.from[1] === c));
                    const isWhitePiece = piece?.startsWith("w");

                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => handleSquareClick(r, c)}
                        aria-label={`${FILES[c]}${8 - r}${piece ? ` ${piece}` : ""}`}
                        className={`relative flex items-center justify-center text-2xl sm:text-[28px] leading-none transition-colors ${
                          isSelected
                            ? "bg-amber-400/55 dark:bg-amber-500/45"
                            : isWinningSquare
                              ? "bg-emerald-500/35 dark:bg-emerald-500/30"
                              : isLight
                                ? "bg-stone-200/90 dark:bg-zinc-700/70"
                                : "bg-stone-400/75 dark:bg-zinc-900/90"
                        } ${isWhitePiece && !solved ? "cursor-pointer hover:brightness-105" : selected && !solved ? "cursor-pointer" : "cursor-default"}`}
                      >
                        {/* Rank & file micro-labels */}
                        {c === 0 && (
                          <span className="absolute top-0.5 left-1 font-mono text-[8px] opacity-45 pointer-events-none text-foreground">
                            {8 - r}
                          </span>
                        )}
                        {r === 7 && (
                          <span className="absolute bottom-0.5 right-1 font-mono text-[8px] opacity-45 pointer-events-none text-foreground">
                            {FILES[c]}
                          </span>
                        )}

                        {piece && (
                          <span
                            className={
                              isWhitePiece
                                ? "text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)]"
                                : "text-zinc-950 dark:text-zinc-950 drop-shadow-[0_0_2px_rgba(255,255,255,0.45)]"
                            }
                          >
                            {PIECE_GLYPHS[piece]}
                          </span>
                        )}
                      </button>
                    );
                  })
                )}
              </div>

              {/* Status & Feedback */}
              <div className="mt-3.5 min-h-[44px] flex items-center justify-between gap-2">
                {solved ? (
                  <div className="flex items-center gap-2 text-xs text-emerald-600 dark:text-emerald-400 font-mono">
                    <Sparkles size={14} className="shrink-0" />
                    <span>
                      Checkmate! <strong>{puzzle.notation}</strong> — sharp eye.
                    </span>
                  </div>
                ) : wrongFlash ? (
                  <p className="text-xs font-mono text-amber-600 dark:text-amber-400">
                    Not checkmate — try another square.
                  </p>
                ) : showHint ? (
                  <p className="text-xs text-muted-foreground leading-snug">{puzzle.hint}</p>
                ) : (
                  <p className="text-xs text-muted-foreground font-mono">
                    Tap a white piece, then its winning square.
                  </p>
                )}
              </div>

              {/* Controls */}
              <div className="mt-3 pt-3 border-t border-border/50 flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      playTactileTick();
                      setShowHint((v) => !v);
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-border/60 bg-card/40 hover:bg-card text-xs font-mono text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                  >
                    <Lightbulb size={12} />
                    <span>Hint</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      playTactileClick();
                      resetBoard(puzzleIdx);
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-border/60 bg-card/40 hover:bg-card text-xs font-mono text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                  >
                    <RotateCcw size={12} />
                    <span>Reset</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    playTactileClick();
                    resetBoard((puzzleIdx + 1) % PUZZLES.length);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-foreground text-background text-xs font-medium hover:opacity-90 active:scale-95 transition-all cursor-pointer"
                >
                  <span>{solved ? "Next Puzzle" : "Skip"}</span>
                  <ArrowRight size={12} />
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
