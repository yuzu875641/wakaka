const filetocw = require('.../suisho/file');
const randomId = require('random-id');

var randomIdlen = 30;
var randomIdpattern = 'aA0'


async function file(body, url, messageId, roomId, accountId) {
  if (url) {
    const filename = randomId(randomIdlen, randomIdpattern);
    await filetocw.sendFile(roomId, url, filename, accountId, messageId);
  }
  return;
}

module.exports = {
    file
};