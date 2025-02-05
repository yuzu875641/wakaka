

async function mentionWebhook(req, res) {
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
        res.sendStatus(200);
    } catch (error) {
        console.error('Error processing webhook:', error);
        res.sendStatus(500);
    }
}



module.exports = {
    mentionWebhook
};