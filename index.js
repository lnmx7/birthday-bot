require('./env'); // يقرأ .env
const fs = require('fs');
const { Client, GatewayIntentBits, REST, Routes, SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits, ChannelType, MessageFlags } = require('discord.js');

const SITE = process.env.SITE_URL || 'https://ahmadds.qzz.io';
const TZ = process.env.TZ_OFFSET && Number.isFinite(+process.env.TZ_OFFSET) ? +process.env.TZ_OFFSET : 3; // الرياض
const HOUR = Math.min(23, Math.max(0, Number.isFinite(parseInt(process.env.ANNOUNCE_HOUR, 10)) ? parseInt(process.env.ANNOUNCE_HOUR, 10) : 9));
const MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
const DIM = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const NO_PING = { parse: [] };
const EPH = MessageFlags.Ephemeral;

/* ---------- التواريخ (كلها بتوقيت TZ_OFFSET) ---------- */
const isLeap = y => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
const validDay = (d, m) => Number.isInteger(d) && Number.isInteger(m) && m >= 1 && m <= 12 && d >= 1 && d <= DIM[m - 1];
const nowLocal = () => new Date(Date.now() + TZ * 3600e3);
const dayKey = t => t.toISOString().slice(0, 10);
/* 29 فبراير يُحتفل به 28 فبراير بالسنوات العادية */
const occurs = (b, y) => (b.m === 2 && b.d === 29 && !isLeap(y)) ? { d: 28, m: 2 } : { d: b.d, m: b.m };
function daysUntil(b, t = nowLocal()) {
  const y0 = t.getUTCFullYear(), today = Date.UTC(y0, t.getUTCMonth(), t.getUTCDate());
  for (const y of [y0, y0 + 1]) { const o = occurs(b, y), at = Date.UTC(y, o.m - 1, o.d); if (at >= today) return Math.round((at - today) / 864e5); }
  return 0;
}
const fmt = b => `${b.d} ${MONTHS[b.m - 1]}`;
const when = n => n === 0 ? '🎉 اليوم' : n === 1 ? 'غداً' : `بعد ${n} يوم`;

/* ---------- التخزين (حفظ مؤجّل) ---------- */
const FILE = 'birthdays.json';
let db = {};
try { if (fs.existsSync(FILE)) db = JSON.parse(fs.readFileSync(FILE, 'utf8')); } catch (e) { console.error('تعذّرت قراءة', FILE, e.message); }
const G = id => (db[id] ||= { channel: null, last: '', users: {} });
const flush = () => { try { fs.writeFileSync(FILE + '.tmp', JSON.stringify(db)); fs.renameSync(FILE + '.tmp', FILE); } catch (e) { console.error('save failed:', e.message); } };
let timer = null;
const save = () => { if (!timer) timer = setTimeout(() => { timer = null; flush(); }, 2000).unref(); };
process.on('exit', () => { if (timer) flush(); });
for (const sig of ['SIGINT', 'SIGTERM']) process.on(sig, () => process.exit(0));

/* ---------- الأوامر ---------- */
const commands = [
  new SlashCommandBuilder().setName('birthday').setDescription('أعياد الميلاد').setDMPermission(false)
    .addSubcommand(s => s.setName('set').setDescription('سجّل يوم ميلادك')
      .addIntegerOption(o => o.setName('day').setDescription('اليوم').setMinValue(1).setMaxValue(31).setRequired(true))
      .addIntegerOption(o => o.setName('month').setDescription('الشهر').setMinValue(1).setMaxValue(12).setRequired(true)))
    .addSubcommand(s => s.setName('remove').setDescription('احذف ميلادك'))
    .addSubcommand(s => s.setName('view').setDescription('شوف ميلاد عضو').addUserOption(o => o.setName('user').setDescription('العضو (افتراضياً أنت)')))
    .addSubcommand(s => s.setName('upcoming').setDescription('أقرب أعياد الميلاد القادمة')),
  new SlashCommandBuilder().setName('birthday-setup').setDescription('حدّد روم التهنئة بأعياد الميلاد (بدون روم = إيقاف)').setDMPermission(false)
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .addChannelOption(o => o.setName('channel').setDescription('الروم').addChannelTypes(ChannelType.GuildText, ChannelType.GuildAnnouncement)),
  new SlashCommandBuilder().setName('about').setDescription('معلومات عن البوت'),
];

const client = new Client({ intents: [GatewayIntentBits.Guilds] });

const about = i => i.reply({ embeds: [new EmbedBuilder().setColor(0x5865f2).setTitle('🎂 Birthday Bot v1.0.0').setDescription(`بوت مفتوح المصدر من **LNMX**.\nالمزيد من بوتات ديسكورد والأكواد الجاهزة: ${SITE}`)] });

async function onCommand(i) {
  if (i.commandName === 'about') return about(i);
  if (!i.guild) return;
  const g = G(i.guildId);
  if (i.commandName === 'birthday-setup') {
    const ch = i.options.getChannel('channel');
    g.channel = ch ? ch.id : null; save();
    return i.reply({ content: ch ? `🎂 تم. تهنئة أعياد الميلاد في ${ch} الساعة ${HOUR}:00 (UTC${TZ >= 0 ? '+' : ''}${TZ}).` : '⏹️ تم إيقاف التهنئة التلقائية.', flags: EPH, allowedMentions: NO_PING });
  }
  const sub = i.options.getSubcommand();
  if (sub === 'set') {
    const d = i.options.getInteger('day', true), m = i.options.getInteger('month', true);
    if (!validDay(d, m)) return i.reply({ content: '❌ هذا التاريخ غير صحيح.', flags: EPH });
    g.users[i.user.id] = { d, m }; save();
    return i.reply({ content: `🎉 تم تسجيل ميلادك: **${fmt({ d, m })}**${g.channel ? '' : '\n(الإدارة ما حدّدت روم التهنئة بعد)'}`, flags: EPH });
  }
  if (sub === 'remove') { const had = !!g.users[i.user.id]; delete g.users[i.user.id]; save(); return i.reply({ content: had ? '🗑️ تم حذف ميلادك.' : 'ما عندك ميلاد مسجّل.', flags: EPH }); }
  if (sub === 'view') {
    const u = i.options.getUser('user') || i.user, b = g.users[u.id];
    return i.reply({ content: b ? `🎂 ميلاد **${u.username}**: **${fmt(b)}** (${when(daysUntil(b))})` : `**${u.username}** ما سجّل ميلاده.`, allowedMentions: NO_PING });
  }
  if (sub === 'upcoming') {
    const list = Object.entries(g.users).map(([id, b]) => ({ id, b, n: daysUntil(b) })).sort((a, c) => a.n - c.n).slice(0, 8);
    if (!list.length) return i.reply({ content: 'ما فيه أعياد ميلاد مسجّلة بالسيرفر. سجّل ميلادك بـ `/birthday set`', flags: EPH });
    return i.reply({ embeds: [new EmbedBuilder().setColor(0xf1c40f).setTitle('🎂 أعياد الميلاد القادمة').setDescription(list.map(x => `**${when(x.n)}** — <@${x.id}> (${fmt(x.b)})`).join('\n'))], allowedMentions: NO_PING });
  }
}

/* ---------- التهنئة اليومية ---------- */
async function tick() {
  const t = nowLocal(), today = dayKey(t);
  if (t.getUTCHours() < HOUR) return;
  for (const [gid, g] of Object.entries(db)) {
    if (!g.channel || g.last === today) continue;
    g.last = today; save();
    const y = t.getUTCFullYear();
    const ids = Object.entries(g.users).filter(([, b]) => { const o = occurs(b, y); return o.d === t.getUTCDate() && o.m === t.getUTCMonth() + 1; }).map(([id]) => id).slice(0, 25);
    if (!ids.length) continue;
    try {
      const guild = await client.guilds.fetch(gid), ch = await guild.channels.fetch(g.channel);
      if (!ch || !ch.isTextBased()) continue;
      const here = [];
      for (const id of ids) { try { await guild.members.fetch(id); here.push(id); } catch { /* غادر السيرفر */ } }
      if (!here.length) continue;
      await ch.send({
        content: here.map(id => `<@${id}>`).join(' '),
        embeds: [new EmbedBuilder().setColor(0xf1c40f).setTitle('🎂 كل عام وأنت بخير!').setDescription(`اليوم عيد ميلاد ${here.map(id => `<@${id}>`).join('، ')} 🎉\nنتمنى لكم عاماً مليئاً بالسعادة والنجاح.`)],
        allowedMentions: { users: here },
      });
    } catch (e) { console.error('تعذّر نشر التهنئة في', gid, e.message); }
  }
}

client.on('interactionCreate', i => { if (i.isChatInputCommand()) onCommand(i).catch(e => { console.error(e); if (!i.replied && !i.deferred) i.reply({ content: 'صار خطأ، جرّب مرة ثانية.', flags: EPH }).catch(() => {}); }); });
client.on('guildDelete', g => { delete db[g.id]; save(); });
client.once('ready', async () => {
  await new REST().setToken(process.env.DISCORD_TOKEN).put(Routes.applicationCommands(client.user.id), { body: commands.map(c => c.toJSON()) });
  console.log(`Ready: ${client.user.tag} — more bots & code: ${SITE}`);
  tick(); setInterval(tick, 60e3).unref();
});

module.exports = { validDay, daysUntil, occurs, isLeap, tick, onCommand, client, _db: () => db };
if (require.main === module) {
  if (!process.env.DISCORD_TOKEN) throw new Error('ضع DISCORD_TOKEN في ملف .env');
  client.login(process.env.DISCORD_TOKEN);
}
