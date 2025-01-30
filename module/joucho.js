//============================
// 冗長。
// ============================

const filetocw = require('../suisho/file');

//html取得
async function htmlget(body, message, messageId, roomId, accountId) {
    await filetocw.sendHtmlFile(roomId, message, accountId, messageId)
  return;
}

module.exports = {
    htmlget,
};