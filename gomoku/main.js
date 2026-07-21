// ===== 游戏常量 =====
/** 棋盘大小（15×15标准五子棋棋盘） */
const BOARD_SIZE = 15;

/** 棋子状态 */
const EMPTY = 0;  // 空位
const BLACK = 1;  // 黑子
const WHITE = 2;  // 白子

/** 四个检测方向：水平、垂直、对角线（左上到右下）、反对角线（右上到左下） */
const DIRECTIONS = [
  [0, 1],   // 水平 →
  [1, 0],   // 垂直 ↓
  [1, 1],   // 对角线 ↘
  [1, -1],  // 反对角线 ↙
];

// ===== DOM 元素引用 =====
/** 棋盘容器元素 */
const boardEl = document.getElementById("board");
/** 回合指示器元素 */
const turnIndicator = document.getElementById("turn-indicator");
/** 胜利消息元素 */
const winMessage = document.getElementById("win-message");
/** 重置按钮元素 */
const resetBtn = document.getElementById("reset-btn");

// ===== 游戏状态 =====
/** 棋盘二维数组，board[row][col]，0=空，1=黑，2=白 */
let board = [];
/** 当前落子方：BLACK（黑先）或 WHITE */
let currentPlayer = BLACK;
/** 游戏是否已结束 */
let gameOver = false;
/** 获胜的棋子坐标列表 [{row, col}, ...] */
let winCells = [];

// ===== 核心函数 =====

/**
 * 初始化棋盘：创建二维数组并渲染DOM
 */
function initBoard() {
  // 创建15×15的空棋盘二维数组
  board = Array.from({ length: BOARD_SIZE }, () => Array(BOARD_SIZE).fill(EMPTY));
  currentPlayer = BLACK;
  gameOver = false;
  winCells = [];

  // 清空棋盘DOM
  boardEl.innerHTML = "";

  // 渲染225个棋盘交叉点单元格
  for (let row = 0; row < BOARD_SIZE; row++) {
    for (let col = 0; col < BOARD_SIZE; col++) {
      const cell = document.createElement("div");
      cell.className = "cell";
      // 通过data属性记录行列坐标，方便点击时获取
      cell.dataset.row = row;
      cell.dataset.col = col;
      // 绑定点击事件
      cell.addEventListener("click", () => handleCellClick(row, col));
      boardEl.appendChild(cell);
    }
  }

  updateStatus();
}

/**
 * 处理棋盘交叉点点击事件
 * @param {number} row - 行坐标
 * @param {number} col - 列坐标
 */
function handleCellClick(row, col) {
  // 游戏已结束或该位置已有棋子则忽略点击
  if (gameOver || board[row][col] !== EMPTY) return;

  // 落子
  placePiece(row, col);

  // 检测胜负
  const result = checkWin(row, col);
  if (result) {
    // 有人获胜
    gameOver = true;
    winCells = result;
    highlightWinCells();
    const winner = currentPlayer === BLACK ? "黑方" : "白方";
    winMessage.textContent = `🎉 ${winner}获胜！`;
    turnIndicator.textContent = "";
    return;
  }

  // 检测平局（棋盘已满）
  if (isBoardFull()) {
    gameOver = true;
    winMessage.textContent = "🤝 平局！";
    turnIndicator.textContent = "";
    return;
  }

  // 切换玩家
  currentPlayer = currentPlayer === BLACK ? WHITE : BLACK;
  updateStatus();
}

/**
 * 在指定位置落子
 * @param {number} row - 行坐标
 * @param {number} col - 列坐标
 */
function placePiece(row, col) {
  // 更新棋盘数据
  board[row][col] = currentPlayer;

  // 获取对应DOM单元格
  const cell = getCellElement(row, col);
  cell.classList.add("occupied");

  // 创建棋子DOM元素
  const piece = document.createElement("div");
  piece.className = currentPlayer === BLACK ? "piece black" : "piece white";
  cell.appendChild(piece);
}

/**
 * 检测从(row, col)出发是否有五连子
 * @param {number} row - 最后落子的行
 * @param {number} col - 最后落子的列
 * @returns {Array|null} 获胜的5个坐标数组，或null
 */
function checkWin(row, col) {
  const player = board[row][col];

  for (const [dr, dc] of DIRECTIONS) {
    // 从落子位置向两个方向延伸计数
    const cells = [[row, col]];

    // 正方向延伸
    for (let i = 1; i < 5; i++) {
      const r = row + dr * i;
      const c = col + dc * i;
      if (r >= 0 && r < BOARD_SIZE && c >= 0 && c < BOARD_SIZE && board[r][c] === player) {
        cells.push([r, c]);
      } else {
        break;
      }
    }

    // 反方向延伸
    for (let i = 1; i < 5; i++) {
      const r = row - dr * i;
      const c = col - dc * i;
      if (r >= 0 && r < BOARD_SIZE && c >= 0 && c < BOARD_SIZE && board[r][c] === player) {
        cells.unshift([r, c]);
      } else {
        break;
      }
    }

    // 如果该方向达到5连，返回获胜坐标
    if (cells.length >= 5) {
      return cells.map(([r, c]) => ({ row: r, col: c }));
    }
  }

  return null;
}

/**
 * 检查棋盘是否已满（平局判定）
 * @returns {boolean} 是否已满
 */
function isBoardFull() {
  return board.every(row => row.every(cell => cell !== EMPTY));
}

/**
 * 高亮显示获胜的5颗棋子
 */
function highlightWinCells() {
  for (const { row, col } of winCells) {
    const cell = getCellElement(row, col);
    const piece = cell.querySelector(".piece");
    if (piece) {
      piece.classList.add("win");
    }
  }
}

/**
 * 根据行列坐标获取对应的DOM单元格元素
 * @param {number} row - 行
 * @param {number} col - 列
 * @returns {Element} DOM元素
 */
function getCellElement(row, col) {
  return boardEl.children[row * BOARD_SIZE + col];
}

/**
 * 更新状态栏显示
 */
function updateStatus() {
  const playerName = currentPlayer === BLACK ? "黑方" : "白方";
  const pieceIcon = currentPlayer === BLACK ? "⚫" : "⚪";
  turnIndicator.textContent = `当前回合：${pieceIcon} ${playerName}`;
  winMessage.textContent = "";
}

/**
 * 重置游戏
 */
function resetGame() {
  initBoard();
}

// ===== 事件绑定 =====
resetBtn.addEventListener("click", resetGame);

// ===== 启动游戏 =====
initBoard();