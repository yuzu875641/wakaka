// ============================
// メンションを受けた際の処理。
// ============================

const reqcheck = require('../middleware/sign');

const sccheck = require('../suisho/sccheck');
const messageedit = require('../suisho/message');

const CWinfoplay = require('../module/CWinfo');
const wakameAI = require('../module/gemini');
const jouchowakame = require('../module/joucho');
const wakamemiaq = require('../module/miaq');
const omikuji = require('../module/omikuji');
const wakameSetUp = require('../module/setup');
const wakametube = require('../module/wakametube');
const ranking = require('../module/tops');

const urlFile = require('../module/plus/file');

const jihouchan = require('../webhook/jihou');
const doujin = require('../jihou/h');

const restartok = require('../server/restart');

//コマンドリスト
const commands = {
  "ヘルプ": wakameSetUp.wakamehelp,
  "youtube": wakametube.getwakametube,
  "ai": wakameAI.generateGemini,
  "deepseek": wakameAI.deepseek,
  "カス文章": wakameAI.kasu,
  "miaq": wakamemiaq,
  "おみくじ": omikuji.omikuji,
  "アカウントくじ": omikuji.userkuji,
  "ランダムユーザー": CWinfoplay.RandomMember,
  "memberinfos": CWinfoplay.Memberinfos,
  "membericon": CWinfoplay.Membericon,
  "roominfo": CWinfoplay.Roominfo,
  "roominfos": CWinfoplay.Roominfos,
  "roomicon": CWinfoplay.Roomicon,
  "file": urlFile.file,
  "htmlget": jouchowakame.htmlget,
  "shotget": jouchowakame.shotget,
  "imageAI": jouchowakame.imageAI,
  "ggimage": jouchowakame.ggimageAI,
  "時報": jihouchan.jihoum,
  "image": jihouchan.omakasendFile,
  "harusame": jihouchan.rimage,
  "gif": jihouchan.gif,
  "キャラ": jihouchan.waifu,
  "同人": doujin.search,
  "tops": ranking.topNeo,
  "topshack": ranking.topNeoHack,
  "topfile": ranking.topFile,
  "restart": restartok
};

//コマンド
function getCommand(body) {
  const pattern = /\/(.*?)\//;
  const match = body.match(pattern);
  return match ? match[1] : null;
}

async function mentionWebhook(req, res) {
  const c = await reqcheck(req);
  if (c !== "ok") {
    return res.sendStatus(400);
  }
  
    const accountId = req.body.webhook_event.from_account_id;
    const roomId = req.body.webhook_event.room_id;
    const messageId = req.body.webhook_event.message_id;
    const body = req.body.webhook_event.body;  
    const message = body.replace(/\[To:\d+\]和歌さん|\/.*?\/|\s+/g, "");

    try {
        if (body.includes("削除")) {
            await messageedit.deleteMessages(body, message, messageId, roomId, accountId);
            return res.sendStatus(200);
        }
      
        if (body.includes("ok")) {
            await doujin.wakamedo(body, message, messageId, roomId, accountId);
            return res.sendStatus(200);
        }

        if (body.includes("[rp aid=9912086]")) {
            return res.sendStatus(200);
        }

        if (body.includes("toall")) {
            if(roomId === 382774811){
            await jihouchan.omakasendFile("", "", messageId, roomId, accountId);
            }
            return res.sendStatus(200);
        }

        const command = getCommand(body);
        if (command && commands[command]) {
            await commands[command](body, message, messageId, roomId, accountId);
        } else if (command) {
            await messageedit.sendchatwork(
                `[rp aid=${accountId} to=${roomId}-${messageId}][pname:${accountId}]さん\n存在しないコマンドです`,
                roomId
            );
        }

        res.sendStatus(200);
    } catch (error) {
        console.error('Error processing webhook:', error);
        res.sendStatus(500);
    }
}

module.exports = {
    mentionWebhook,
    getCommand
};