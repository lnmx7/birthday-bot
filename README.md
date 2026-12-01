# Birthday Bot

> Members register their birthday with /birthday set (day and month only, no year) and the bot posts a greeting in the channel you choose on the day, plus /birthday upcoming for the next birthdays. Supports Feb 29 birthdays, skips members who left, and the timezone and hour are configurable.

[🌐 Live page / صفحة المشروع](https://ahmadds.qzz.io/w/birthday-bot) · [⬇️ Download / تحميل](https://ahmadds.qzz.io/files/birthday_bot.zip)

**Version:** 1.0.0  
**Language:** JavaScript  
`Discord` `Bot` `JavaScript` `Node.js` `discord.js` `Slash Commands` `Dark Studio` `Birthday` `Community` `Scheduler`

## 🚀 Setup
1. Download the project and extract it, then install Node.js (18 or newer) on your PC, or make sure it's on your hosting
2. Create a bot in the Discord Developer Portal and copy its token
3. Invite it to your server with the `bot` and `applications.commands` scopes
4. Set the token in `DISCORD_TOKEN` (no special intents needed)
5. Open a terminal in the project folder, then install the packages with the {{Install packages command}}
6. Start it with the {{Run command}}
7. Use `/birthday-setup` (admins) to choose the greeting channel
8. Members register with `/birthday set`
9. Optional: change `TZ_OFFSET` and `ANNOUNCE_HOUR` in `.env`

```bash
# Install packages command
npm install
# Run command
node index.js
```

## 🚀 طريقة التشغيل
1. نزّل المشروع وفك الضغط عنه، وثبّت Node.js (الإصدار 18 أو أحدث) على جهازك أو تأكد إنه مثبت على الاستضافة
2. أنشئ بوتًا من Discord Developer Portal وانسخ التوكن
3. ادعُ البوت للسيرفر بصلاحيتي `bot` و`applications.commands`
4. أضف التوكن إلى `DISCORD_TOKEN` (ما يحتاج Intents خاصة)
5. افتح الـ cmd داخل مجلد المشروع، ثم نزّل الحزم عن طريق {{أمر تثبيت الحزم}}
6. شغّل المشروع عن طريق {{أمر التشغيل}}
7. الأمر `/birthday-setup` (للإدارة) لتحديد روم التهنئة
8. الأعضاء يسجلون ميلادهم بالأمر `/birthday set`
9. اختياري: غيّر `TZ_OFFSET` و `ANNOUNCE_HOUR` من ملف `.env`

## 📝 بالعربي

**بوت أعياد الميلاد**

كل عضو يسجّل يوم ميلاده بالأمر /birthday set (اليوم والشهر فقط بدون السنة)، والبوت ينشر تهنئة بالروم اللي تحدده في يوم الميلاد، ويعرض أقرب أعياد الميلاد القادمة بالأمر /birthday upcoming. يدعم مواليد 29 فبراير، ويتأكد أن العضو لسا بالسيرفر قبل التهنئة، والتوقيت والساعة قابلين للتعديل.

---
Made with ❤️ — more projects at https://ahmadds.qzz.io

📦 [All versions / كل الإصدارات](https://github.com/lnmx7/birthday-bot/releases)
