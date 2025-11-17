// Proxy exports to keep existing socket setup but match required structure
export { io, app, server, getReceiverSocketId } from "../lib/socket.js";

// Additional real-time game/typing events can be handled via io in this module if needed.
