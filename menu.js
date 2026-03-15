const config = require("./config")

async function sendMenu(sock, from){

const menu = `
╔══════════════════╗
 ⚡ ${config.botname} ⚡
╚══════════════════╝

👑 OWNER : ${config.owner}

━━ BOT COMMANDS ━━

.menu
.ping
.owner
.ai question
.play song
.sticker

━━ DOWNLOADERS ━━

.tiktok url
.ytmp3 song

━━ GROUP COMMANDS ━━

.kick
.add
.promote
.demote
.tagall
.group open
.group close

━━ SECURITY ━━

.antilink on/off
.welcome on/off

POWERED BY THUGKEED TECH
`

await sock.sendMessage(from,{
image:{ url: config.menuImage },
caption: menu
})

}

module.exports = sendMenu