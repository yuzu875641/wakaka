"use strict";
const express = require("express");
let app = express();
const cluster = require("cluster");
const os = require("os");
const compression = require("compression");
const numClusters = os.cpus().length;
if (cluster.isMaster) {
  for (let i = 0; i < numClusters; i++) {
    cluster.fork();
  }
  cluster.on("exit", (worker, code, signal) => {
    cluster.fork();
  });
} else {
  app.use(compression());
  app.listen(3000, () => {
    console.log(`Worker ${process.pid} started`);
  });
}

const path = require('path');
const https = require('https');
const axios = require('axios');
const fs = require('fs');

const mentionWebhook = require('./webhook/mention');
const makeitaquote = require('./src/miaq');
const getchat = require('./webhook/webhook');
const wakajiho = require('./webhook/jihou');
const wakajihohook = require('./webhook/jihouwebhook');

app.use(express.static('public'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/', (req, res) => {
  res.end(JSON.stringify(process.versions, null, 2));
});

app.post("/webhook", (req, res) => {
  mentionWebhook.mentionWebhook(req, res);
});

app.post("/getchat", (req, res) => {
  getchat(req, res);
});

app.get('/pp', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'miaq.html'));
});          

app.all("/generate", (req, res) => {
  makeitaquote.makeitaquote(req, res);
});

app.post("/jiho", (req, res) => {
  console.log("jiho")
  wakajiho.jihou(req, res);
});

app.post("/jihowebhook", (req, res) => {
  wakajihohook.mentionWebhook(req, res);
});

app.get('/file/*', (req, res) => {
  const filePath = path.join(__dirname, req.params[0]);
  fs.readFile(filePath, 'utf8', (err, data) => {
    if (err) {
      res.status(404).send('File not found');
    } else {
      res.status(200).send(`<pre><code>${data}</pre></code>`);
    }
  });
});