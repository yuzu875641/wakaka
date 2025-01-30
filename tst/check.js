const verifySignature = require('./module/verifySignature');



    const signature = req.headers['chatwork_webhook_signature'];
    const checkbody = JSON.stringify(req.body);
　　 console.log(signature);
    console.log(checkbody);
    if (!await sccheck(checkbody, signature)) {
        console.error('不正なリクエスト');
        return res.sendStatus(403);
    }