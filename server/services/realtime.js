let io = null;
exports.setIO = (instance) => { io = instance; };
exports.getIO = () => io;
exports.emitTo = (room, event, payload) => { if (io) io.to(room).emit(event, payload); };
