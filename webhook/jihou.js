
const wataame = process.env.CHATWORK_API_TOKEN;

async function jihou(req, res) {
  const Id = req.body.checkId;
  
  if (Id === 9912086) {
    return res.sendStatus(200);
  }

  res.sendStatus(200);
}