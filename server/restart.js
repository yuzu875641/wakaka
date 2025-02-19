const { exec } = require('child_process');

function restartServer() {
  const Command = 'enable-pnpm';

  exec(Command, (error, stdout, stderr) => {
    if (error) {
      console.error(`サーバーの再起動に失敗: ${error}`);
      return;
    }
    console.log(`サーバーが再起動おけ: ${stdout}`);
    if (stderr) {
      console.error(`(u_u): ${stderr}`);
    }
  });
}

module.exports = restartServer;