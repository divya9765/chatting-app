export const joinGameRoom = async (req, res) => {
  try {
    const { roomId } = req.params;
    // REST confirm join; actual room join via socket on client
    res.json({ roomId });
  } catch (e) {
    res.status(500).json({ message: "Failed to join room" });
  }
};

export const listGames = (req, res) => {
  res.json({ games: ["tic-tac-toe", "rock-paper-scissors"] });
};
