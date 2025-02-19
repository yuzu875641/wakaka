// ============================
// Geminiなど。AI機能
// ============================

const axios = require('axios');
const geminiAPIKey = process.env.GEMINI_API;

const messageedit = require('../suisho/message');
const getCWdata = require('../suisho/cwdata');

//gemini
async function generateGemini(body, message, messageId, roomId, accountId) {
  try {
    message = "あなたはトークルーム「無法地帯」のボットの和歌です。チャットボットで、顔文字を使うことが好きです。以下のメッセージに対して200字以下で返答して下さい:" + message;
    const response = await axios.post(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${geminiAPIKey}`,
      {
        contents: [
          {
            parts: [
              {
                text: message,
              },
            ],
          },
        ],
      },
      {
        headers: {
          "Content-Type": "application/json",
        },
      }
    );

    const responseContent = response.data.candidates[0].content;
    let responseParts = responseContent.parts.map((part) => part.text).join("\n");
    responseParts = responseParts.replace(/\*/g, "");

    await messageedit.sendchatwork(`[rp aid=${accountId} to=${roomId}-${messageId}][pname:${accountId}]さん\n${responseParts}`, roomId);
  } catch (error) {
    console.error('エラーが発生しました:', error.response ? error.response.data : error.message);

    await messageedit.sendchatwork(`[rp aid=${accountId} to=${roomId}-${messageId}][pname:${accountId}]さん\nエラーが発生しました。`, roomId);
  }
}

//会話
async function chatwithAI(roomId) {
  try {
    const messages = await getCWdata.msLogsLow(roomId);
    const cleanedMessages = messages.map(message => {
    const cleanedText = message.body;
    const acName = message.account.name;
      return `${acName}:${cleanedText}`;
    });
  const textData = cleanedMessages.join('/');
    console.log(textData);
    const response = await axios.post(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${geminiAPIKey}`,
      {
        contents: [
          {
            parts: [
              {
                text: `あなたは和歌と言うチャットボットで、顔文字を使うことが好きです。あなたも掲示板の一員として、45字以内でチャットしてください。突発的なことを言ったり、面白いことを言ってみると良いかも。以下が掲示板のメッセージです。掲示板のメッセージは「名前:メッセージ/」のように「/」で区切って記述していて、下にあるものほど最新のコメントになっています。${textData}`,
              },
            ],
          },
        ],
      },
      {
        headers: {
          "Content-Type": "application/json",
        },
      }
    );

    const responseContent = response.data.candidates[0].content;
    let responseParts = responseContent.parts.map((part) => part.text).join("\n");
    responseParts = responseParts.replace(/\*/g, "");
    responseParts = responseParts.replace(/和歌:/g, "");
    
    await messageedit.sendchatwork(`${responseParts}`, roomId);
  } catch (error) {
    console.error('エラーが発生しました:', error.response ? error.response.data : error.message);
    return;
  }
}

//DeepSeek
async function deepseek(body, message, messageId, roomId, accountId) {
  try {
    const seed = Math.floor(Math.random() * 1000000) + 1;
    const res = await axios.get(`https://text.pollinations.ai/${encodeURIComponent(message)}?model=deepseek-r1&seed=${seed}`)
    const text1 = res.data;
    const thinkIndex = text1.indexOf('</think>');
    const text2 =  text1.slice(thinkIndex + '</think>'.length);
    const text = text2.replace(/^[\s\r\n]+/, '');
    
    await messageedit.sendchatwork(`[rp aid=${accountId} to=${roomId}-${messageId}][pname:${accountId}]さん\n${text}`, roomId);
  } catch (error) {
    await messageedit.sendchatwork(`[rp aid=${accountId} to=${roomId}-${messageId}][pname:${accountId}]さん\nエラーが発生しました。`, roomId);
    console.error('エラーが発生しました:', error.response ? error.response.data : error.message);
    return;
  }
}

module.exports = {
    generateGemini,
    chatwithAI,
    deepseek
};